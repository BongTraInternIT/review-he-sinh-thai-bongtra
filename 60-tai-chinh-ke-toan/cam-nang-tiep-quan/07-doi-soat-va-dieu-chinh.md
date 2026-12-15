# 07 — Đối soát và điều chỉnh

> Dữ liệu từ file không bao giờ hoàn hảo: thu ngân bấm sai, app trừ thêm tiền bồi thường, cửa hàng nộp thiếu tiền mặt… Chương này liệt kê **mọi công cụ** để phát hiện và sửa sai lệch, và nguyên tắc dùng từng công cụ.

## Mục lục

1. [Chọn đúng công cụ](#1-chọn-đúng-công-cụ)
2. [Đối soát doanh thu theo phương thức thanh toán](#2-đối-soát-doanh-thu-theo-phương-thức-thanh-toán)
3. [Chi tiết đơn hàng — sửa đơn](#3-chi-tiết-đơn-hàng--sửa-đơn)
4. [Ghi nhận / điều chỉnh doanh thu](#4-ghi-nhận--điều-chỉnh-doanh-thu)
5. [Điều chỉnh Grab](#5-điều-chỉnh-grab)
6. [Phí marketing ShopeeFood](#6-phí-marketing-shopeefood)
7. [Báo cáo sai lệch](#7-báo-cáo-sai-lệch)
8. [Chức năng cũ: báo cáo đối tác, điều chỉnh ngân hàng](#8-chức-năng-cũ-báo-cáo-đối-tác-điều-chỉnh-ngân-hàng)
9. [Quy trình đối soát tháng gợi ý](#9-quy-trình-đối-soát-tháng-gợi-ý)

---

## 1. Chọn đúng công cụ

| Tình huống | Công cụ | Có đổi dữ liệu gốc `sales_items`? |
|---|---|---|
| Tiền mặt/chuyển khoản ngày X của chi nhánh có khớp tiền cửa hàng nộp không | Đối soát doanh thu (mục 2) | Không |
| Một hoá đơn bị ghi sai số lượng/giá/kênh | Chi tiết đơn hàng — sửa đơn (mục 3) | **Có** (có log) |
| Đơn app chưa nối với hoá đơn FABI | Chi tiết đơn hàng — liên kết (mục 3) | Có (cột liên kết) |
| Cần cộng/trừ một khoản doanh thu có chứng từ, không gắn đúng 1 dòng | Ghi nhận doanh thu (mục 4) | Không, ghi bảng riêng |
| Grab trừ bồi thường / hoàn tiền kháng cáo / bồi thường huỷ | Điều chỉnh Grab (mục 5) | Không |
| Chi phí quảng cáo Shopee tháng | Phí marketing Shopee (mục 6) | Không |
| Thấy một ô số trên báo cáo có vẻ sai, cần người kiểm | Báo cáo sai lệch (mục 7) | Không |

Ưu tiên: **sửa ở nguồn (import lại file đúng) > điều chỉnh có chứng từ > sửa dòng dữ liệu**. Sửa dòng dữ liệu là cách cuối cùng vì làm dữ liệu khác file gốc.

## 2. Đối soát doanh thu theo phương thức thanh toán

Trang `/finance/sales-data` → tab **Đối soát doanh thu**.

**Bảng**: hàng = ngày, nhóm theo chi nhánh; cột = **phương thức thanh toán** (tiền mặt, chuyển khoản, thẻ, Grab…). Cố ý **không** tách theo kênh: tiền mặt của TẠI CHỖ và MANG VỀ vào cùng một két, kế toán đối soát theo két.

```
Số hệ thống (ô) = Σ (Gross − |Giảm giá| − Hoa hồng) của đơn không nội bộ, cùng chi nhánh/ngày/PTTT
```

Thao tác trên mỗi ô:

1. **Bấm số tiền** → danh sách hoá đơn trong ô (drilldown, đã ẩn tên/SĐT khách).
2. **Cửa hàng báo cáo** (`revenue_store_reports`): nhập số cửa hàng báo nộp + ghi chú → hệ thống tính **chênh lệch = hệ thống − cửa hàng báo**. Có modal nhập cho cả ngày (`DateStoreReportModal`).
3. **Xác nhận** (`revenue_reconciliation_checks`): `correct` (đúng) hoặc `incorrect` (sai) — nếu sai bắt buộc có **lý do** và **lỗi thuộc về**: `system` (hệ thống/dữ liệu) hay `store_report` (cửa hàng báo sai). Lưu tên người kiểm và thời điểm. Có thể bỏ xác nhận.

PTTT lấy từ cột PTTT của D05, chuẩn hoá qua **map phương thức thanh toán** ở `/finance/config` (chương 10). Dòng app không có cột PTTT → dùng PTTT mặc định của kênh.

❓ Ai nhập số cửa hàng báo (SM hay kế toán), hạn chót mỗi ngày — chưa có trong code, phải hỏi.

## 3. Chi tiết đơn hàng — sửa đơn

Mở từ Tổng quan doanh số (tìm theo mã đơn — nhận cả mã ngắn app `GF-552`, `3139`, `SPF-7825`). API: `/order-corrections/*`.

| Thao tác | Ghi chú |
|---|---|
| Tìm đơn | Khớp chính xác trước (đơn ưu đãi FBEVENT có thể > 50 dòng), sau đó tìm gần đúng |
| Sửa trường của 1 dòng | Lưu `order_correction_logs` (dữ liệu cũ, mới, ghi chú, người sửa, avatar) |
| Thêm dòng món | Nhân bản các cột ẩn từ dòng mẫu cùng đơn rồi ghi đè trường nhập |
| Xoá dòng | Có log |
| Liên kết đơn app ↔ hoá đơn FABI | Chọn từ danh sách ứng viên |
| Xem lịch sử sửa | `/order-corrections/logs` |

Hiệu ứng dây chuyền (`OrderAllocationService`):
- Sửa **dòng tổng** của đơn app đã liên kết → chia lại tiền xuống các dòng món.
- Sửa **một dòng món** đã liên kết → cộng lại lên dòng tổng.
- Đơn nhân viên/ưu đãi nội bộ: đổi số lượng sẽ tự tính lại tiền theo đơn giá và tỉ lệ giảm.
- Sau mọi thao tác: dựng lại `dish_sales` của đơn và xoá cache dashboard.

Office kiểm thêm quyền: đơn tạo qua "Lập đơn nhân viên uống" chỉ người tạo/người có quyền mới được sửa (`EmployeeDrinkOrderCorrectionGateController`).

⚠️ Đơn đã sửa tay sẽ **bị các lệnh backfill bỏ qua** — tốt (giữ quyết định của người) nhưng cũng nghĩa là nếu quy tắc tính đổi, đơn đó không được tính lại tự động.

## 4. Ghi nhận / điều chỉnh doanh thu

`revenue_notes` — nút "Ghi nhận doanh thu" ở Tổng quan doanh số.

| Trường | Ý nghĩa |
|---|---|
| Chi nhánh, ngày ghi nhận | Bắt buộc |
| Nguồn (kênh) | Tuỳ chọn |
| Khung giờ (`window_start`/`window_end`) | Tuỳ chọn — để trừ/cộng đúng khung giờ ở Lưu lượng khách |
| Mã đơn liên quan | Tuỳ chọn, hệ thống tự lưu mã tham chiếu |
| **Số tiền điều chỉnh** (±) | Bắt buộc |
| Ghi chú, ảnh chứng từ | Nên có |

Hiện ở dòng **"ĐIỀU CHỈNH DOANH THU"**, được cộng vào **Tiền thực về ngân hàng** và **luôn tính vào Doanh thu lập lương**. Không sửa `sales_items`.

## 5. Điều chỉnh Grab

`grab_refunds` — modal "Điều chỉnh Grab". Ba loại:

| Loại | Nghĩa | Tác động Tiền về / Lập lương |
|---|---|---|
| `customer` | Khấu trừ bồi thường cho khách (Grab trừ tiền quán) | Trừ |
| `report` | Hoàn tiền sau khi quán khiếu nại thắng | Cộng |
| `cancel` | Bồi thường đơn huỷ | Cộng |

Nguồn: nhập tay, hoặc tự sinh từ dòng "Điều chỉnh" trong file Grab có danh mục con nhận diện được. ⚠️ Kiểm tra trùng khi vừa có file vừa nhập tay.

## 6. Phí marketing ShopeeFood

File Shopee không có cột chi phí quảng cáo thực, nên kế toán **nhập tay theo tháng** (`shopee_marketing_fees`: kỳ, chi nhánh hoặc toàn chuỗi, số tiền). Bị trừ khỏi Tiền về và khỏi Doanh thu lập lương nguồn SHOPEEFOOD. Quên nhập = doanh thu lập lương Shopee cao hơn thực tế.

## 7. Báo cáo sai lệch

Trên hầu hết ô số của Finance có thể **chuột phải → báo sai lệch** (trừ bản rút gọn của C&B).

| Trường | |
|---|---|
| Trang, ô (field/row key), ngữ cảnh | Tự điền, có nút "Đến phần dữ liệu sai" để mở đúng chỗ |
| Giá trị hệ thống, giá trị đúng | Bắt buộc |
| Mô tả, ảnh | |
| Trạng thái | `pending` → `resolved` (đã xử lý) hoặc `dismissed` (bỏ qua) |

Đây là **hàng đợi công việc** cho người phụ trách Finance — nên xem hằng tuần. Báo cáo không tự sửa số.

## 8. Chức năng cũ: báo cáo đối tác, điều chỉnh ngân hàng

✅ Kiểm 15-12-2026: API `/partner-reports` (upload file báo cáo đối tác → `channel_financial_metrics`) và `/partner-reports/bank-adjustments` (`channel_bank_adjustments`) **vẫn còn**, hàm gọi có trong `financeService.ts` nhưng **không màn hình nào dùng**; `ChannelFinancialService` (tổng hợp từ hai bảng này) cũng không được controller nào gọi. Coi là **code cũ chưa dọn** — đừng dựa vào để giải thích số liệu hiện tại. Nếu muốn xoá, hỏi trước người phụ trách và kiểm dữ liệu trong hai bảng.

## 9. Quy trình đối soát tháng gợi ý

⚠️ Code không quy định ai làm/khi nào; dưới đây là trình tự hợp lý suy ra từ chức năng, cần chốt với kế toán trưởng.

1. Xác nhận đủ batch D05 + Grab cho mọi ngày (chương 03).
2. Không còn batch `pending_groups`/`failed`; không còn dòng "Chưa gán chi nhánh".
3. Đối soát PTTT từng ngày, từng chi nhánh; đánh dấu đúng/sai, ghi lý do.
4. Nhập điều chỉnh Grab theo sao kê Grab; nhập phí marketing Shopee.
5. So tổng tháng với BCBH/pivot kế toán; loại trừ các chênh lệch có chủ đích (chương 04 mục 7).
6. Xử lý hàng đợi Báo cáo sai lệch.
7. Ghi nhận doanh thu cho các khoản cần điều chỉnh, kèm chứng từ.
8. Kiểm Doanh thu lập lương + cấu hình nguồn → bàn giao C&B.
9. Sau mốc chốt, không re-import/backfill tháng đó.
