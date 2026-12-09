# Tuyển dụng (BongTraTuyenDung — tuyendung.bongtra.vn)

> Repo `BongTraTuyenDung` · nhánh `main` · commit `05a4200` (merge PR #4, 04-12-2026) · working tree sạch, `HEAD = origin/main` · ngày chốt 08-12-2026

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| Mục đích | Website tuyển dụng công khai: hiển thị tin tuyển dụng do Office (HR) đẩy sang, nhận đơn ứng tuyển + CV, đếm lượt xem/lượt truy cập |
| Người dùng | Ứng viên (ẩn danh); HR dùng Office (BongTraOffice-Website) để đăng tin và nhận ứng viên — **không có trang admin trên TuyenDung** |
| Trạng thái | Prod đang chạy. Domain thực tế **`tuyendung.bongtra.vn`** (`dig` → 103.200.23.120, cùng host cPanel với bongtra.vn/preorder; `curl /up` 200). Tài liệu Office ghi `careers.bongtra.vn` nhưng domain này **không phân giải** (`dig careers.bongtra.vn` rỗng) |
| DB | MySQL trên cPanel: `career_job_posts`, `career_form_options`, `career_job_views`, `career_applications`, `site_visits`, `jobs` |
| Mô hình | Office **đẩy** tin + option (webhook), Office **kéo** đơn ứng tuyển + lượt truy cập (pull mỗi 5 phút — `careers:sync-candidates` theo `BongTraOffice-Website/technical_docs/01-ha-tang-va-van-hanh/05-ket-noi-giua-cac-service.md:119`); TuyenDung **đẩy** lượt xem qua queue job |

## 2. Stack & cấu trúc code

Laravel 12, PHP 8.2, Blade + Vite + JS thuần, Cloudflare Turnstile. 70 file / 6.7k LOC (php 64, js 6); 43 commit; 14 migration; 0 TODO/FIXME.

| File | Dòng | Vai trò |
|---|---|---|
| `app/Http/Controllers/WebhookController.php` | 356 | S2S với Office: sync tin/option, full-sync, pull/mark đơn và lượt truy cập |
| `app/Http/Controllers/CareerApiController.php` | 291 | API cho JS: danh sách tin, chi tiết, ghi lượt xem, option form, **nộp đơn** |
| `app/Http/Middleware/VerifyServiceSignature.php` + `app/Support/S2s/*` | 258 | HMAC theo request (Office #91), chế độ `legacy/dual/hmac` |
| `app/Http/Controllers/CronController.php` | 71 | `queue:work --stop-when-empty` qua URL (hosting không có worker) |
| `app/Http/Middleware/TrackSiteVisit.php` | 86 | Ghi lượt truy cập (IP, UA) |
| `app/Jobs/SyncViewToOffice.php`, `SyncApplicationToOffice.php` | 57 / 107 | Đẩy lượt xem (đang dùng) / đẩy đơn (**không còn được dispatch** — code chết) |
| `resources/views/careers.blade.php`, `resources/js/apply-modal.js`, `job-detail.js` | — | Trang tuyển dụng + modal nộp đơn |

## 3. Danh sách tính năng

| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| Danh sách / chi tiết tin tuyển dụng | Đã có | Ứng viên | `routes/web.php`, `routes/api.php:17-18` |
| Nộp đơn + CV (pdf/doc/docx/jpg/png/heic ≤10MB) | Đã có | Ứng viên | `CareerApiController.php:81-265` |
| Chống spam: Turnstile, throttle 5/phút, 1 đơn/giờ/IP-hoặc-device, 1 đơn/24h/tin/SĐT-email | Đã có | — | `CareerApiController.php:86-125,198-216`, `routes/api.php:21` |
| Đếm lượt xem tin (dedup 30 phút) → đẩy Office qua queue | Đã có | HR | `CareerApiController.php:42-60` |
| Đếm lượt truy cập site → Office kéo | Đã có | HR | `TrackSiteVisit.php`, `WebhookController.php:178-217` |
| Office đẩy tin/option/full-sync, tải ảnh tin về `public/assets/images/jobs` | Đã có | HR | `WebhookController.php:21-130,262-345` |
| Office kéo đơn (kèm CV base64) + mark-synced | Đã có | HR | `WebhookController.php:131-176,219-259` |
| S2S HMAC Office↔TuyenDung (#91) | Đã có, prod `hmac` | — | PR #1–#4; `tests/Feature/ServiceSignatureTest.php` |
| Trang quản trị trên TuyenDung | Không có (cố ý, quản lý tại Office) | — | `routes/web.php` chỉ 2 route |
| Thông báo đồng ý xử lý dữ liệu cá nhân / chính sách bảo mật trên form | **Không có** | Ứng viên | `grep -i "đồng ý\|consent\|bảo mật"` trong `resources/` → 0 |
| Xoá/ẩn danh dữ liệu ứng viên sau khi đồng bộ | **Không có** | — | `routes/console.php` chỉ có `inspire`; không có lệnh purge |

## 4. API & tích hợp

```mermaid
sequenceDiagram
  participant UV as Ứng viên
  participant TD as TuyenDung
  participant CF as Turnstile
  participant OF as Office (Website)
  OF->>TD: POST /api/webhook/sync-post, sync-options, full-sync (HMAC)
  TD->>OF: (tải ảnh tin từ URL Office đưa)
  UV->>TD: POST /api/apply (form + CV)
  TD->>CF: siteverify
  TD->>TD: lưu career_applications + CV vào storage/app/private/cvs
  OF->>TD: GET /api/webhook/pull-applications (HMAC) mỗi 5'
  TD-->>OF: đơn + cv_data base64 (nếu CV ≤ 8MB)
  OF->>TD: POST /api/webhook/mark-synced
  TD->>OF: POST /api/webhook/careers/receive-view (job SyncViewToOffice, chạy qua /api/cron/queue)
```

| Endpoint | Xác thực | Ghi chú |
|---|---|---|
| `GET/POST /api/jobs*`, `/api/options`, `/api/apply` | Công khai + throttle | apply: Turnstile bắt buộc |
| `GET|POST /api/cron/queue` | `CRON_SECRET` qua header **hoặc `?token=`**, `hash_equals`, fail-closed | Token query lộ trong access log (TDG-09) |
| `/api/webhook/*` | `s2s:office` HMAC; mặc định `legacy` nếu thiếu config (`VerifyServiceSignature.php:48`) | `.env.example` đặt `hmac` (PR #3/#4) |

## 5. DB / schema chính

- `career_applications`: họ tên, SĐT, email, **ngày sinh, giới tính, địa chỉ, học vấn, kinh nghiệm, lương mong muốn**, ghi chú, `cv_path`, `cv_original_name`, `ip_address`, `device_id`, `status (pending/synced)`, `remote_id`, `sync_attempts`.
- `career_job_views` (IP, session_hash), `site_visits` (IP, UA) — giữ vô thời hạn sau khi sync.
- 14 migration, dựng sạch được (test chạy trên sqlite :memory:).
- Nguồn sự thật: tin tuyển dụng và ứng viên ở **Office**; TuyenDung là bản sao/hàng đợi — nhưng hiện không xoá dữ liệu sau khi Office đã nhận.

## 6. Lỗi đã biết

Repo không có issue GitHub (`gh issue list` rỗng); 4 PR đều thuộc #91 (Office) và đã merge.

| ID | Mô tả | Mức | Bằng chứng | Issue GH | Trạng thái |
|---|---|---|---|---|---|
| TDG-01 | Form cho phép CV đến 10MB nhưng sync bỏ qua CV > 8MB mà không báo; Office vẫn `mark-synced` → HR nhận ứng viên **không có CV**, file chỉ nằm trên cPanel | P2 | `CareerApiController.php:145` (`max:10240`) vs `WebhookController.php:226-230` (`<= 8MB`) | — | Mở |
| TDG-02 | Dữ liệu cá nhân + CV ứng viên giữ vĩnh viễn trên hosting sau khi đã sync về Office (không purge, không ẩn danh) → nhân đôi bề mặt lộ dữ liệu | P2 | `routes/console.php` (không có lịch); không có lệnh xoá trong `app/Console` | — | Mở |
| TDG-03 | Form không có thông báo/ô đồng ý xử lý dữ liệu cá nhân (yêu cầu theo Nghị định 13/2023) | P2 | `grep` trong `resources/views`, `resources/js` → 0 kết quả | — | Mở |
| TDG-04 | Chặn 1 đơn/giờ theo **IP hoặc device_id**: nhiều ứng viên chung NAT (wifi quán, CGNAT di động, trường học) bị chặn 1 giờ; ngược lại `device_id` do client gửi nên spammer đổi được | P2 | `CareerApiController.php:86-103` | — | Mở |
| TDG-05 | CV `nullable` ở server dù UI bắt buộc (commit `e581a3c`) → gửi API trực tiếp được đơn không CV | P3 | `CareerApiController.php:145` | — | Mở |
| TDG-06 | Gọi Turnstile `siteverify` không đặt timeout; Cloudflare chậm thì request treo tới timeout PHP | P3 | `CareerApiController.php:114-118` | — | Mở |
| TDG-07 | `pull-applications` lấy `status in (pending, failed)` nhưng không có chỗ nào đặt `failed`, không giới hạn `sync_attempts` → đơn lỗi được kéo lại mãi | P3 | `WebhookController.php:136,165-167` | — | Mở |
| TDG-08 | Tải ảnh tin từ URL tuỳ ý vào `public/` không kiểm content-type/kích thước (chỉ Office đã xác thực gọi được) | P3 | `WebhookController.php:262-300` | — | Mở |
| TDG-09 | `CRON_SECRET` nhận qua query string → nằm trong access log/cron log | P3 | `CronController.php:21`, `routes/api.php:23-24` | — | Mở |
| TDG-10 | Tài liệu hệ sinh thái ghi domain `careers.bongtra.vn` (không phân giải); thực tế `tuyendung.bongtra.vn` | P3 | `BongTraOffice-Website/technical_docs/00-tong-quan/01-he-sinh-thai.md:30,72`; `dig` | — | Mở |
| TDG-11 | Code chết `SyncApplicationToOffice` (mô hình push cũ) | P3 | `grep SyncApplicationToOffice` → chỉ trong chính file | — | Mở |
| TDG-12 | Middleware S2S mặc định `legacy` khi thiếu config → endpoint webhook trả 401 `signature_not_enabled` nếu chỉ có HMAC; đã có workaround giữ key cũ khi config cache thiếu `s2s.php` | P3 | `VerifyServiceSignature.php:46-50,62-63`; commit `780931f` | Office #91 | Đã xử lý tạm |

## 7. Phát sinh / workaround / nợ kỹ thuật

- 0 TODO/FIXME. Hosting không có cron/worker → queue chạy qua `GET /api/cron/queue` (`CronController`) và backfill khi có request.
- Workaround `780931f`: giữ key legacy khi server cPanel còn config cache cũ thiếu `s2s.php`.
- Migration đã bị gỡ khỏi workflow deploy (commit `e773fb9`) → migrate prod làm tay.
- README chỉ 1 dòng tiêu đề.
- Nhánh: `main`, `dev` (đồng bộ origin); không có nhánh thừa.

## 8. Bảo mật

| Mục | Đánh giá |
|---|---|
| Upload CV | `file|mimes:pdf,doc,docx,jpg,jpeg,png,heic|max:10240` (mimes kiểm theo nội dung, Laravel chặn đuôi `.php`); lưu disk `local` = `storage/app/private/cvs` với tên băm → **không public** (docroot là `public/`, `/storage/logs/laravel.log` 404) |
| Disk `local` `serve => true` | Chỉ phục vụ qua URL có chữ ký; code không tạo `temporaryUrl` → không lộ |
| Captcha / rate limit | Turnstile kiểm server-side trước validate; throttle 5/phút; khoá 1h/IP; dedup 24h/tin (xem TDG-04) |
| Admin auth | Không có admin trên site; mọi thao tác quản trị qua S2S HMAC từ Office — mô hình gọn |
| S2S | HMAC theo request, `hash_equals`, test vector chung (`tests/Fixtures/s2s-test-vectors.json`) |
| Dữ liệu cá nhân | Không có đồng ý (TDG-03), giữ vĩnh viễn (TDG-02), IP lưu ở 3 bảng |
| Secret | `.env` chưa từng commit (`git log --all -- .env` rỗng) |
| XSS | Nội dung tin render qua JS có hàm `esc()`/`_esc()`; `{!! $s['desc'] !!}` ở `careers.blade.php:222` là mảng tĩnh trong view |

## 9. Test & chất lượng code

- `php artisan test` (sqlite :memory:): **10 passed / 17 assertions**, toàn bộ là `ServiceSignatureTest` (S2S). **Không có test cho `apply`** (validate, spam, upload) và cho `pull-applications`.
- CI không chạy test (workflow chỉ build + FTP).
- Code gọn, controller vừa phải, comment tiếng Việt rõ.

## 10. Deploy / vận hành

- GitHub Actions `deploycPanel.yml`: push `main` → `composer install --no-dev` + build Vite → **FTP thường (port 21)** lên `/`. Lần deploy gần nhất 04-12-2026 (PR #4) thành công.
- Không migrate tự động, không `config:cache` (đã gặp sự cố config cache cũ — `780931f`).
- Cron cPanel gọi `/api/cron/queue`. Không giám sát, không cảnh báo khi Office ngừng kéo đơn (đơn ứng viên nằm `pending` mà không ai biết).

## 11. Đánh giá điểm 1–5

| Tiêu chí | Điểm | Lý do |
|---|---|---|
| Nghiệp vụ | 4 | Đủ luồng đăng tin – nộp đơn – về Office; thiếu đồng ý dữ liệu, lỗi CV > 8MB |
| Kiến trúc | 4 | Tách rõ site công khai / Office, pull model hợp hosting không cron |
| Bảo mật | 3 | CV private, Turnstile, HMAC tốt; thiếu retention/consent, token qua query |
| Chất lượng code | 4 | Gọn, ít nợ |
| Test | 2 | Chỉ test S2S, không test nộp đơn, CI không chạy test |
| Vận hành | 2 | FTP thường, migrate tay, không giám sát hàng đợi |
| **Tổng (TB)** | **3.2** | |

## 12. Đề xuất

| Ưu tiên | Việc | Công (ngày-người) |
|---|---|---|
| 1 | Đồng bộ giới hạn CV (8MB ở cả form và sync, hoặc tăng sync lên 10MB); khi bỏ CV thì trả cờ để Office không mark synced | 0.25 |
| 1 | Thêm checkbox đồng ý + link chính sách xử lý dữ liệu ứng viên (cần nội dung từ HR/pháp chế) | 0.5 |
| 2 | Lệnh purge: xoá CV + ẩn danh PII của đơn đã `synced` sau N ngày; xoá `site_visits`/`career_job_views` đã sync sau 90 ngày; chạy qua `/api/cron/queue` | 0.5–1 |
| 2 | Nới khoá IP (vd 3 đơn/giờ/IP), bỏ `orWhere device_id` hoặc ký device_id phía server; CV bắt buộc ở server | 0.25 |
| 3 | Test Feature cho `apply` (fake Turnstile, upload, spam) + chạy `php artisan test` trong CI trước deploy | 1 |
| 3 | Chuyển deploy sang FTPS/SSH, bỏ `?token=` cho cron, timeout Turnstile, xoá job chết, sửa tài liệu domain | 0.5 |
| 4 | Cảnh báo khi có đơn `pending` > 1 giờ (Office ngừng kéo) | 0.5 |
