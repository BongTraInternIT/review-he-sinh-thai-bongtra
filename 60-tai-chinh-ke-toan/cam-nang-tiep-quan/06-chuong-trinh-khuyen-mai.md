# 06 — Chương trình khuyến mãi

> Trang `/finance/programs`. Bài review chi tiết hơn (rủi ro PROMO-01…06, audit log) có tại `review-he-sinh-thai-bongtra-08-12-2026/60-tai-chinh-ke-toan/chuong-trinh-khuyen-mai/`. Chương này tóm lại ở góc nhìn người tiếp quản.

## Mục lục

1. [Trang này làm gì và không làm gì](#1-trang-này-làm-gì-và-không-làm-gì)
2. [Tab Chương trình (mã cố định)](#2-tab-chương-trình-mã-cố-định)
3. [Tab Chiến dịch mã tự sinh](#3-tab-chiến-dịch-mã-tự-sinh)
4. [Tab Kiểm tra chênh lệch](#4-tab-kiểm-tra-chênh-lệch)
5. [Cờ "Nội bộ" và ảnh hưởng tới doanh thu](#5-cờ-nội-bộ-và-ảnh-hưởng-tới-doanh-thu)
6. [Vé xe và chương trình hỗ trợ](#6-vé-xe-và-chương-trình-hỗ-trợ)
7. [Mã combo và điều kiện chương trình](#7-mã-combo-và-điều-kiện-chương-trình)
8. [Voucher hiện ở báo cáo như thế nào](#8-voucher-hiện-ở-báo-cáo-như-thế-nào)
9. [Checklist](#9-checklist)

---

## 1. Trang này làm gì và không làm gì

| Làm | Không làm |
|---|---|
| Đặt **tên chuẩn** cho mã voucher để báo cáo dễ đọc | Bật/tắt khuyến mãi trên POS hay app |
| Gom nhiều mã ngẫu nhiên về một chiến dịch | Phát mã cho khách |
| Khai báo **luật** giảm để kiểm tra tiền giảm thực tế | Tự sửa tiền giảm trong dữ liệu |
| Đánh dấu mã **nội bộ** → loại khỏi doanh thu | |
| Cấu hình đơn giá **vé xe** | |

Nguồn sự thật về số tiền giảm luôn là `sales_items.discount_value` (do POS/app ghi). Cấu hình ở đây chỉ là lớp diễn giải.

## 2. Tab Chương trình (mã cố định)

Mỗi bản ghi `programs`:

| Trường | Ý nghĩa |
|---|---|
| `voucher_code`, `program_name` | Mã và tên chuẩn hiển thị |
| `discount_type` | `percent` / `amount` / `buy_x_get_y` / `free_item` |
| Phần trăm, số tiền, mua X tặng Y | Giá trị luật |
| `applies_per` | `order` (cả đơn) hay `item` (mỗi ly). VD `FBLK5K` = 5.000đ **mỗi ly** |
| Đơn tối thiểu, trần giảm | Điều kiện |
| Phạm vi sản phẩm | Toàn bộ / nhóm món / từ khoá |
| `is_internal` | Mã nội bộ — **ảnh hưởng doanh thu** (mục 5) |
| `support_fee_amount` | Khoản hỗ trợ (vé xe) |
| `is_active` | Trạng thái dùng cho bộ lọc/UI |

Khi import D05 mà dòng có tên chương trình nhưng không có mã, `CleanDataService` tra tên → mã qua bảng này.

## 3. Tab Chiến dịch mã tự sinh

Dùng khi **mỗi khách một mã khác nhau** (sinh nhật, vòng quay may mắn, khách mới…):

1. Tạo **Campaign** (tên, luật, phạm vi, thời gian).
2. Import file `.xlsx/.xls/.csv` export từ nền tảng voucher. Importer đọc **mọi sheet**, ưu tiên cột "Khuyến mãi"/"Voucher", dự phòng "Mã"/"Code"; viết hoa, bỏ rỗng/trùng, upsert theo mã.
3. Mã lưu ở `campaign_voucher_codes` gắn với campaign.

Mã không có trong `programs` lẫn `campaign_voucher_codes` → báo cáo gom về nhãn chung **"CHƯƠNG TRÌNH KHUYẾN MÃI"**: tổng tiền vẫn đúng nhưng mất khả năng biết chiến dịch nào.

⚠️ Đừng nhầm với **eVoucher nội bộ** của Office (`/internal-evouchers`) — đó là mã phát cho nhân viên, bảng khác, mục đích khác (chương 09).

## 4. Tab Kiểm tra chênh lệch

Theo tháng + chi nhánh: lấy các đơn có giảm giá, nhóm theo hoá đơn, so **Thực tế** (`discount_value`) với **Kỳ vọng** (tính từ luật). Kết quả mỗi chương trình: số đơn kiểm, số khớp, số lệch, tổng thực tế, tổng kỳ vọng, tối đa 5 đơn mẫu lệch.

Hiểu đúng:
- Chương trình **chưa có luật** bị bỏ qua — "không có lệch" ≠ "mọi thứ đều đúng". Chạy `promotions:unconfigured --month=YYYY-MM` để liệt kê mã có tiền giảm nhưng chưa có luật.
- Đơn dùng nhiều voucher bị gắn **stacked** — tín hiệu cần xem, không mặc định là lỗi.
- Không tự sửa dữ liệu, không chặn POS. Kết quả cache 5 phút.
- Luật hiện **không có phiên bản theo ngày**: đổi luật giữa tháng sẽ làm kiểm tra các đơn cũ theo luật mới (rủi ro PROMO-02).

## 5. Cờ "Nội bộ" và ảnh hưởng tới doanh thu

Đây là thao tác **nhạy cảm nhất** trên trang:

- Tick `is_internal` cho một mã → mọi đơn chứa mã đó (dòng D05, `order_source = import`) bị đổi thành nội bộ: loại khỏi Gross/NET.
- Từ 05-10-2026, `ProgramController` (tạo/sửa mã hoặc cờ/xoá) tự chạy job **`SyncInternalProgramFlagsJob`** cập nhật lại **toàn bộ đơn cũ**, rồi xoá cache. Lệnh tay: `sales:sync-internal-flags [mã…]`.
- Hệ quả: tick sai có thể làm doanh thu các tháng trước (kể cả tháng đã chốt lương) thay đổi ngay. ⚠️ Hỏi kế toán trước khi đổi cờ; ghi lại ngày, người yêu cầu.
- Ví dụ quyết định đã có: `FBSAO` (tài trợ concert) là nội bộ; `FBBH20` (bồi hoàn 20%) vẫn là doanh thu.

## 6. Vé xe và chương trình hỗ trợ

Chương trình có `support_fee_amount > 0` là chương trình hỗ trợ. Với nhóm vé xe (`FBVEXE`, `VEXE`), đơn giá đọc từ chính bản ghi FBVEXE (hiện 5.000đ/vé) và số vé đọc từ mã (`FB2XE` = 2). Sửa đơn giá ở đây sẽ ảnh hưởng dữ liệu import sau đó.

## 7. Mã combo và điều kiện chương trình

- **Mã combo** (`combo_codes`: mã, số tiền, bật/tắt) — `/programs/combo-codes`.
- **Điều kiện chương trình** (`program_conditions`: mô tả, loại giảm, phạm vi chi nhánh, kênh, món, cho phép cộng dồn, loại hạch toán) — bảng tham chiếu điều kiện CTKM chuẩn hoá từ tài liệu kế toán — `/programs/conditions`.

✅ Kiểm 15-12-2026: `ComboCode` và `ProgramCondition` **chỉ** được dùng trong `ProgramController` (thêm/sửa/xoá, liệt kê). Không báo cáo hay phép tính tiền nào đọc hai bảng này — chúng là dữ liệu tham chiếu. Sửa chúng không làm đổi số doanh thu.

## 8. Voucher hiện ở báo cáo như thế nào

- Ma trận **nguồn đơn × khuyến mãi** ở Tổng quan doanh số (`PromotionController::index`): mã → tên chương trình (từ `programs`) hoặc tên campaign (từ `campaign_voucher_codes`) hoặc "CHƯƠNG TRÌNH KHUYẾN MÃI".
- Bộ lọc loại trừ chương trình ở Báo cáo bán hàng chỉ liệt kê chương trình **active, không nội bộ, có mã**.
- Office dùng `POST /sales-items/voucher-codes-used` để biết eVoucher nhân viên nào đã dùng.

## 9. Checklist

**Trước khi chạy chương trình:** có phê duyệt (tên, mã, thời gian, kênh, điều kiện) → tạo Program (mã cố định) hoặc Campaign (mã ngẫu nhiên, import đủ mã) → khai luật → không trùng tên Program/Campaign.

**Trong khi chạy:** không xoá cấu hình đã phát sinh (xoá làm mất tên của số liệu lịch sử; xoá campaign xoá luôn mã con); đổi luật thì ghi lại thời điểm.

**Chốt tháng:** mở Kiểm tra chênh lệch từng chi nhánh → xem đơn lệch và stacked → chạy `promotions:unconfigured` → bổ sung luật → lưu quyết định xử lý.

Nhật ký thao tác: Finance `activity_logs` (module `program`, `campaign`, `campaign_voucher_code`), **chỉ giữ 30 ngày** (`activity-logs:prune` 00:00).
