# 09 — Đơn nội bộ và ưu đãi nhân viên

> Phần này trải trên **hai repo**: Office quản lý chính sách, đặt đơn, duyệt; Finance lưu đơn vào `sales_items` dưới dạng đơn nội bộ. Tài liệu Office chi tiết: `BongTraOffice-Website/technical_docs/service-Website/features/uu-dai-noi-bo.md`.

## Mục lục

1. [Vì sao phải ghi đơn nội bộ vào Finance](#1-vì-sao-phải-ghi-đơn-nội-bộ-vào-finance)
2. [Hai con đường sinh đơn nội bộ](#2-hai-con-đường-sinh-đơn-nội-bộ)
3. [Luồng ưu đãi nội bộ (đặt trên app/web)](#3-luồng-ưu-đãi-nội-bộ-đặt-trên-appweb)
4. [Finance ghi đơn thế nào](#4-finance-ghi-đơn-thế-nào)
5. [Ly test](#5-ly-test)
6. [Sửa / huỷ đơn](#6-sửa--huỷ-đơn)
7. [eVoucher nội bộ](#7-evoucher-nội-bộ)
8. [Trang quản trị `/finance/internal-perks`](#8-trang-quản-trị-financeinternal-perks)
9. [Bẫy cần nhớ](#9-bẫy-cần-nhớ)

---

## 1. Vì sao phải ghi đơn nội bộ vào Finance

Một ly nhân viên uống **không tạo doanh thu** nhưng **tiêu hao nguyên liệu**. Nếu không ghi lại:
- Đo lường thấy nguyên liệu dùng thực tế cao hơn lý thuyết → tưởng hao hụt/thất thoát.
- Không kiểm soát được nhân viên dùng ưu đãi quá định mức.

Vì vậy mọi đơn nội bộ đều phải có mặt trong `sales_items` với `is_internal = true`: **loại khỏi doanh thu, giữ cho đo lường và thống kê**.

## 2. Hai con đường sinh đơn nội bộ

| Đường | Cách | Nhận diện |
|---|---|---|
| Bấm trên POS | Thu ngân bấm đơn trên FABI kèm mã nội bộ (`FBNV100`, `FBVP100`, `FBBH100`, `FBTEST`…) → vào bằng D05 | `order_source = import`, cờ theo `programs.is_internal` |
| Đặt qua Office | Nhân viên tự đặt trên app/web, hoặc thu ngân lập hộ / "Lập đơn nhân viên uống" ở màn phân ca → Office gọi Finance `POST /employee-drink-orders` | `order_source = internal_perk` hoặc `employee_drink_form` |

⚠️ Một đơn chỉ nên đi **một** đường. Nếu cửa hàng vừa đặt qua Office vừa bấm lại trên POS → nguyên liệu bị tính hai lần trong Đo lường. ❓ Quy định vận hành hiện tại (đặt qua app thay cho bấm POS?) cần hỏi Operations.

## 3. Luồng ưu đãi nội bộ (đặt trên app/web)

```mermaid
sequenceDiagram
  participant NV as Nhân viên
  participant O as Office
  participant F as Finance
  participant TN as Thu ngân đang trong ca
  NV->>O: Mở Ưu đãi → kiểm điều kiện (ca, nghỉ phép, chi nhánh, hiệu lực, định mức)
  NV->>O: Chọn món (catalog từ Finance + luật thực đơn), độ ngọt, đá, topping
  O->>F: POST employee-drink-orders (mã ticket, mã voucher nội bộ, dòng món)
  F->>F: Ghi sales_items is_internal = true, VAT như IPOS, dish_sales
  O->>TN: Push thông báo đơn mới
  TN->>O: Xác nhận (hoặc huỷ)
```

Định mức, số lượt mỗi ngày, số món tối đa mỗi đơn, lượt tự huỷ (3 đơn/nhân viên/ưu đãi/ngày) do Office kiểm.

## 4. Finance ghi đơn thế nào

`EmployeeDrinkOrderService`:
- Dựng dòng `sales_items` **giống hệt** dòng D05 nội bộ thật (cùng công thức gross/VAT/net/discount, `is_internal = true`), chỉ khác siêu dữ liệu nguồn gốc (`order_source`, `created_by_*`, `consumer_employee_*`).
- Kênh = kênh offline thật (TẠI CHỖ/MANG VỀ…), không tạo kênh giả.
- Gắn vào một **batch ảo** nguồn `d05` để các truy vấn dùng `scopeChannelSource()` không làm rơi mất đơn (lỗi đã gặp 11-09-2026).
- Phân bổ giảm giá của voucher xuống từng dòng theo `applies_per` (theo đơn chia tỉ lệ, theo món nhân từng dòng).
- Thời điểm đơn: mặc định hiện tại; nếu ưu đãi bật `allow_custom_order_time` thì lấy giờ người tạo chọn (trong khoảng từ đầu tháng trước tới hiện tại).
- Xoá / thay đổi theo **mã ticket**: `DELETE` / `PUT /employee-drink-orders/by-ticket/{ticket}`.

## 5. Ly test

Bật `allow_test_cup` trên ưu đãi → menu có nhóm **TEST** (Ly nhựa / Ly giấy). Người tạo đặt tên, chọn nguyên liệu Đo lường và số lượng theo đơn vị công thức (ly/nắp phải tự chọn trong nhóm BAO BÌ).
Finance ghi 1 dòng `LY-TEST` giá 0, `is_internal`, cộng 1 ly vào thống kê; nguyên liệu quy đổi ở server lưu vào `sales_item_test_ingredients` để Đo lường trừ đúng. `DishSalesProjector` bỏ qua `LY-TEST`.

## 6. Sửa / huỷ đơn

- Đơn đã được thu ngân xác nhận: SM/AM có quyền `internal_perk.event_adjust` sửa số lượng (không thêm món) hoặc huỷ, **bắt buộc lý do**, lưu lịch sử `internal_perk_order_adjustments` ở Office; Finance cập nhật/xoá theo ticket.
- Sửa ở Finance (Chi tiết đơn hàng) cho đơn tạo qua form: Office gate quyền trước; đổi số lượng tự tính lại tiền.
- Xoá đơn ở trang quản trị Finance cần `finance_analyst.config|manage`.

## 7. eVoucher nội bộ

- Office: chiến dịch eVoucher, import mã đã sinh sẵn (cột C là mã), phân phối cho nhân viên đủ điều kiện.
- Khi mã được dùng trên FABI → xuất hiện trong D05 → Office chạy `evouchers:sync-usage` **mỗi 15 phút**, hỏi Finance (`POST /sales-items/voucher-codes-used`) → đánh dấu "đã sử dụng".
- Điều kiện: D05 ngày đó đã vào Finance. D05 trễ → eVoucher chưa chuyển trạng thái.

## 8. Trang quản trị `/finance/internal-perks`

Cấu hình: chương trình ưu đãi, đối tượng hưởng, luật thực đơn (ẩn món theo hậu tố tên, loại trừ topping bán lẻ…), loại đơn ↔ mã voucher nội bộ bên Finance (tự đồng bộ từ chương trình `is_internal`), các cờ `allow_quantity_input`, `allow_custom_order_time`, `allow_test_cup`. Xem lịch sử đơn, thống kê số ly, xuất Excel "Đơn đã dùng" theo mẫu `accounting_sale` của FABI, xoá nhiều đơn.

Quyền: `internal_perk.view` (xem), `internal_perk.manage` (cấu hình), `internal_perk.use`/`perk.use` (nhân viên dùng), `internal_perk.event_adjust` (SM/AM sửa/huỷ).

## 9. Bẫy cần nhớ

1. Mã voucher nội bộ mới phải được tạo ở **Chương trình khuyến mãi** và tick **Nội bộ** trước, thì Office mới thấy trong dropdown loại đơn và doanh thu mới loại đúng.
2. Deploy thay đổi liên quan: **Finance trước, Office sau** (Office mới gửi trường mà Finance cũ không hiểu → ví dụ thời điểm đơn bị ghi thành hiện tại).
3. Office ghi sang Finance ngoài proxy phải tự xoá cache, nếu không dashboard cũ tới 5 phút.
4. Nhãn voucher hiển thị lấy từ `program_name` của catalog Finance, không suy từ mã.
5. Trong Doanh thu lập lương, đơn nội bộ tách theo từng chương trình, mặc định **không** tính (chương 05).
