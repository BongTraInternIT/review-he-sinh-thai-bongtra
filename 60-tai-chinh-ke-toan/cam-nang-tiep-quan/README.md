# Cẩm nang tiếp quản module Tài chính – Kế toán (Finance) — Bông Trà

> **Viết ngày:** 15-12-2026 · **Dành cho:** người mới tiếp quản module, chưa có nền tảng ngành F&B và kế toán.
> **Phạm vi:** toàn bộ nhóm trang `/finance/*` trên Office **trừ phần "Chuyển đổi đo lường" (Measurement)**. Phần đó đã có bộ tài liệu riêng ở `review-he-sinh-thai-bongtra-08-12-2026/60-tai-chinh-ke-toan/chuyen-doi-do-luong/`.
> **Nguồn:** đối chiếu trực tiếp code `BongTraOffice-Finance` (nhánh `main` mới nhất `8649a3d`), `BongTraOffice-Website` (frontend + proxy), changelog `BongTraOffice-Website/prompts/FEATURES/finance.md` và các tài liệu cũ trong workspace.

---

## Đọc theo thứ tự nào?

Bộ tài liệu đi từ **kiến thức nền**, qua **nghiệp vụ**, rồi tới **kỹ thuật và vận hành**. Nếu bạn chưa biết gì, hãy đọc lần lượt từ 01. Mỗi chương đều có ví dụ bằng con số.

| # | Chương | Đọc để hiểu | Thời gian |
|---|---|---|---|
| 01 | [Kiến thức nền F&B và kế toán](01-kien-thuc-nen-fnb-va-ke-toan.md) | Một chuỗi trà sữa bán hàng, thu tiền và tính doanh thu như thế nào; Gross, NET, VAT, hoa hồng, voucher là gì | 60 phút |
| 02 | [Bản đồ module Tài chính](02-ban-do-module.md) | Module có những trang nào, ai dùng, dữ liệu chạy từ đâu tới đâu | 30 phút |
| 03 | [Nguồn dữ liệu và import](03-nguon-du-lieu-va-import.md) | File D05, Grab, ShopeeFood, XanhSM; batch; chống trùng; tự động hoá | 60 phút |
| 04 | [Quy tắc tính tiền](04-quy-tac-tinh-tien.md) | Công thức chính xác của từng con số, ví dụ tính tay từng kênh | 90 phút — **quan trọng nhất** |
| 05 | [Doanh thu lập lương, target, upsell](05-doanh-thu-lap-luong-target-upsell.md) | Con số dùng để xét thưởng cửa hàng, khác NET ở đâu | 45 phút |
| 06 | [Chương trình khuyến mãi](06-chuong-trinh-khuyen-mai.md) | Program, Campaign, kiểm tra chênh lệch voucher, cờ nội bộ | 45 phút |
| 07 | [Đối soát và điều chỉnh](07-doi-soat-va-dieu-chinh.md) | Đối soát tiền theo PTTT, sửa đơn, ghi nhận doanh thu, điều chỉnh Grab, báo cáo sai lệch | 60 phút |
| 08 | [Các trang báo cáo](08-cac-trang-bao-cao.md) | Tổng quan doanh số, Báo cáo bán hàng, Lưu lượng khách, Dữ liệu hoá đơn | 45 phút |
| 09 | [Đơn nội bộ và ưu đãi nhân viên](09-don-noi-bo-va-uu-dai-nhan-vien.md) | Vì sao có "đơn nội bộ", ly test, eVoucher | 30 phút |
| 10 | [Cấu hình dữ liệu báo cáo](10-cau-hinh-du-lieu-bao-cao.md) | Kênh bán, PTTT, nhóm sản phẩm, map chi nhánh, VAT, target | 30 phút |
| 11 | [Kỹ thuật, tích hợp, phân quyền](11-ky-thuat-tich-hop-phan-quyen.md) | Kiến trúc, bảng dữ liệu, container, lịch chạy, lệnh, cache, RBAC, deploy | 60 phút |
| 12 | [Lịch vận hành và checklist](12-lich-van-hanh-va-checklist.md) | Việc hằng ngày / tuần / tháng / khi mở chương trình | 20 phút |
| 13 | [Xử lý sự cố](13-xu-ly-su-co.md) | Triệu chứng → nguyên nhân → cách xử lý an toàn | 30 phút |
| 14 | [Lộ trình học và nguyên tắc maintain](14-lo-trinh-hoc-va-nguyen-tac-maintain.md) | Cần biết gì, học theo thứ tự nào, luật vàng khi sửa code, câu hỏi phải hỏi người phụ trách | 30 phút |

## Một câu tóm tắt module

> **Finance của Bông Trà là hệ thống "phân tích doanh thu bán hàng quản trị"**: nó gom file bán hàng từ máy POS (FABI/IPOS) và các app giao đồ ăn (GrabFood, ShopeeFood, Xanh SM), làm sạch, chống cộng trùng, tính ra Gross/Giảm giá/VAT/NET/Hoa hồng/Tiền về ngân hàng theo **một bộ quy tắc đã chốt với kế toán**, rồi phục vụ báo cáo doanh số, doanh thu lập lương (xét thưởng), khuyến mãi, lưu lượng khách và SPLH.
>
> Nó **không phải** phần mềm kế toán đầy đủ: không có sổ cái Nợ/Có, công nợ, hoá đơn đầu vào, báo cáo tài chính theo chuẩn mực. Xem `docs/business/30-finance/03-pham-vi-va-khoang-trong-ke-toan.md` (trong workspace BongTra).

## Ký hiệu dùng trong tài liệu

| Ký hiệu | Nghĩa |
|---|---|
| ✅ | Đã kiểm chứng trong code tại ngày viết |
| ⚠️ | Suy luận hợp lý hoặc điểm dễ sai, cần để ý |
| ❓ | Code không trả lời được, phải hỏi người phụ trách nghiệp vụ |
| 🔧 | Ghi chú kỹ thuật cho người maintain |
| `abc` | Tên bảng, cột, hàm, lệnh hoặc đường dẫn code |

Các con số trong ví dụ là **số minh hoạ**, không phải dữ liệu thật của công ty.

## Những điểm tài liệu cũ đã lỗi thời (cập nhật 15-12-2026)

Tài liệu trước đây trong `docs/business/30-finance/` và `BongTraOffice-Website/technical_docs/service-Finance/` vẫn đúng ở phần lớn ý chính, nhưng các điểm sau **đã thay đổi**:

| Tài liệu cũ nói | Thực tế trong code hiện tại |
|---|---|
| Phải upload file riêng ShopeeFood và XanhSM để có tiền 2 kênh này | Từ **05-11-2026**, import D05 tự sinh luôn dòng tiền ShopeeFood + XanhSM (`D05AppOrderService`). File app vẫn nhập được nhưng đơn đã có tiền từ D05 bị bỏ qua. Xem chương 03. |
| File Grab do người tải lên | Có công cụ **`grab-fetcher`** tự tải file Grab ngày hôm qua lúc **08:15** hằng ngày và import qua `POST /api/automation/imports/grabfood`. Upload tay vẫn dùng được. |
| Lệnh `sales:backfill-ipos-vat`, `sales:backfill-platform-refs` | **Không còn** trong `app/Console/Commands`. Danh sách lệnh hiện có ở chương 11. |
| Website gọi Finance bằng `api.key` | Route server-to-server (`/system/backup`, `/splh/*`) giờ dùng middleware **`s2s:office`** (ký HMAC, issue #91). |
| Chưa nói tới | Bảng thuế suất VAT theo ngày (`vat_rates`), map phương thức thanh toán, cấu hình nguồn đơn cho doanh thu lập lương, công thức upsell, cấu hình combo cho Lưu lượng khách, API cho Loyalty, kiểm tra lượt tích điểm, ly test. Tất cả có trong bộ này. |
