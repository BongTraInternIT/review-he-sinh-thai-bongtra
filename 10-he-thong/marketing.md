# BongTraOffice-Marketing

> Repo `BongTraFnB/BongTraOffice-Marketing` (private) · nhánh đang xem `dev` @ `955f4dc` (04-12-2026) · `origin/main` @ `0787837` hơn `dev` 3 commit nhưng **chỉ là merge commit, nội dung giống hệt** (`git diff HEAD origin/main` rỗng) · ngày chốt 08-12-2026

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| Mục đích | Microservice "Marketing" sau Office: hộp thư tư vấn (gom từ Landing Pre-order và website bongtra.vn), thống kê lượt truy cập, email marketing hàng loạt |
| Người dùng | Nhân viên marketing qua Office Website (`/marketing/*`, UI ở `BongTraOffice-Website/frontend/src/pages/Marketing`); không có frontend riêng |
| Trạng thái | **Prod**, đang chạy (deploy gần nhất 04-12-2026 thành công: `gh run list`) |
| Hạ tầng | VPS-2 (2 vCPU/4 GB, dùng chung với Finance — `docker-compose.yml:8-9`), backend `127.0.0.1:8021`, Postgres 16 `127.0.0.1:5444`, Redis 7 |
| DB | Postgres riêng `bongtra_marketing` (19 bảng) |
| Lịch sử | 34 commit từ 20-08-2026; 6 PR (đều merged), 0 issue |

## 2. Stack & cấu trúc code

Laravel 12 / PHP 8.4 (Dockerfile), chỉ phụ thuộc `laravel/framework` + `tinker` (`backend/composer.json`). 152 file, ~7,6k LOC (php 149).

| Thư mục | Nội dung |
|---|---|
| `backend/app/Core` | Auth SSO (`SsoToken`, `AuthUser`), middleware `client.key`/`auth.sso`, controller health/backup/system/activity-log |
| `backend/app/Http/Middleware/VerifyServiceSignature.php` + `app/Support/S2s/*` | S2S HMAC #91 (inbound từ Office) |
| `backend/app/Modules/Consultation` | Push/pull tin tư vấn |
| `backend/app/Modules/EmailMarketing` | Contact, template, campaign, dispatcher, unsubscribe (≈60 file, phần lớn code) |
| `backend/app/Modules/Traffic`, `Sources` | Pull traffic, cấu hình URL/nhãn nguồn |
| `backend/database/migrations` | 16 migration |
| `docs/` | 10 file tài liệu (kiến trúc, module, vận hành, code review 19-10) — **bị `.gitignore` (`.gitignore:21`), chỉ có ở máy local** |

## 3. Danh sách tính năng

| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| SSO từ Office (đổi token Office → token Marketing 8h) | Đã có | Mọi NV có quyền marketing | `backend/app/Core/Http/Controllers/AuthController.php:15-47` |
| Hộp thư tư vấn: push `/inbound/consultations`, pull mỗi 5' (Proposal + FnB), đọc/chưa đọc/xoá | Đã có | Marketing | `backend/app/Modules/Consultation/routes.php`, `backend/routes/console.php` |
| Thống kê traffic (pull 30', ngày/tháng) | Đã có | Marketing | `backend/app/Modules/Traffic/*` |
| Cấu hình nguồn (nhãn + URL pull) | Đã có | Marketing (quyền traffic.manage ở gateway) | `backend/app/Modules/Sources/routes.php` |
| Email marketing: kho contact (import ≤1000, export), template, upload ảnh, chiến dịch (≤20k người, 2/phút, 100/giờ), gửi thử whitelist | Đã có | Marketing | `backend/app/Modules/EmailMarketing/routes.php`, `docs/modules.md` |
| Opt-in / hủy đăng ký (HMAC token, List-Unsubscribe) | Đã có | Khách qua bongtra.vn | `.../EmailMarketing/Services/UnsubscribeService.php` |
| Giám sát hệ thống + log + activity log cho Office `/admin/dashboard` | Đã có (PR #1, 19-11) | Admin (`system.config`) | `backend/routes/api.php:23-29` |
| Backup DB + storage do Office kéo | Đã có | Hệ thống | `SystemBackupController.php` |
| Đồng bộ nhân sự / employee_code với Office | **Không áp dụng** — Marketing không lưu nhân viên, chỉ đọc claim trong token | — | `grep employee_code` = 0 |
| Tài liệu App Loyalty (`docs/app-loyalty-*.md`) | Chỉ trên tài liệu, lạc chỗ (không thuộc Marketing) | — | `docs/app-loyalty-*.md` |

## 4. API & tích hợp

```mermaid
flowchart LR
  OW[Office Website BFF\nMarketingProxyController] -- "HMAC s2s:office + Bearer SSO" --> MK[Marketing API]
  OW -- "POST /system/backup*" --> MK
  FNB[bongtra.vn] -- "X-Client-Key /inbound/*" --> MK
  PP[PreOrder-Proposal] -- "X-Client-Key /inbound/consultations" --> MK
  MK -- "X-Pull-Key, mỗi 5'" --> FNB
  MK -- "X-Marketing-Pull-Key, 5'/30'" --> PP
  MK -- SMTP --> MAIL[(Mail provider)]
```

| Hướng | Cơ chế | Bằng chứng |
|---|---|---|
| Office → Marketing (mọi route nghiệp vụ) | `s2s:office`: HMAC theo request (timestamp, nonce chống replay bằng `Cache::add`, nhiều secret để xoay vòng), mode `legacy/dual/hmac` | `backend/app/Http/Middleware/VerifyServiceSignature.php`, `backend/app/Support/S2s/ServiceSignatureVerifier.php`, `backend/config/s2s.php` |
| Mode hiện tại | `.env.example` mặc định `hmac` (PR #5/#6, 04-12); `.env` local = hmac; prod: GIẢ THUYẾT là `hmac` (release #91 PR #4 merged 01-12) — cần xác minh trên VPS | `gh pr list` |
| Marketing → Office | **Không có** (không gọi Office; biến `BONGTRA_OFFICE_WEBHOOK_*`, `BONGTRA_OFFICE_SERVICE_KEY` trong `.env.example` là cấu hình chết) | `grep services.bongtra_office` chỉ ra `sso_secret` |
| Đối tác → Marketing | Key tĩnh `X-Client-Key` (hash_equals), throttle 30–60/phút | `ClientKeyMiddleware.php` |
| Marketing → đối tác | Key tĩnh pull key, URL lấy từ DB override hoặc `.env` | `ProposalConsultationClient.php:24-35`, `FnbContactConsultationClient.php:45,100-105` |
| RBAC | Quyền nghiệp vụ **chỉ ở gateway Office** (`PATH_PERMISSIONS`: view = GET, manage = ghi). Marketing chỉ tự kiểm `system.config` cho system/activity-log | `BongTraOffice-Website/backend/app/Http/Controllers/Api/MarketingProxyController.php:16-35,67-78`; `SystemMonitorController.php:23` |

## 5. DB / schema chính

16 migration, 19 bảng: `consultation_requests` (unique `source,external_id`), `traffic_daily_stats` (unique `source,stat_date`), `marketing_source_configs`, `email_contacts` (unique email), `email_templates` (soft delete), `email_assets`, `email_campaigns`, `email_campaign_recipients` (máy trạng thái), `email_unsubscribe_logs`, `email_test_recipients`, `activity_logs` (prune 30 ngày) + bảng mặc định Laravel (`users`, `sessions`, `cache`, `jobs`, `failed_jobs`… — `users`/`password_reset_tokens` không dùng). Có migration sửa dữ liệu `2026_09_26_100000_fix_timestamptz_offset_written_as_utc.php`. Queue/cache = `database` (`.env` local).

## 6. Lỗi đã biết

Phần lớn lấy từ `docs/code-review.md` (19-10, local) và **đã kiểm lại trên code hiện tại (dev = main)**.

| ID | Mô tả | Mức | Bằng chứng | Issue GH | Trạng thái |
|---|---|---|---|---|---|
| MKT-01 | Người có quyền `marketing_traffic.manage` đổi URL nguồn sang host bất kỳ → scheduler gửi **pull key thật** tới host đó + SSRF mạng nội bộ (chỉ validate `url`) | P1 | `backend/app/Modules/Sources/Http/Requests/UpdateSourceConfigRequest.php:22`, `.../Consultation/Services/ProposalConsultationClient.php:24-31`, `FnbContactConsultationClient.php:45,100-105` | — | Mở |
| MKT-02 | Prod chạy `php artisan serve` (1 tiến trình): backup dài (`set_time_limit(1800)`) chặn mọi request + healthcheck | P1 | `backend/Dockerfile:43` | — | Mở (Competency đã chuyển nginx+fpm) |
| MKT-03 | Lỗi gửi bất kỳ (kể cả lỗi render) chứa chuỗi kiểu `does not exist`/`5.1.0` bị coi là bounce vĩnh viễn → **xoá cứng contact** khỏi kho | P2 | `.../EmailMarketing/Services/EmailDeliverabilityChecker.php:16-19`, `RecipientOutcomeRecorder.php:36`, `Jobs/SendCampaignEmailJob.php:58` | — | Mở |
| MKT-04 | `pg_dump` lồng `escapeshellarg` trong `bash -c '…'` → vỡ khi mật khẩu DB có ký tự đặc biệt | P2 | `backend/app/Core/Http/Controllers/SystemBackupController.php:32-39` | — | Mở (phần trả stderr đã sửa, dòng 56-59) |
| MKT-05 | Export kho email gom toàn bộ vào RAM (`->all()`) trong khi container 192 MB | P2 | `.../EmailMarketing/Http/Controllers/EmailContactController.php:46`, `docker-compose.yml:12` | — | Mở |
| MKT-06 | `system/logs` không validate `start_date/end_date` → khoảng ngày lớn quét tới timeout | P3 | `backend/app/Core/Http/Controllers/SystemLogController.php:32-33` | — | Mở |
| MKT-07 | Proposal trả toàn bộ danh sách mỗi lần pull → tin đã xoá ở Marketing có thể xuất hiện lại (GIẢ THUYẾT — cần xác minh phía Proposal) | P3 | `docs/code-review.md` mục 11 | — | Chưa xác minh |
| MKT-08 | N+1 nhãn nguồn trong `ConsultationResource` | P3 | `docs/code-review.md` mục 10 | — | Mở |

## 7. Phát sinh / workaround / nợ kỹ thuật

- TODO/FIXME/HACK: **0** (`grep -rn TODO|FIXME app config routes database resources`).
- `tests` và `/docs` nằm trong `.gitignore` (`.gitignore:21,27`) → tài liệu + review chỉ có trên một máy; repo không có test.
- Biến cấu hình chết: `BONGTRA_OFFICE_WEBHOOK_SECRET/KEY`, `BONGTRA_OFFICE_SERVICE_KEY`, `BONGTRA_OFFICE_URL` trong `backend/.env.example`; bảng `users`/`password_reset_tokens` thừa.
- Mount `.env` 2 chỗ (`/var/www/html/.env` thừa) — `docker-compose.yml`.
- Route `/storage/{path}` phục vụ ảnh email cũ từ volume legacy read-only (workaround di chuyển storage 09-10) — `backend/routes/web.php:14-19`.
- `docs/app-loyalty-*.md` (4 file, ~1k dòng) không liên quan Marketing.
- Nhánh: chỉ `dev`, `main`; không worktree thừa. Working tree có 4 file `.gitignore` trong `backend/storage` bị sửa (chưa commit).

## 8. Bảo mật

| Mục | Đánh giá |
|---|---|
| S2S | Tốt: HMAC + nonce + skew, so sánh `hash_equals`, nhiều secret; mode `hmac` mặc định. Không có test cho verifier ở repo này (Competency có test vector) |
| SSO token | Cùng secret cho token Office và token Marketing; `exp` không bắt buộc (`SsoToken.php:32`); `sso-verify` nhận lại chính token Marketing → tự gia hạn 8h vô hạn (`AuthController.php:27-44`). Giảm rủi ro nhờ chỉ Office gọi được (HMAC) — P2 |
| RBAC | Không có kiểm quyền nghiệp vụ trong service (xoá contact hàng loạt, chiến dịch 20k email, đổi URL nguồn) — hoàn toàn dựa gateway. `GET /email-contacts/export` (toàn bộ email khách) chỉ cần quyền **view** (`MarketingProxyController.php:32-35,76`) — P2 |
| SSRF / lộ key | MKT-01 |
| Unsubscribe | Fallback `APP_KEY` khi thiếu secret riêng (`UnsubscribeService.php:119`); `.env` local đã đặt secret riêng |
| Secret trong git | Không thấy `.env` từng bị commit (`git log --all -- '*.env'` rỗng); `.env.example` không chứa giá trị secret |
| Backup | Endpoint chỉ `s2s:office`, stderr không còn trả ra ngoài |

## 9. Test & chất lượng code

- **0 test trong repo** (thư mục `tests` bị ignore); `phpunit.xml` có cấu hình sqlite in-memory nhưng không có gì để chạy. Chưa chạy lint (không có pint config tùy chỉnh, CI không chạy pint).
- CI (`.github/workflows/main.yml`) chỉ build + deploy, không test/lint.
- Code module hoá rõ (routes + Controller mỏng + FormRequest + Service + Resource), comment tiếng Việt giải thích lý do. Dispatcher email idempotent (`lockForUpdate`, chuyển trạng thái có điều kiện).

## 10. Deploy / vận hành

- Push `main` → build image GHCR → SSH VPS `git reset --hard origin/main` → `compose up` → chờ healthy → `migrate --force` → ghi `.deployed-tag`; lỗi thì **rollback image, không rollback migration** (`.github/workflows/main.yml`).
- Cuối deploy chạy `docker image prune -a --filter until=168h` + `builder prune -a` trên VPS **dùng chung với Finance** — chỉ xoá image không dùng, nhưng mất khả năng rollback nhanh image cũ của Finance > 7 ngày (P3).
- Lịch: `email-campaigns:dispatch` mỗi phút, `consultations:pull` 5', `traffic:pull` 30', `activity-logs:prune` 00:00 (`backend/routes/console.php`).
- Tài nguyên rất sát: backend 0,15 CPU/192 MB, queue 80 MB, DB 160 MB (`docker-compose.yml`); từng OOM với 96 MB (comment dòng 11).
- Backup: Office kéo `pg_dump` + tar storage qua API. Log mount ra `./logs` trên host. Không có giám sát chủ động ngoài dashboard Office.

## 11. Đánh giá điểm 1–5

| Tiêu chí | Điểm | Lý do |
|---|---|---|
| Nghiệp vụ | 4 | Đủ 3 mảng, luồng email chặt chẽ |
| Kiến trúc | 3,5 | Module rõ, nhưng phân quyền chỉ ở gateway, `artisan serve` |
| Bảo mật | 3 | HMAC tốt; SSRF/lộ pull key, SSO tự gia hạn, export PII chỉ cần view |
| Chất lượng code | 3,5 | Sạch, 0 TODO; vài lỗi phân loại lỗi/bộ nhớ |
| Test | 1 | Không có test, CI không kiểm |
| Vận hành | 3 | Deploy tự động + rollback image; tài nguyên sát, docs không nằm trong git |
| **Tổng** | **3,0** | |

## 12. Đề xuất

| Ưu tiên | Việc | Công (ngày-người) |
|---|---|---|
| 1 | Khoá đổi URL nguồn: whitelist host `*.bongtra.vn`/https, chặn IP private, hoặc chỉ admin (MKT-01) | 0,5 |
| 1 | Chuyển `artisan serve` → nginx + php-fpm như Competency (MKT-02) | 0,5–1 |
| 2 | Phân loại bounce chỉ với `TransportException`, đánh dấu `bounced_at` thay vì xoá (MKT-03) | 1 |
| 2 | Kiểm quyền trong service (middleware đọc `permissions` của token) + export cần `marketing_email.manage` (sửa cả gateway) | 1 |
| 2 | SSO: claim `aud`, bắt buộc `exp`, từ chối token Marketing ở `sso-verify` | 0,5 |
| 2 | Bỏ `tests`, `/docs` khỏi `.gitignore`; thêm test S2S (dùng chung test vector Competency) + luồng gửi/unsubscribe; CI chạy phpunit + pint | 2–3 |
| 3 | `pg_dump` qua `Process` argv + `PGPASSWORD` env (MKT-04); stream export (MKT-05); validate ngày log (MKT-06) | 1 |
| 3 | Dọn biến `.env.example` chết, chuyển `docs/app-loyalty-*` sang repo tài liệu Loyalty | 0,25 |
