# 14 — Lộ trình học và nguyên tắc maintain

> Trả lời câu hỏi: **"Tôi cần nắm những kiến thức nào để tiếp quản và maintain được module này?"**

## Mục lục

1. [Bản đồ kiến thức cần có](#1-bản-đồ-kiến-thức-cần-có)
2. [Lộ trình 30 – 60 – 90 ngày](#2-lộ-trình-30--60--90-ngày)
3. [Bài tập tự kiểm tra](#3-bài-tập-tự-kiểm-tra)
4. [Nguyên tắc vàng khi sửa code Finance](#4-nguyên-tắc-vàng-khi-sửa-code-finance)
5. [Nợ kỹ thuật và rủi ro đang mở](#5-nợ-kỹ-thuật-và-rủi-ro-đang-mở)
6. [Câu hỏi phải hỏi người phụ trách](#6-câu-hỏi-phải-hỏi-người-phụ-trách)
7. [Tài liệu tham khảo](#7-tài-liệu-tham-khảo)

---

## 1. Bản đồ kiến thức cần có

### 1.1 Nghiệp vụ (quan trọng hơn code)

| Mức | Kiến thức | Vì sao cần | Học ở |
|---|---|---|---|
| Bắt buộc | Kênh bán, POS, cách app giao đồ ăn thu tiền và trả tiền | Hiểu vì sao cùng đơn có 2 nguồn | Chương 01 |
| Bắt buộc | Gross / Giảm giá / VAT gồm trong giá / NET / Hoa hồng / Tiền về | Mọi con số đều xoay quanh | Chương 01, 04 |
| Bắt buộc | Cấu trúc file D05 và file Grab | Đọc được file gốc khi đối chiếu | Chương 03; mở thử file thật trên local |
| Bắt buộc | Đơn nội bộ, vé xe, voucher, combo | Nguồn của phần lớn tranh cãi số liệu | Chương 04, 06, 09 |
| Bắt buộc | Doanh thu lập lương khác NET thế nào | Ảnh hưởng thu nhập nhân viên | Chương 05 |
| Nên có | Đối soát tiền mặt/chuyển khoản tại cửa hàng | Làm việc với kế toán và SM | Chương 07 |
| Nên có | Chỉ số vận hành: AOV, upsell, traffic, SPLH | Trả lời câu hỏi của ban điều hành | Chương 01, 08 |
| Nên có | Kiến thức FABI (menu, BST, topping, khuyến mãi app) | Hiểu dữ liệu vào | `Loyalty/NghiepVu/fabi-he-thong/KIEN_THUC_FABI.md` |
| Biết thêm | Kế toán cơ bản (doanh thu vs dòng tiền vs lợi nhuận, cut-off kỳ) | Không hứa những gì hệ thống không làm | Chương 01 mục 9; `03-pham-vi-va-khoang-trong-ke-toan.md` |

### 1.2 Kỹ thuật

| Mức | Kiến thức | Áp dụng |
|---|---|---|
| Bắt buộc | Laravel: controller/service, Eloquent + query builder, migration, queue job, scheduler, artisan command, cache | Toàn bộ backend |
| Bắt buộc | PostgreSQL: GROUP BY, SUM có điều kiện (`CASE WHEN`), JOIN, `ILIKE`, jsonb, index, đọc `EXPLAIN` | Báo cáo tổng hợp trên bảng lớn |
| Bắt buộc | Redis cache + queue, hiểu "cache cũ" | Sự cố "chưa thấy số mới" |
| Bắt buộc | Đọc Excel/CSV bằng PHP (SimpleXLSX, PhpSpreadsheet), dò header tiếng Việt, xử lý số dạng chuỗi | Parser |
| Bắt buộc | Docker compose, log container | Vận hành queue/scheduler |
| Nên có | React + TypeScript (context, hooks, axios), cấu trúc `pages/Finance` | Sửa giao diện |
| Nên có | Mô hình BFF/proxy, SSO, HMAC S2S, RBAC của Office | Phân quyền, tích hợp |
| Nên có | GitHub Actions, GHCR, quy trình nhánh `dev` → `main` | Deploy |
| Biết thêm | Node + Playwright | grab-fetcher |
| Biết thêm | n8n | Tự động D05 |

### 1.3 "Năm file phải hiểu thuộc lòng"

1. `backend/app/Services/CleanDataService.php` — mọi con số sinh ra ở đây.
2. `backend/app/Support/FilterHelper.php` — chống cộng trùng, định nghĩa kênh, NET.
3. `backend/app/Jobs/ProcessSalesFileJob.php` — pipeline import.
4. `backend/app/Services/SalesAnalyticsService.php` — tổng hợp, lập lương, kênh app.
5. `BongTraOffice-Website/prompts/FEATURES/finance.md` — lý do của từng quyết định.

## 2. Lộ trình 30 – 60 – 90 ngày

### Tuần 1–2: Hiểu nghiệp vụ, chỉ đọc

- Đọc chương 01 → 05 của bộ này.
- Dựng local (`local-dev/up.sh`, nạp DB bản sao prod), đăng nhập Office, đi qua từng trang Tài chính.
- Mở một file D05 và một file Grab thật, tìm một đơn Grab xuất hiện ở cả hai.
- Ngồi cùng kế toán một buổi đối soát ngày; ghi lại họ so cột nào với cột nào.

### Tuần 3–4: Theo dõi vận hành

- Tự làm checklist hằng ngày (chương 12) trên production (chỉ xem).
- Tính tay NET của 5 hoá đơn (1 tại chỗ, 1 mang về có phiếu GG, 1 Grab, 1 nội bộ, 1 vé xe) và so với hệ thống.
- Đọc 3 file "thuộc lòng" đầu tiên.

### Tháng 2: Sửa lỗi nhỏ

- Nhận các báo cáo sai lệch, tự chẩn đoán theo chương 13.
- Sửa lỗi giao diện / hiển thị nhỏ; viết unit test cho một hàm tính tiền.
- Tham gia một lần chốt tháng cùng kế toán.

### Tháng 3: Làm tính năng

- Làm một tính năng nhỏ trọn vòng (spec → chốt → code → đối chiếu dữ liệu tháng thật → docs → PR).
- Tự viết changelog vào `prompts/FEATURES/finance.md` theo đúng mẫu.
- Lập danh sách câu hỏi mở (mục 6) đã có câu trả lời, cập nhật vào tài liệu.

## 3. Bài tập tự kiểm tra

Trả lời được hết các câu này là đã nắm module:

1. Vì sao cùng một đơn Grab có hai loại dòng trong `sales_items`, và báo cáo tiền lấy dòng nào?
2. NET khác Tiền thực về ngân hàng ở những khoản nào? Vì sao Tiền về tính từ "gồm VAT"?
3. Tại sao Finance lấy cột "Thuế" của IPOS cho đơn tại quầy thay vì tự tính?
4. Đơn có mã `FB2XE` thì NET Finance khác IPOS bao nhiêu và vì sao?
5. Tick "Nội bộ" cho một chương trình thì chuyện gì xảy ra với dữ liệu tháng trước?
6. Import file Shopee tháng 11 sau khi D05 tháng 11 đã vào thì kết quả ra sao?
7. Xoá batch D05 của ngày 10/12 thì mất những gì?
8. Doanh thu lập lương nguồn TẠI CHỖ có trừ VAT không? Nguồn GRAB có trừ hoa hồng không?
9. Ai không được thấy nguồn doanh thu trong Doanh thu lập lương, và chặn ở đâu?
10. Vì sao NET ở Lưu lượng khách nhỏ hơn Tổng quan doanh số?
11. Mở chi nhánh mới cần cấu hình những gì ở Finance?
12. Khi viết một truy vấn doanh thu mới, hàm nào bắt buộc phải dùng?

(Đáp án nằm trong các chương 03–11.)

## 4. Nguyên tắc vàng khi sửa code Finance

1. **Đọc changelog trước.** `prompts/FEATURES/finance.md` ghi lý do mọi quy tắc; nhiều "lỗi" bạn định sửa là quyết định đã chốt.
2. **Con số mục tiêu trước, code sau.** Yêu cầu người đề nghị đưa ô số cụ thể trong file kế toán; đối chiếu một tháng dữ liệu thật trước và sau khi sửa.
3. **Mọi truy vấn tiền đi qua `FilterHelper::scopeChannelSource()` / `onlyPlatformSource()`**; số ly dùng `dish_sales` hoặc `scopeChannelSourceForDishQuantity()`.
4. **Sửa một nơi, kiểm năm nơi** (chương 04 mục 6) và Doanh thu lập lương.
5. **Dữ liệu cũ**: đổi công thức lúc import thì cần lệnh backfill — chạy thử, `--commit`, bỏ qua đơn sửa tay, khoá tháng đã chốt, rồi `cache:clear`. Cache có phiên bản thì tăng phiên bản.
6. **Thông tin khách**: không `select('*')`, không trả SĐT/tên khách ra API mới.
7. **Hiệu năng**: bảng `sales_items` lớn, VPS 2 core — lọc bằng cột có index (`platform_channel`, `order_date`, `branch_code`), tránh `ILIKE '%…%'` trên bảng lớn, tổng hợp trong Postgres thay vì kéo dòng về PHP.
8. **Hợp đồng API với Office**: thay đổi → deploy Finance trước; giữ tương thích ngược (Office cũ vẫn chạy).
9. **Không push `main`** khi chưa được yêu cầu — `main` tự deploy production. Nhánh từ `dev`, một commit cho mỗi việc nhỏ, chạy thử local trước khi commit.
10. **Cập nhật tài liệu** cùng lúc với code: changelog `finance.md` + chương liên quan trong bộ này.

## 5. Nợ kỹ thuật và rủi ro đang mở

| # | Vấn đề | Mức | Ghi chú |
|---|---|---|---|
| 1 | Unit test cho phần tính tiền mỏng; đối chiếu chủ yếu bằng tay theo tháng | Cao | Nên có bộ test hồi quy với vài hoá đơn mẫu mỗi kênh |
| 2 | Luật khuyến mãi không có phiên bản theo ngày (PROMO-02) | Trung bình | |
| 3 | Xoá Program/Campaign làm mất tên lịch sử (PROMO-01) | Cao | Nên chuyển sang lưu trữ thay vì xoá |
| 4 | Nhật ký thao tác chỉ giữ 30 ngày (PROMO-06) | Trung bình | Không đủ cho kiểm tra cuối quý/năm |
| 5 | Đổi cờ nội bộ cập nhật cả tháng đã chốt lương | Cao | Nên chặn tháng đã khoá |
| 6 | Code cũ chưa dọn: partner reports, channel financial metrics, bank adjustments | Thấp | |
| 7 | n8n D05 không nằm trong repo, không có cảnh báo rõ ràng khi thiếu file | Cao | |
| 8 | grab-fetcher phụ thuộc giao diện Grab Merchant + tài khoản người | Trung bình | |
| 9 | Kênh app mới phải sửa code ở nhiều nơi | Thấp (hiếm) | |
| 10 | Không có cơ chế "khoá kỳ" chung cho doanh thu (chỉ khoá cứng tháng 06/2026 trong một lệnh) | Cao | Đề xuất bảng khoá kỳ, chặn import/sửa/backfill kỳ đã khoá |
| 11 | Một số tài liệu kỹ thuật cũ đã lỗi thời (xem README bộ này) | Thấp | Đã ghi chú |

## 6. Câu hỏi phải hỏi người phụ trách

| # | Câu hỏi | Hỏi ai (gợi ý) |
|---|---|---|
| 1 | Ai chịu trách nhiệm import và duyệt `pending_groups` hằng ngày? Hạn chót? | Kế toán trưởng |
| 2 | Workflow n8n D05 ở đâu, ai quản lý, cảnh báo gửi ai khi lỗi? | Tech lead (Kiệt) |
| 3 | Tài khoản Grab Merchant dùng cho grab-fetcher thuộc ai, quy trình đổi mật khẩu? | Tech lead / Kế toán |
| 4 | Số Finance nào là số chính thức cho ban điều hành / cho kế toán? Ngày chốt tháng? | Kế toán trưởng / CEO |
| 5 | Ai duyệt cấu hình nguồn đơn và target lập lương mỗi tháng? | Ban điều hành / C&B |
| 6 | Quy trình đối soát PTTT: ai nhập số cửa hàng báo, khi nào? | Kế toán / Operations |
| 7 | Ai được đổi cờ Nội bộ của chương trình? Có cần phê duyệt? | Kế toán trưởng |
| 8 | Sổ cái, công nợ, hoá đơn, đối chiếu ngân hàng làm bằng công cụ nào? | Kế toán trưởng |
| 9 | Pre-order có đưa vào Finance không, bằng cách nào? | Operations |
| 10 | Đơn nội bộ: cửa hàng còn bấm trên POS hay chỉ đặt qua app? | Operations |
| 11 | Chính sách lưu file nguồn (D05, Grab) để làm chứng từ? | Kế toán trưởng |
| 12 | Thuế suất VAT áp dụng từ 2027? | Kế toán trưởng |

Khi có câu trả lời, ghi vào chương liên quan kèm ngày và người xác nhận.

## 7. Tài liệu tham khảo

| Tài liệu | Nội dung |
|---|---|
| `docs/business/30-finance/01-…`, `03-…` | Tài liệu nghiệp vụ gốc (ngắn) |
| `docs/business/10-import/01-doanh-thu-finance.md`, `05-ma-uu-dai.md` | Import doanh thu, mã ưu đãi |
| `docs/business/11-dong-bo/02-finance-n8n-va-splh.md` | Đồng bộ n8n, SPLH, eVoucher |
| `docs/business/20-office/05-uu-dai-noi-bo-va-splh.md` | Ưu đãi nội bộ, SPLH |
| `docs/business/99-cau-hoi-mo.md` | Câu hỏi mở toàn hệ thống |
| `BongTraOffice-Website/technical_docs/service-Finance/` | Tài liệu kỹ thuật Finance |
| `BongTraOffice-Website/prompts/FEATURES/finance.md` | Changelog chi tiết |
| `review-he-sinh-thai-bongtra-08-12-2026/60-tai-chinh-ke-toan/` | Review khuyến mãi + đo lường |
| `BongTraOffice-Finance/grab-fetcher/README.md` | Vận hành grab-fetcher |
| `Loyalty/NghiepVu/fabi-he-thong/KIEN_THUC_FABI.md` | Kiến thức FABI |
| `local-dev/README.md` | Môi trường local |
