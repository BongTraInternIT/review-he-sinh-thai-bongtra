# 30 — Sổ đăng ký lỗi

> Ngày chốt dữ liệu: 08-12-2026 · Thang mức độ: xem [README](README.md#thang-mức-độ) · Nguồn: review từng hệ thống ([10-he-thong/](10-he-thong/)) + phát hiện cũ còn mở ([32](32-doi-chieu-review-cu.md)).

Cột **ID gốc** giữ mã tạm của từng file hệ thống (WEB-, FIN-, MKT-, CMP-, UNI-, LCU-, LMC-, LWS-, BSP-, FNB-, PRE-, TDG-, SEC-, OPS-) và mã của review cũ (AUD-, O-, V-, N-, BUG-, PO-, MEA-, P-/L-, Q-, R-) để tra ngược. Các phát hiện trùng nhau giữa nhiều nguồn đã được **gộp vào một dòng**.

Trạng thái “**cần xác minh**” = code đã xác nhận lỗi, nhưng mức độ thực tế phụ thuộc cấu hình prod mà review (chỉ đọc) không xem được.

## Thống kê

| Mức | Số lỗi |
|---|---|
| P0 Nghiêm trọng | 9 |
| P1 Cao | 52 |
| P2 Trung bình | 73 |
| P3 Thấp | 32 |
| **Tổng** | **166** |

## P0 Nghiêm trọng

| ID | Hệ thống | Mô tả | Bằng chứng | Issue GH | Trạng thái | ID gốc |
|---|---|---|---|---|---|---|
| **BUG-001** | FnB (bongtra.vn) | **Bản backup DB của FnB tải được công khai** qua `https://bongtra.vn/backups/<tên_db>_<YYYY-MM-DD>.sql.gz`. Lệnh `db:backup` ghi vào `base_path('backups')` = thư mục gốc Laravel, mà docroot của bongtra.vn là gốc Laravel. Tên file đoán được (tên DB + ngày). Chạy lại mỗi đêm, giữ 10 bản cho mỗi DB (`mysql workshop analyst legacy`). | `BongTraFnB/app/Console/Commands/DatabaseBackup.php:19-24,33,52` (origin/main) · `BongTraFnB/app/Console/Kernel.php:22` · lệnh HEAD-only ngày 08-12: `curl -I https://bongtra.vn/backups/bongtrav_website_2026-12-08.sql.gz` → **200 application/x-gzip, content-length 4.886.414, last-modified 07-12 17:00 GMT**; bản ngày 07-12 cũng 200; `/backups/` → 403 (chỉ chặn liệt kê thư mục) | chưa có | Mở — **xác nhận bằng HEAD 08-12** (gộp FNB-02) | SEC-01 (FNB-02) |
| **BUG-002** | FnB | Docroot = gốc Laravel; repo không có `.htaccess` gốc; `.htaccess` thủ công trên server không chặn `storage/` → `laravel.log` công khai (gộp SEC-02: ngày 08-12 file ~30 MB vẫn trả 200) | `git ls-files` chỉ có `public/.htaccess`; `.github/workflows/deploycPanel.yml` (`server-dir: /`); kiểm hộp đen 04-12 | Không có issue trên repo FnB | Mở | FNB-01 (SEC-02) |
| **BUG-003** | PreOrder | Tra cứu `query=a` trả toàn bộ đơn + PII (`phone LIKE '%%'`) | BongTraPreOrder/app/Http/Controllers/SearchController.php:31-38 | — | Mở | PRE-01 (PO-01) |
| **BUG-004** | PreOrder | `POST /orders/cancel/{code}?delete=1` xoá cả đơn đã paid, không kiểm chủ đơn | BongTraPreOrder/app/Http/Controllers/CheckoutController.php:537-571 | — | Mở | PRE-02 (PO-02) |
| **BUG-005** | PreOrder | Tiền về sau expires_at bị bỏ qua; cron xoá đơn, lệnh artisan xoá cả sepay_transactions → khách mất tiền mất đơn | CheckoutController.php:651-654; app/Console/Commands/PurgeExpiredOrders.php:37-38 | — | Mở | PRE-03 (PO-03) |
| **BUG-006** | Office Website | `?employee_code=` xác thực file mặc định bật → đoán mã NV (số tăng dần) là mở được CV, hợp đồng, minh chứng chấm công, tệp Công đoàn, /storage/* dưới danh nghĩa NV đó; 600 req/phút/IP — *Mức: P0 (nếu env prod chưa tắt — cần xác minh)* | `backend/app/Support/FileRequestAuth.php:36-45`; `backend/config/filesystems.php:32` (origin/main giống); `backend/routes/api.php:184-220` | #140 (chưa tick) | Mở | WEB-01 (AUD-SEC-003 / O-02 / O-21; liên quan UNI-01) |
| **BUG-007** | Office Website | `GET /api/settings` trả token Google Drive (nơi chứa backup không mã hoá của mọi DB) cho mọi nhân viên đã đăng nhập | `BongTraOffice-Website/backend/routes/api.php:921` (không `permission:`); `SystemSettingController.php:11-24` (origin/main) | — | Mở (review 11-11, chưa sửa) | AUD-SEC-002 / O-01 |
| **BUG-008** | Office + Finance | Người chỉ có quyền **xem** Finance sửa/xoá được `sales_items`, ghi đè cột tuỳ ý, không kiểm chi nhánh | `BongTraOffice-Website/backend/routes/api.php:288-290`; `EmployeeDrinkOrderCorrectionGateController.php:18-21,112`; `BongTraOffice-Finance/backend/app/Http/Controllers/Api/OrderCorrectionController.php:53,75` | — | Mở (review 11-11, chưa sửa) | AUD-SEC-001 |
| **BUG-009** | Loyalty Customer | `OTP_FIXED_CODE` cho mọi SĐT dùng chung 1 mã, cả khi `APP_ENV=production` (chỉ log warning); chưa có OTP thật → nhiều khả năng đang bật trên prod (không kiểm được .env prod) — *Mức: P0 nếu bật trên prod (P1 về code)* | `Loyalty/BongTraLoyalty-Customer/backend/app/Services/Auth/OtpService.php:28,148-166`; `backend/config/loyalty.php:36-37`; commit `8f7c53d6`; `Loyalty/docs/production-audit/18-issue-register.md:8` | BongTraInternIT/BongTraLoyalty#247 | Mở — GIẢ THUYẾT trạng thái prod, cần xác minh | LCU-01 (N-04) |

## P1 Cao

| ID | Hệ thống | Mô tả | Bằng chứng | Issue GH | Trạng thái | ID gốc |
|---|---|---|---|---|---|---|
| **BUG-010** | FnB | Accountant: bỏ role, comment `permission:`, comment `deny` trong `EnsureBranchAccess` → mọi user portal xem/xoá dữ liệu doanh thu mọi chi nhánh | `routes/web.php:295-310`; `app/Http/Middleware/EnsureBranchAccess.php` | — | Mở | FNB-03 |
| **BUG-011** | FnB | `/api/log-preorder-connection` log `$request->all()` gồm `secret` → lộ qua FNB-01; dùng `env()` trong route | `routes/api.php:38-40` (cả `origin/main`) | — | Mở | FNB-04 (V-32) |
| **BUG-012** | FnB | `/portal/login` không throttle/khoá | `routes/web.php:131`; `app/Http/Controllers/Portal/LoginController.php:26` | — | Mở | FNB-05 (V-31) |
| **BUG-013** | FnB | Campaign Wondertea Land (10/12) chưa commit; nhánh lùi 5 commit, `routes/web.php` đổi cả 2 phía | `git status`; `git rev-list --left-right --count HEAD...origin/main` = 0 5 | — | Mở | FNB-06 |
| **BUG-014** | FnB, PreOrder, Proposal, TuyenDung | Deploy cPanel bằng **FTP không mã hoá** (port 21): mật khẩu FTP + mã nguồn đi dạng rõ | `deploycPanel.yml` (FnB:56, PreOrder:65, Proposal:71, TuyenDung:59) | Office #159 | Mở | SEC-04 / V-30 / N-03 |
| **BUG-015** | FnB, PreOrder, Proposal, TuyenDung | 4 DB MariaDB trên cPanel không nằm trong luồng backup Office; PreOrder (đơn + giao dịch SePay) không có backup trong app — phụ thuộc hosting (**GIẢ THUYẾT** về backup của nhà cung cấp) | `local-dev/README.md`; `BongTraOffice-Website/backend/config/backup_services.php` (chỉ 6 dịch vụ Postgres) | — | Mở | DATA-MARIADB |
| **BUG-016** | PreOrder | Không lọc transferType: tiền chuyển ra có mã đơn cũng ghi paid | CheckoutController.php:605-657 | — | Mở | PRE-04 (PO-04) |
| **BUG-017** | PreOrder | `/order/check-email` trả hồ sơ khách cho phiên lạ | app/Http/Controllers/UserController.php:14-29 | — | Mở | PRE-05 (PO-05) |
| **BUG-018** | PreOrder | main bị force-push 08-12 09:33 (4b40a84→e555488) sau merge PR #2; deploy chạy 2 lần → prod quay về bản 20/10; dev/main phân kỳ | `gh api repos/BongTraFnB/BongTraPreOrder/activity`; `gh run list`; `curl https://preorder.bongtra.vn/` title đợt 20/10 | PR #2 | Mở | PRE-21 |
| **BUG-019** | PreOrder | Gate admin fail-open (`env()` rỗng + thiếu token → cho qua, token qua query) cho `/api/config`, upload-image | `BongTraPreOrder/app/Http/Controllers/ConfigController.php:638-647` | — | Mở (review 28-11 xếp P0) | PRE-06 / PO-06 |
| **BUG-020** | PreOrder | `/admin/orders/resend-paid-mails` và `/crons/execute-jobs` không xác thực | `BongTraPreOrder/routes/web.php:71-79` | — | Mở | PRE-07 / PO-07 / BUG-12 |
| **BUG-021** | PreOrder | PIN nội bộ không throttle (dò được) | `BongTraPreOrder/app/Http/Controllers/InternalAccessController.php:21-36` | — | Mở | PRE-08 |
| **BUG-022** | PreOrder | Webhook SePay fail-open khi `env()` rỗng, so bằng `!==`, nhận token qua query, log đuôi token — P0 nếu prod chạy `config:cache` làm env() rỗng (**cần xác minh**) | `BongTraPreOrder/app/Http/Controllers/CheckoutController.php:577-596`; `app/Http/Middleware/SepayWebhook.php:16-24` | — | Mở | PRE-09 / BUG-01/13 |
| **BUG-023** | PreOrder | Nuốt lỗi khi trừ kho sau khi đã thanh toán → bán vượt số lượng | `BongTraPreOrder/app/Http/Controllers/CheckoutController.php:699-701` | — | Mở | BUG-07 |
| **BUG-024** | PreOrder | Xoá user theo email sau khi thanh toán (cần xác nhận nghiệp vụ) | `CheckoutController.php:562,711,1575` | — | Mở | BUG-05 |
| **BUG-025** | PreOrder ↔ FnB | PreOrder gửi `LOG_ACCESS_APIKEY` trong body sang bongtra.vn; FnB ghi `$request->all()` vào `laravel.log` (file công khai) — đồng bộ, timeout 5s mỗi lần mở trang | `BongTraPreOrder/app/Http/Controllers/Client/ClientController.php:20-27`; `BongTraFnB/routes/api.php:38-40` | — | Mở | PRE-24 |
| **BUG-026** | Office Website | Sanctum token đầy đủ qua `?token=` (TokenToHeader + FileRequestAuth) → lọt log/Referer | `backend/app/Http/Middleware/TokenToHeader.php:13-15`; `routes/api.php:223` | #140 | Mở | WEB-02 (AUD-SEC-006 / O-11) |
| **BUG-027** | Office Website | Limiter login theo IP chặn chung mọi cửa hàng qua app Merchant | `app/Providers/AppServiceProvider.php:59-64` | #146 | Mở | WEB-04 |
| **BUG-028** | Office + Finance | Đo lường: SM tự chốt/mở/xoá kỳ chi nhánh mình; chuẩn đo lệch đồng loạt; chưa chốt kỳ (MEA-01…30, 5 High) | issue #168 | #168 | Mở | WEB-05 (FIN-09 / MEA-01/02 / MỚI-3) |
| **BUG-029** | Office Website | Backup storage lỗi `storageQuotaExceeded` trên Google Drive | issue #158; `routes/console.php:134,141` | #158 | Mở | WEB-06 (OPS-01) |
| **BUG-030** | Office, Competency, PreOrder, Merchant | Secret đã lộ (git history: Competency `backend/.env` a647591, PreOrder `.env` 74e58ce, Office `.env` c7bc95a5; mật khẩu Gmail, DB Office/Finance/Competency, APP_KEY Merchant, token SePay) **chưa được xoay** | `git log --all -- .env` từng repo; issue Office #157 (hoãn) | Office #157 | Mở — hoãn | WEB-07 / O-31 / V-20 / N-02 / SEC-05 / PRE-27 |
| **BUG-031** | Office + vệ tinh | Migrate chạy **sau** khi container mới lên, không backup trước; rollback chỉ đổi image, không lùi schema; restore `DROP SCHEMA` trước, `psql` không `ON_ERROR_STOP` | `BongTraOffice-Website/.github/workflows/main.yml:187,208`; `backend/app/Services/Backup/BackupRestoreOps.php:137-171`; Finance `main.yml:134,150` | — | Mở | AUD-OPS-003/004 / OPS-03 / UNI-03 |
| **BUG-032** | Office Website | Production mount `app/ routes/ config/ migrations/` từ host → rollback image không rollback code | `BongTraOffice-Website/docker-compose.yml:56-59,135-137,176-178` | — | Mở | AUD-OPS-002 / O-08 |
| **BUG-033** | Office gateway → Finance/Marketing/Competency | Proxy không chuẩn hoá path (`..`) ở 4 proxy; vệ tinh không có lớp kiểm quyền thứ hai (Finance ~220 route chỉ cần JWT + lọc chi nhánh) — khả năng khai thác **GIẢ THUYẾT — cần tái hiện** | `FinanceProxyController.php:28`, `MarketingProxyController.php:73`, `CompetencyProxyController.php:26`; `BongTraOffice-Finance/backend/routes/api.php` | — | Mở | AUD-SEC-015 / O-04 / V-01 / V-12 |
| **BUG-034** | Office Website | Người có quyền `account.token` đọc được mã đăng nhập đang hiệu lực của Admin | `BongTraOffice-Website/backend/app/Http/Controllers/Api/AuthController.php:189-215` | — | Mở | AUD-SEC-004 / O-15 |
| **BUG-035** | Office → Finance | Retry khi timeout áp cả cho POST/PUT/DELETE → có thể ghi trùng | `BongTraOffice-Website/backend/app/Services/FinanceClient.php:78` | — | Mở | AUD-FIN-005 |
| **BUG-036** | Office (Loyalty) | Timeout thì đánh `failed`, đề nghị mới mang idempotency key mới → có thể cộng điểm 2 lần | `BongTraOffice-Website/backend/app/Services/LoyaltyPointAdjustmentService.php:368-374` | — | Mở | AUD-LOY-002 |
| **BUG-037** | Office (Loyalty) | Cộng điểm < 500 tự áp dụng, không trần cộng dồn → chia nhỏ để né duyệt | `LoyaltyPointAdjustmentService.php:23-31` | — | Mở | AUD-LOY-003 |
| **BUG-038** | Office (lương) | Sửa/xoá dòng lương bằng query builder: không audit, không transaction, không khoá kỳ | `BongTraOffice-Website/backend/app/Http/Controllers/Api/PayrollController.php:269-296` | — | Mở | AUD-DATA-001 / N-05 |
| **BUG-039** | Office Website | CCCD/MST/STK lưu dạng rõ trong DB; backup không mã hoá | không có cast `encrypted` trong model Employee; `backend/app/Services/Backup/*` | — | Mở | O-07 / N-06 |
| **BUG-040** | Office Website | Không có MFA cho tài khoản đặc quyền (Admin/HR/Kế toán) | `grep -ri totp BongTraOffice-Website/backend/app` = 0 | — | Mở | O-06 |
| **BUG-041** | Office (phân ca) | SM thao tác/xem ca, đợt đăng ký, CSV của **mọi** chi nhánh (thiếu kiểm phạm vi chi nhánh) | `BongTraOffice-Website/backend/app/Http/Controllers/Api/ShiftController.php:722-800`; `ShiftSignupController.php:211-256` | — | Mở (đánh giá 27-11, chưa có issue) | P-01…P-07 (phân ca) |
| **BUG-042** | Office (phân ca) | Đăng ký ca xoá/trùng ca thật, vượt lịch đã chốt | `ShiftSignupController.php:295` | — | Mở (chưa có issue) | L-04/05/12/14 (phân ca) |
| **BUG-043** | Office + Finance (đo lường) | Tồn đầu kỳ = 0, Tổng quan đỏ toàn bộ, chưa chốt kỳ nào → số liệu đo lường chưa dùng để đánh giá được | `InventoryPeriod.php:127-165`; issue #168 | Office #168 | Mở | MEA-09/14 / MỚI-1 |
| **BUG-044** | Office (đo lường) | Đổi kỳ nhanh → ghi ô vào sai kỳ (race ở frontend) | `frontend/src/.../useInventory.ts:134-151` | Office #168 | Mở | MEA-24 |
| **BUG-045** | Finance | Insert chunk sales_items lỗi bị nuốt (chỉ log), không tính failed_rows, batch vẫn completed → mất doanh thu âm thầm | backend/app/Services/CleanDataService.php:329-339; backend/app/Jobs/ProcessSalesFileJob.php:175-177,265 (origin/main giống) | – | Mở | FIN-01 (AUD-FIN-002) |
| **BUG-046** | Finance | Chống trùng "batch đầu thắng" theo order_code: file xuất lại có đơn sửa/huỷ bị bỏ qua lặng lẽ | backend/app/Services/CleanDataService.php:344-388 | – | Mở (thiết kế) | FIN-02 |
| **BUG-047** | Finance → Loyalty | Bill sửa sau khi Loyalty đã kéo không được gửi lại; trạng thái `ready` không xét batch lỗi | `BongTraOffice-Finance/backend/app/Services/Loyalty/LoyaltyExportService.php:148-149,170-184` | — | Mở | AUD-FIN-003/007 |
| **BUG-048** | Finance (đo lường) | Thiếu quy đổi đơn vị → nguyên liệu biến mất khỏi cảnh báo | `BongTraOffice-Finance/backend/app/Services/MeasurementCalculationService.php:234,295` | Office #168 | Mở | MEA-07 |
| **BUG-049** | Loyalty Customer | Bill huỷ/trả sau khi tích: không thu hồi điểm + chi tiêu xét hạng (chỉ hoàn voucher); Finance chưa ghi cancelled_bills | `backend/app/Services/Finance/FinancePullService.php:99-110`; `backend/app/Services/Point/PointLedger.php:444-447` | BongTraLoyalty#192 | Mở | LCU-02 (AUD-FIN-001 / LT-3.1; FIN-04) |
| **BUG-050** | Loyalty Website | Landing công khai ghi cứng hạng Member/Silver/Gold/Diamond + ngưỡng 0/3.000/5.000/10.000, "tích điểm trên mọi hoá đơn", "1.000đ = 1 điểm" — lệch hạng thật Mầm/Chồi/Lá/Bông Xinh và luật chặn nguồn bill (#300) | `frontend/src/pages/LandingPage/services/landingService.ts:9,56-100`; NghiepVu/ra-soat-merchant-12-11-2026/BAO_CAO.md §1; Merchant PR #57 | — | Mở | LWS-01 |
| **BUG-051** | Loyalty Merchant (máy dev) | DB dev Merchant publish **`0.0.0.0:5445`** (mọi interface) trong khi DB local là **bản sao prod** → máy khác cùng Wi-Fi/LAN kết nối được vào Postgres có dữ liệu thật. Các DB khác đều `127.0.0.1`. | `Loyalty/BongTraLoyalty-Merchant/docker-compose.dev.yml:50` (`"5445:5432"`, origin/main) · `docker ps` 08-12: `bongtraloyalty-merchant_database_dev 0.0.0.0:5445->5432` | chưa có | Mở | SEC-07 |
| **BUG-052** | Loyalty Customer | File hội viên FABI (~71 nghìn dòng có SĐT, điểm) nằm trong git và bị `COPY . .` vào Docker image GHCR | `Loyalty/BongTraLoyalty-Customer/backend/database/legacy/fabi/` (xlsx 2,7 MB); `backend/Dockerfile:40`; `.dockerignore` không loại | — | Mở | SEC-06 |
| **BUG-053** | Union + Office BFF | Route tệp `union-api/*` (members/export, quarters report, files, documents) ngoài auth:sanctum, `FileRequestAuth` nhận `?employee_code=` (cờ mặc định true) và `?token=` → giả danh Chủ tịch tải CSV đoàn viên (SĐT, email, DOB, giới tính) + chứng từ. GIẢ THUYẾT — cần xác minh cờ prod — *Mức: P1 (P0 nếu cờ bật)* | BongTraOffice-Website/backend/routes/api.php:215-220, app/Support/FileRequestAuth.php, config/filesystems.php:32, prompts/SECURITY.md:26 (origin/main) | Office #140 (liên quan) | Mở | UNI-01 |
| **BUG-054** | Competency | Full sync NV 6h hỏng: queue/scheduler không vào bongtra_shared; job thiếu employee_code (NOT NULL), ghi sai cột work_email; thiếu bảng failed_jobs | docker-compose.yml (queue/scheduler networks); backend/app/Jobs/SyncEmployeeDataJob.php:33-47; migration 2026_06_09_000009:14 | #6 | Mở; fix PR #7 chưa merge | CMP-01 (#6) |
| **BUG-055** | Competency | Workaround `docker network connect` 03-12 nhiều khả năng mất sau deploy 04-12 09:04 (PR #9 đổi backend/.env.example → image mới → recreate queue) → sync lại hỏng — GIẢ THUYẾT | issue #6; gh run 47303060875; .github/workflows/main.yml paths-filter | #6 | Cần xác minh log queue | CMP-02 |
| **BUG-056** | Competency | sso-verify 500 khi tài khoản Office tạo lại cùng email (unique work_email) → NV bị khoá | backend/app/Http/Controllers/Api/AuthController.php:35-48; migration 2026_06_09_000000:13-15 | #4 | Mở | CMP-03 (#4) |
| **BUG-057** | Competency | save-draft không kiểm trạng thái → sửa phiếu đã nộp, total_score lệch; competency_id không giới hạn theo template | backend/app/Http/Controllers/Api/AssessmentController.php:161-190 | — | Mở | CMP-04 |
| **BUG-058** | Marketing | Đổi URL nguồn sang host bất kỳ → pull key thật gửi ra ngoài + SSRF | backend/app/Modules/Sources/Http/Requests/UpdateSourceConfigRequest.php:22; .../Consultation/Services/ProposalConsultationClient.php:24-31; FnbContactConsultationClient.php:45,100-105 | — | Mở | MKT-01 |
| **BUG-059** | Marketing | Prod chạy `php artisan serve` 1 tiến trình; backup dài chặn toàn API | backend/Dockerfile:43 | — | Mở | MKT-02 |
| **BUG-060** | Backend Spring | Repo không có remote, chỉ 1 máy; bundle backup 28-11 cũng trên cùng máy | `git remote -v` rỗng; `Loyalty/backups/repos-20261128-143910/SHA256SUMS` | Không (không có repo GH) | Mở | BSP-01 |
| **BUG-061** | Toàn bộ repo | Push `main` = deploy prod, 10/12 repo không có bước test/lint trong CI; org GitHub gói Free → không bật được branch protection/rulesets | `.github/workflows/main.yml` (0 bước test) ở Website/Finance/Marketing/Competency/Union; `gh api repos/BongTraFnB/<repo>/rulesets` → 403, `branches/main/protection` → 404 | — | Mở | AUD-OPS-001 / O-09 / OPS-02 / SEC-03 / UNI-02 / PRE-22 |

## P2 Trung bình

| ID | Hệ thống | Mô tả | Bằng chứng | Issue GH | Trạng thái | ID gốc |
|---|---|---|---|---|---|---|
| **BUG-062** | Hạ tầng | `local-dev/` (scripts, runbook #91, safety-check) và tài liệu gốc không nằm trong git; máy không có Time Machine | `git -C local-dev rev-parse` → not a git repository; `tmutil destinationinfo` | — | Mở | OPS-06 |
| **BUG-063** | Hạ tầng | Deploy SSH bằng `root` cho mọi VPS; tài khoản FTP ghi toàn bộ gốc Laravel | `SETUP_VPS.md:436`; `Loyalty/BongTraLoyalty-Customer/prompts/DEPLOY_VPS.md:70-71` | Office #159 | Mở | OPS-09 |
| **BUG-064** | FnB | `/chatbot-proxy`, `/track-click`, `/bai-viet/send_email`, apply-click không throttle | `routes/web.php:87,104,126,138,141` | — | Mở | FNB-08 |
| **BUG-065** | FnB | `laravel.log` vẫn trong lịch sử git | `git show --stat 1c24a00`; `git log --all -- storage/logs` | PR #6 | Một phần | FNB-09 |
| **BUG-066** | FnB, PreOrder, Proposal, TuyenDung | Deploy cPanel không test/migrate/health check; FnB không `composer install` trong CI → `vendor/` trên server sửa tay | `BongTraFnB/.github/workflows/deploycPanel.yml:44-` | — | Mở | OPS-04 |
| **BUG-067** | PreOrder | Giỏ >10 phút bị xoá lúc thanh toán | CheckoutController.php:1165-1167 | — | Mở | PRE-10 |
| **BUG-068** | PreOrder | 3 bản logic KM/ship cho 3 kết quả (giỏ ≠ QR) | CartController.php; CheckoutController.php:721-958 | — | Mở | PRE-11 |
| **BUG-069** | PreOrder | Không kiểm ngày/khung giờ nhận, hết đợt vẫn đặt | review-preorder-28-11-2026/BAO_CAO.md PO-12 | — | Mở | PRE-12 |
| **BUG-070** | PreOrder | Khách tự gửi toạ độ cửa hàng → hạ phí ship | app/Http/Controllers/LocationController.php (distance) | — | Mở | PRE-14 |
| **BUG-071** | PreOrder | Mã đơn trùng sau 10.000 id; lỗi 500 trả getMessage (lộ SQL) | CheckoutController.php:478,1121 | — | Mở | PRE-15 |
| **BUG-072** | PreOrder | Không có migration gốc orders/carts/users/sessions; tax_number INT mất số 0 | database/migrations (22 file) | — | Mở | PRE-16 |
| **BUG-073** | PreOrder | Chuyển thiếu tiền: đơn pending rồi bị xoá, không báo | CheckoutController.php:652-653 | — | Mở | PRE-17 |
| **BUG-074** | PreOrder | `/distance/api.php` là proxy geocode mở (prod trả 200) | `curl -I https://preorder.bongtra.vn/distance/api.php` (HEAD) | — | Mở | PRE-18 |
| **BUG-075** | PreOrder | Gọi bongtra.vn với `Http::withoutVerifying()` (tắt kiểm TLS) | `BongTraPreOrder/app/Http/Controllers/Client/ClientController.php:20` | — | Mở | PRE-25 |
| **BUG-076** | Office Website | 5/215 unit test fail (EmployeeVisibilityTest: chủ hồ sơ không thấy `cccd`; 3 Loyalty; 1 GuideAsset) | `php vendor/bin/phpunit tests/Unit` → 1 error, 4 failures; `app/Policies/EmployeePolicy.php:58` | — | Mở | WEB-03 |
| **BUG-077** | Office Website | `/storage/*` (approval/meeting/announcements) chỉ kiểm đã đăng nhập, không kiểm quyền bản ghi | `app/Http/Controllers/StorageGateController.php:28-35` | — | Mở | WEB-09 (AUD-SEC-007 / O-12) |
| **BUG-078** | Office Website | Endpoint restore DR công khai, chỉ cần `BACKUP_TOKEN`, chạy SQL tuỳ ý khi bật BACKUP_MODE | `BongTraOffice-Website/backend/routes/api.php:164-169` | — | Mở | AUD-SEC-014 / O-13 |
| **BUG-079** | Office ↔ vệ tinh | `X-Office-Gate` = HMAC của hằng số (giá trị tĩnh, bỏ qua lọc chi nhánh); JWT tự viết không `aud`, token không `exp` được nhận vĩnh viễn; SSO Marketing tự gia hạn vô hạn | `BongTraOffice-Website/backend/app/Services/FinanceClient.php:65`; `BongTraOffice-Finance/backend/app/Support/BranchScope.php:12-23`; `.../Services/BongTraOfficeClient.php:125-166`; `BongTraOffice-Marketing/backend/app/Core/Auth/SsoToken.php:32` | — | Mở | AUD-SEC-013/005 / O-18 / V-03 / MEA-05 |
| **BUG-080** | Office, Finance, Marketing | Ghép lệnh shell lồng nhau (`bash -c` + `escapeshellarg`) khi backup/restore — vỡ khi mật khẩu có ký tự đặc biệt (xem MKT-04) | `BackupRestoreOps.php:157,166`; `BongTraOffice-Marketing/backend/app/Core/Http/Controllers/SystemBackupController.php:32-39` | — | Mở | AUD-SEC-011 / O-14 / V-05 |
| **BUG-081** | Office web | Token trong `localStorage`; CSP chỉ Report-Only, không HSTS | `frontend/src/contexts/AuthContext.tsx:37,63`; `frontend/security-headers.conf` | — | Mở | O-10 / SEC-LOW-CSP |
| **BUG-082** | Office mobile | Token trong AsyncStorage (không mã hoá) | `BongTraOffice-Website/mobile/services/api.ts:53` | — | Mở | O-20 / N-07 |
| **BUG-083** | Office → Competency | Gateway Competency mặc định cho phép: `GET employees` (danh bạ + email), `POST employees/sync`, `GET assessment-cycles/{id}/stats` mở cho mọi NV; service không tự kiểm quyền | `BongTraOffice-Website/backend/app/Http/Controllers/Api/CompetencyProxyController.php:14-37` | — | Mở | AUD-SEC-010 / O-05 / V-21 |
| **BUG-084** | Office Website | Mật khẩu tối thiểu 6 ký tự; không có test ma trận quyền | `BongTraOffice-Website/backend/app/Http/Controllers/Api/PasswordResetController.php:34` | — | Mở | O-16 / O-19 |
| **BUG-085** | Office (đo lường) | Thu ngân/SM tải được toàn bộ công thức qua API | `BongTraOffice-Website/backend/config/page_permissions.php:246` | Office #168 | Mở | MEA-04 |
| **BUG-086** | Office (backup) | Backup tự động prod kèm Excel bảng công (`BangCong-*.xlsx`) ghi lên VPS + Drive và theo dump về máy dev | `ls DB_BACKUP/prod-2026-12-08/` (chỉ tên file) | — | Mở | SEC-09 |
| **BUG-087** | Office Website | Commit build CH Play (4412acac) chỉ nằm trên worktree local, chưa push, chưa PR | `git -C BongTraOffice-Website-playstore log origin/main..HEAD` | Office #170 | Mở | WEB-PLAYSTORE |
| **BUG-088** | Finance + Website | Cast 'date' ở 6 model trả ISO UTC lùi 1 ngày; Campaign modal slice(0,10) → mỗi lần sửa-lưu start/end_date lùi 1 ngày | backend/app/Models/Campaign.php:17-18, PartnerReport.php:17-18, RevenueNote.php:15, DishSale.php:36, ChannelBankAdjustment.php:15, GrabMarketingProgram.php:12 (origin/main giống); BongTraOffice-Website/frontend/src/pages/Finance/Programs/components/CampaignModal.tsx:33-34; commit d50fa63 | – | Mở | FIN-03 |
| **BUG-089** | Finance→Loyalty | /api/loyalty/cancelled-bills luôn rỗng: không code nào ghi bảng cancelled_bills (local 0 dòng) | backend/app/Services/Loyalty/LoyaltyExportService.php:494-508 | Loyalty #68/#69 | Dở dang | FIN-04 (AUD-FIN-001) |
| **BUG-090** | Finance | Chống trùng theo chuỗi source thô (grab/grabfood, d05/fabi/ipos khác nhau) → nhãn khác thì nhân đôi | backend/app/Services/Parsers/ParserFactory.php:9-13; CleanDataService.php:359-361 | – | Mở | FIN-06 |
| **BUG-091** | Finance | 3/61 unit test hỏng (schema test lệch model; test S2S/Loyalty phụ thuộc .env) | `php vendor/bin/phpunit --testsuite Unit` → Tests 61, Errors 2, Failures 1 | PR #13 closed | Mở | FIN-07 |
| **BUG-092** | Finance | Agent chat: xem/xoá/ghi tiếp phiên chat của người khác theo `session_id` | `BongTraOffice-Finance/backend/app/Http/Controllers/Api/AgentController.php:105-118` | — | Mở | AUD-SEC-008 / V-02 |
| **BUG-093** | Finance | Mass assignment ở Program/Combo/Condition | `BongTraOffice-Finance/backend/app/Http/Controllers/Api/ProgramController.php:36,71,92,99,111` | — | Mở | BUG-03 |
| **BUG-094** | Finance | `cancelled-bills` lộ exception, không giới hạn khoảng ngày, unique sai khoá | `BongTraOffice-Finance/backend/app/Http/Controllers/Api/LoyaltyApiController.php:166-201` | — | Mở | AUD-FIN-006 |
| **BUG-095** | Finance | Audit sửa đơn lưu tên thay vì id; không transaction | `OrderCorrectionController.php:83-84` | — | Mở | AUD-DATA-002 |
| **BUG-096** | Finance (grab-fetcher) | Mật khẩu Grab + session cookie dạng rõ trên VPS; `X-N8N-Key` tĩnh dùng chung n8n và grab-fetcher | `BongTraOffice-Finance/grab-fetcher/src/fetch-grab.mjs:16-32`; `backend/app/Http/Middleware/N8nKeyMiddleware.php` | — | Mở | FIN-SEC-GRAB |
| **BUG-097** | Loyalty Customer | Khách tự quét bill: ai quét trước được điểm (bill rơi/chụp lén) | `backend/app/Services/Earn/ClaimReconciler.php:755` | — | Chấp nhận theo quyết định 28-10, cần xác nhận lại | LCU-03 |
| **BUG-098** | Loyalty Customer (mobile) | Web Order iPOS link cứng `pos_id=68614` cho mọi chi nhánh | `mobile/src/features/web-order/services/webOrderConfig.ts:1` | BongTraLoyalty#251 | Mở | LCU-04 |
| **BUG-099** | Loyalty Customer | Không có xuất dữ liệu cá nhân / rút đồng ý xử lý (NĐ 13) | `backend/routes/api.php` không có route | BongTraLoyalty#232 | Mở | LCU-06 |
| **BUG-100** | Loyalty Merchant | `dev` thiếu logo mới + version 1.0.4 (PR #61 merge thẳng main); build/OTA từ dev sẽ lùi về 1.0.3 | `git show origin/dev:mobile/app.json` (1.0.3) vs origin/main (1.0.4); `git diff --stat origin/dev origin/main` 8 file | PR #61 | Mở | LMC-01 |
| **BUG-101** | Loyalty Merchant | phpunit.xml không ghim biến S2S → 113/261 test fail khi `.env` local ở hmac (CI xanh vì không có .env) | chạy phpunit: Failures 113, Errors 2; trung hoà 5 biến S2S → OK 261; `backend/config/s2s.php:8-19` | — | Mở | LMC-02 |
| **BUG-102** | Loyalty Merchant | GIẢ THUYẾT — cần xác minh: không trusted proxy / real_ip → limiter theo IP dùng chung toàn chuỗi (login 20/ph, login-token 10/ph) | không có `trustProxies` trong `backend/bootstrap`, `backend/app`; `backend/docker/*.conf` không `real_ip`; `backend/app/Providers/AppServiceProvider.php:65-71` | Office #146 (giả định ngược lại) | Cần kiểm VPS | LMC-03 |
| **BUG-103** | Loyalty Merchant/Customer | `service/events` Customer→Merchant dưới hmac chưa xác nhận chạy thật trên prod | Office #134 comment rà 04-12 | Office #134 | Mở | LMC-04 |
| **BUG-104** | Loyalty Merchant/Office | Đăng nhập PIN trên Merchant đá phiên app Office mobile (`device_name='mobile'` cứng ở Office) | `prompts/KNOWN_ISSUES.md` (open 26-10-2026) | — | Chưa rõ sau #91 | LMC-06 |
| **BUG-105** | Loyalty Website/Customer | Chính sách ghi cứng (UPDATED_AT 03/11/2026) trong khi consent version lấy từ Customer — có thể lệch văn bản đã đồng ý | `frontend/src/pages/Policy/services/policyService.ts:4`; `Member/Login/services/authService.ts` acceptConsents | — | GIẢ THUYẾT — cần đối chiếu | LWS-02 |
| **BUG-106** | Loyalty Customer | `POST /api/v1/auth/check-phone` không xác thực trả `registered/is_active/has_pin` → dò danh sách hội viên (throttle 120/phút/IP) | `Loyalty/BongTraLoyalty-Customer/backend/app/Http/Controllers/Api/V1/Auth/OtpController.php:39-49` | — | Mở | LCU-SEC-PHONE |
| **BUG-107** | Loyalty Customer + Merchant | Endpoint S2S `system/backup` trả dump toàn DB (PII) qua HTTP cho Office — an toàn phụ thuộc 1 secret HMAC | `.../Customer/backend/app/Http/Controllers/Api/V1/Internal/Office/OfficeSystemController.php:35-55`; `.../Merchant/backend/app/Http/Controllers/Api/Service/SystemController.php:27-43` | — | Thiết kế — cần quyết định | LCU/LMC-SEC-DUMP |
| **BUG-108** | Loyalty Merchant | Hồ sơ thành viên trả SĐT đầy đủ cho mọi người có `merchant.earn`; `earn_requests.phone` lưu vĩnh viễn | `Loyalty/BongTraLoyalty-Merchant/backend/app/Http/Resources/MemberDetailResource.php:17` | — | Cần quyết định | LMC-SEC-PHONE |
| **BUG-109** | Loyalty Customer | Không kiểm tuổi tối thiểu khi đăng ký/khai ngày sinh (NĐ 13/2023) | `Loyalty/BongTraLoyalty-Customer/backend/app/Http/Requests/Customer/UpdateProfileRequest.php:24` | — | Mở | Q-13 |
| **BUG-110** | Loyalty Customer | OTP chỉ rate-limit, không captcha/trần chi phí SMS theo ngày | `Loyalty/BongTraLoyalty-Customer/backend/app/Providers/AppServiceProvider.php:117-131` | — | Mở | R-006 |
| **BUG-111** | Union | `composer audit`: 6 advisory / 4 gói, gồm laravel/framework mức high (cần ≥13.44.1) | `composer audit` trong `BongTraOffice-Union/backend` | — | Mở | UNI-04 |
| **BUG-112** | Competency | NV không có manager → phiếu "manager" giao cho chính NV | backend/app/Services/AssessmentService.php:31-33 | — | Mở | CMP-05 |
| **BUG-113** | Competency | Cache my/team_assessments bỏ qua tham số lọc | AssessmentController.php:55-60 | — | Mở | CMP-06 |
| **BUG-114** | Competency | Full sync không deactivate NV đã nghỉ | SyncEmployeeDataJob.php | — | Mở | CMP-07 |
| **BUG-115** | Competency | SSO ghi đè role HR/Admin thành `employee`; token trên URL | `BongTraOffice-Competency/backend/app/Http/Controllers/Api/AuthController.php:42`; Office `CompetencySsoController.php:43` | — | Mở | AUD-SEC-009 / V-22 |
| **BUG-116** | Competency | `logs/laravel.log` (34 KB, 6 dòng chứa email) bị track trên `main` | `git ls-tree -r -l origin/main` (BongTraOffice-Competency) | — | Mở | CMP-SEC-LOG / SEC-11 |
| **BUG-117** | Competency | Postgres Competency gắn mạng docker chung `bongtra_shared` (cho Office pg_dump) | `BongTraOffice-Competency/docker-compose.yml:57-63` | — | Mở | CMP-SEC-NET |
| **BUG-118** | Marketing | Mọi exception có chuỗi "does not exist"/"5.1.0" → coi bounce vĩnh viễn → xoá cứng contact | .../EmailMarketing/Services/EmailDeliverabilityChecker.php:16-19; RecipientOutcomeRecorder.php:36; Jobs/SendCampaignEmailJob.php:58 | — | Mở | MKT-03 |
| **BUG-119** | Marketing | pg_dump `escapeshellarg` lồng trong `bash -c '…'` → vỡ khi mật khẩu có ký tự đặc biệt | backend/app/Core/Http/Controllers/SystemBackupController.php:32-39 | — | Mở | MKT-04 (AUD-SEC-011) |
| **BUG-120** | Marketing | Export contact `->all()` vào RAM, container 192 MB | .../EmailMarketing/Http/Controllers/EmailContactController.php:46; docker-compose.yml:12 | — | Mở | MKT-05 |
| **BUG-121** | Marketing | 0 test; job gửi mail không claim nguyên tử → có thể gửi 2 lần | `BongTraOffice-Marketing/backend/app/.../Jobs/SendCampaignEmailJob.php:35` | — | Mở | AUD-MKT-001 / V-11 |
| **BUG-122** | Marketing | `GET /email-contacts/export` (toàn bộ email khách) chỉ cần quyền view ở gateway | `BongTraOffice-Website/backend/app/Http/Controllers/Api/MarketingProxyController.php:32-35,76` | — | Mở | MKT-SEC-EXPORT |
| **BUG-123** | Tuyển dụng | PII + CV ứng viên giữ vĩnh viễn trên cPanel sau khi đã sync sang Office | `BongTraTuyenDung/routes/console.php` (không có lệnh purge) | — | Mở | TDG-02 |
| **BUG-124** | Tuyển dụng | Form không có thông báo/đồng ý xử lý dữ liệu cá nhân (NĐ 13/2023) | `grep -ri 'đồng ý\|consent' BongTraTuyenDung/resources` = 0 | — | Mở | TDG-03 |
| **BUG-125** | Backend Spring | OTP/push mặc định adapter log (`matchIfMissing=true`), prod không ghi đè → OTP ra log nếu deploy — *Mức: P2 (tiềm ẩn)* | `BongTraBackend/src/main/java/vn/bongtra/backend/member/otp/LogOtpSender.java:14`; `notification/inbox/LogPushNotifier.java:12` | — | Mở | BSP-02 |
| **BUG-126** | Máy dev | Dump prod + file kế toán/bảng công trên laptop dev: `DB_BACKUP/` 671 MB, `Loyalty/backups/` 3,3 GB, `DEV_ZONE/` 667 MB, Office `backend/backups` 2,6 GB; quyền file 644/755 không đồng nhất (FileVault bật) | `du -sh` các thư mục (chỉ đếm, không mở) | — | Mở | SEC-08 / N-11 / O-30 |
| **BUG-127** | Toàn hệ sinh thái | Không có giám sát lỗi/uptime/alert tập trung (Sentry/uptime/Prometheus = 0 ở 13 repo) | `grep -ril 'sentry\|uptime\|prometheus'` trên 13 repo | — | Mở | OPS-NOMON |
| **BUG-128** | CI/CD | Workflow Office/Finance/Marketing/Competency/Union/Merchant không có `concurrency` → 2 deploy có thể chồng nhau | `grep concurrency .github/workflows/main.yml` = 0 | — | Mở | OPS-08 |
| **BUG-129** | Mobile | Phát hành app (Office, Customer, Merchant) làm tay bằng `eas build/submit/update` từ máy dev, không pipeline | `*/mobile/eas.json`; không có `.eas/workflows` | — | Mở | OPS-07 |
| **BUG-130** | Môi trường dev | Không có staging; tunnel `dev.bongtra.vn` trỏ vào máy cá nhân chạy DB bản sao prod với mật khẩu chung cho mọi tài khoản | `local-dev/README.md`; `local-dev/config.sh` | — | Mở | OPS-05 |
| **BUG-131** | grab-fetcher | Chỉ tải "hôm qua", nghỉ ≥2 ngày không tự bù; thiếu FINANCE_API_URL vẫn markSuccess | grab-fetcher/src/scheduler.mjs:37-43,67-70; grab-fetcher/src/fetch-grab.mjs:73-77 | – | Mở | FIN-05 |
| **BUG-132** | Tài liệu (app-loyalty) | K1/K12 trong doc 11 vẫn "Mở" dù Loyalty đã chạy Laravel prod | `docs-bongtra/app-loyalty/11-cau-hoi-va-quyet-dinh.md:15,26` | — | Mở | BSP-04 |
| **BUG-133** | TuyenDung | Form nhận CV ≤10MB nhưng sync bỏ CV >8MB không báo; Office vẫn mark-synced → HR nhận ứng viên không có CV | BongTraTuyenDung/app/Http/Controllers/CareerApiController.php:145; app/Http/Controllers/WebhookController.php:226-230 | — | Mở | TDG-01 |
| **BUG-134** | TuyenDung | Khoá 1 đơn/giờ theo IP hoặc device_id: chặn nhầm ứng viên chung NAT; device_id do client gửi | CareerApiController.php:86-103 | — | Mở | TDG-04 |

## P3 Thấp

| ID | Hệ thống | Mô tả | Bằng chứng | Issue GH | Trạng thái | ID gốc |
|---|---|---|---|---|---|---|
| **BUG-135** | FnB | Trùng tên route `preorder_complete` → form campaign cũ post nhầm controller | `routes/web.php:245,252`; `resources/views/pages/marketing/pre-order-set-hoa-tra.blade.php:434` | — | Mở | FNB-07 |
| **BUG-136** | PreOrder↔FnB | FnB ghi cứng path campaign khi log truy cập, bỏ qua giá trị PO gửi | BongTraFnB/routes/api.php:53 | — | Mở | PRE-26 |
| **BUG-137** | PreOrder | Tên món tuỳ ý vào items_text | BAO_CAO PO-13 | — | Mở | PRE-13 |
| **BUG-138** | Office Website | `?api_key=` qua query; ApiKeyMiddleware fail-open ngoài prod | `app/Http/Middleware/ApiKeyMiddleware.php:14-20` | #140 | Mở | WEB-08 (O-23) |
| **BUG-139** | Office Website | 404 lộ đường dẫn file nội bộ; đọc path tuyệt đối từ DB | `app/Http/Controllers/Api/DocumentController.php:94-99` | — | Mở | WEB-10 |
| **BUG-140** | Office Website | Secret bypass chế độ bảo trì hardcode trong code khi restore | `BongTraOffice-Website/backend/app/Services/Backup/BackupRestoreOps.php:29` (giá trị che) | — | Mở | SEC-10 |
| **BUG-141** | Office Website | CORS prod nhận `http://localhost:*` kèm credentials | `BongTraOffice-Website/backend/config/cors.php:15-22,33` | — | Mở | AUD-SEC-012 / O-22 |
| **BUG-142** | Finance | phpunit.xml khai báo testsuite Feature không tồn tại → `phpunit` không tham số lỗi | backend/phpunit.xml | – | Mở | FIN-08 |
| **BUG-143** | Finance | VAT float từng dòng không làm tròn, có thể lệch vài đồng với IPOS (GIẢ THUYẾT — cần xác minh) | backend/app/Services/CleanDataService.php:390-413 | – | Cần xác minh | FIN-10 |
| **BUG-144** | Loyalty Customer | `MerchantReviewEventTest` lỗi khi chạy local do đọc `S2S_OUT_MERCHANT_SECRET` từ `backend/.env` (không ép trong phpunit.xml); CI xanh | `backend/tests/Feature/Internal/MerchantReviewEventTest.php:55`; `backend/app/Infrastructure/Merchant/MerchantEventClient.php:39-48`; chạy lại với biến rỗng → OK | — | Mở | LCU-05 |
| **BUG-145** | Loyalty Merchant | Redis prod cho phép mật khẩu rỗng; từng sập vì `REDIS_PASSWORD=null` 12-11 | `docker-compose.yml:27,70`; NghiepVu/ra-soat-merchant-12-11-2026/BAO_CAO.md §3 A | — | Mở | LMC-05 |
| **BUG-146** | Loyalty Website | ESLint crash, lint không chạy được | `npx eslint src` → TypeError ở `frontend/eslint.config.js:15` | — | Mở | LWS-03 |
| **BUG-147** | Loyalty Website | Tài liệu gọi là "dashboard quản trị Loyalty" — sai thực tế (web thành viên công khai) | `[tệp hướng dẫn gốc repo]:3`, `prompts/ARCHITECTURE.md:4,14` | — | Mở | LWS-04 |
| **BUG-148** | Union + Office | Office Admin có membership.flag/chair.appoint ở API dù UI chỉ cho HR/Chủ tịch | Office app/Services/Union/UnionActor.php (`$isAdmin \|  \| `), Union backend/app/Services/Access/AbilityResolver.php:24-29 | — | Cần quyết định | UNI-05 |
| **BUG-149** | Union | CSV export không chặn formula injection | backend/app/Http/Controllers/Api/V1/Members/MemberController.php:92-103 | — | Mở | UNI-07 |
| **BUG-150** | Union + Office | Tệp không hỗ trợ Range; proxy Office đệm toàn bộ ≤20MB vào RAM; video phải tải hết | backend/app/Services/Files/FileStore.php:64-66; Office UnionProxyController.php | — | Mở (workaround mobile) | UNI-10 |
| **BUG-151** | Competency | Thông báo kích hoạt chu kỳ + nhắc deadline chưa làm (chỉ comment) | app/Console/Commands/ActivateDueCycles.php:12; routes/console.php cuối | — | Mở | CMP-08 |
| **BUG-152** | Competency | per_page không giới hạn | EmployeeSyncController.php:24; AssessmentController.php:37 | — | Mở | CMP-09 |
| **BUG-153** | Competency | Webhook deactivated thiếu id → TypeError 500 | app/Http/Controllers/Webhook/OfficeController.php:28,70 | — | Mở | CMP-10 |
| **BUG-154** | Marketing | system/logs không validate khoảng ngày → quét tới timeout | backend/app/Core/Http/Controllers/SystemLogController.php:32-33 | — | Mở | MKT-06 |
| **BUG-155** | Marketing | Tin Proposal đã xoá có thể quay lại (pull full list) — GIẢ THUYẾT | docs/code-review.md mục 11 (local) | — | Chưa xác minh | MKT-07 |
| **BUG-156** | Marketing | N+1 label nguồn trong ConsultationResource | docs/code-review.md mục 10 | — | Mở | MKT-08 |
| **BUG-157** | Backend Spring | `@Scheduled` không khoá phân tán (không ShedLock) — *Mức: P3 (tiềm ẩn)* | `loyalty/jobs/LoyaltyJobs.java`; grep shedlock = 0 | — | Mở | BSP-03 |
| **BUG-158** | Backend Spring | Stash `backup-20261128-143910` của nhánh đã xoá `feat/loyalty-l10-finish` chưa áp dụng | `git stash list`, `git reflog` | — | Mở | BSP-05 |
| **BUG-159** | Proposal | 1 test fail (QuoteSubmissionTest — view đổi) | `php artisan test` → 1 failed/14 passed | — | Mở | PRE-29 |
| **BUG-160** | Proposal | Pull /api/quote-requests đánh dấu synced ngay khi đọc → có thể mất lead | BongTraPreOrder-Proposal/app/Http/Controllers/Api/QuoteRequestSyncController.php | — | Mở | PRE-30 |
| **BUG-161** | Proposal | proposal.bongtra.vn vẫn chạy chiến dịch 20/10 đã kết thúc | `curl https://proposal.bongtra.vn/` | — | Mở | PRE-31 |
| **BUG-162** | TuyenDung | CV nullable ở server dù UI bắt buộc | CareerApiController.php:145; commit e581a3c | — | Mở | TDG-05 |
| **BUG-163** | TuyenDung | Gọi Turnstile siteverify không timeout | CareerApiController.php:114-118 | — | Mở | TDG-06 |
| **BUG-164** | TuyenDung | pull-applications lọc `failed` nhưng không có chỗ đặt failed, không giới hạn sync_attempts | WebhookController.php:136,163-170 | — | Mở | TDG-07 |
| **BUG-165** | TuyenDung/docs | Tài liệu ghi careers.bongtra.vn (không phân giải), thực tế tuyendung.bongtra.vn | BongTraOffice-Website/technical_docs/00-tong-quan/01-he-sinh-thai.md:30,72; `dig` | — | Mở | TDG-10 |
| **BUG-166** | TuyenDung | S2S mặc định `legacy` khi thiếu config; workaround giữ key cũ cho config cache cPanel | app/Http/Middleware/VerifyServiceSignature.php:46-50; commit 780931f | Office #91 | Đã xử lý tạm | TDG-12 |

