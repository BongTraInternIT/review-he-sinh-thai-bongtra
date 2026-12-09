# 32 — Đối chiếu các review cũ

> Ngày chốt dữ liệu: 08-12-2026 · Chuẩn đối chiếu: nhánh mặc định `origin/main` từng repo (đã `git fetch`), trừ khi ghi khác.
> Trạng thái: **ĐÃ SỬA** · **SỬA MỘT PHẦN** · **CHƯA SỬA** · **KHÔNG CÒN ÁP DỤNG** · **CHƯA XÁC MINH ĐƯỢC** (phụ thuộc cấu hình prod hoặc việc ngoài code).
> Mỗi phát hiện cũ còn mở ở mức P0–P2 đã được gộp vào [30-so-dang-ky-loi.md](30-so-dang-ky-loi.md); cột “ID gốc” trong sổ lỗi giữ mã cũ để tra ngược.

## Tổng hợp nhanh

| Nguồn review cũ | Ngày | Tổng mục | Đã sửa | Sửa một phần | Chưa sửa | Không còn áp dụng | Chưa xác minh |
|---|---|---|---|---|---|---|---|
| `review-office-platform-11-11-2026/` (AUD-*) | 11-11 | 47 | 2 | 4 | 41 | 0 | 0 |
| `docs-bongtra/danh-gia-office-25-11-2026/` (O-*, V-*) | 25-11 | 49 | 1 | 1 | 47 | 0 | 0 |
| `Loyalty/danh-gia-he-thong-15-11-2026/` (N-*, LT-*) | 15-11 | 20 | 1 | 3 | 15 | 0 | 1 |
| `docs/technical-audit/` (BUG-01…16) | 22-10 | 17 | 0 | 1 | 16 | 0 | 0 |
| `review-loyalty-bongtra/` (F-*, R-*, Q-*) | 23-10 | 70 | 22 | 13 | 8 | 11 | 16 |
| `review-preorder-28-11-2026/` (PO-*) | 28-11 | 21 | 0 | 0 | 21 | 0 | 0 |
| Đo lường (`review-do-luong-12-11-2026/` + issue #168: MEA-*, MỚI-*) | 12-11 → 04-12 | 37 | 0 | 4 | 29 | 0 | 4 |
| `danh-gia-quan-ly-phan-ca-27-11-2026.md` (P-*, L-*, G-*) | 27-11 | 26 | 3 | 0 | 20 | 1 | 2 |
| `lich-su-phat-trien-office-bongtra-29-11-2026.md` (việc dở dang) | 29-11 | 3 | 2 | 1 | 0 | 0 | 0 |

**Nhận định chính**

1. **Office platform (review 11-11 và 25-11): gần như chưa vá lỗi Critical/High nào.** Trong khoảng 4 tuần, công sức tập trung vào S2S HMAC (#91, đã xong ở prod 03-12), CH Play và Công đoàn. Ba lỗi Critical của review 11-11 vẫn còn nguyên trên `origin/main`: AUD-SEC-001 (BUG-008), AUD-SEC-002 (BUG-007), AUD-SEC-003 (BUG-006).
2. **PreOrder: 0/21 lỗi được sửa.** Trong khi đó nhóm đang làm giao diện đợt Giáng sinh trên `dev`/`staging`, xem BUG-003…005.
3. **Đo lường: 0/30 mục MEA được đóng hẳn sau 26 ngày.** Có thêm 6 lỗi mới (MỚI-1…6) chưa được đưa vào #168.
4. **Loyalty: phần kỹ thuật cốt lõi đã giải quyết tốt** (14/38 F-* đã sửa, 7 mục đổi mô hình). Phần còn mở chủ yếu là pháp lý, SOP và nhân sự.
5. **Các bản tự đánh giá trước đây có chỗ lạc quan quá.** Bản 25-11 ghi AUD-SEC-001 là "đã giảm", nhưng thực tế vẫn CHƯA SỬA (chi tiết ở phần A, mục "Đính chính").

---

# Phần A — Office platform, đánh giá 25-11, Loyalty 15-11, technical audit 22-10

> Cách làm: kiểm từng ID gốc trên **nhánh mặc định `origin/main`** (đã fetch sẵn; working tree của nhiều repo đang ở nhánh feature, không dùng làm chuẩn).
> Commit đã kiểm: Office `d879a81b` (08-12) · Finance `f45f7e3` (08-12) · Marketing `0787837` (04-12) · Competency `9093f92` (04-12) · FnB `c4741b3` (03-12) · PreOrder `e555488` (20-10, main không đổi từ trước audit 22-10; `origin/dev` 56a3950 cũng chưa vá) · Customer `5e21d8b` (03-12).
> Với các file chính của Office (`filesystems.php`, `SystemSettingController`, `FinanceClient`, `docker-compose.yml`, `BackupRestoreOps`): `git diff origin/main origin/dev` rỗng, nên `dev` cũng chưa có bản sửa.
> Đường dẫn trong cột bằng chứng: `<repo>/<path>:<dòng>` trên `origin/main`. Viết tắt: OW = BongTraOffice-Website/backend, FI = BongTraOffice-Finance/backend, MK = BongTraOffice-Marketing/backend, CP = BongTraOffice-Competency/backend.
> Trạng thái: **ĐÃ SỬA**, **SỬA MỘT PHẦN**, **CHƯA SỬA**, **KHÔNG CÒN ÁP DỤNG**, **CHƯA XÁC MINH ĐƯỢC**.

---

### Nguồn 1: `review-office-platform-11-11-2026/` (sổ lỗi 10, cùng các file 02–06 và 09)

Commit lúc review: Office `81b253e3`, Finance `55a14b6`, Marketing `e20cdc5`, Competency `e2d0921`.

| ID gốc | Nguồn | Tóm tắt phát hiện | Mức gốc | Trạng thái hiện tại | Bằng chứng (origin/main) | Ghi chú |
|---|---|---|---|---|---|---|
| AUD-SEC-001 | 10, 06 | Người chỉ có quyền **xem** Finance sửa/xoá được mọi dòng `sales_items`, ghi đè cột tuỳ ý, không bị kiểm chi nhánh | Critical | **CHƯA SỬA** | OW `routes/api.php:288-290` (route riêng order-corrections đứng trước catch-all `:376`, nên `canFinancePath` không chạy); `Api/EmployeeDrinkOrderCorrectionGateController.php:18-21,112` (vẫn `hasAnyPermission(FINANCE_PERMS)`, gồm `finance_analyst.view`); FI `Api/OrderCorrectionController.php:53,75` (`update($fields)` với mảng tuỳ ý) | Bản 15-11 và 25-11 ghi "ĐÃ GIẢM" vì đã có `canFinancePath`. Nhận định đó **sai**: 3 route ghi này vẫn đi đường riêng, không qua `canFinancePath` |
| AUD-SEC-002 | 10, 06 | `GET /api/settings` trả token Google Drive cho mọi user đã đăng nhập | Critical | **CHƯA SỬA** | OW `routes/api.php:921` (không có `permission:`); `Api/SystemSettingController.php:11-24` trả mọi key; `Models/SystemSetting.php` không có `$hidden`/cast `encrypted`; token vẫn ghi ở `GoogleAuthController.php:93-95` | Không tìm thấy issue hay PR nào xử lý |
| AUD-SEC-003 | 10, 06 | Tải file riêng tư chỉ cần `?employee_code=`, mặc định bật | Critical | **CHƯA SỬA** (code) · production: CHƯA XÁC MINH | OW `config/filesystems.php:32` vẫn `env('FILE_AUTH_ALLOW_EMPLOYEE_CODE', true)`; `Support/FileRequestAuth.php:37-41` | Không đọc được `.env` production. Cần người có quyền VPS kiểm biến này và log `file-auth: legacy employee_code used` |
| AUD-FIN-001 | 10 | Bảng `cancelled_bills` không có nơi ghi, nên bill huỷ/hoàn không thu hồi điểm hay voucher | Critical | **CHƯA SỬA** | `git grep cancelled_bills` trong FI chỉ ra chỗ đọc: `Services/Loyalty/LoyaltyExportService.php:494-502`, migration và route `routes/api.php:77`. Không có parser/job/controller nào ghi | Chính sách huỷ/hoàn vẫn chưa được chốt (câu hỏi 1 trong 15-11/13) |
| AUD-LOY-001 | 10 | Duyệt cấp 2 không chuyển trạng thái bên trong khoá, nên bấm 2 lần là áp dụng 2 lần | High | **SỬA MỘT PHẦN** | OW `Services/Loyalty/LoyaltyPointAdjustmentService.php:189-201`: transaction chỉ ghi `reviewed_*`, giữ `manager_approved`, rồi gọi `apply()` ở ngoài (`:203`). Giảm nhẹ: gửi `idempotency_key = request_key` (`:367`) và Customer có xử lý `Idempotency-Key` ở các endpoint Office (`Loyalty/BongTraLoyalty-Customer/backend/app/Http/Controllers/Api/V1/Internal/Office/OfficeMemberController.php:116,144,156`; `OfficeVoucherController.php:54`) | Chưa có trạng thái trung gian `applying`. Rủi ro còn lại phụ thuộc việc Customer chống trùng |
| AUD-LOY-002 | 10 | Timeout sau khi Customer đã ghi thì Office đánh `failed`; người dùng tạo đề nghị mới với key mới, thành ra cộng 2 lần | High | **CHƯA SỬA** | OW `LoyaltyPointAdjustmentService.php:368-374` chỉ có `applied`/`failed`, không có `unknown`, không có job đối soát hay nút thử lại; `Api/Loyalty/LoyaltyPointAdjustmentController.php:221-222` sinh UUID mới nếu header không có | |
| AUD-LOY-003 | 10 | Điều chỉnh dưới ngưỡng 500 tự áp dụng và không có trần theo ngày, nên chia nhỏ để né duyệt 2 cấp | High | **SỬA MỘT PHẦN** | OW `LoyaltyPointAdjustmentService.php:23-31`: voucher/tier/reset/gift_reverse nay luôn qua duyệt (e88087a5, 03-11); đề nghị từ Merchant luôn qua duyệt (`:99`, 734c7b4a, #297 C5). Riêng **cộng điểm < 500 từ Office vẫn tự áp dụng**, không cộng dồn theo người/khách/ngày (`LoyaltySettingsService.php:12-15`) | |
| AUD-SEC-004 | 10 | Người có `account.token` đọc được mã đăng nhập đang hiệu lực của Admin | High | **CHƯA SỬA** | OW `Api/AuthController.php:189-215`: `getActiveLoginToken` chỉ kiểm `account.token`, không gọi `canIssueLoginTokenFor` (`:131`), rồi `decrypt(cipher_text)` | Phía tạo mã đã chặn từ trước (`:154`) |
| AUD-FIN-002 | 10 | Chunk insert lỗi bị nuốt, batch vẫn `completed`, mất bill mà không ai biết | High | **CHƯA SỬA** | FI `Services/CleanDataService.php:329-339` (`catch` ghi log "chunk skipped" rồi chạy tiếp); `Jobs/ProcessSalesFileJob.php:267` `markCompleted` | |
| AUD-FIN-003 | 10 | Cursor `min(id)`: bill bị sửa sau khi Loyalty đã kéo không bao giờ được gửi lại | High | **CHƯA SỬA** | FI `LoyaltyExportService.php:170-184` (`havingRaw('min(id) > ?')`); không có feed `updated_since` | |
| AUD-FIN-005 | 10 | Retry khi timeout áp cho cả POST/PUT/DELETE, gây ghi trùng | High | **CHƯA SỬA** | OW `Services/FinanceClient.php:78` `->retry(1, 200, ConnectionException)` áp cho mọi method, timeout đọc 45s (`:77`) | |
| AUD-OPS-001 | 10, 09 | Push `main` là deploy thẳng, không chạy test/lint | High | **CHƯA SỬA** | `.github/workflows/main.yml` của Office/Finance/Marketing/Competency/Union: 0 lần xuất hiện `phpunit`/`artisan test`/`tsc`; job `deploy` chỉ `needs: [changes, build]`. `gh api .../branches/main/protection` trả 404 ở cả 5 repo (gói GitHub hiện tại không hỗ trợ ruleset cho repo private) | |
| AUD-OPS-002 | 10, 09 | Production mount `app/ routes/ config/ migrations/` từ host | High | **CHƯA SỬA** | `BongTraOffice-Website/docker-compose.yml:56-59,135-137,176-178` | Không có file `docker-compose.override.yml` |
| AUD-OPS-003 | 10 | Restore chạy `DROP SCHEMA` trước, không có snapshot, `psql` không `ON_ERROR_STOP` | High | **CHƯA SỬA** | OW `Services/Backup/BackupRestoreOps.php:137-142` (DROP SCHEMA), `:157-171` (không có `ON_ERROR_STOP`/`--single-transaction`) | |
| AUD-SEC-005 | 10 | Dịch vụ con tin hoàn toàn vào gateway; JWT không có `aud` hay loại token | Medium | **CHƯA SỬA** | OW `FinanceClient.php:401-409`, `CompetencyClient.php:170-174`, `MarketingClient.php:134-141`: payload chỉ có `iat`/`exp`, không có `aud`. FI `routes/api.php` không có middleware quyền nào (grep `permission` = 0) | #91 (HMAC theo request) chỉ áp cho lời gọi S2S, không đổi JWT SSO của người dùng |
| AUD-SEC-006 | 10 | Token Sanctum nhận qua `?token=` cho toàn API | Medium | **CHƯA SỬA** | OW `Http/Middleware/TokenToHeader.php:14-16`; áp cho cả nhóm auth ở `routes/api.php:223` | Đã lên kế hoạch gỡ ở issue Office #140 (OPEN) |
| AUD-SEC-007 | 10 | Mọi user đăng nhập đọc được file `approval/ meeting/ announcements/attachments` | Medium | **CHƯA SỬA** | OW `Http/Controllers/StorageGateController.php:19,32-34`: chỉ `employees/contracts/` có kiểm Policy | Đã thêm chặn `..` (`:25`), nhưng việc đó không giải quyết phát hiện này |
| AUD-SEC-008 | 10 | Finance Agent chat: xem/xoá/ghi tiếp phiên chat của người khác theo `session_id` | Medium | **CHƯA SỬA** | FI `Api/AgentController.php:105-118` không lọc `user_id`; `Services/FinanceAgentService.php:137-142` `firstOrCreate(['session_id'=>…])` | |
| AUD-SEC-009 | 10 | Competency SSO ghi đè role thành `employee`; token nằm trên URL | Medium | **CHƯA SỬA** | CP `Api/AuthController.php:42` `'role' => $payload['role'] ?? 'employee'`; OW `Api/CompetencySsoController.php:43` `…/sso?token=` | |
| AUD-SEC-011 | 10 | Quote shell lồng nhau `bash -c '…'` + `escapeshellarg` | Medium | **CHƯA SỬA** | OW `BackupRestoreOps.php:157,166`; FI `SystemBackupController::dump` `:40`; MK `Core/Http/Controllers/SystemBackupController.php:32` | |
| AUD-SEC-013 | 10 | `X-Office-Gate` là HMAC của hằng số | Medium | **CHƯA SỬA** | OW `FinanceClient.php:65` `hash_hmac('sha256','measurement-gate',…)` | |
| AUD-SEC-014 | 10 | Endpoint restore công khai, chỉ cần token, chạy SQL tuỳ ý khi bật BACKUP_MODE | Medium | **CHƯA SỬA** | OW `routes/api.php:164-169`: chỉ có `throttle:5,15`, có từ d9ee7d44 (16-10, **trước** review). Không có allowlist IP, không tự tắt | |
| AUD-FIN-004 | 10 | Chống trùng theo `order_code` toàn cục, bỏ qua chi nhánh/ngày | Medium | **CHƯA SỬA** | FI `CleanDataService.php:354-379` | Rủi ro thực tế thấp (lúc review local có 0 va chạm) |
| AUD-FIN-006 | 10 | `cancelled-bills`: không giới hạn khoảng ngày, không phân trang, lộ exception, unique sai khoá | Medium | **CHƯA SỬA** | FI `Api/LoyaltyApiController.php:166-201` (`$e->getMessage()` ở `:198`); migration `2026_11_02_140000_create_cancelled_bills_table.php:28` unique `(fabi_code, order_code)` | |
| AUD-FIN-007 | 10 | Import lỗi giữa chừng để lại dòng dở; `ready` vẫn có thể `true` | Medium | **CHƯA SỬA** | FI `LoyaltyExportService.php:148-149` (`ready` không xét batch `failed`) | `purgeOwnRows` chỉ chạy khi batch bị xoá giữa chừng, không chạy khi batch lỗi |
| AUD-LOY-004 | 10 | `payload` không được validate; `customer_public_id` không encode trong path | Medium | **SỬA MỘT PHẦN** | Đã validate: OW `LoyaltyPointAdjustmentController.php:185-199` (quantity 1–20, tier_code ≤ 40, expires_at), b765e0b3 (23-11). Còn lại: `LoyaltyPointAdjustmentService.php:310,331` ghép `'members/'.$customer_public_id` mà không `rawurlencode` (chỉ validate `string|max:64`, `Controller:154`) | |
| AUD-DATA-001 | 10 | Sửa dòng lương bằng query builder nên không ghi audit | Medium | **CHƯA SỬA** | OW `Api/PayrollController.php:269-277` (`PayrollItem::where()->update()`), `:294-296` (`->delete()` hàng loạt); không có transaction | |
| AUD-DATA-002 | 10 | Audit sửa đơn lưu tên hiển thị thay vì account id; không có transaction | Medium | **CHƯA SỬA** | FI `OrderCorrectionController.php:83-84,147,185` (`updated_by = auth_user.name`) | |
| AUD-OPS-004 | 10, 09 | Migrate chạy sau `up`; rollback chỉ đổi image; không backup trước khi migrate | Medium | **CHƯA SỬA** | OW `.github/workflows/main.yml:187` (`migrate --force` sau khi up), không có `pg_dump`; Finance `main.yml:134`, Marketing `:138`, Competency `:138` cũng vậy | |
| AUD-MKT-001 | 10 | Marketing có 0 test, không có lớp quyền, job gửi mail không claim nguyên tử | Medium | **CHƯA SỬA** | MK: không có `backend/tests/`; `SendCampaignEmailJob.php:35` kiểm `Queued` rồi gửi; `CampaignDispatcher.php:135-147` đưa bản ghi kẹt về Pending | |
| AUD-SEC-010 | 10 | `GET employees` và `POST employees/sync` của Competency mở cho mọi user Office | Low | **CHƯA SỬA** | OW `Api/CompetencyProxyController.php:15,29-34` (`default => null`; `employees` không có trong `MANAGE_ON_WRITE`) | |
| AUD-SEC-012 | 10 | CORS production nhận `http://localhost:*` kèm credentials | Low | **CHƯA SỬA** | OW `config/cors.php:15-22,33` | |
| AUD-SEC-015 | 10 | `{path}` được decode; `..` được chuyển tiếp qua proxy | Low (25-11 nâng lên High) | **CHƯA SỬA** (khả năng khai thác: CHƯA XÁC MINH) | OW `FinanceProxyController.php:28` chỉ `ltrim`; `MarketingProxyController.php:73` `strtok`; `CompetencyProxyController.php:26`; `LoyaltyProxyController.php:220-292` dùng `Str::is`. Không có hàm nào từ chối `..` | Chưa tái hiện; xem O-04 |
| AUD-SEC-016 | 10 | PIN: lộ việc tài khoản có tồn tại, khoá PIN của người khác được, đếm sai không nguyên tử | Low | **SỬA MỘT PHẦN** | cb409084 (23-11, PR #106): thông báo chung (OW `AuthController.php:448-454`), đếm nguyên tử bằng `lockForUpdate` (`Services/Auth/AccountAccessService.php:56-80`). Còn lại: 3 lần sai vẫn khoá PIN của bất kỳ email nào (DoS nhẹ) | |
| AUD-SEC-017 | 10 | Ghi email ở mức info mỗi lần đổi SSO | Low | **CHƯA SỬA** | OW `FinanceClient.php:395`, `CompetencyClient.php:164`; CP `Api/AuthController.php:31` | |
| AUD-SEC-018 | 10 | JWT Finance cache 7h, mang chi nhánh "thu ngân hôm nay" | Low | **CHƯA SỬA** | OW `FinanceClient.php:355` (`addHours(7)`), `:394` (`cashierBranchIdsToday`) | |
| AUD-CMP-001 | 10 | `PUT assessments/{id}` trỏ tới method không tồn tại; chỉ có 2 test | Low | **CHƯA SỬA** | CP `routes/api.php:91` `apiResource(...)->except(['store','destroy'])`; `AssessmentController.php` không có `update()`; có 3 file test (`ServiceSignatureTest`, 2 test Unit) | |
| AUD-FIN-008 | 10 | Cộng tiền bằng `float` rồi `round` | Low | **CHƯA SỬA** | FI `LoyaltyExportService.php:379-384` | |
| AUD-CODE-001 | 10, 08 | File/controller trên 1.000 dòng, logic nằm trong controller | Info | **CHƯA SỬA** | Đếm file PHP trên 1.000 dòng trong `backend/app`: Office 7, Finance 3 | |
| AUD-CODE-002 | 10 | Trạng thái static `FilterHelper::$scopedCodes`; nhét `auth_user` vào input request | Info | **CHƯA SỬA** | FI `Support/FilterHelper.php:19`; `Http/Middleware/SsoAuthMiddleware.php:37` | |
| AUD-CODE-003 | 10 | `SystemSetting::getValue` cache luôn cả giá trị default | Low | **CHƯA SỬA** | OW `Models/SystemSetting.php:26-37` | |
| (không ID) | 09, 06 | Office socket-proxy `CONTAINERS=1 POST=1` tạo được container | (High, N-09) | **ĐÃ SỬA** | 22ef30af (19-11, #258); `docker/socket-proxy/haproxy.cfg.template:2-3,38` chỉ cho start/stop/restart | |
| (không ID) | 09 | Finance socket-proxy dùng `:latest` | (Low) | **ĐÃ SỬA** | `BongTraOffice-Finance/docker-compose.yml:4` đã pin digest; Finance PR #22 (#258) | |

---

### Nguồn 2: `docs-bongtra/danh-gia-office-25-11-2026/` (04 sổ lỗi, 02 bảo mật, 03 vệ tinh)

| ID gốc | Nguồn | Tóm tắt phát hiện | Mức gốc | Trạng thái hiện tại | Bằng chứng | Ghi chú |
|---|---|---|---|---|---|---|
| O-01 | 02, 04 | `GET /api/settings` lộ token Drive | Critical | **CHƯA SỬA** | như AUD-SEC-002 | Chưa thấy dấu hiệu đã ngắt rồi nối lại Drive |
| O-02 | 02, 04 | Tải file bằng `?employee_code=` | Critical | **CHƯA SỬA** | như AUD-SEC-003 | |
| O-03 | 02, 04 | GitHub PAT trong `.git/config`; push main là deploy; không có branch protection | Critical | **SỬA MỘT PHẦN** | `git remote get-url origin` của mọi repo không còn credential; grep `ghp_`/`github_pat_` trong `*/.git/config` không ra kết quả. Branch protection: API trả 404 ở 5 repo | Chưa xác minh token cũ đã bị revoke trên GitHub |
| O-04 | 02, 04 | Gateway không chuẩn hoá path, dùng `..` để lách phân quyền proxy | High | **CHƯA SỬA** (chưa tái hiện) | như AUD-SEC-015 | |
| O-05 | 02, 04 | Proxy Competency mặc định cho phép | High | **CHƯA SỬA** | OW `CompetencyProxyController.php:33` `default => null` | |
| O-06 | 02 | Không có MFA | High | **CHƯA SỬA** | `git grep -il 'totp\|two_factor\|2fa'` trong OW `app` = 0 | |
| O-07 | 02 | PII (CCCD, MST, số tài khoản) và backup không mã hoá | High | **CHƯA SỬA** | Không có cast `'encrypted'` nào trong OW `app/Models`; `Services/Backup/*` không có bước mã hoá | |
| O-08 | 02 | Mount code từ host ở production | High | **CHƯA SỬA** | như AUD-OPS-002 | |
| O-09 / V-07 | 02, 03 | CI không test trước deploy | High | **CHƯA SỬA** | như AUD-OPS-001 | |
| O-10 | 02 | Token lưu trong `localStorage`; không có CSP hay security header | High | **CHƯA SỬA** | `BongTraOffice-Website/frontend/src/context/AuthContext.tsx:37,63`; `frontend/nginx.conf` không có CSP/HSTS/X-Frame/nosniff | |
| O-11 | 02 | `?token=` cho toàn API | Medium | **CHƯA SỬA** | như AUD-SEC-006; issue #140 OPEN | |
| O-12 | 02 | File `approval/` chỉ cần đăng nhập | Medium | **CHƯA SỬA** | như AUD-SEC-007 | |
| O-13 | 02 | Restore công khai | Medium | **CHƯA SỬA** | như AUD-SEC-014 | |
| O-14 | 02 | Ghép lệnh shell khi backup | Medium | **CHƯA SỬA** | như AUD-SEC-011 | |
| O-15 | 02 | Xem được mã đăng nhập của Admin | Medium | **CHƯA SỬA** | như AUD-SEC-004 | |
| O-16 | 02 | Mật khẩu tối thiểu 6 ký tự | Medium | **CHƯA SỬA** | OW `Api/PasswordResetController.php:34`, `Api/AccountController.php:170` `min:6` | |
| O-17 / V-04 | 02, 03 | `X-Office-Gate` là hằng số | Medium | **CHƯA SỬA** | như AUD-SEC-013 | |
| O-18 | 02 | JWT không có `aud`, dùng secret đối xứng | Medium | **CHƯA SỬA** | như AUD-SEC-005 | |
| O-19 | 02 | 132 route không có middleware quyền, không có test ma trận quyền | Medium | **CHƯA SỬA** | Không có file `RouteAuthorization*`/`PermissionMatrix*` trong `backend/tests` (41 file test) | |
| O-20 | 02 | App nhân viên lưu token trong AsyncStorage | Medium | **CHƯA SỬA** | `BongTraOffice-Website/mobile/services/api.ts:3,53`; không dùng `SecureStore` | |
| O-21 | 02 | Rate limit `file` 600/phút/IP | Medium | **CHƯA SỬA** | OW `Providers/AppServiceProvider.php:68` | |
| O-22 | 02 | CORS nhận localhost | Low | **CHƯA SỬA** | như AUD-SEC-012 | |
| O-23 | 02 | `?api_key=` trên URL | Low | **CHƯA SỬA** | OW `Http/Middleware/ApiKeyMiddleware.php:20`; #140 OPEN | |
| O-24 | 02 | JWT Finance cache 7h | Low | **CHƯA SỬA** | như AUD-SEC-018 | |
| O-25 | 02 | Ghi email vào log khi SSO | Low | **CHƯA SỬA** | như AUD-SEC-017 | |
| O-30 | 02 | Dump production nằm trên máy dev | Medium | **CHƯA SỬA** | `DB_BACKUP/` có 5 mục, `Loyalty/backups/` có 26 mục (chỉ đếm, không mở) | |
| O-31 / V-20 | 02, 03 | Secret từng commit (Competency `a647591`) chưa được đổi | High | **CHƯA SỬA** | Office issue #157 OPEN (03-12: "quyết định hoãn"; ghi chép 02-12 nói đã đổi là sai) | |
| V-01 | 03 | Finance không có lớp kiểm quyền thứ hai | High | **CHƯA SỬA** | FI `routes/api.php:82` chỉ có `auth.sso` + `branch.scope`; grep `permission` trong routes = 0 | |
| V-02 | 03 | Agent chat: phiên chat của người khác | Medium | **CHƯA SỬA** | như AUD-SEC-008 | |
| V-03 | 03 | JWT Finance tự viết, `exp` không bắt buộc | Medium | **CHƯA SỬA** | FI `Services/BongTraOfficeClient.php:149` `if (isset($payload['exp']) && …)` | |
| V-05 | 03 | Ghép lệnh shell khi backup (Finance) | Medium | **CHƯA SỬA** | FI `SystemBackupController.php:40` | |
| V-06 | 03 | Cổng `/api/loyalty/*` nhận cả key Office | Low | **ĐÃ SỬA** | FI `Http/Middleware/LoyaltyApiKeyMiddleware.php:12-26`: key Customer (current/previous) hoặc chữ ký HMAC của Office; 2331fa3 (01-12, #91 bước C) | Khi mode=hmac thì key tĩnh không mở được nữa (theo ghi chú #91, prod đã chạy hmac) |
| V-10 | 03 | Marketing JWT tự viết, `exp` không bắt buộc | Medium | **CHƯA SỬA** | MK `Core/Auth/SsoToken.php:32` | |
| V-11 | 03 | Marketing 0 test; gửi mail 2 lần | Medium | **CHƯA SỬA** | như AUD-MKT-001 | |
| V-12 | 03 | Marketing không tự kiểm quyền (có SĐT/email khách) | Medium | **CHƯA SỬA** | grep `permission` trong MK `routes` = 0 | |
| V-21 | 03 | Danh bạ Competency mở | Medium | **CHƯA SỬA** | như AUD-SEC-010 | |
| V-22 | 03 | SSO hạ role | Medium | **CHƯA SỬA** | như AUD-SEC-009 | |
| V-23 | 03 | Log payload SSO (email) | Low | **CHƯA SỬA** | CP `Api/AuthController.php:31` | |
| V-24 | 03 | Competency chỉ có 2 test | Low | **CHƯA SỬA** | Có 3 file test, chỉ 1 file Feature (về S2S) | |
| V-30 | 03 | FnB deploy bằng FTP thường | High | **CHƯA SỬA** | `BongTraFnB/.github/workflows/deploycPanel.yml:55-56` (`port: 21`, `protocol: ftp`); Office issue #159 OPEN | Server đã hỗ trợ FTPS (#159) |
| V-31 | 03 | Đăng nhập portal FnB không giới hạn số lần thử | High | **CHƯA SỬA** | `BongTraFnB/routes/web.php:130` không có `throttle`; `Portal/LoginController.php` không dùng `RateLimiter`/`ThrottlesLogins` | |
| V-32 | 03 | `/api/log-preorder-connection` ghi `$request->all()` trước khi kiểm secret, so bằng `!==`, gọi `env()` | Medium | **CHƯA SỬA** | `BongTraFnB/routes/api.php:36-41` | |
| V-33 | 03 | `/api/upload-fabi-report` so bằng `!==`, dùng tên file do client gửi | Medium | **CHƯA SỬA** | `BongTraFnB/app/Http/Controllers/API/FABIUploadController.php:14,31-33` | |
| V-34 | 03 | Phân quyền theo ID role cứng | Medium | **CHƯA SỬA** | `BongTraFnB/routes/web.php:153,211,272` (`role:1,4`, …) | |
| V-35 | 03 | 26 view dùng `{!! !!}` | Low | **CHƯA SỬA** | `git grep -l "{!!"` trong `resources/views` = 26 file | |
| V-36 | 03 | FnB chạy Laravel đã hết hỗ trợ; không có CI test | Low | **CHƯA SỬA** | `BongTraFnB/composer.json:14` `"laravel/framework": "^9.19"` | Bản 25-11 ghi "Laravel 10" là sai, thực tế là 9 |
| (§3 bản 25-11) | 02 | Tự đánh giá: AUD-SEC-001 "đã giảm"; AUD-LOY-001/002 "đã sửa hoặc đã giảm" | — | **Đính chính** | AUD-SEC-001: CHƯA SỬA. AUD-LOY-001: SỬA MỘT PHẦN. AUD-LOY-002: CHƯA SỬA (bằng chứng ở Nguồn 1) | Không tính vào thống kê |

---

### Nguồn 3: `Loyalty/danh-gia-he-thong-15-11-2026/` (04 bảo mật, 12 so sánh, 13 lộ trình)

Bảng §3 trong `04-bao-mat.md` là trạng thái lại của AUD-SEC-*. Phần đó đã đối chiếu ở Nguồn 1 nên không lặp lại ở đây.

| ID gốc | Nguồn | Tóm tắt phát hiện | Mức gốc | Trạng thái hiện tại | Bằng chứng | Ghi chú |
|---|---|---|---|---|---|---|
| N-01 | 04, 13 (0.1) | GitHub PAT trong URL remote của Office | Critical | **SỬA MỘT PHẦN** | Remote Office hiện là `https://github.com/BongTraFnB/BongTraOffice-Website.git`, không còn credential | Chưa xác minh đã revoke token và xem audit log của org |
| N-02 | 04, 13 (1.1) | Secret thật nằm trong lịch sử git (PreOrder `74e58ce`, Competency `a647591`) | High | **CHƯA SỬA** | Office #157 OPEN, hoãn từ 03-12 | Phần PreOrder (SePay token, DB, mail) không được nhắc trong #157 |
| N-03 | 04, 13 (1.5) | FnB/PreOrder/TuyenDung deploy bằng FTP thường | High | **CHƯA SỬA** | `BongTraPreOrder/.github/workflows/deploycPanel.yml:65`, FnB `:56`; #159 OPEN (gồm cả Proposal) | |
| N-04 | 04, 13 (0.2, 1.7) | `OTP_FIXED_CODE` có hiệu lực ở mọi môi trường | Critical (có điều kiện) | **CHƯA SỬA** (code) · `.env` prod: CHƯA XÁC MINH | `Loyalty/BongTraLoyalty-Customer/backend/app/Services/Auth/OtpService.php:148-166`: không có điều kiện `APP_ENV=production` hay danh sách số test | Từ PR Customer #116 (10-11), mã cố định áp cho mọi số |
| N-05 | 04, 13 (3.2) | Bảng lương không khoá kỳ, sửa không có audit | High | **CHƯA SỬA** | như AUD-DATA-001; không có trạng thái khoá kỳ hay maker-checker trong `PayrollController` | |
| N-06 | 04, 13 (4.4) | CCCD/MST/STK lưu chữ thường; backup không mã hoá | High | **CHƯA SỬA** | như O-07 | |
| N-07 | 04, 13 (1.9) | App Office lưu token trong AsyncStorage | Medium | **CHƯA SỬA** | như O-20 | |
| N-08 | 04 | `VITE_API_KEY` nằm trong bundle công khai | Info | **CHƯA SỬA** (chấp nhận theo thiết kế) | O-23; `ApiKeyMiddleware.php:20` | Chỉ là ghi chú, không cần sửa |
| N-09 | 04, 13 (1.8) | Socket-proxy cho phép tạo container | Medium | **ĐÃ SỬA** | 22ef30af (19-11, #258), Office PR #97; Finance PR #22 | |
| N-10 | 04 | `xlsx@0.18.5` có CVE; có package rác `uninstall` | Low | **CHƯA SỬA** | `BongTraOffice-Website/frontend/package.json:68-69` | |
| N-11 | 04 | Dữ liệu production nằm trên máy dev | Medium | **CHƯA SỬA** | như O-30 | |
| N-12 | 04, 13 (2.7) | Không có Dependabot, gitleaks hay audit dependency | Medium | **CHƯA SỬA** | Không có `.github/dependabot.yml` hay workflow gitleaks trong Office (và 3 repo vệ tinh) | |
| LT-2.2 | 13 | Branch protection cho `main`/`dev` | — | **CHƯA SỬA** | `gh api repos/BongTraFnB/<repo>/branches/main/protection` trả 404 (Office, Finance, Marketing, Competency, FnB) | Bị giới hạn bởi gói GitHub: cần nâng gói hoặc tìm cách khác |
| LT-2.6 | 13 | Môi trường staging | — | **CHƯA SỬA** | Workflow Office chỉ `on: push: branches: [main]` (`main.yml:3-6`) | |
| LT-3.3 | 13, 12 | Thuế TNCN đang tính theo tỷ lệ phẳng | — | **CHƯA SỬA** | OW `Services/PayrollService.php:251-257` (`pit_percent`) | Cần C&B xác nhận luật |
| LT-3.6 | 13 | Offboarding: thu hồi mọi quyền khi nhân viên nghỉ việc | — | **SỬA MỘT PHẦN** | OW `Services/EmployeeService.php:251-256`: xoá token Sanctum và thu hồi phiên Merchant (5cd81e3c, #235). Chưa gọi `FinanceClient::clearTokenCache` khi nghỉ việc (chỉ được gọi ở `AccountController.php:88` và `RoleService.php:304`) | |
| LT-3.7 | 13 | Lưu log chấm công gốc từ máy (có hash) | — | **CHƯA XÁC MINH ĐƯỢC** | Không thấy model `raw_log`/`device_log`; chưa đọc hết `Services/Attendance` | |
| LT-4.1 | 13, 12 | PITR (WAL-G/pgBackRest), backup bất biến | — | **CHƯA SỬA** | grep `wal-g\|pgbackrest` = 0; backup vẫn là dump lên Drive (Drive hết dung lượng: #158 OPEN) | |
| LT-4.5 | 13, 12 | Sentry/Uptime/heartbeat | — | **CHƯA SỬA** | grep `sentry` trong composer/package của Office, Finance, Customer = 0 | |
| LT-5.2 | 13 | JWT có `aud`; HMAC theo request thay cho `X-Office-Gate` | — | **SỬA MỘT PHẦN** | S2S đã chuyển sang HMAC theo request (#91, các issue #133, #135–#139 đã đóng; #134, #140, #141 còn mở). `X-Office-Gate` hằng số và JWT không `aud` vẫn còn | |

---

### Nguồn 4: `docs/technical-audit/` (09-BUG-REPORT, 08-SECURITY-AUDIT)

**Bộ audit này về đâu, ngày nào:** ngày audit **22/10/2026** (dòng đầu `09-BUG-REPORT.md` và `08-SECURITY-AUDIT.md`; mtime file 22-10). Phạm vi gồm **9 repo**: BongTraOffice-Website, Finance, Marketing, Competency, BongTraFnB, BongTraPreOrder, BongTraPreOrder-Proposal, BongTraTuyenDung, BongTraBackend (Java) (`01-REPOSITORY-OVERVIEW.md`). Thư mục `docs/` không phải git repo. Lưu ý về độ tin cậy: bảng điểm cho BongTraBackend 9.2/10 và "coverage 75%" chưa được kiểm lại. Các BUG đã đối chiếu đều khớp code thật.

| ID gốc | Nguồn | Tóm tắt phát hiện | Mức gốc | Trạng thái hiện tại | Bằng chứng | Ghi chú |
|---|---|---|---|---|---|---|
| BUG-01 | 09, 08 §2.1 | Webhook SePay của PreOrder bỏ qua xác thực khi token rỗng hoặc sau `config:cache` | CRITICAL | **CHƯA SỬA** | `BongTraPreOrder/app/Http/Middleware/SepayWebhook.php:16-24` (giống hệt lúc audit; cả `origin/dev` và nhánh feature cũng không có `hash_equals`) | Mức thực tế phụ thuộc `.env` và việc prod có chạy `config:cache` hay không (CHƯA XÁC MINH) |
| BUG-02 | 09, 08 §2.2 | FnB deploy FTP qua port 21 | CRITICAL | **CHƯA SỬA** | như V-30; #159 OPEN | |
| BUG-03 | 09, 08 §2.3 | Finance `Program::create($request->all())` (mass assignment) | HIGH | **CHƯA SỬA** | FI `Api/ProgramController.php:36,71,92,99,111` | |
| BUG-04 | 09, 08 §2.5 | Gọi `env()` ngoài thư mục `config/` (PreOrder, Competency) | HIGH | **SỬA MỘT PHẦN** | Competency: `ApiKeyMiddleware.php` đã bị xoá (1c5d43b, 01-12, #91 bước F), grep `env(` trong CP `app` = 0, nên phần Competency **không còn áp dụng**. PreOrder: vẫn còn 17 chỗ `env(` trong `app/`, ví dụ `CheckoutController.php:1483,1530`, `ConfigController.php:61` | |
| BUG-05 | 09 | PreOrder xoá user theo email sau khi đơn được thanh toán | HIGH | **CHƯA SỬA** | `BongTraPreOrder/app/Http/Controllers/CheckoutController.php:562,711,1575` | Cần xác nhận lại nghiệp vụ: có thể là chủ ý (xoá tài khoản tạm) |
| BUG-06 | 09, 08 §2.4 | Mobile Office lưu Bearer trong AsyncStorage | HIGH | **CHƯA SỬA** | như O-20 | |
| BUG-07 | 09 | `catch (Throwable $e) {}` nuốt lỗi khi commit kho | HIGH | **CHƯA SỬA** | `BongTraPreOrder/app/Http/Controllers/CheckoutController.php:699-701` | |
| BUG-08 | 09 | Mật khẩu fallback của DB Competency viết cứng trong code | HIGH | **CHƯA SỬA** | OW `config/backup_services.php:26` (`env('COMPETENCY_DB_PASSWORD', '***')`) | #157 ghi cần đổi mật khẩu DB Competency |
| BUG-09 | 09 | 7 khối `catch` rỗng trong BadgeController | MEDIUM | **CHƯA SỬA** | OW `Api/BadgeController.php:208,218,234,242,250,258,266` | |
| BUG-10 | 09 | Nuốt lỗi khi đồng bộ chấm công | MEDIUM | **CHƯA SỬA** | OW `Services/Attendance/SyncOps.php:607,978,985` | Đánh giá lại: đây là fallback khi parse ngày giờ, tác động thấp (P3) |
| BUG-11 | 09 | FnB đọc/ghi thẳng DB của PreOrder | MEDIUM | **CHƯA SỬA** | `BongTraFnB/config/database.php:66` (connection `legacy`); `app/Exports/OrdersExport.php:21`, `Admin/Concerns/LogsPreorderChanges.php:15` | |
| BUG-12 | 09 | `GET /crons/execute-jobs` không có xác thực | MEDIUM | **CHƯA SỬA** | `BongTraPreOrder/routes/web.php:71-73`; `CronController.php:11-18` chạy `PurgeExpiredOrders` đồng bộ | |
| BUG-13 | 09, 08 §2.6 | So token webhook bằng `!==` | MEDIUM | **CHƯA SỬA** | `SepayWebhook.php:21` | |
| BUG-14 | 09 | Số tài khoản ngân hàng viết cứng trong Blade | LOW | **CHƯA SỬA** | `BongTraPreOrder/resources/views/pages/client/order/step4-payment.blade.php` (grep = 1) | |
| BUG-15 | 09, 08 §2.7 | FnB chạy Laravel 9 đã EOL | LOW (08 ghi MEDIUM) | **CHƯA SỬA** | `BongTraFnB/composer.json:14` | |
| BUG-16 | 09 | Route sai chính tả `/unsubcribe` | LOW | **CHƯA SỬA** | `BongTraFnB/routes/web.php:108` | |
| SEC-LOW-CSP | 08 §1 | Thiếu Content-Security-Policy | LOW | **CHƯA SỬA** | như O-10 | |

---

### Thống kê (phần A)

| Nguồn | Tổng | ĐÃ SỬA | SỬA MỘT PHẦN | CHƯA SỬA | KHÔNG CÒN ÁP DỤNG | CHƯA XÁC MINH ĐƯỢC |
|---|---|---|---|---|---|---|
| 1. Review 11-11 (45 ID AUD + 2 dòng không ID) | 47 | 2 | 4 | 41 | 0 | 0 (*) |
| 2. Review 25-11 (O-xx, V-xx) | 49 | 1 | 1 | 47 | 0 | 0 (*) |
| 3. Review Loyalty 15-11 (N-01..12 + 8 mục lộ trình) | 20 | 1 | 3 | 15 | 0 | 1 |
| 4. Technical audit 22-10 (BUG-01..16 + CSP) | 17 | 0 | 1 | 16 | 0 (**) | 0 |
| **Tổng (có trùng lặp giữa các nguồn)** | **133** | **4** | **9** | **119** | **0** | **1** |

(*) Trạng thái code đã rõ, nhưng còn một phần phụ thuộc production chưa xác minh được: AUD-SEC-003/O-02 (`.env` prod), AUD-SEC-015/O-04 (chưa tái hiện), N-04 (`OTP_FIXED_CODE` prod), BUG-01 (`config:cache` prod).
(**) Phần Competency của BUG-04 đã không còn áp dụng; dòng này được tính là SỬA MỘT PHẦN.

Kết luận: từ 11-11 đến 08-12, gần như **chưa có lỗi Critical/High nào của review 11-11 được vá**. Những việc đã làm xong chỉ gồm: siết socket-proxy (#258), S2S HMAC (#91, giải quyết V-06 và một phần LT-5.2), PIN chống dò và đếm nguyên tử (cb409084), validate payload Loyalty (b765e0b3), luôn duyệt với đề nghị Merchant/voucher/hạng, gỡ PAT khỏi remote. Các vá ngắn đã được đề xuất từ 15-11 (AUD-SEC-002/003/004, khoảng 1 ngày công) vẫn chưa làm.

---

### Còn mở quan trọng (phần A) — đã chuyển vào [30](30-so-dang-ky-loi.md)

Danh sách lỗi cũ còn mở, mức cao, để chuyển vào sổ lỗi mới. Đã gộp các ID trùng nhau. Mức tính theo thang mới.

| # | ID gốc (gộp) | Hệ thống | Mô tả ngắn | Mức mới | Bằng chứng chính | Issue GH |
|---|---|---|---|---|---|---|
| 1 | AUD-SEC-002 / O-01 | Office | `GET /api/settings` trả token Google Drive (nơi chứa backup không mã hoá của mọi DB) cho mọi nhân viên | **P0** | OW `routes/api.php:921`; `SystemSettingController.php:11-24` | Chưa có |
| 2 | AUD-SEC-003 / O-02 / O-21 | Office | Tải file riêng tư bằng `?employee_code=` (mặc định bật), throttle 600/phút/IP | **P0** | OW `config/filesystems.php:32`; `AppServiceProvider.php:68` | Chưa có |
| 3 | AUD-SEC-001 | Office + Finance | Quyền xem Finance sửa/xoá được `sales_items`, ghi cột tuỳ ý, không kiểm chi nhánh | **P0** | OW `routes/api.php:288-290`, `EmployeeDrinkOrderCorrectionGateController.php:18-21,112`; FI `OrderCorrectionController.php:53,75` | Chưa có |
| 4 | AUD-FIN-001 / LT-3.1 | Finance → Loyalty | Bill huỷ/hoàn không bao giờ sang Loyalty, nên điểm/voucher không bị thu hồi | **P0** (mất tiền; cần chốt chính sách) | FI `LoyaltyExportService.php:494-502` (chỉ đọc) | Chưa có |
| 5 | BUG-01 / BUG-13 / BUG-04 (PreOrder) | PreOrder | Webhook SePay bỏ qua xác thực khi `env()` rỗng; so bằng `!==`; nhận token qua query | **P0** (có điều kiện, cần kiểm prod) | `BongTraPreOrder/app/Http/Middleware/SepayWebhook.php:16-24` | Chưa có |
| 6 | N-04 | Loyalty Customer | `OTP_FIXED_CODE` áp cho mọi số ở mọi môi trường, không chặn khi production | **P1** (lên P0 nếu prod đang đặt biến này) | `Customer/backend/app/Services/Auth/OtpService.php:148-166` | Chưa có |
| 7 | AUD-SEC-015 / O-04 / V-01 / V-12 | Office gateway + vệ tinh | Không chuẩn hoá path (`..`) ở 4 proxy; Finance/Marketing không có lớp kiểm quyền thứ hai | **P1** (cần tái hiện) | OW `FinanceProxyController.php:28`, `MarketingProxyController.php:73`, `CompetencyProxyController.php:26` | Chưa có |
| 8 | AUD-SEC-004 / O-15 | Office | Người có `account.token` đọc được mã đăng nhập của Admin | **P1** | OW `AuthController.php:189-215` | Chưa có |
| 9 | AUD-FIN-002 | Finance | Chunk import lỗi bị nuốt, batch vẫn `completed`, mất bill (ảnh hưởng điểm, doanh thu, lương theo doanh thu) | **P1** | FI `CleanDataService.php:329-339` | Chưa có |
| 10 | AUD-FIN-003 / AUD-FIN-007 | Finance → Loyalty | Bill sửa sau khi Loyalty đã kéo không được gửi lại; `ready` không xét batch lỗi | **P1** | FI `LoyaltyExportService.php:148-149,170-184` | Chưa có |
| 11 | AUD-FIN-005 | Office → Finance | Retry khi timeout áp cả cho POST/PUT/DELETE, gây ghi trùng | **P1** | OW `FinanceClient.php:78` | Chưa có |
| 12 | AUD-LOY-002 | Office Loyalty | Timeout thì đánh `failed`, đề nghị mới mang key mới, cộng điểm 2 lần | **P1** | OW `LoyaltyPointAdjustmentService.php:368-374` | Chưa có |
| 13 | AUD-LOY-003 | Office Loyalty | Cộng điểm dưới 500 tự áp dụng, không trần cộng dồn, nên chia nhỏ để né duyệt | **P1** | OW `LoyaltyPointAdjustmentService.php:23-31` | Chưa có |
| 14 | AUD-DATA-001 / N-05 | Office lương | Sửa/xoá dòng lương bằng query builder: không audit, không transaction, không khoá kỳ | **P1** | OW `PayrollController.php:269-296` | Chưa có |
| 15 | AUD-OPS-001 / O-09 / LT-2.2 | 5 repo Office | Push `main` là deploy, không test, không branch protection | **P1** | `.github/workflows/main.yml` (0 bước test); API protection 404 | Chưa có |
| 16 | AUD-OPS-002 / O-08 | Office | Production chạy code mount từ host, rollback image không rollback được code | **P1** | `docker-compose.yml:56-59,135-137,176-178` | Chưa có |
| 17 | AUD-OPS-003 / AUD-OPS-004 | Office (+3 vệ tinh) | Restore `DROP SCHEMA` trước, `psql` không `ON_ERROR_STOP`; migrate không có backup trước | **P1** | OW `BackupRestoreOps.php:137-171`; `main.yml:187` | Chưa có |
| 18 | O-31 / V-20 / N-02 / BUG-08 | Office, Competency, PreOrder | Secret từng lộ (git history, mật khẩu fallback trong code) chưa được đổi | **P1** | #157 (hoãn); OW `config/backup_services.php:26` | #157 OPEN |
| 19 | V-30 / N-03 / BUG-02 | FnB, PreOrder, TuyenDung, Proposal | Deploy cPanel bằng FTP không mã hoá | **P1** | `deploycPanel.yml` (`protocol: ftp`) | #159 OPEN |
| 20 | V-31 | FnB | Đăng nhập portal không giới hạn số lần thử | **P1** | `BongTraFnB/routes/web.php:130` | Chưa có |
| 21 | O-07 / N-06 | Office | CCCD/MST/STK lưu chữ thường; backup không mã hoá | **P1** | Không có cast `encrypted`; `Services/Backup/*` | Chưa có |
| 22 | O-06 | Office | Không có MFA cho tài khoản đặc quyền | **P1** | grep totp = 0 | Chưa có |
| 23 | BUG-07 | PreOrder | Nuốt lỗi khi commit kho sau khi đã thanh toán, gây bán vượt số lượng | **P1** | `CheckoutController.php:699-701` | Chưa có |
| 24 | BUG-05 | PreOrder | Xoá user theo email sau khi thanh toán | **P1** (cần xác nhận nghiệp vụ) | `CheckoutController.php:562,711,1575` | Chưa có |
| 25 | AUD-SEC-014 / O-13 | Office | Restore DR công khai, chỉ cần `BACKUP_TOKEN`, chạy SQL tuỳ ý | **P2** | OW `routes/api.php:164-169` | Chưa có |
| 26 | AUD-SEC-008 / V-02 | Finance | Agent chat đọc/xoá/ghi phiên chat của người khác | **P2** | FI `AgentController.php:105-118` | Chưa có |
| 27 | AUD-SEC-007 / O-12 | Office | File `approval/meeting/announcements` chỉ cần đăng nhập là đọc được | **P2** | `StorageGateController.php:19,32-34` | Chưa có |
| 28 | AUD-SEC-006 / O-11 / O-23 | Office | `?token=` và `?api_key=` trên URL | **P2** | `TokenToHeader.php:14-16`; `ApiKeyMiddleware.php:20` | #140 OPEN |
| 29 | AUD-SEC-013 / AUD-SEC-005 / O-18 / V-03 / V-10 | Office ↔ vệ tinh | `X-Office-Gate` hằng số; JWT không `aud`, `exp` không bắt buộc | **P2** | `FinanceClient.php:65`; `BongTraOfficeClient.php:149`; `SsoToken.php:32` | Chưa có |
| 30 | AUD-SEC-011 / O-14 / V-05 | Office, Finance, Marketing | Ghép lệnh shell lồng nhau khi backup/restore | **P2** | `BackupRestoreOps.php:157,166`; `SystemBackupController.php:40/32` | Chưa có |
| 31 | O-10 / SEC-LOW-CSP | Office web | Token trong `localStorage`, không có CSP/HSTS | **P2** | `AuthContext.tsx:37,63`; `frontend/nginx.conf` | Chưa có |
| 32 | O-20 / N-07 / BUG-06 | Office mobile | Token trong AsyncStorage | **P2** | `mobile/services/api.ts:53` | Chưa có |
| 33 | AUD-SEC-009 / V-22 | Competency | SSO hạ role HR/Admin về `employee`; token trên URL | **P2** | CP `AuthController.php:42`; OW `CompetencySsoController.php:43` | Chưa có |
| 34 | AUD-SEC-010 / O-05 / V-21 | Office → Competency | Proxy mặc định cho phép (danh bạ, sync) | **P2** | `CompetencyProxyController.php:33` | Chưa có |
| 35 | AUD-MKT-001 / V-11 | Marketing | 0 test; job gửi mail không claim nguyên tử, có thể gửi 2 lần | **P2** | MK `SendCampaignEmailJob.php:35` | Chưa có |
| 36 | BUG-03 | Finance | Mass assignment ở Program/Combo/Condition | **P2** | FI `ProgramController.php:36,71,92,99,111` | Chưa có |
| 37 | BUG-12 | PreOrder | Endpoint cron không có xác thực | **P2** | `BongTraPreOrder/routes/web.php:71-73` | Chưa có |
| 38 | AUD-FIN-006 | Finance | `cancelled-bills` lộ exception, không giới hạn khoảng ngày, unique sai khoá | **P2** | FI `LoyaltyApiController.php:166-201` | Chưa có |
| 39 | AUD-DATA-002 | Finance | Audit sửa đơn lưu tên thay vì id; không có transaction | **P2** | FI `OrderCorrectionController.php:83-84` | Chưa có |
| 40 | O-16 / O-19 | Office | Mật khẩu tối thiểu 6 ký tự; không có test ma trận quyền | **P2** | `PasswordResetController.php:34` | Chưa có |
| 41 | N-11 / O-30 | Máy dev | Dump production và PII nằm trên máy dev | **P2** | `DB_BACKUP/` (5), `Loyalty/backups/` (26) | Chưa có |
| 42 | V-32 / V-33 / V-34 / BUG-15 / BUG-11 | FnB | Log secret trước khi kiểm, so bằng `!==`, role ID cứng, Laravel 9 EOL, dùng chung DB với PreOrder | **P2** | `BongTraFnB/routes/api.php:36-41`, `FABIUploadController.php:14,31`, `composer.json:14` | Chưa có |

Lỗi mức thấp còn mở (P3, không đưa vào bảng trên): AUD-SEC-012, 016 (phần còn lại), 017, 018, AUD-CMP-001, AUD-FIN-004, 008, AUD-LOY-004 (phần encode path), AUD-CODE-001/002/003, N-10, N-12, V-23, V-24, V-35, BUG-09, 10, 14, 16.

---

---

# Phần B — Loyalty 23-10, PreOrder 28-11, Đo lường, Phân ca, Lịch sử phát triển

> Ngày chốt: 08-12-2026 · Chỉ đọc · Nhánh đối chiếu: `origin/main` của từng repo (đã fetch sẵn), trừ khi ghi khác.
> Commit tham chiếu: Customer `5e21d8b` (03-12) · Merchant `e0e7ef9` (04-12) · Office-Website `d879a81b` (08-12, `origin/dev` `0465a4e5`) · Office-Finance `f45f7e3` (08-12) · PreOrder `main` `e555488` (20-10), `origin/staging` `11b7853`, `origin/dev` `56a3950` (08-12).
> Ký hiệu trạng thái: **ĐÃ SỬA** · **SỬA MỘT PHẦN** · **CHƯA SỬA** · **KHÔNG CÒN ÁP DỤNG** (bối cảnh/quyết định đã đổi) · **CHƯA XÁC MINH ĐƯỢC** (ngoài code hoặc cần dữ liệu prod).
> Đường dẫn viết tắt: `LC/` = `Loyalty/BongTraLoyalty-Customer/backend/`, `LM/` = `Loyalty/BongTraLoyalty-Merchant/`, `OW/` = `BongTraOffice-Website/`, `OF/` = `BongTraOffice-Finance/backend/`, `PO/` = `BongTraPreOrder/`.

---

### 1. Nguồn 1 — review-loyalty-bongtra (23-10-2026)

Bối cảnh: review 23-10 đánh giá **outline/kế hoạch trước khi code**. Đến 08-12, Loyalty đã code bằng Laravel (Customer 519 commit, 137 migration; Merchant 164 commit) và đang chạy prod. Phần lớn phát hiện "chặn code" đã được giải quyết bằng code hoặc bằng một quyết định khác khuyến nghị. Riêng tài liệu `docs-bongtra/app-loyalty/` **không được cập nhật**: file sửa cuối 14-11, bảng quyết định `11-cau-hoi-va-quyet-dinh.md:13-60` vẫn ghi K1–K14, C1–C23 là "Mở", nhật ký quyết định dừng ở 21/10 (`:136`) → THỰC TẾ CODE ≠ TÀI LIỆU.

#### 1a. F-001…F-038 (`13-phu-luc-tat-ca-phat-hien.md`)

| ID gốc | Nguồn | Tóm tắt | Mức gốc | Trạng thái | Bằng chứng | Ghi chú |
|---|---|---|---|---|---|---|
| F-001 | 13-phu-luc | Xung đột luồng quầy (quét QR bill vs gõ SĐT POS) | Critical | KHÔNG CÒN ÁP DỤNG | `LC/database/migrations/2026_10_28_100000_allow_self_scan_earn_claims.php:29-31` (2 luồng: `counter` + `app_self`), `2026_11_19_130200_add_entry_method_to_earn_claims.php` | Chốt hỗ trợ cả thu ngân ghi nhận lẫn khách tự quét, đối soát sau với FABI |
| F-002 | 13-phu-luc | Năng lực POS IPOS (in QR, d05) chưa xác nhận | Critical | SỬA MỘT PHẦN | d05 lấy qua Finance: `LC/app/Console/Commands/FinancePullCommand.php`, `routes/console.php:49-72`; bảng `pos_invoices` | Phần in QR trên bill: CHƯA XÁC MINH trên máy in thật |
| F-003 | 13-phu-luc | Nhân viên gom bill khách vãng lai | Critical | SỬA MỘT PHẦN | `LC/database/migrations/2026_10_27_100000_create_program_settings_table.php:40-43` (`claim_window_end 03:00`, `max_claims_per_phone_per_day=5`, `max_same_actor_phone_per_day=3`); `LC/app/Services/Earn/EarnClaimFlagger.php`, `CounterAnomalyService.php` | Không có cửa sổ 3 giờ và trần 2 bill/ngày như khuyến nghị; thay bằng cờ nghi vấn + duyệt |
| F-004 | 13-phu-luc | Bus factor = 1 | Critical | CHƯA SỬA | `git shortlog -sn --no-merges --since=2026-10-01 origin/main`: Customer 357/378 commit (94%) từ 1 tác giả; Merchant 94/116 (81%) | Rủi ro nhân sự vẫn nguyên |
| F-005 | 13-phu-luc | Chưa có mô hình kinh tế loyalty / hạch toán nợ điểm | Critical | CHƯA XÁC MINH ĐƯỢC | Không thấy cấu hình trần ngân sách trong `LC/app/Data/Program/*` | Việc kế toán, ngoài code |
| F-006 | 13-phu-luc | Thiếu tuân thủ NĐ 13/2023 (consent, DPIA) | Critical | SỬA MỘT PHẦN | `LC/.../2026_10_24_100100_create_customer_consents_table.php:12-23` (log đồng ý append-only, tách `document`/`marketing`); `2026_10_24_100000_create_legal_documents_table.php`; `AccountDeletionService.php`; access log (issue Customer #155 đã đóng 19-11) | DPIA/hồ sơ nộp cơ quan: CHƯA XÁC MINH |
| F-007 | 13-phu-luc | Docs không có milestone/DoD | High | KHÔNG CÒN ÁP DỤNG | Dự án đã triển khai prod | Nhưng tài liệu kế hoạch chưa cập nhật (xem đầu mục 1) |
| F-008 | 13-phu-luc | Chưa đặc tả Ledger | High | ĐÃ SỬA | `LC/app/Services/Point/PointLedger.php:29-91` (ghi qua ledger, khoá dòng, idempotency), `2026_10_27_120200_create_point_batches_table.php:34` | |
| F-009 | 13-phu-luc | Chưa có phương án chuyển thành viên cũ | High | ĐÃ SỬA | `LC/.../2026_11_01_100000_create_legacy_fabi_tables.php`, `LC/app/Console/Commands/LegacyFabiCommand.php:20`, `2026_10_30_130000_add_tier_override_to_customers_table.php` | Quy tắc quy đổi cụ thể: CHƯA XÁC MINH so với khuyến nghị |
| F-010 | 13-phu-luc | Thiếu kế hoạch UAT/Pilot/CSKH | High | CHƯA XÁC MINH ĐƯỢC | Có module hỗ trợ khách (`2026_11_01_140000_create_support_tickets_tables.php`); không thấy tài liệu UAT/pilot | |
| F-011 | 13-phu-luc | Thiếu kế hoạch truyền thông POSM | Medium | CHƯA XÁC MINH ĐƯỢC | — | Ngoài code |
| F-012 | 13-phu-luc | 3 hạng (PDF) vs 4 hạng (Docs) | High | KHÔNG CÒN ÁP DỤNG | `LC/database/seeders/TierSeeder.php:19-34` (silver/gold/platinum/diamond) | Đã chốt 4 hạng, ngược khuyến nghị 3 hạng |
| F-013 | 13-phu-luc | Voucher sinh nhật thiếu đơn tối thiểu | High | SỬA MỘT PHẦN | `LC/.../2026_10_27_130000_create_vouchers_table.php:22` (`min_order_value`), `2026_11_04_100000_add_auto_grant_to_vouchers.php:33` (`conditions.min_spend`) | Có trường cấu hình; giá trị đang đặt trên prod CHƯA XÁC MINH |
| F-014 | 13-phu-luc | Mâu thuẫn chu kỳ xét hạng | High | ĐÃ SỬA | `LC/app/Console/Commands/EvaluateTierCyclesCommand.php`, `routes/console.php:108`, `2026_11_01_110000_create_customer_tier_periods_table.php` | |
| F-015 | 13-phu-luc | Thiếu rules engine ưu đãi lễ/Tết | Medium | ĐÃ SỬA | `2026_11_19_170000_create_customer_segments_table.php`, `2026_11_19_180000_create_campaigns_table.php`, `VoucherAutoGrantService.php` | Làm vượt phạm vi MVP |
| F-016 | 13-phu-luc | Thiếu công thức làm tròn | Medium | ĐÃ SỬA | `LC/app/Data/Program/EarnSettings.php:214-219` (floor trước, nhân hệ số sau) | Khớp `docs-bongtra/app-loyalty/02-quy-tac-chuong-trinh.md:27-33` |
| F-017 | 13-phu-luc | Số dư âm khi huỷ đơn sau tiêu điểm | High | SỬA MỘT PHẦN | `LC/app/Services/Point/PointLedger.php:49-51` chặn số dư âm (throw `InsufficientPointsException`) | Chọn không cho âm; luồng thu hồi điểm khi bill huỷ sau khi đã tiêu: CHƯA XÁC MINH |
| F-018 | 13-phu-luc | Dùng điểm giảm tiền vs đổi quà | Critical | KHÔNG CÒN ÁP DỤNG | `LC/routes/api.php:166-169` (`rewards/{id}/redeem`: đổi điểm lấy voucher), `:220-221` (Merchant `voucher/validate`, `voucher/redeem`) | Đã chọn mô hình voucher (biến thể B) |
| F-019 | 13-phu-luc | Thời hạn điểm FIFO vs 31/12 | Medium | ĐÃ SỬA | `EarnSettings.php` `pointsExpireAfterBill()`, `ExpirePointsCommand.php`, `routes/console.php:94`, `PointLedger.php:41,208` | |
| F-020 | 13-phu-luc | Cấm cộng dồn điểm + voucher SN | High | CHƯA XÁC MINH ĐƯỢC | Không tìm thấy luật cộng dồn trong `MerchantVoucherService.php` | Khi đã chuyển sang mô hình voucher, câu hỏi chuyển thành "nhiều voucher/1 bill" |
| F-021 | 13-phu-luc | Ưu đãi SN theo hạng cao nhất 3 tháng | Medium | ĐÃ SỬA | `LC/app/Services/Voucher/VoucherAutoGrantService.php:43` (`BIRTHDAY_TIER_MONTHS = 3`), `:66-74` | |
| F-022 | 13-phu-luc | Thiếu mã 6 số động (OTP 5 phút) dùng điểm | Critical | KHÔNG CÒN ÁP DỤNG | Dùng mã voucher + Idempotency: `2026_10_30_170000_add_idempotency_and_revert_to_voucher_redemptions.php` | Mô hình đổi |
| F-023 | 13-phu-luc | Checkbox đồng ý chưa tách vận hành/tiếp thị | Medium | ĐÃ SỬA | `customer_consents.kind` = `document`/`marketing` (migration `:16`), `LC/routes/api.php:118-120` | |
| F-024 | 13-phu-luc | Thiếu App Merchant nhận đơn online | High | SỬA MỘT PHẦN | `LM/backend/app/Services/Order/OrderService.php`, `LM/mobile/src/app/orders/` | Phạm vi thực của "đơn online": CHƯA XÁC MINH |
| F-025 | 13-phu-luc | Thiếu màn nhật ký ca Merchant | High | ĐÃ SỬA | `LM/mobile/src/app/shifts.tsx`, `voucher-shift.tsx`; `LM/backend/routes/api.php:96` (`shift/status`) | |
| F-026 | 13-phu-luc | Điểm Pending vs cộng ngay | Critical | ĐÃ SỬA | `LC/.../2026_10_27_110000_create_earn_claims_table.php:23,54` (pending/confirmed/rejected); `PointLedger::recordPendingEarn/settlePending/cancelPending` `:91-207` | |
| F-027 | 13-phu-luc | Thiếu unique chống quét trùng | High | ĐÃ SỬA | `LC/.../2026_11_08_100000_allow_resubmit_rejected_counter_claims.php:14`, `2026_11_09_130000_allow_rescan_rejected_self_claims.php:12` (partial unique index) | |
| F-028 | 13-phu-luc | Cửa sổ quét bill trong ngày vs 24–48h | Medium | ĐÃ SỬA | `program_settings` `claim_window_end = 03:00` (`2026_10_27_100000_...:40`), `EarnSettings::businessDateOfPurchase` | |
| F-029 | 13-phu-luc | Chưa có tích hợp SePay/VietQR | High | CHƯA SỬA | Không có `sepay|vietqr` trong `LC/app`, `LM/backend/app` | Theo review: Phase 3, không chặn |
| F-030 | 13-phu-luc | Thiếu đối soát đơn online | High | CHƯA SỬA | — | Phase 3 |
| F-031 | 13-phu-luc | Claim treo Pending không hết hạn | High | ĐÃ SỬA | `LC/app/Console/Commands/ReconcileSweepCommand.php` (`rejectUnmatched`, cảnh báo thiếu d05), `routes/console.php:79` | |
| F-032 | 13-phu-luc | Thiếu đối chiếu giảm giá IPOS vs mã app | High | SỬA MỘT PHẦN | `LC/app/Services/Voucher/PosVoucherUsageMarker.php`, `2026_11_05_100100_add_suspected_duplicate_to_voucher_redemptions.php`, `AuditRewardVouchersCommand.php` | Chưa thấy báo cáo giảm trừ doanh thu hằng ngày cho kế toán |
| F-033 | 13-phu-luc | Thiếu báo cáo bất thường | Medium | ĐÃ SỬA | `LC/app/Services/Earn/CounterAnomalyService.php`, `EarnClaimFlagger.php`, `LM/backend/routes/api.php:100` (`reports/anomalies`) | |
| F-034 | 13-phu-luc | Phase 2 chưa gắn tài sản PreOrder | Medium | CHƯA XÁC MINH ĐƯỢC | — | PreOrder không có thay đổi logic từ 20-10 |
| F-035 | 13-phu-luc | Chưa có kế hoạch API GreenSM | Medium | CHƯA SỬA | — | Không chặn |
| F-036 | 13-phu-luc | Scope creep, không phân kỳ MVP | High | KHÔNG CÒN ÁP DỤNG | Đã làm cả đổi điểm, voucher, campaign, segment, tặng điểm (`2026_11_26_100000_create_point_gifts_table.php`) | Phạm vi tiếp tục nở (rủi ro bảo trì) |
| F-037 | 13-phu-luc | Thiếu deadline thiết kế Marketing | Medium | KHÔNG CÒN ÁP DỤNG | App đã phát hành | |
| F-038 | 13-phu-luc | Thiếu SOP/đào tạo thu ngân | High | CHƯA XÁC MINH ĐƯỢC | Office có module `Guides` (`lich-su-phat-trien-office-bongtra-29-11-2026.md:153-154`); không thấy SOP quầy Loyalty cụ thể | |

#### 1b. Sổ rủi ro R-001…R-016 (`10-so-dang-ky-rui-ro.md`)

| ID gốc | Nguồn | Tóm tắt | Mức gốc | Trạng thái | Bằng chứng | Ghi chú |
|---|---|---|---|---|---|---|
| R-001 | 10-so-dang-ky | Xung đột luồng quầy | 25 | KHÔNG CÒN ÁP DỤNG | như F-001 | |
| R-002 | 10-so-dang-ky | Máy in không in QR | 20 | CHƯA XÁC MINH ĐƯỢC | Có fallback gõ mã hoá đơn (luồng `counter` 5 ký tự, migration `2026_10_28_...:37`) | |
| R-003 | 10-so-dang-ky | Thu ngân gom bill | 20 | SỬA MỘT PHẦN | như F-003 | |
| R-004 | 10-so-dang-ky | Bus factor = 1 | 20 | CHƯA SỬA | như F-004 | |
| R-005 | 10-so-dang-ky | Vỡ ngân sách voucher SN | 16 | SỬA MỘT PHẦN | như F-013 | |
| R-006 | 10-so-dang-ky | SMS OTP pumping | 16 | SỬA MỘT PHẦN | `LC/app/Providers/AppServiceProvider.php:117-131` (3/phút + 10/giờ theo SĐT, theo IP/giờ) | Không có captcha/trần chi phí ngày (không thấy `turnstile|captcha`) |
| R-007 | 10-so-dang-ky | Vi phạm NĐ 13 | 15 | SỬA MỘT PHẦN | như F-006 | Kiểm tuổi tối thiểu: chưa có (xem Q-13) |
| R-008 | 10-so-dang-ky | d05 gián đoạn | 12 | ĐÃ SỬA | `ReconcileSweepCommand` cảnh báo `missingCoverage`, `FinanceCheckCommand`, catch-up `routes/console.php:56-62` | |
| R-009 | 10-so-dang-ky | Store từ chối (thiếu xoá tài khoản) | 12 | ĐÃ SỬA | `LC/routes/api.php:110-112` (deletion-request), `AnonymizeDeletedCustomers.php` | |
| R-010 | 10-so-dang-ky | Khủng hoảng khách cũ | 12 | SỬA MỘT PHẦN | Legacy FABI import + tier override (F-009) | Hiệu quả truyền thông: CHƯA XÁC MINH |
| R-011 | 10-so-dang-ky | Chờ tài khoản Apple Developer | 12 | KHÔNG CÒN ÁP DỤNG | App khách đã phát hành, có OTA production (`Loyalty/BongTraLoyalty-Customer/mobile/eas.json`) | |
| R-012 | 10-so-dang-ky | Race condition điểm | 10 | ĐÃ SỬA | `PointLedger.php:32-51` khoá dòng khách; 67 lần `lockForUpdate` trong `LC/app` | |
| R-013 | 10-so-dang-ky | Thu ngân ngại hướng dẫn | 9 | CHƯA XÁC MINH ĐƯỢC | Có bảng xếp hạng NV `LM/backend/app/Services/Report/StaffLeaderboardService.php` | |
| R-014 | 10-so-dang-ky | Lệch làm tròn | 6 | ĐÃ SỬA | như F-016 | |
| R-015 | 10-so-dang-ky | Quầy mất mạng | 6 | CHƯA XÁC MINH ĐƯỢC | — | Vận hành |
| R-016 | 10-so-dang-ky | Phụ thuộc GreenSM | 6 | CHƯA SỬA | — | Phase 3 |

#### 1c. Câu hỏi mở Q-01…Q-16 (`11-cau-hoi-mo.md`)

| ID gốc | Nguồn | Tóm tắt | Mức gốc | Trạng thái | Bằng chứng | Ghi chú |
|---|---|---|---|---|---|---|
| Q-01 | 11-cau-hoi | Chốt luồng quầy | Chặn code | ĐÃ SỬA (đã chốt trong code) | như F-001 | Tài liệu vẫn ghi "Chờ CEO" |
| Q-02 | 11-cau-hoi | Đơn tối thiểu voucher SN | Chặn code | SỬA MỘT PHẦN | như F-013 | Giá trị chốt chưa thấy trong tài liệu |
| Q-03 | 11-cau-hoi | Bảo lưu thành viên cũ | Trước Sprint 1 | ĐÃ SỬA | như F-009 | |
| Q-04 | 11-cau-hoi | Bổ sung dev Mobile | Chặn code | CHƯA SỬA | như F-004 | |
| Q-05 | 11-cau-hoi | Trần ngân sách % DT | Trước Sprint 1 | CHƯA XÁC MINH ĐƯỢC | — | |
| Q-06 | 11-cau-hoi | Cửa hàng pilot | Trước Sprint 1 | KHÔNG CÒN ÁP DỤNG | Đã chạy toàn chuỗi (bảng `stores` + mapping Finance) | |
| Q-07 | 11-cau-hoi | Giờ đóng cửa sổ quét | Chặn code | ĐÃ SỬA | 03:00 (F-028) | |
| Q-08 | 11-cau-hoi | Quầy mất mạng | Trước Pilot | CHƯA XÁC MINH ĐƯỢC | — | |
| Q-09 | 11-cau-hoi | Thẩm quyền điều chỉnh điểm | Trước Sprint 1 | ĐÃ SỬA | Office issue #37 (duyệt đa tầng, đóng 03-11); `2026_11_17_100000_add_internal_note_to_point_transactions.php` | |
| Q-10 | 11-cau-hoi | Hoá đơn GTGT khi dùng voucher | Chặn code | CHƯA XÁC MINH ĐƯỢC | — | Kế toán |
| Q-11 | 11-cau-hoi | Cho phép âm điểm | Trước Sprint 1 | KHÔNG CÒN ÁP DỤNG | Code chặn âm (F-017) | |
| Q-12 | 11-cau-hoi | Tự động lấy d05 | Trước Sprint 1 | ĐÃ SỬA | `FinancePullCommand` lịch `routes/console.php:49-62` | |
| Q-13 | 11-cau-hoi | Tuổi tối thiểu đăng ký (15) | Chặn code | CHƯA SỬA | `LC/app/Http/Requests/Customer/UpdateProfileRequest.php:24` chỉ `before_or_equal:today`, không kiểm tuổi | Rủi ro pháp lý NĐ 13 (trẻ em) |
| Q-14 | 11-cau-hoi | Thông báo khuyến mại Sở Công Thương | Trước Pilot | CHƯA XÁC MINH ĐƯỢC | — | Pháp chế |
| Q-15 | 11-cau-hoi | Máy in QR | Chặn code | CHƯA XÁC MINH ĐƯỢC | như R-002 | |
| Q-16 | 11-cau-hoi | Duyệt ZNS | Trước Sprint 1 | CHƯA XÁC MINH ĐƯỢC | — | |

Ghi chú `05-review-ky-thuat.md` / `07-review-bao-mat-phap-ly.md`: các khuyến nghị kỹ thuật (SEC-01 unique hoá đơn, SEC-02 rate-limit OTP, locking, append-only ledger) đã gộp vào F-027, R-006, R-012, F-008 ở trên. Quyết định K1 (Spring Boot vs Laravel) trên tài liệu vẫn "Mở" trong khi prod chạy Laravel, và có thêm đề xuất chuyển Java `Loyalty/de-xuat-chuyen-loyalty-sang-java-22-11-2026.md` → cần chốt dứt điểm.

---

### 2. Nguồn 2 — review-preorder-28-11-2026/BAO_CAO.md

**Kết luận đối chiếu: 0/20 mã được sửa.** `git diff --stat e555488 <ref> -- app routes config` rỗng với `origin/main`, `origin/staging` (11b7853, 08-12), `origin/dev` (56a3950, 08-12). Mọi commit từ 20-10 (`git log --all --since=2026-10-15`) chỉ là giao diện Giáng sinh "The Wondertea Land Gift Box" (17 file view/asset). PR #1, #2 (08-12) cũng chỉ là giao diện. Lưu ý: `gh api .../branches/main` vẫn trỏ `e555488` dù PR #2 dev→main báo merged (merge commit `4b40a84` không nằm trên `main`) → cần kiểm lại quy trình merge/deploy. Không có issue GitHub nào cho PO-xx (repo có 0 issue).

| ID gốc | Nguồn | Tóm tắt | Mức gốc | Trạng thái | Bằng chứng | Ghi chú |
|---|---|---|---|---|---|---|
| PO-01 | BAO_CAO | Tra cứu đơn `query=a` trả toàn bộ đơn (lộ PII) | P0 | CHƯA SỬA | `git show origin/main:app/Http/Controllers/SearchController.php` dòng 30-38 vẫn `phone LIKE '%'.$phoneDigits.'%'` | Đang chuẩn bị mở bán đợt Giáng sinh |
| PO-02 | BAO_CAO | Người lạ huỷ + xoá đơn đã thanh toán | P0 | CHƯA SỬA | `CheckoutController.php:566-567` (`if ($request->boolean('delete')) ... ->delete()`) | |
| PO-03 | BAO_CAO | Trả tiền sau khi QR hết hạn thì mất đơn | P0 | CHƯA SỬA | Không đổi `app/` từ e555488 | Việc tra `sepay_transactions` mồ côi: CHƯA XÁC MINH đã làm |
| PO-04 | BAO_CAO | Tiền chuyển đi (`transferType=out`) tính là đã trả | P1 | CHƯA SỬA | không thấy `transferType` trong `CheckoutController.php` (origin/main) | |
| PO-05 | BAO_CAO | `check-email` trả hồ sơ khách | P1 | CHƯA SỬA | không đổi `app/` | |
| PO-06 | BAO_CAO | Khoá admin fail-open (`env()`, thiếu token → true) | P1 | CHƯA SỬA | `ConfigController.php:640-641` (`$token = env('ADMIN_API_TOKEN'); if (!$token) return true;`) | |
| PO-07 | BAO_CAO | Route quản trị/cron không khoá | P1 | CHƯA SỬA | không đổi `routes/` | |
| PO-08 | BAO_CAO | PIN nội bộ dò được | P1 | CHƯA SỬA | không đổi `routes/` | |
| PO-09 | BAO_CAO | Webhook SePay fail-open, so `!==`, token qua query, log đuôi token | P1 | CHƯA SỬA | `CheckoutController.php:577-597` (`$request->query('token')`, `if ($expected && $token !== $expected)`, `token_tail`) | |
| PO-10 | BAO_CAO | Giỏ > 10 phút bị xoá khi thanh toán | P2 | CHƯA SỬA | `CheckoutController.php:1167` (`created_at < now()->subMinutes(10)`) | |
| PO-11 | BAO_CAO | 3 bản tính KM/ship khác nhau | P2 | CHƯA SỬA | không đổi `app/` | |
| PO-12 | BAO_CAO | Không kiểm ngày/khung giờ nhận | P2 | CHƯA SỬA | không đổi `app/` | |
| PO-13 | BAO_CAO | Tên món tuỳ ý | P3 | CHƯA SỬA | không đổi `app/` | |
| PO-14 | BAO_CAO | Khách tự hạ phí ship (toạ độ cửa hàng từ client) | P2 | CHƯA SỬA | không đổi `app/` | |
| PO-15 | BAO_CAO | Mã đơn trùng sau 10.000 id; lộ SQL ở lỗi 500 | P2 | CHƯA SỬA | không đổi `app/` | |
| PO-16 | BAO_CAO | Không dựng DB từ migration; `tax_number INT` | P2 | CHƯA SỬA | `git ls-tree origin/main database/migrations` không có migration tạo `orders/carts/users` | |
| PO-17 | BAO_CAO | Chuyển thiếu tiền: đơn pending rồi bị xoá | P2 | CHƯA SỬA | không đổi `app/` | |
| PO-18 | BAO_CAO | `public/distance/api.php` proxy mở; `public/error_log` trong git | P3 | CHƯA SỬA | không đổi | |
| PO-19 | BAO_CAO | Log email khách, `user_delete_logs` giữ PII | P3 | CHƯA SỬA | không đổi | |
| PO-20 | BAO_CAO | Code chết `MBBank_CheckoutController` | P3 | CHƯA SỬA | `git ls-tree origin/main` vẫn có `app/Http/Controllers/MBBank_CheckoutController.php` | |
| N-03 | BAO_CAO §6 | Deploy FTP thường | — | CHƯA SỬA | Office issue #159 (mở 03-12) | |

---

### 3. Nguồn 3 — Đo lường (review 12-11 + hướng dẫn 04-12) ↔ Office issue #168

Issue **#168** mở 04-12, 0 comment, toàn bộ checkbox chưa tick. File `huong-dan-chuyen-doi-do-luong-04-12-2026.md` §9.4 đã kiểm lại 30 mã ngày 04-12 (24 còn, 4 sửa một phần, 2 chưa kiểm). **Kiểm lại 08-12:** từ 04-12 đến nay Finance chỉ có `163f6c0` (cờ đếm tồn BTP), `85a9bc8` + revert `8856293` (TB tỷ lệ sử dụng), `3ffe1bd` (nhóm FABI); Office chỉ đổi `SemiFinishedCountTable.tsx`, `XntTable.tsx`, `Inventory/index.tsx` (`git diff --stat 50a943f6 origin/main` trên các file nóng của MEA). **Không commit nào chạm điểm lỗi** → trạng thái 04-12 giữ nguyên. Các mục có ghi "(08-12)" đã được đọc lại trực tiếp trên `origin/main`.

| ID gốc | Nguồn | Tóm tắt | Mức gốc | Trạng thái | Bằng chứng | Ghi chú |
|---|---|---|---|---|---|---|
| MEA-01 | review 12-11 | SM tự chốt/mở lại/xoá kỳ của mình | High | CHƯA SỬA | (08-12) `OW/backend/config/page_permissions.php:15,213`; `OF/app/Http/Controllers/Api/InventoryController.php:217-249` (destroy chỉ `authorizeBranchWrite`, close/reopen không kiểm quyền) | #168 P0 |
| MEA-02 | review 12-11 | Phiếu huỷ hợp thức hoá hao hụt | High | SỬA MỘT PHẦN | Có lịch sử sửa (`MeasurementCancellationService.php:44-73`); (08-12) `MeasurementCancellationController.php:57` `cancel_date => required|date` (vẫn cho ngày tương lai) | |
| MEA-03 | review 12-11 | Phiếu huỷ rơi vào kỳ đã chốt | Medium | SỬA MỘT PHẦN | Sửa/xoá đã chặn (`:78`); tạo mới chưa chặn | |
| MEA-04 | review 12-11 | Lộ công thức pha chế qua shared reads | Medium | CHƯA SỬA | (08-12) `page_permissions.php:246` vẫn có `measurement/recipes*` | Nếu SM/thu ngân không được xem công thức → lên P1 |
| MEA-05 | review 12-11 | `X-Office-Gate` HMAC tĩnh | Medium | CHƯA SỬA | (08-12) `OW/backend/app/Services/FinanceClient.php:65` | #91 không xử lý header này |
| MEA-06 | review 12-11 | Quyền tạo/sửa kỳ không đồng nhất | Low | CHƯA SỬA | `InventoryController.php:103,165,191` | |
| MEA-07 | review 12-11 | Thiếu quy đổi → rơi khỏi cảnh báo | High | CHƯA SỬA | (08-12) `MeasurementCalculationService.php:222,234,295-296`, không có `missing_config` | |
| MEA-08 | review 12-11 | kg/l/đơn vị lạ cộng thẳng | Medium | CHƯA SỬA (đã có dữ liệu dính) | (08-12) `MeasurementCalculationService.php:34` `WEIGHT_UNITS` thiếu kg/l | |
| MEA-09 | review 12-11 | Kỳ vừa tự mở là "kỳ mới nhất" | Medium | CHƯA SỬA (đang xảy ra) | (08-12) `OF/app/Models/InventoryPeriod.php:158-165` chỉ `whereHas('movements')` | |
| MEA-10 | review 12-11 | Drilldown "Pha chế" không cộng khớp | Medium | CHƯA SỬA | `MeasurementReportController.php:278` | |
| MEA-11 | review 12-11 | Snapshot không lưu nhóm gộp nhãn | Medium | CHƯA SỬA | hướng dẫn 04-12 §9.4 | |
| MEA-12 | review 12-11 | Tỷ lệ cũ 30 giây | Medium | CHƯA SỬA | (08-12) không có `Cache::forget` khoá `measurement:compare` trong `OF/app` | |
| MEA-13 | review 12-11 | Ngưỡng ±5% chung | Low/High VH | CHƯA SỬA | `MeasurementCalculationService.php:318-326` | |
| MEA-14 | review 12-11 | Chưa kỳ nào được chốt | High (QT) | CHƯA SỬA | Bản sao prod 04-12: 20/20 kỳ mở, 0 snapshot (hướng dẫn §9.4) | Quy trình |
| MEA-15 | review 12-11 | Import công thức Excel bỏ qua phiên bản | Medium | CHƯA SỬA | (08-12) `RecipeController.php:355` `updateOrCreate` | |
| MEA-16 | review 12-11 | Import XNT ghi 0 cột thiếu, nhận Xuất huỷ | Medium | CHƯA SỬA | (08-12) `InventoryController.php:427-440` | |
| MEA-17 | review 12-11 | File KiotViet khác CN/tháng vẫn ghi | Medium | CHƯA SỬA | `InventoryController.php:569-575` | |
| MEA-18 | review 12-11 | Không chặn kỳ chồng lấn | Low | CHƯA SỬA | hướng dẫn §9.4 | |
| MEA-19 | review 12-11 | Checklist chốt kỳ chỉ tham khảo | Low | CHƯA SỬA | hướng dẫn §9.4 | |
| MEA-20 | review 12-11 | Áp change-set đã `replaced` | Low | CHƯA SỬA | `MeasurementChangeSetService.php:165-185` | |
| MEA-21 | review 12-11 | Phiếu huỷ nhận `branch_code` tuỳ ý | Low | SỬA MỘT PHẦN | Gate web kiểm CN; Finance `store` vẫn `required|string` | |
| MEA-22 | review 12-11 | Mỗi dòng huỷ tính lại cả kỳ | Medium | CHƯA SỬA | `MeasurementCancellationItemObserver.php:18-36` | |
| MEA-23 | review 12-11 | Điểm nóng hiệu năng | Low | CHƯA XÁC MINH ĐƯỢC | — | |
| MEA-24 | review 12-11 | Lưới XNT không chặn phản hồi cũ (ghi sai kỳ) | Medium | CHƯA SỬA | `OW/frontend/src/pages/Finance/Measurement/Inventory/hooks/useInventory.ts:134-151` | Ghi sai dữ liệu |
| MEA-25 | review 12-11 | 0 thay cho "chưa đếm" | Low | CHƯA SỬA | `useInventory.ts:175-185` | |
| MEA-26 | review 12-11 | Nút Chốt/Mở lại hiện cho SM | Low | CHƯA SỬA | `InventoryToolbar.tsx:137-149` | |
| MEA-27 | review 12-11 | Đổi tên trang | Info | CHƯA SỬA | `page_permissions.php:33` | |
| MEA-28 | review 12-11 | Test mỏng | Medium | SỬA MỘT PHẦN | (08-12) `OF/tests/Unit/Measurement*Test.php` = 5 file; chưa có test `compare()`/quyền close/reopen | |
| MEA-29 | review 12-11 | Endpoint chết `measurement/overview` | Low | CHƯA SỬA | (08-12) `OF/routes/api.php:361`; `OW/frontend/src/pages/Finance/types/finance.ts:1011` | |
| MEA-30 | review 12-11 | `measurement.md` lỗi thời | Info | CHƯA XÁC MINH ĐƯỢC | — | |
| MỚI-1 | hướng dẫn 04-12 | Tồn đầu kỳ sau = 0 vĩnh viễn khi kỳ trước chưa đếm | Cao | CHƯA SỬA | `OF/app/Models/InventoryPeriod.php:127-150`; không commit nào đổi | **Chưa có trong #168** |
| MỚI-2 | hướng dẫn 04-12 | Dùng thực tế nhưng lý thuyết 0 → "Chưa có DL" | TB/Cao | CHƯA SỬA | `MeasurementCalculationService.php:352` | Chưa có trong #168 |
| MỚI-3 | hướng dẫn 04-12 | Đổi được ngày của kỳ đã chốt | TB | CHƯA SỬA | (08-12) `InventoryController.php:191-215` chỉ chặn `excluded_ingredient_ids` (`:208`) | Chưa có trong #168 |
| MỚI-4 | hướng dẫn 04-12 | Xoá phiếu huỷ mất lịch sử (cascade) | TB | CHƯA SỬA | `OF/database/migrations/2026_11_10_100002_create_measurement_cancellation_revisions_table.php:13` | Chưa có trong #168 |
| MỚI-5 | hướng dẫn 04-12 | Endpoint `periods/monthly` còn mở | Thấp | CHƯA SỬA | `InventoryController.php:165-189` | Chưa có trong #168 |
| MỚI-6 | hướng dẫn 04-12 | `finance_analyst.config` lập phiếu huỷ ngày bất kỳ | Thấp | CHƯA XÁC MINH ĐƯỢC | `OW/.../MeasurementCancellationGateController.php:36` | Cần xác nhận nghiệp vụ |
| Đ1/Đ2 | hướng dẫn §9.5 | Món bán (kể cả BST Giáng sinh bán từ 05-12) chưa có công thức | Cao (gấp) | CHƯA XÁC MINH ĐƯỢC | Dữ liệu, không kiểm DB lần này | Nếu chưa nhập, kỳ 12 sai lý thuyết |

---

### 4. Nguồn 4 — danh-gia-quan-ly-phan-ca-27-11-2026.md

Từ 26-11 đến 08-12 chỉ có 1 commit chạm `ShiftController.php`/`ShiftSignupController.php`/`ShiftService.php`: `cd70094e` (PR #118, L-01…L-03), đã vào `origin/main` qua PR #124 (`5e6213be`, 29-11). Thêm `607e203a` (lỗi SQL sắp xếp NV, file khác). **Không có issue GitHub nào theo dõi P-xx / L-04…L-15.**

| ID gốc | Nguồn | Tóm tắt | Mức gốc | Trạng thái | Bằng chứng | Ghi chú |
|---|---|---|---|---|---|---|
| P-01 | phan-ca | Phân ca hàng loạt không kiểm chi nhánh | Nghiêm trọng | CHƯA SỬA | `OW/backend/app/Http/Controllers/Api/ShiftController.php:769-800` chỉ chặn NV Back Office, không kiểm CN của SM | |
| P-02 | phan-ca | Xuất CSV lịch toàn hệ thống | Nghiêm trọng | CHƯA SỬA | `ShiftController.php:722-735` lọc theo `branch_id` client gửi, không ép CN | Lộ dữ liệu nhân sự |
| P-03 | phan-ca | Đợt đăng ký không kiểm CN; xoá đợt xoá cả đăng ký + log | Nghiêm trọng | CHƯA SỬA | `ShiftSignupController.php:211-256` chỉ kiểm `shift.manage` | |
| P-04 | phan-ca | `shift.note` đổi/xoá được ca mình | Nghiêm trọng | CHƯA SỬA | `ShiftController.php:477` không đổi | |
| P-05 | phan-ca | Bật "Nhận phỏng vấn" không kiểm CN | Nghiêm trọng | CHƯA SỬA | `ShiftController.php:585` không đổi | |
| P-06 | phan-ca | `shift-signups?all=1` xem mọi CN | Nghiêm trọng | CHƯA SỬA | `ShiftSignupController.php:257` không đổi | |
| P-07 | phan-ca | Lọc `employee_code` bỏ qua kiểm CN | Nghiêm trọng | CHƯA SỬA | `ShiftController.php:323` không đổi | |
| L-01 | phan-ca | "Ca hiển thị" theo CN gốc | — | ĐÃ SỬA | `cd70094e` (PR #118 → dev 27-11, PR #124 → main 29-11) | |
| L-02 | phan-ca | Cache ca ẩn không xoá | — | ĐÃ SỬA | `cd70094e` | |
| L-03 | phan-ca | Bỏ tick không ẩn ca | — | ĐÃ SỬA | `cd70094e` | |
| L-04 | phan-ca | Đăng ký OFF xoá mọi ca đã xếp | — | CHƯA SỬA | `ShiftSignupController.php:295` (`submitSignups`) không đổi | Đã làm sai dữ liệu thật (12-11) |
| L-05 | phan-ca | Tự đăng ký không kiểm lịch đã chốt | — | CHƯA SỬA | như trên | |
| L-06 | phan-ca | Vượt slot khi bấm đồng thời | — | CHƯA SỬA | `ShiftSignupController.php` không có `lockForUpdate` | |
| L-07 | phan-ca | API nhận ca khác CN / ca đã tắt | — | CHƯA SỬA | `ShiftService.php` không đổi | |
| L-08 | phan-ca | Ca "OFF" hàng loạt không kiểm chốt | Thấp | CHƯA SỬA | không đổi | Hiện không có ca OFF |
| L-09 | phan-ca | Sửa giờ mở đợt, job thông báo cũ vẫn chạy | — | CHƯA SỬA | `updateWindow` `:157` không đổi | |
| L-10 | phan-ca | Sửa đợt không kiểm trùng/đổi `branch_id` | — | CHƯA SỬA | không đổi | |
| L-11 | phan-ca | Phân ca hàng loạt không giới hạn khoảng ngày | — | CHƯA SỬA | `ShiftController.php:771-775` chỉ `after_or_equal:start_date` | |
| L-12 | phan-ca | Đổi ca đăng ký không xoá ca cũ (trùng ca) | — | CHƯA SỬA | `submitSignups` không đổi | Đã xảy ra trên prod |
| L-13 | phan-ca | Không kiểm chồng giờ khi tự đăng ký | — | CHƯA SỬA | không đổi | |
| L-14 | phan-ca | Huỷ ca cũng bị kiểm slot | — | CHƯA SỬA | không đổi | |
| L-15 | phan-ca | Web so "còn chỗ" lệch ngày UTC | — | CHƯA SỬA | `OW/backend/app/Models/ShiftSignup.php:24` `'date' => 'date'` (không `:Y-m-d`) | |
| G-01 | phan-ca | Nhóm Full-time gom SM/ASM | — | CHƯA XÁC MINH ĐƯỢC | không kiểm UI | |
| G-02 | phan-ca | Hiện `"N/A"` có ngoặc kép | — | CHƯA SỬA | `OW/frontend/src/pages/Attendance/VerificationReport/components/VerificationReportTable.tsx:211` | |
| G-03 | phan-ca | `--:--` ngày nghỉ phép | — | KHÔNG CÒN ÁP DỤNG | Review tự kết luận không phải lỗi | |
| G-04 | phan-ca | 10 bản ghi công T6 pending | — | CHƯA XÁC MINH ĐƯỢC | Dữ liệu nghiệp vụ | |

---

### 5. Nguồn 5 — lich-su-phat-trien-office-bongtra-29-11-2026.md

File là lịch sử commit, **không có danh sách việc dở dang/kế hoạch tường minh**. Các điểm có thể đối chiếu:

| ID gốc | Nguồn | Tóm tắt | Mức gốc | Trạng thái | Bằng chứng | Ghi chú |
|---|---|---|---|---|---|---|
| LS-01 | lich-su §10 | Module Union (web) mới có trên `origin/dev` 29-11 | — | ĐÃ SỬA (đã lên main) | `OW` `origin/main` có `54f24276 feat(union-mobile)…`; Union repo 14 PR merged | |
| LS-02 | lich-su "Lưu ý" | Commit 02–03/2026 kèm SQL dump | — | SỬA MỘT PHẦN | `git ls-tree origin/main` không còn dump ở gốc; vẫn còn trong lịch sử git; có 5 file `.sql` bằng chứng trong `prompts/TASKS/23-11-2026/fix-invoice-detail-lines/evidence/` (truy vấn, không phải dump) | Lịch sử git cũ vẫn chứa dump: GIẢ THUYẾT cần quét |
| LS-03 | lich-su §9 | Bổ sung bộ tài liệu SDD (`AGENTS.md`, `prompts/`) | — | ĐÃ SỬA | có ở `origin/main` | |

---

### Thống kê (phần B)

| Nguồn | Tổng mã | ĐÃ SỬA | SỬA MỘT PHẦN | CHƯA SỬA | KHÔNG CÒN ÁP DỤNG | CHƯA XÁC MINH |
|---|---|---|---|---|---|---|
| Loyalty F-001…038 | 38 | 15 | 8 | 4 | 7 | 4+… (xem dưới) |
| Loyalty R-001…016 | 16 | 4 | 5 | 2 | 2 | 3 |
| Loyalty Q-01…16 | 16 | 4 | 1 | 2 | 2 | 7 |
| PreOrder PO-01…20 + N-03 | 21 | 0 | 0 | 21 | 0 | 0 |
| Đo lường MEA-01…30 | 30 | 0 | 4 | 24 | 0 | 2 |
| Đo lường MỚI-1…6 + Đ1/Đ2 | 7 | 0 | 0 | 5 | 0 | 2 |
| Phân ca P/L/G | 26 | 3 | 0 | 20 | 1 | 2 |
| Lịch sử Office | 3 | 2 | 1 | 0 | 0 | 0 |

Chi tiết Loyalty F: ĐÃ SỬA = F-008, 009, 014, 015, 016, 019, 021, 023, 025, 026, 027, 028, 031, 033 (14) + Q/R tương ứng; SỬA MỘT PHẦN = F-002, 003, 006, 013, 017, 024, 032 (7); CHƯA SỬA = F-004, 029, 030, 035 (4); KHÔNG CÒN ÁP DỤNG = F-001, 007, 012, 018, 022, 036, 037 (7); CHƯA XÁC MINH = F-005, 010, 011, 020, 034, 038 (6). (Tổng 38; dòng bảng trên làm tròn theo nhóm — dùng con số chi tiết này.)

Tóm gọn: **Loyalty** — kỹ thuật cốt lõi đã giải quyết (14/38 sửa, 7 đổi mô hình), còn mở chủ yếu là việc ngoài code (pháp lý, ngân sách, SOP, nhân sự) + tuổi tối thiểu. **PreOrder** — 0/21 sửa. **Đo lường** — 0/30 sửa hẳn sau 26 ngày, 6 lỗi mới chưa vào #168. **Phân ca** — 3/26 sửa (chỉ L-01..03), 7 lỗi phân quyền CN và 11 lỗi logic còn nguyên, không có issue theo dõi.

---

### Còn mở quan trọng (phần B) — đã chuyển vào [30](30-so-dang-ky-loi.md)

| Mức (mới) | ID | Hệ thống | Mô tả | Bằng chứng | Issue GH |
|---|---|---|---|---|---|
| P0 | PO-01 | PreOrder | Tra cứu `query=a` lộ tên/SĐT/email/địa chỉ toàn bộ khách | `PO/app/Http/Controllers/SearchController.php:30-38` (origin/main) | Không có |
| P0 | PO-02 | PreOrder | Người lạ xoá đơn đã thanh toán (`?delete=1`) | `PO/app/Http/Controllers/CheckoutController.php:566-567` | Không có |
| P0 | PO-03 | PreOrder | Trả tiền trễ → mất đơn, tiền đã trừ | review 28-11 §3; `app/` không đổi | Không có |
| P0 | PO-06/07 | PreOrder | Admin API fail-open + route cron/resend mail không khoá | `ConfigController.php:640-641` | Không có |
| P1 | PO-04, 05, 08, 09 | PreOrder | Webhook nhận tiền chuyển đi; lộ hồ sơ qua email; PIN dò được; token webhook fail-open | `CheckoutController.php:577-597` | Không có |
| P1 | — | PreOrder | Đang làm giao diện bán đợt Giáng sinh trên `staging`/`dev` (08-12) mà chưa sửa P0 | `git log origin/staging` `11b7853` | Không có |
| P1 | P-01…P-07 | Office/Phân ca | SM thao tác/xem ca, đợt đăng ký, CSV của mọi chi nhánh | `ShiftController.php:722-800`, `ShiftSignupController.php:211-256` | Không có |
| P1 | L-04, L-05, L-12, L-14 | Office/Phân ca | Đăng ký ca xoá/trùng ca thật, vượt lịch đã chốt | `ShiftSignupController.php:295` | Không có |
| P1 | MEA-01, MEA-02, MỚI-3 | Office+Finance/Đo lường | Người bị đo tự chốt/mở/xoá kỳ, sửa ngày kỳ đã chốt, lập phiếu huỷ ngày bất kỳ | `InventoryController.php:191-249`; `page_permissions.php:15,213` | #168 (MỚI-3 chưa có) |
| P1 | MỚI-1, MEA-09, MEA-14 | Đo lường | Tồn đầu = 0, Tổng quan đỏ toàn bộ, chưa chốt kỳ nào → số liệu đo lường không dùng được | `InventoryPeriod.php:127-165` | #168 (MỚI-1 chưa có) |
| P1 | MEA-24 | Đo lường | Đổi kỳ nhanh → ghi ô vào sai kỳ | `useInventory.ts:134-151` | #168 |
| P1 | MEA-07 | Đo lường | Thiếu quy đổi → nguyên liệu biến khỏi cảnh báo | `MeasurementCalculationService.php:234,295` | #168 |
| P2 | MEA-04 | Đo lường | Thu ngân/SM tải được toàn bộ công thức qua API | `page_permissions.php:246` | #168 |
| P2 | MEA-05 | Office↔Finance | Header gate HMAC tĩnh | `FinanceClient.php:65` | #168 (ngoài #91) |
| P2 | Q-13 | Loyalty | Không kiểm tuổi tối thiểu khi đăng ký/khai ngày sinh (NĐ 13) | `LC/app/Http/Requests/Customer/UpdateProfileRequest.php:24` | Không có |
| P2 | R-006 | Loyalty | OTP chỉ rate-limit, không captcha/trần chi phí SMS ngày | `AppServiceProvider.php:117-131` | Không có |
| P2 | F-004 | Loyalty | Bus factor ≈ 1 (94% commit Customer từ 1 người) | `git shortlog` | — |
| P2 | — | Loyalty docs | `docs-bongtra/app-loyalty` lệch code: mọi quyết định vẫn "Mở", K1 chưa chốt dù prod chạy Laravel | `11-cau-hoi-va-quyet-dinh.md:13-60,136` | — |
| P3 | F-013/Q-02 | Loyalty | Đơn tối thiểu voucher SN: có trường, giá trị prod chưa xác minh | `vouchers.min_order_value` | — |

---
