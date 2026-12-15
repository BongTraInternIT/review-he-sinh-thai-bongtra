# 04 — Quy tắc tính tiền (chương quan trọng nhất)

> **Đọc kỹ chương này trước khi sửa bất kỳ con số nào.** Quy tắc NET đã bị đổi rồi đảo lại nhiều lần trong 2026 vì mỗi người hiểu "NET" một kiểu. Bản dưới là **bản chốt ngày 01-10-2026**, đã đối chiếu với file kế toán.
>
> Luật vàng: trước khi sửa công thức, yêu cầu người đề nghị đưa **một con số mục tiêu cụ thể** (thường là 1 ô trong pivot FABI/IPOS hoặc BCBH) và đối chiếu bằng đơn thật. Không tự diễn giải lại.

## Mục lục

1. [Bảng định nghĩa chuẩn](#1-bảng-định-nghĩa-chuẩn)
2. [Công thức theo từng loại dòng](#2-công-thức-theo-từng-loại-dòng)
3. [Ví dụ tính tay từng kênh](#3-ví-dụ-tính-tay-từng-kênh)
4. [Tiền thực về ngân hàng](#4-tiền-thực-về-ngân-hàng)
5. [Các trường hợp đặc biệt](#5-các-trường-hợp-đặc-biệt)
6. [Quy tắc nhất quán giữa các trang](#6-quy-tắc-nhất-quán-giữa-các-trang)
7. [Chênh lệch có chủ đích khi so với file kế toán](#7-chênh-lệch-có-chủ-đích-khi-so-với-file-kế-toán)
8. [Lịch sử thay đổi quy tắc NET](#8-lịch-sử-thay-đổi-quy-tắc-net)
9. [Code tính ở đâu](#9-code-tính-ở-đâu)

---

## 1. Bảng định nghĩa chuẩn

| Chỉ số | Định nghĩa | Cột / nguồn |
|---|---|---|
| **Gross** | Thành tiền trước giảm giá, **loại đơn nội bộ** và **loại dish copy** | `SUM(gross_revenue)` qua `scopeChannelSource`, `is_internal = false` |
| **Giảm giá** | Giảm giá + Chiết khấu + Phiếu giảm giá (IPOS); với app: khuyến mãi quán + đồng tài trợ | `discount_value` |
| **Doanh thu gồm VAT** | Gross − \|Giảm giá\| | |
| **VAT** | Offline: cột "Thuế" của IPOS. App: (Gross − Giảm giá) × r/(100+r) với r theo bảng `vat_rates` | `vat` |
| **NET** | **Gross − Giảm giá − VAT**, áp cho mọi nguồn, mọi trang | `SUM(net_revenue)` — `FilterHelper::netRevenueSql()` |
| **Hoa hồng app** | Grab: phí Grab + các cột chiết khấu + thuế; Shopee: "Phí dịch vụ"; XanhSM: cột "Chiết khấu" trong sao kê | `commission_fee` |
| **Quảng cáo app** | Grab: `grab_marketing_programs` (từ file Grab); Shopee: nhập tay `shopee_marketing_fees` | không nằm trong `sales_items` (cột `marketing_fee` hiện bằng 0) |
| **Hỗ trợ vé xe** | Số vé × đơn giá vé (chương trình FBVEXE) | `support_fee` + phần FABI ghi vào giảm giá |
| **Đơn nội bộ** | Loại khỏi mọi chỉ số doanh thu, hiện riêng thẻ ĐƠN NỘI BỘ | `is_internal = true`, `net_revenue = 0` |
| **Tiền thực về ngân hàng** | Doanh thu gồm VAT − Hoa hồng − Quảng cáo − Grab khấu trừ bồi thường + Grab hoàn tiền kháng cáo + Grab bồi thường huỷ ± Điều chỉnh doanh thu | tính lúc báo cáo |
| **Doanh thu lập lương** | Công thức riêng, xem chương 05 | |

## 2. Công thức theo từng loại dòng

### 2.1 Dòng D05 (offline và nội bộ) — `CleanDataService::transformRow()`

```
Gross     = "Thành tiền" (nếu 0 thì Giá bán × SL)
            — bán dưới giá niêm yết, combo (dòng cha mang giá combo, dòng con 0đ) đều đã nằm trong Thành tiền
Giảm giá  = Giảm giá + Chiết khấu (trừ khi dòng thuần vé xe) + Phiếu giảm giá + Giảm VAT
VAT       = cột "Thuế" của IPOS
            (thiếu cột → (Gross − Giảm giá + Phiếu giảm giá) × r/(100+r), vì IPOS không trừ phiếu GG khỏi gốc VAT)
NET       = Gross − |Giảm giá| − VAT          (đơn nội bộ: NET = 0)
```

### 2.2 Dòng từ file app — `CleanDataService::transformPlatformRow()`

```
Gross     = giá trị đơn trên app (thiếu → Giảm giá + Hoa hồng)
Giảm giá  = |giảm giá| (XanhSM: KM từ quán + cofund; cofund còn lưu riêng co_funding_value)
VAT       = (Gross − Giảm giá) × r/(100+r)
NET       = Gross − Giảm giá − VAT     (được phép âm ở từng dòng, không cắt về 0)
Hoa hồng  = |commission|
```

### 2.3 Dòng tiền Shopee/XanhSM sinh từ D05 — `D05AppOrderService`

Lấy Thành tiền, các khoản giảm và hoa hồng trên các dòng D05 của đơn, ghi thành dòng tiền kiểu "file app" ở batch con. Đã đối chiếu khớp file app tháng 08/2026.

### 2.4 XanhSM — định nghĩa giá riêng (từ 01-10-2026)

XanhSM niêm yết giá "gạch ngang" cao hơn rồi "Giảm giá món" về giá thật. IPOS bấm giá sau giảm. Vì vậy:

```
Gross    = Giá trị đơn − Giảm giá món
Giảm giá = KM từ quán + cofund KM
```
Đơn đã nối FABI mà chênh < 1đ thì lấy Thành tiền/Chiết khấu của hoá đơn IPOS. Lệnh căn lại dữ liệu cũ: `sales:xanhsm-ipos-price`.

## 3. Ví dụ tính tay từng kênh

Giả định VAT 8% (hệ số 8/108).

### 3.1 TẠI CHỖ có phiếu giảm giá

| | |
|---|---:|
| Thành tiền (2 × 45.000 + 25.000) = **Gross** | 115.000 |
| Phiếu giảm 10% | 11.500 |
| Doanh thu gồm VAT | 103.500 |
| VAT (cột Thuế IPOS; ở đây IPOS tính trên 115.000 vì không trừ phiếu: 115.000 × 8/108) | 8.519 |
| **NET** = 115.000 − 11.500 − 8.519 | **94.981** |
| Tiền về (khách trả) | 103.500 |

⚠️ Ví dụ này cho thấy vì sao NET Finance có thể khác cách tính "tự nhiên": IPOS không trừ phiếu giảm giá khỏi gốc VAT, và Finance đi theo IPOS để khớp file kế toán.

### 3.2 MANG VỀ có giảm giá thường (không phải phiếu)

| | |
|---|---:|
| Gross | 90.000 |
| Giảm giá 10.000 | 10.000 |
| VAT = 80.000 × 8/108 | 5.926 |
| **NET** | **74.074** |

### 3.3 GrabFood

| | |
|---|---:|
| Gross (giá trên Grab) | 110.000 |
| Giảm giá do quán tài trợ | 20.000 |
| Doanh thu gồm VAT | 90.000 |
| VAT = 90.000 × 8/108 | 6.667 |
| **NET** | **83.333** |
| Hoa hồng Grab | 22.000 |
| Tiền về (trước quảng cáo/điều chỉnh) = 90.000 − 22.000 | 68.000 |

Món của đơn lấy từ dòng D05 có `GF-…` (dish copy).

### 3.4 Đơn nội bộ (nhân viên uống, mã `FBNV100`)

| | |
|---|---:|
| Thành tiền | 45.000 |
| Giảm 100% | 45.000 |
| Gross / NET trong doanh thu | **0** (bị loại) |
| Thẻ ĐƠN NỘI BỘ hiển thị | Gross 45.000 và VAT IPOS khai trên hàng cho |
| Đo lường | vẫn tính 1 ly tiêu hao nguyên liệu |

### 3.5 Đơn có vé xe `FB2XE`

| | |
|---|---:|
| Thành tiền | 60.000 |
| "Chiết khấu" của vé xe trên IPOS | 10.000 → **không** tính là giảm giá |
| Hỗ trợ vé xe (2 × 5.000) | 10.000, hiện dòng "HỖ TRỢ VÉ XE" |
| NET Finance | cao hơn NET theo IPOS đúng 10.000 (trước VAT) — **chủ đích** |

## 4. Tiền thực về ngân hàng

### 4.1 Theo kênh app (bảng "Chi tiết doanh thu theo chi nhánh", dòng cuối)

```
Tiền về kênh app = (Gross − Giảm giá) − Hoa hồng
                   − Quảng cáo (Grab: grab_marketing_programs; Shopee: phí nhập tay)
                   − Grab khấu trừ bồi thường khách (customer)
                   + Grab hoàn tiền kháng cáo (report)
                   + Grab bồi thường huỷ (cancel)
                   ± Ghi nhận / điều chỉnh doanh thu (revenue_notes)
```

⚠️ Tiền về tính từ **Doanh thu gồm VAT**, không phải từ NET: app chuyển toàn bộ tiền khách trả (đã gồm VAT) trừ hoa hồng; doanh nghiệp tự kê khai VAT. Từng có lỗi trừ VAT hai lần (07/2026) làm hụt hàng chục triệu mỗi kênh/tháng.

### 4.2 Theo phương thức thanh toán (tab Đối soát doanh thu)

```
Số hệ thống (chi nhánh × ngày × PTTT) = Σ (Gross − |Giảm giá| − Hoa hồng)   (không gồm đơn nội bộ)
```
Với kênh offline hoa hồng = 0 nên đây chính là tiền mặt/chuyển khoản thực nhận tại quầy. Xem chương 07.

## 5. Các trường hợp đặc biệt

| Trường hợp | Xử lý |
|---|---|
| Combo trên kênh app | Gross = Thành tiền + chênh (giá niêm yết − giá bán) × SL; phần chênh vào Giảm giá |
| Combo offline | Theo Thành tiền (dòng cha giá combo, dòng con 0đ) — không cộng chênh |
| HOTLINE / WEB ORDER | "Doanh thu (gồm VAT)" cộng **phí ship** = "Tổng tiền" D05; NET **không** gồm ship |
| Mua X tặng Y (0đ) | Không hiện ở "Giảm trừ doanh thu" kênh thường |
| Hạng thành viên GOLD/SILVER | Nhận theo tên chương trình "KHACH HANG GOLD/SILVER" → `membership_type` |
| Đơn sửa tay (`order_correction_logs`) | Các lệnh backfill/tính lại **bỏ qua** đơn đã sửa tay |
| Tháng đã chốt lương (06/2026) | Lệnh `sales:backfill-offline-gross` khoá tháng 2026-06; **tránh re-import D05 tháng 6** vì sẽ ra số mới |
| Đổi chương trình thành nội bộ (hoặc ngược lại) | Job `SyncInternalProgramFlagsJob` tự cập nhật cờ + NET cho đơn cũ |
| Đổi thuế suất VAT | Thêm dòng mới ở `vat_rates` với ngày hiệu lực. Chỉ áp cho dữ liệu import sau đó; dữ liệu cũ cần chạy lại tính toán có kiểm soát |

## 6. Quy tắc nhất quán giữa các trang

Cùng một kỳ và chi nhánh, các nơi sau **phải ra cùng một NET**:

1. Bảng chi nhánh (`branchSummary`)
2. Thẻ ở Tổng quan doanh số
3. Thẻ ở Báo cáo bán hàng (`KpiCalculator`)
4. Tổng của biểu đồ xu hướng theo ngày
5. Bảng nguồn đơn (ma trận kênh × khuyến mãi, `PromotionController`)

Lưu lượng khách: NET(Ly nước) + NET(Món ăn) = NET(Tất cả), nhưng "Tất cả" ở đây chỉ gồm sản phẩm thuộc nhóm ly nước/món ăn và trong khung giờ lọc, nên **nhỏ hơn** NET ở Tổng quan là bình thường (chương 08).

Doanh thu lập lương **cố ý khác** NET (chương 05).

🔧 Khi sửa một chỗ, kiểm cả 5 nơi.

## 7. Chênh lệch có chủ đích khi so với file kế toán

| Hiện tượng | Lý do |
|---|---|
| XanhSM khác pivot | Định nghĩa giá theo IPOS (mục 2.4) |
| Lệch 1 đơn Grab ở ranh giới tuần/tháng | Đơn đặt lịch hậu tố `F` được ghi theo ngày khác nhau |
| "Doanh thu" Finance vs "Tổng tiền" FABI | "Tổng tiền" gồm VAT và phí ship → so với "Tổng tiền" − Thuế |
| Lệch vài đồng | Làm tròn VAT/hoa hồng theo hoá đơn |
| Đơn vé xe | Vé xe không tính là giảm giá |
| Doanh thu lập lương Grab khác kế toán | Finance theo file Grab; kế toán có thể lấy D05 "Tổng tiền" → lệch làm tròn hoa hồng và lỗi bấm giảm giá của thu ngân |

Chỉ khi đã loại hết các lý do trên mới nghi lỗi code.

## 8. Lịch sử thay đổi quy tắc NET

Biết lịch sử để không lặp lại tranh luận cũ:

| Ngày | Quy tắc | Kết cục |
|---|---|---|
| 09/2026 (04 và 09) | NET = trừ hoa hồng, không trừ VAT | Đảo lại trong ngày: so với NET kế toán tháng 6–7 lệch 2,8–4,7%, còn công thức trừ VAT lệch 0,03–1,17% |
| 17-09-2026 | NET hiển thị trừ thêm hoa hồng + marketing | Bị thay thế |
| 01-10-2026 phần 4–7 | Thử nhiều biến thể (trừ vé xe, rồi gỡ) | Bị thay thế |
| **01-10-2026 phần 8 (CHỐT)** | **NET = Gross (bỏ nội bộ) − Giảm giá − VAT**; hoa hồng + quảng cáo chỉ trừ ở Tiền về ngân hàng; vé xe ở lại trong doanh thu | **Đang áp dụng** |

Toàn bộ chi tiết: `BongTraOffice-Website/prompts/FEATURES/finance.md` (changelog).

## 9. Code tính ở đâu

| File | Vai trò |
|---|---|
| `app/Services/CleanDataService.php` | Tính tiền từng dòng lúc import |
| `app/Models/VatRate.php` | Thuế suất theo ngày, hệ số r/(100+r) |
| `app/Services/SupportVoucherMatcher.php` | Nhận diện vé xe, số vé × đơn giá |
| `app/Support/InternalVoucherMatcher.php` | Nhận diện mã nội bộ |
| `app/Support/FilterHelper.php` | Phạm vi kênh/nguồn, SQL NET, nhóm ly/món, so kỳ trước |
| `app/Services/SalesAnalyticsService.php` | Tổng, theo chi nhánh, theo kênh, xu hướng, báo cáo app, doanh thu lập lương |
| `app/Services/KpiCalculator.php`, `PlatformMetrics.php` | Thẻ KPI Báo cáo bán hàng |
| `app/Http/Controllers/Api/PromotionController.php` | Ma trận nguồn đơn × khuyến mãi, drilldown hoá đơn, kiểm tra voucher, `bank_amount` |
| `app/Services/D05AppOrderService.php` | Tiền Shopee/XanhSM từ D05 |
| `app/Services/OrderAllocationService.php` | Nối và phân bổ đơn app ↔ FABI |

Đổi định nghĩa = sửa tất cả nơi liên quan **và** tính lại dữ liệu cũ bằng lệnh tương ứng (chương 11), chạy thử trước, `--commit` sau, rồi `cache:clear`.
