# 44 — Ghi nhận sự cố: lộ backup DB và log của bongtra.vn

> Lập ngày 09-12-2026 · Liên quan: BUG-001, BUG-002, BUG-011, BUG-025 trong [30](30-so-dang-ky-loi.md) · Rủi ro R-01, R-02 trong [50](50-rui-ro.md) · Câu hỏi A1, A3 trong [52](52-cau-hoi-mo.md)
> Mọi kiểm tra trên prod chỉ dùng request `HEAD` để đọc mã trạng thái, không tải nội dung file.

## 1. Tóm tắt

- Website **bongtra.vn** (repo `BongTraFnB`, hosting cPanel) phục vụ **thư mục gốc dự án Laravel** thay vì thư mục `public/`. Vì vậy mọi file trong dự án đều mở được bằng URL, trừ khi bị chặn riêng.
- Từ ngày **25-09-2026**, lệnh backup tự động mỗi đêm ghi bản dump 4 DB vào thư mục `backups/` nằm trong thư mục web. Tên file đoán được: `<tên_db>_<YYYY-MM-DD>.sql.gz`, mỗi DB giữ 10 bản.
- File log `storage/logs/laravel.log` cũng công khai. Log có username DB, IP khách, câu SQL và secret do PreOrder gửi sang.
- **Trạng thái sáng 09-12-2026: cả hai lỗ vẫn mở.**

| Đường dẫn (HEAD) | Kết quả 09-12 |
|---|---|
| `/backups/bongtrav_website_2026-12-09.sql.gz` | 200 · ~4,9 MB · tạo 00:00 09-12 (giờ VN) |
| `/backups/bongtrav_website_2026-12-08.sql.gz` | 200 · ~4,9 MB |
| `/storage/logs/laravel.log` | 200 · ~30,6 MB · ghi lần cuối 08:39 09-12 (giờ VN) |
| `/backups/` (liệt kê thư mục) | 403 |

## 2. Dòng thời gian

| Thời điểm | Sự kiện | Bằng chứng |
|---|---|---|
| 06→08-2025 | Dựng site bongtra.vn bằng Laravel (commit "Bong Tra FnB version 1.0" ngày 20-08-2025) | `git log` (BongTraFnB) |
| Không rõ ngày | Thư mục gốc web của bongtra.vn được cấu hình là **gốc dự án**. Một `.htaccess` đặt tay trên server chặn `.env`, `artisan`, `composer.*` và liệt kê thư mục, nhưng **không** chặn `storage/` và `backups/` | Cấu hình hosting, không có trong git. Từ thời điểm này `laravel.log` đã công khai |
| 24-08-2026 | Thêm deploy tự động: đẩy toàn bộ repo lên thư mục gốc FTP (`server-dir: /`) bằng FTP không mã hoá | commit `4b1f1de`; `.github/workflows/deploycPanel.yml` |
| **24-09-2026 15:15** | Thêm chức năng backup tự động `db:backup mysql workshop analyst legacy`, chạy 00:00–02:00 mỗi đêm, ghi vào `base_path('backups')`. Cùng commit thêm `/backups` vào `.gitignore` | commit `d2e5430` "update auto backup"; `app/Console/Commands/DatabaseBackup.php:34`; `app/Console/Kernel.php:22`; GitHub Actions deploy thành công 24-09 15:15 |
| **Đêm 24→25-09-2026** | File backup công khai đầu tiên xuất hiện. Từ đó, ở mọi thời điểm có tới ~40 file dump tải được (4 DB × 10 bản) | Suy ra từ code + lịch chạy |
| 09-11-2026 | Gỡ `laravel.log` khỏi git (PR #6). Log do server tự ghi vẫn công khai | commit `1c24a00` |
| 04-12-2026 | Kiểm tra từ bên ngoài phát hiện `laravel.log` công khai. Chưa phát hiện thư mục `backups/` | ghi chú dự án |
| 08-12-2026 | Review hệ sinh thái phát hiện file backup tải được | BUG-001 |
| 09-12-2026 | Kiểm lại: cả hai lỗ vẫn mở | bảng mục 1 |

**Thời gian phơi nhiễm:**
- File backup: **khoảng 75 ngày** (từ 25-09-2026).
- File log: từ khi site lên cPanel. Chưa xác định chính xác, có thể hơn một năm.

## 3. Nguyên nhân

Sự cố cần **hai điều kiện cùng lúc**:

1. **Thư mục gốc web sai.** Đây là cấu hình hosting, không có trong git, nên không xác định được người thực hiện.
   - GIẢ THUYẾT — cần xác minh: bongtra.vn là **domain chính** của tài khoản cPanel. Domain chính thường cố định vào `public_html`. Các subdomain như `preorder.`, `tuyendung.`, `proposal.` đặt được thư mục gốc là `public/`, và thực tế đang đúng.
2. **Đặt thư mục backup trong thư mục web.** Commit `d2e5430` (24-09-2026) dưới tài khoản git **BongTraFnB**.
   - Đây là tài khoản dùng chung (48 commit từ 22-09 đến 03-12, chủ yếu cho PreOrder/portal).
   - Git chỉ xác định được tài khoản, không xác định được người. Cần đối chiếu nội bộ xem ai làm chức năng backup ngày 24-09.

## 4. Đánh giá tính cố ý

**Không thấy dấu hiệu cố ý. Các bằng chứng đều phù hợp với sơ suất cấu hình:**
- Commit đã thêm `/backups` vào `.gitignore`. Người viết biết không đưa backup lên git, nhưng không lường tới việc web server phục vụ thư mục này. Khi chạy local bằng `php artisan serve`, web chỉ phục vụ `public/`, nên lỗi không lộ ra.
- Comment trong `Kernel.php` giải thích kỹ lý do chọn khung giờ (cron cPanel chạy thưa).
- Server đã có `.htaccess` chặn `.env`: từng có người cố bảo vệ site, chỉ là chưa đủ.
- Commit message bình thường, không che giấu, deploy công khai qua CI.

Để kết luận chắc chắn **có ai đã tải file hay chưa**, kể cả người trong nội bộ, cần **access log của hosting** lọc request vào `/backups/*` và `/storage/logs/*`.

## 5. Dữ liệu có thể đã lộ

| Nguồn | Nội dung (theo code/schema, chưa mở file) |
|---|---|
| Dump `bongtrav_website` (connection `mysql`) | Tài khoản portal + hash mật khẩu, liên hệ/CSAT khách, `site_settings` (có thể chứa URL webhook/key), bài viết, tuyển dụng cũ |
| Dump `legacy` | DB của PreOrder: đơn hàng khách (tên, SĐT, email, địa chỉ), giao dịch SePay — **GIẢ THUYẾT, cần xác minh tên file thật** |
| Dump `workshop`, `analyst` | Dữ liệu workshop và phân tích doanh thu cũ (module accountant) |
| `laravel.log` | Username DB, IP khách, câu SQL, `LOG_ACCESS_APIKEY` (BUG-011, BUG-025) |

## 6. Việc cần làm

| # | Việc | Ai | Khi |
|---|---|---|---|
| 1 | Upload `.htaccess` chặn (`Require all denied`) vào `backups/`, `storage/logs/`, `storage/framework/`, `storage/app/` (cho phép riêng `storage/app/public/`), và thêm `prompts/`, `database/`, `routes/` | Dev có FTP | Ngay |
| 2 | Kiểm `curl -I` các đường dẫn ở mục 1 trả 403; ảnh `/storage/branches/...` vẫn 200 | Dev | Ngay sau bước 1 |
| 3 | Tải các bản backup hiện có về nơi lưu an toàn có mã hoá, rồi xoá khỏi server. Lưu một bản `laravel.log` để điều tra, rồi làm rỗng file trên server | Dev | Hôm nay |
| 4 | Xin hosting access log `/backups/*`, `/storage/logs/*` xa nhất có thể; lọc IP lạ | Người giữ tài khoản hosting | 48 giờ |
| 5 | Đổi mật khẩu 4 DB, bắt đổi mật khẩu tài khoản portal, đổi `LOG_ACCESS_APIKEY` và key trong `site_settings` | Dev + quản trị | 48 giờ |
| 6 | Nếu log cho thấy đã bị tải: quyết định thông báo sự cố dữ liệu cá nhân theo NĐ 13/2023 (thời hạn thông báo ngắn, cần pháp chế xác nhận) | CEO + pháp chế | Ngay khi có log |
| 7 | Sửa code: ghi backup ra ngoài thư mục web, đẩy bản sao offsite; commit các `.htaccess` vào repo; bỏ `Log::info($request->all())` ở `routes/api.php:38-40` | Dev | 1 tuần |
| 8 | Lâu dài: đổi thư mục gốc web sang `public/` (cần quyền cPanel) hoặc dời site sang VPS Docker; chuyển FTPS; đóng cổng MySQL 3306 ra Internet | Tech lead + CEO | 30–90 ngày |

## 7. Đánh giá việc dùng cPanel

Bản thân cPanel không nguy hiểm. Rủi ro đến từ cách dùng hiện tại:

| Vấn đề | Mức |
|---|---|
| Thư mục gốc web của domain chính = gốc dự án | Nghiêm trọng |
| Bốn site và bốn DB chung một tài khoản hosting: một site bị chiếm có thể lan sang các site khác | Cao |
| Deploy FTP không mã hoá (cổng 21) | Cao |
| Cổng MySQL 3306 và đăng nhập cPanel 2083 mở ra Internet | Trung bình |
| Đội dev chỉ có FTP: không đổi được cấu hình, không xem được access log | Cao |
| Backup cùng server, không có bản ngoài | Cao |
