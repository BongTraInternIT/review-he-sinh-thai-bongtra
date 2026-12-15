# 10 — Cấu hình dữ liệu báo cáo (`/finance/config`)

> Mọi thứ ở trang này là **dữ liệu tham chiếu** quyết định cách một dòng thô được hiểu. Sửa cấu hình có thể làm thay đổi số của **cả quá khứ** (vì báo cáo đọc cấu hình lúc truy vấn) hoặc chỉ **dữ liệu import sau đó** (vì đã ghi vào dòng lúc import). Bảng dưới nói rõ từng loại.

## Mục lục

1. [Tổng quan các cấu hình](#1-tổng-quan-các-cấu-hình)
2. [Kênh bán hàng (nguồn đơn)](#2-kênh-bán-hàng-nguồn-đơn)
3. [Map phương thức thanh toán](#3-map-phương-thức-thanh-toán)
4. [Nhóm sản phẩm](#4-nhóm-sản-phẩm)
5. [Map chi nhánh và cửa hàng trên app](#5-map-chi-nhánh-và-cửa-hàng-trên-app)
6. [Thuế suất VAT](#6-thuế-suất-vat)
7. [Mục tiêu, thứ tự chi nhánh, màu kênh](#7-mục-tiêu-thứ-tự-chi-nhánh-màu-kênh)
8. [Khi nào cần đụng tới cấu hình](#8-khi-nào-cần-đụng-tới-cấu-hình)

---

## 1. Tổng quan các cấu hình

| Cấu hình | Bảng | Áp dụng lúc | Sửa thì ảnh hưởng |
|---|---|---|---|
| Kênh bán hàng | `source_channels` | Import (ghi `channel`) + báo cáo (danh sách nguồn lập lương) | Dữ liệu import sau; danh sách nguồn lập lương ngay |
| Map PTTT | `payment_method_mappings` | Import (ghi `payment_method`) | Dữ liệu import sau |
| Nhóm sản phẩm | `product_groups` (+ `product_group_visibilities`) | Báo cáo | Ngay, cả quá khứ |
| Map chi nhánh D05 | `branch_name_mappings` | Import/báo cáo | Dòng chưa map |
| Cửa hàng trên app | `channel_partner_stores` | Import file app | Dữ liệu import sau |
| Thuế suất VAT | `vat_rates` | Import (tính VAT kênh app, VAT dự phòng) + báo cáo kênh app | Import sau; một số bảng kênh app ngay |
| Target | `branch_targets` | Báo cáo | Ngay |
| Thứ tự chi nhánh | `branch_order_settings` | Hiển thị | Ngay |
| Chương trình/khuyến mãi | `programs`… | Import + job đồng bộ cờ nội bộ | Có thể cả quá khứ (chương 06) |

## 2. Kênh bán hàng (nguồn đơn)

- Kênh offline mặc định nhận theo tên: TẠI CHỖ, MANG VỀ (cả "TAKEAWAY"), HOTLINE, WEB ORDER.
- **Nguồn lạ** trên D05 (VD "PRE ORDER", "EVENT") được **tự tạo** một bản ghi `source_channels` để admin đặt tên sau; dữ liệu vẫn được tính vào kênh offline — không cần sửa code.
- Có thể map một mã nguồn sang tên kênh khác (gộp biến thể), bật/tắt, chọn màu biểu đồ.
- Kênh đang **bật** = danh sách nguồn của Doanh thu lập lương. Kênh tắt/chưa map → "NGUỒN KHÁC".
- ⚠️ Đổi tên kênh làm tháng đã lưu cấu hình nguồn lập lương mất lựa chọn cũ cho kênh đó (chương 05).

## 3. Map phương thức thanh toán

`payment_method_mappings (channel, raw_value, payment_method, is_active)`:
- Dòng D05 có PTTT thô (VD "CASH", "Chuyển khoản", "VNPAY"…) → map về tên chuẩn nếu có cấu hình, không thì giữ nguyên chuỗi thô.
- Dòng file app không có cột PTTT → dùng quy tắc mặc định của kênh (`raw_value` rỗng).
- `/payment-method-mappings/observed-values` liệt kê các giá trị thô đã gặp để cấu hình.
- Đây là cột của bảng **Đối soát doanh thu** — map sai làm tiền rơi vào cột sai.

## 4. Nhóm sản phẩm

`product_groups (product_code, product_name, group_name, category_name, selling_price, status, is_active)`:
- Mã món mới chưa có nhóm → batch `pending_groups` → người dùng xác nhận.
- Nhóm quyết định: Ly nước / Món ăn / khác (Lưu lượng khách), bucket upsell mặc định, bảng sản phẩm.
- Tắt một món (`is_active = false`) → ẩn khỏi bảng sản phẩm, nhưng vẫn đếm ở số ly/lưu lượng.
- `selling_price` dùng chia tỉ trọng combo ở Lưu lượng khách.
- Có màn **review** nhóm và bật/tắt hàng loạt, hiển thị theo nhóm (`visibility`).
- Bẫy đã gặp: D05 có nhóm "UnCategory" → hiện lấy theo danh mục sản phẩm (PR #38).

## 5. Map chi nhánh và cửa hàng trên app

- `branch_name_mappings (store_name, branch_code)`: tên/POSID chi nhánh trong D05 → `CN*`.
- `channel_partner_stores (channel_code, store_id, store_name, branch_code, is_active)`: cửa hàng trên Grab/Shopee/XanhSM → `CN*`.
- Danh sách chi nhánh chuẩn lấy từ Office (webhook, cache 1 giờ). Loyalty cũng đọc map này qua `/api/loyalty/branches`.
- **Mở chi nhánh mới / gộp chi nhánh / app đổi tên cửa hàng → cập nhật map trước ngày đầu tiên có doanh thu.** Tiền lệ: gộp chi nhánh Lê Văn Thọ, mất tên chi nhánh Shopee (07/2026).

## 6. Thuế suất VAT

`vat_rates (effective_from, rate_percent, note, created_by_name)` — `/vat-rates`:
- Thuế suất áp theo **ngày bán**: lấy dòng có `effective_from` gần nhất ≤ ngày bán.
- Hệ số tách VAT = r/(100+r) (8% → 8/108).
- Dòng offline lấy cột "Thuế" IPOS nên **ít phụ thuộc** bảng này; dòng app thì tính theo bảng.
- Khi Nhà nước đổi thuế suất: thêm dòng mới **trước** ngày hiệu lực, có ghi chú căn cứ. Dữ liệu đã import trước khi thêm dòng sẽ không tự tính lại — cần kế hoạch tính lại có kiểm soát nếu dữ liệu ngày hiệu lực đã vào.

## 7. Mục tiêu, thứ tự chi nhánh, màu kênh

- `branch_targets`: target NET tháng (lập lương), target số lượng theo nhóm sản phẩm, target upsell (`product_group = 'UPSELL_RATE'`).
- `branch_order_settings`: thứ tự chi nhánh hiển thị trên mọi bảng (`BranchOrderResolver`).
- Màu kênh trên biểu đồ: `/channel-colors`.

## 8. Khi nào cần đụng tới cấu hình

| Sự kiện | Việc |
|---|---|
| Mở chi nhánh mới | Office tạo chi nhánh → Finance map D05 + cửa hàng trên từng app → thứ tự hiển thị → target |
| Ra món mới / menu mới | Import danh mục hoặc xác nhận nhóm khi batch pending; cập nhật công thức upsell nếu cần; cấu hình combo ở Lưu lượng khách |
| Mở kênh bán mới (VD app mới) | ⚠️ Kênh app mới **không** tự được coi là platform — cần sửa code `FilterHelper::PLATFORM_CHANNEL_MAP`, parser, quy tắc tiền. Kênh offline mới thì tự động |
| Đổi thuế suất | Thêm `vat_rates` |
| Thêm hình thức thanh toán | Map PTTT |
| Ra chương trình nội bộ mới | Chương trình khuyến mãi → tick Nội bộ |
