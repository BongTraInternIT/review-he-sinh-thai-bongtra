# 40 — Bảo mật

> Ngày chốt dữ liệu: 08-12-2026 · Ký hiệu: **[GT]** hoặc “GIẢ THUYẾT” = chưa xác minh. Mã lỗi xem [30-so-dang-ky-loi.md](30-so-dang-ky-loi.md).

## 1. Kết luận

**Bảo mật đang là điểm yếu lớn nhất của hệ sinh thái.** Có **9 lỗi P0** (xem [30](30-so-dang-ky-loi.md#p0-nghiêm-trọng)), trong đó 2 lỗi **đang bị phơi ra Internet ngay lúc này** và đã được xác nhận bằng request HEAD (không tải nội dung):

1. **BUG-001 — Bản backup DB của bongtra.vn tải được công khai.** Đường dẫn có dạng `/backups/<tên-db>_<ngày>.sql.gz`. Ngày 08-12, file của 07-12 và 08-12 đều trả 200, dung lượng khoảng 4,9 MB. Chỉ có việc liệt kê thư mục là bị chặn. Tên file đoán được, nên **phải coi như dữ liệu đã lộ**.
Dòng thời gian, nguyên nhân và đánh giá tính cố ý của sự cố này: [44-su-co-lo-backup-bongtra-vn.md](44-su-co-lo-backup-bongtra-vn.md).

2. **BUG-002 — `storage/logs/laravel.log` của bongtra.vn công khai.** File khoảng 30 MB, có username DB, IP khách, SQL, và secret do PreOrder gửi sang (BUG-011, BUG-025). Lỗi phát hiện từ 04-12 nhưng chưa vá.

Bảy lỗi P0 còn lại đã được xác nhận trong code. Mức độ thực tế của một số lỗi còn phụ thuộc cấu hình prod mà review này không đọc được:

- PreOrder: lộ PII toàn bộ khách, người lạ xoá được đơn đã trả tiền, tiền về trễ thì mất đơn (BUG-003…005).
- Office:
  - tải file riêng tư chỉ cần `?employee_code=` (BUG-006, cờ mặc định bật);
  - `GET /api/settings` trả token Google Drive (BUG-007);
  - người chỉ có quyền xem Finance lại sửa/xoá được doanh thu (BUG-008).
- Loyalty Customer: mã OTP cố định dùng được ở production (BUG-009).

## 2. Đánh giá theo chủ đề

| Chủ đề | Hiện trạng | Lỗi chính |
|---|---|---|
| **Xác thực (AuthN)** | Office dùng Sanctum, có PIN khoá sau 3 lần. Vệ tinh dùng JWT tự viết: không bắt buộc `exp`, không `aud`. Loyalty dùng OTP + PIN (OTP thật chưa có). Không có MFA. | BUG-009, BUG-040, BUG-079, BUG-012 |
| **Phân quyền (RBAC)** | Office có 2 lớp (permission + page) chồng nhau. Vệ tinh (Finance/Marketing/Competency) **tin hoàn toàn vào gateway Office** và không tự kiểm quyền. FnB đã tắt phân quyền module accountant. Union làm tốt nhất (quyền nguyên tử + Policy). | BUG-008, BUG-010, BUG-033, BUG-041, BUG-083 |
| **S2S HMAC (#91)** | **Làm tốt**: chữ ký theo từng request, có timestamp, nonce và body; prod ở chế độ `hmac` mọi chiều từ 03-12. Còn lại: mặc định trong code vẫn là `legacy` (Finance, TuyenDung); nonce lưu trong Redis LRU dùng chung; Customer→Merchant chưa thấy chạy thật (#134); `?api_key=`/`?token=` cố ý giữ lại (#140). | BUG-026, BUG-103, BUG-138, BUG-166 |
| **Token trên URL** | `?token=` (Sanctum đầy đủ), `?employee_code=`, `?api_key=` vẫn được chấp nhận. Riêng token file `?ft=` có ký HMAC, làm tốt. | BUG-006, BUG-026, BUG-053, BUG-138 |
| **CORS / header** | Office CORS cho `localhost:*` kèm credentials trên prod; CSP chỉ ở chế độ Report-Only; Loyalty Website thiếu CSP/HSTS. | BUG-141, BUG-081 |
| **Lộ file / log / docroot** | bongtra.vn phục vụ cả gốc Laravel (log, backup, README). Log bị track trong git (Competency, FnB history). | BUG-001, BUG-002, BUG-065, BUG-116 |
| **Secret** | Secret còn trong git history: Competency `.env` (17-06), PreOrder `.env` (2025), Office `.env`. Mật khẩu Gmail, DB và APP_KEY Merchant đã lộ nhưng **chưa xoay** (#157 hoãn). Trên `origin/main` không thấy AWS key, private key thật hay token chat. | BUG-030 |
| **Upload** | TuyenDung tốt: CV private, tên băm, kiểm MIME theo nội dung, Turnstile. Office `/storage/*` chỉ kiểm đã đăng nhập. Không quét virus. | BUG-077 |
| **Dữ liệu cá nhân (NĐ 13/2023)** | Có ~71 nghìn hội viên FABI trong git + Docker image. Không có luồng xuất/rút đồng ý. Form tuyển dụng không có đồng ý xử lý dữ liệu. CCCD/STK lưu dạng rõ. Có dump prod trên laptop dev. | BUG-052, BUG-099, BUG-124, BUG-039, BUG-126 |
| **Chuỗi cung ứng / CI** | Không bảo vệ được `main` (gói GitHub Free). Deploy cPanel qua FTP không mã hoá. Actions không pin SHA, không Dependabot. Laravel 9 (FnB) đã EOL; Union có CVE laravel/framework mức high. | BUG-061, BUG-014, BUG-111 |
| **SSRF** | Marketing cho đổi URL nguồn sang host bất kỳ. `/distance/api.php` của PreOrder là proxy mở. | BUG-058, BUG-074 |

## 3. Đối chiếu OWASP Top 10 (2021)

| OWASP | Mức phơi nhiễm | Ví dụ |
|---|---|---|
| A01 Broken Access Control | **Cao** | BUG-003, 004, 006, 007, 008, 010, 041, 053, 077, 083 |
| A02 Cryptographic Failures | Cao | BUG-014 (FTP), 039 (PII rõ), 030 (secret chưa xoay), 075 (tắt TLS verify) |
| A03 Injection | Thấp | BUG-149 (CSV formula), 080 (ghép shell) — không thấy SQLi rõ ràng |
| A04 Insecure Design | Trung bình | BUG-005, 046, 097, 037 |
| A05 Security Misconfiguration | **Cao** | BUG-001, 002, 019, 051, 141 |
| A06 Vulnerable Components | Trung bình | BUG-111 (Laravel CVE), FnB Laravel 9 EOL |
| A07 Identification & Auth Failures | Cao | BUG-009, 012, 021, 022, 040, 079 |
| A08 Software & Data Integrity | Cao | BUG-061 (không bảo vệ nhánh), 018 (force-push), OTA không ký |
| A09 Logging & Monitoring Failures | Cao | BUG-011, 025, 127 (không giám sát) |
| A10 SSRF | Trung bình | BUG-058, 074 |

## 4. Điểm mạnh nên giữ

- S2S HMAC làm chuẩn, fail-closed, có test vector (#91).
- Union làm tốt nhất: role DB tách DML/DDL, bảng sổ chỉ ghi thêm (append-only), container read-only.
- Loyalty Customer làm tốt: Idempotency-Key bắt buộc, OTP lưu dạng hash, PIN khoá tăng dần, log che PII.
- TuyenDung xử lý CV an toàn.
- `local-dev/safety-check.sh` chặn mail/push/webhook ra ngoài khi chạy bản sao prod.

## 5. Chi tiết bảo mật theo hệ thống

### Office Website · [chi tiết](10-he-thong/office-website.md)

| Mô tả | Mức | Bằng chứng | OWASP |
|---|---|---|---|
| WEB-01 `?employee_code=` mặc định bật = xác thực bằng định danh đoán được | P0 (cần xác minh env prod) | `FileRequestAuth.php:36-45`, `config/filesystems.php:32` | A07 Identification & Authentication Failures / A01 |
| WEB-02 Bearer token trong URL | P1 | `TokenToHeader.php` | A02/A07 |
| Secret đã lộ chưa đổi (MAIL_PASSWORD Gmail, mật khẩu DB Office/Finance/Competency, APP_KEY Merchant, ATTENDANCE_API_KEY) | P1 | issue #157 | A02/A05 |
| WEB-09 /storage gate không kiểm quyền theo bản ghi | P2 | `StorageGateController.php` | A01 |
| Token mobile trong AsyncStorage (không mã hoá) | P2 | `mobile/services/api.ts:53` | A02 (MASVS-STORAGE) |
| CSP chỉ Report-Only | P3 | `frontend/security-headers.conf` | A05 |
| CORS cho mọi `http://localhost:*` + credentials trên cấu hình prod | P3 | `backend/config/cors.php` | A05 |
| X-API-KEY nhúng trong bundle web/app (không phải secret) | P3 | `frontend/src/services/api.ts:29`, `mobile/constants/env.ts:13` | A05 |
| Tài liệu nói Actions pin SHA + Dependabot, thực tế tag `@v4` và không có dependabot | P3 | `prompts/SECURITY.md:50` vs `.github/workflows/main.yml` | A06/A08 |
| 2,6 GB dump DB (bản sao prod) trên máy dev `backend/backups/` | P2 | `du -sh backend/backups`; gitignored | A04 (data handling) |
| Điểm mạnh: S2S HMAC chống replay, fail-closed; FileAccessToken HMAC 12h; PIN khoá 3 lần; MaskServerErrors; DOMPurify; socket-proxy hạn chế | — | `ServiceSignatureVerifier.php`, `FileAccessToken.php` | — |

### Finance · [chi tiết](10-he-thong/finance.md)

| Mô tả | Mức | Bằng chứng | OWASP |
|---|---|---|---|
| API public bo-api-finance.bongtra.vn, ~220 route chỉ cần JWT + lọc chi nhánh, không kiểm quyền chức năng (import/xoá batch/VAT/config/order-corrections) | P2 | backend/routes/api.php (nhóm auth.sso, branch.scope); setup/SETUP_VPS.md:83 | A01 Broken Access Control |
| JWT tự viết: token không exp được nhận vĩnh viễn; không kiểm alg/iss/aud; 1 secret cho cả 2 chiều | P2 | backend/app/Services/BongTraOfficeClient.php:125-166; backend/app/Http/Controllers/Api/AuthController.php:43-57 | A07 / A02 |
| X-Office-Gate = HMAC(secret, hằng số) → giá trị tĩnh, bỏ qua lọc chi nhánh | P2 | backend/app/Support/BranchScope.php:12-23; BongTraOffice-Website/backend/app/Services/FinanceClient.php:65 | A01 |
| Mật khẩu Grab + session cookie plaintext trên VPS; X-N8N-Key tĩnh dùng chung n8n + grab-fetcher | P2 | grab-fetcher/README.md; grab-fetcher/src/fetch-grab.mjs:16-32; backend/app/Http/Middleware/N8nKeyMiddleware.php | A02/A07 |
| Mật khẩu DB Finance từng lộ, đổi đang hoãn | P2 | Website issue #157 | A05 |
| Nonce S2S lưu Redis allkeys-lru chung cache → có thể evict | P3 | docker-compose.yml (redis); backend/app/Support/S2s/ServiceSignatureVerifier.php:38 | A08 |
| Agent executeAction ghi Model::create/update($payload) không validate trường | P3 | backend/app/Services/FinanceAgentService.php:76-99 | A04 |
| Dữ liệu tài chính gửi ra Google Gemini API (agent chat) — chưa thấy chính sách dữ liệu | P3 | backend/config/services.php:6-16 | A04 |
| Tốt: bind 127.0.0.1, socket-proxy hạn chế, hash_equals, LogRedactor, TestCase guard | – | docker-compose.yml; backend/tests/TestCase.php:12-21 | – |

### Marketing · [chi tiết](10-he-thong/marketing.md)

| Mô tả | Mức | Bằng chứng | OWASP |
|---|---|---|---|
| SSRF + lộ pull key qua URL nguồn (MKT-01) | P1 | như trên | A10 SSRF / A01 |
| Không kiểm quyền nghiệp vụ trong service; phụ thuộc hoàn toàn PATH_PERMISSIONS của Office | P2 | BongTraOffice-Website/backend/app/Http/Controllers/Api/MarketingProxyController.php:16-35,67-78 | A01 |
| `GET /email-contacts/export` (toàn bộ email khách) chỉ cần quyền view | P2 | MarketingProxyController.php:32-35,76 | A01 |
| SSO: chung secret token Office/Marketing, exp không bắt buộc, sso-verify nhận lại token Marketing → tự gia hạn vô hạn | P2 | backend/app/Core/Auth/SsoToken.php:32; AuthController.php:27-44 | A07 |
| Unsubscribe HMAC fallback APP_KEY (local đã đặt secret riêng) | P3 | .../UnsubscribeService.php:119 | A02 |
| Điểm tốt: S2S HMAC + nonce + skew + hash_equals, mode hmac mặc định; .env chưa từng commit | — | VerifyServiceSignature.php; ServiceSignatureVerifier.php; git log --all -- '*.env' rỗng | — |

### Competency · [chi tiết](10-he-thong/competency.md)

| Mô tả | Mức | Bằng chứng | OWASP |
|---|---|---|---|
| Secret từng commit trong lịch sử git: backend/.env + .env (APP_KEY, API_KEY, JWT_SECRET, DB_PASSWORD, REDIS_PASSWORD, OFFICE_WEBHOOK_SECRET/KEY, SSO_SECRET, SERVICE_KEY = ***), frontend/.env VITE_API_KEY ***; untrack 17-06 nhưng còn history; khác giá trị local hiện tại, prod chưa xác minh đã xoay | P1 | git show a647591 --stat; 310b186; c37e20a; f49dbb4 | A02/A05 |
| logs/laravel.log (34 KB) tracked trên origin/main, 6 dòng chứa email | P2 | git cat-file -s origin/main:logs/laravel.log; grep -c (không in) | A09/A01 |
| RBAC chỉ ở gateway Office; service không tự kiểm (defense in depth) | P2 | BongTraOffice-Website/backend/app/Http/Controllers/Api/CompetencyProxyController.php:14-37 | A01 |
| Gateway bỏ sót: GET employees (DS NV + email), POST employees/sync, GET cycles/*/stats mở cho mọi NV | P2 | CompetencyProxyController.php:14-37; backend/routes/api.php:110-112 | A01 |
| Postgres Competency gắn mạng docker chung bongtra_shared (cho Office pg_dump) | P2 | docker-compose.yml:57-63 | A05 |
| SSO exp không bắt buộc, không kiểm alg/aud; log email mức info | P3 | BongTraOfficeClient.php:25-52; AuthController.php:31 | A07/A09 |
| Điểm tốt: HMAC S2S 2 chiều, nonce, nhiều secret, có test vector; 2 bộ key legacy tách nhóm route | — | config/s2s.php; tests/Feature/ServiceSignatureTest.php | — |

### Union (Công đoàn) · [chi tiết](10-he-thong/union.md)

| Mô tả | Mức | Bằng chứng | OWASP |
|---|---|---|---|
| UNI-01 giả danh qua `?employee_code=` / Sanctum token trên URL cho route tệp Union | P1 | xem BUGS | A01 Broken Access Control / A07 Auth Failures |
| CVE thư viện (laravel/framework high, symfony) | P2 | composer audit | A06 Vulnerable Components |
| Office Admin/sys_dashboard đọc audit Union (gồm before/after tài chính, nhân sự) dù không là đoàn viên — thiết kế, cần xác nhận | P3 | backend/app/Http/Controllers/Api/V1/Activity/AuditLogController.php:21-24; Office UnionActor `can_view_system_audit` | A01 |
| CSV formula injection | P3 | MemberController.php:92-103 | A03 Injection |
| Không quét virus tệp | P3 | KNOWN_ISSUES | A08 |
| Điểm tốt: HMAC theo request + actor ký, nonce, TTL, xoay key; role DB tách DML/DDL; append-only trigger; container read-only/cap_drop; không secret trong git | — | EnsureServiceToServiceSecret.php, InternalRequestSignature.php, docker/postgres/init-roles.sh | — |

### Loyalty Customer · [chi tiết](10-he-thong/loyalty-customer.md)

| Mô tả | Mức | Bằng chứng | OWASP |
|---|---|---|---|
| Mã OTP cố định dùng được ở production cho mọi số (LCU-01) → chiếm tài khoản bất kỳ, tiêu điểm/voucher | P0/P1 | `OtpService.php:148-166` | A07 Identification & Authentication Failures |
| `POST /api/v1/auth/check-phone` không xác thực trả `registered/is_active/has_pin` → dò danh sách hội viên (PII), throttle 120/phút/IP | P2 | `backend/app/Http/Controllers/Api/V1/Auth/OtpController.php:39-49`, `routes/api.php:102` | A01/A04 (enumeration) |
| Phạm vi chi nhánh Office là opt-in: chỉ áp khi Office gửi `scope_branch_codes` | P2 | `backend/app/Http/Middleware/EnsureOfficeMemberInBranchScope.php:18-20` | A01 Broken Access Control (phụ thuộc Office) |
| `internal/office/system/backup` trả dump toàn DB (PII) qua HTTP cho Office | P2 | `backend/app/Http/Controllers/Api/V1/Internal/Office/OfficeSystemController.php:35-55` | A01/A02 |
| Token khách TTL 90 ngày (có refresh xoay, logout xoá) | P3 | `backend/config/sanctum.php:53` | A07 |
| OTA expo-updates không ký mã | P3 | `mobile/app.json:101-106` | A08 Software & Data Integrity |
| Outbound Customer→Merchant còn fallback key tĩnh khi chưa đặt secret ký | P3 | `MerchantEventClient.php:39-49` | A02 |
| Điểm tốt: S2S HMAC + nonce + timestamp + hash_equals; OTP hash HMAC, khoá 5 lần; PIN khoá tăng dần; Idempotency-Key bắt buộc + kiểm chủ sở hữu; socket-proxy giới hạn Docker; HSTS; log che PII; không thấy secret trong file track | — | `EnsureServiceToServiceSecret.php`, `PinService.php`, `RewardRedemptionService.php:126-135`, `docker-compose.yml:9-28` | — |

### Loyalty Merchant · [chi tiết](10-he-thong/loyalty-merchant.md)

| Mô tả | Mức | Bằng chứng | OWASP |
|---|---|---|---|
| (Tích cực) S2S HMAC + nonce chống replay + allowlist origin, legacy key ≥32 + hash_equals | — | `backend/app/Http/Middleware/VerifyServiceSignature.php`, `backend/app/Support/S2s/ServiceSignatureVerifier.php` | A07 |
| Limiter theo IP có thể vô hiệu/chung toàn chuỗi nếu không trusted proxy (LMC-03) | P2 | như LMC-03 | A04/A07 |
| Hồ sơ thành viên trả SĐT đầy đủ cho mọi người có `merchant.earn` — cần xác nhận theo NĐ 13 | P2 | `backend/app/Http/Resources/MemberDetailResource.php:17`, `routes/api.php:95` | A01 |
| `earn_requests.phone` lưu SĐT đầy đủ, không thấy chính sách xoá/ẩn danh | P2 | migration `create_earn_tables`, `routes/console.php` chỉ prune activity_logs | A02/A04 |
| GET earn-requests / earn-history không yêu cầu quyền merchant.* (chỉ branch.access) | P3 | `backend/routes/api.php:111-117` | A01 |
| Endpoint backup pg_dump toàn DB — an toàn phụ thuộc secret HMAC Office | P2 (rủi ro tập trung) | `backend/app/Http/Controllers/Api/Service/SystemController.php:27-43` | A05 |
| X-API-KEY app nằm trong bundle mobile (không phải bí mật) | P3 | `prompts/PROJECT.md` §4 `EXPO_PUBLIC_API_KEY` | A07 |
| (Tích cực) guard production chặn APP_DEBUG & driver fake; không .env nào bị track | — | `AppServiceProvider.php:59,82`; `git ls-files` | A05 |

### Loyalty Website · [chi tiết](10-he-thong/loyalty-website.md)

| Mô tả | Mức | Bằng chứng | OWASP |
|---|---|---|---|
| (Tích cực) không secret server-side trong bundle; chỉ X-API-Key định danh client công khai | — | `frontend/src/pages/Member/services/customerClient.ts:10-33`, `prompts/GOLDEN_RULES.md:21` | A02 |
| (Tích cực) token thành viên ở sessionStorage, xoá khi 401; `safeUrl` cho link API; không dangerouslySetInnerHTML | — | `src/utils/memberSession.ts`, `src/utils/format.ts:23-31` | A03 |
| Thiếu CSP, HSTS, Permissions-Policy ở nginx container (proxy host chưa kiểm) | P3 | `frontend/nginx.conf` | A05 |
| Chặn spam OTP ở web chỉ là localStorage — phụ thuộc throttle Customer | P3 | `Login/hooks/useOtpQuota.ts`, GOLDEN_RULES.md:162 | A04 |
| Deploy SSH root lên VPS chung Customer | P3 | `prompts/DEPLOY_VPS.md` §3 | A05 |

### Backend Spring · [chi tiết](10-he-thong/backend-spring.md)

| Mô tả | Mức | Bằng chứng | OWASP |
|---|---|---|---|
| OTP có thể bị ghi log nếu deploy thiếu cấu hình (BSP-02) | P2 | `LogOtpSender.java:14` | A09 Logging / A07 |
| Khoá dev `secrets/office-dev-private.pem` chỉ local, không tracked — OK | — | `git ls-files secrets` rỗng, `.gitignore` | — |
| Thiết kế tốt: RS256+JWKS, refresh rotation, RBAC deny-by-default, lockout 5/15', swagger tắt prod, Docker non-root, CodeQL, action pin SHA — nhưng CI/CodeQL chưa chạy lần nào (không remote) | — | `application.yml:112-113`, `application-prod.yml:12-16`, `.github/workflows/` | — |
| Office chưa phát token RS256/JWKS → luồng nhân viên chưa dùng được thật | P2 | `grep jwks BongTraOffice-Website/backend/{app,config}` = 0 | A07 |

### FnB (bongtra.vn) · [chi tiết](10-he-thong/fnb.md)

| Mô tả | Mức | Bằng chứng | OWASP |
|---|---|---|---|
| Log ứng dụng công khai (FNB-01) | P0 | xem BUGS | A05 Security Misconfiguration |
| Backup DB có thể công khai (FNB-02, giả thuyết) | P0 | `DatabaseBackup.php:34` | A05 |
| Phân quyền accountant/branch vô hiệu (FNB-03) | P1 | `EnsureBranchAccess.php` | A01 Broken Access Control |
| Secret ghi vào log (FNB-04) | P1 | `routes/api.php:38` | A09 |
| Login không chống brute force (FNB-05) | P1 | `routes/web.php:131` | A07 |
| Deploy FTP không mã hoá, đẩy cả `prompts/*.md`, `routes/`, `database/` lên docroot | P2 | `deploycPanel.yml` (`protocol: ftp`, `port: 21`, `local-dir: ./`) | A05 / A02 |
| FABI upload giữ tên file gốc từ client (có API key + kiểm extension) | P3 | `app/Http/Controllers/API/FABIUploadController.php:31-33` | A04 |
| `.env` chưa từng bị track; không thấy secret hard-code | — | `git log --all -- .env` rỗng; `git grep` mẫu khoá | — |
| Liên hệ/feedback có Turnstile + throttle — tốt | — | `routes/web.php:89-91` | — |

### PreOrder + Proposal · [chi tiết](10-he-thong/preorder.md)

| Mô tả | Mức | Bằng chứng | OWASP |
|---|---|---|---|
| PRE-01 lộ PII toàn bộ khách qua tra cứu | P0 | SearchController.php:31-38 | A01 Broken Access Control |
| PRE-02 xoá đơn bất kỳ không xác thực | P0 | CheckoutController.php:566-569 | A01 |
| PRE-06 gate admin fail-open (env() + thiếu token return true, token qua query) cho /api/config, upload-image | P1 | ConfigController.php:638-647 | A07/A05 |
| PRE-07 /admin/orders/resend-paid-mails và /crons/execute-jobs không auth | P1 | routes/web.php:71-79 | A01 |
| PRE-08 PIN nội bộ không throttle | P1 | InternalAccessController.php:21-36 | A07 |
| PRE-09 webhook SePay fail-open, `!==`, token query, log tail token | P1 | CheckoutController.php:577-596 | A07 |
| PRE-24 secret LOG_ACCESS_APIKEY gửi trong body; FnB `Log::info($request->all())` ghi secret vào laravel.log (file từng public 04-12) | P1 | BongTraPreOrder/app/Http/Controllers/Client/ClientController.php:20-27; BongTraFnB/routes/api.php:36-41 (cả origin/main) | A09/A02 |
| PRE-25 gọi bongtra.vn với `Http::withoutVerifying()` (tắt TLS verify) | P2 | ClientController.php:20 | A02 |
| PRE-27 `.env` trong lịch sử git (74e58ce): khoá DB_PASSWORD, LEGACY_DB_PASSWORD, MAIL_PASSWORD, SEPAY_WEBHOOK_TOKEN (giá trị ***) | P1 | `git log --all -- .env` | A02 |
| PRE-18 /distance/api.php proxy geocode mở, prod trả 200 | P2 | `curl -I https://preorder.bongtra.vn/distance/api.php` | A05 |
| PRE-19 log email khách; user_delete_logs giữ PII; email cá nhân ghi cứng | P3 | ResendPaidMailController.php:22 | A09 |
| PRE-28 public/error_log tracked trong git | P3 | `git ls-files` | A05 |
| Deploy FTP thường (port 21, không TLS) cho cả PreOrder và Proposal | P2 | .github/workflows/deploycPanel.yml (protocol: ftp) | A02 |
| PRE-22 không có branch protection main (API 404) | P1 | `gh api .../branches/main/protection` | — GIẢ THUYẾT (có thể do quyền) |

### Tuyển dụng · [chi tiết](10-he-thong/tuyen-dung.md)

| Mô tả | Mức | Bằng chứng | OWASP |
|---|---|---|---|
| TDG-02 PII + CV ứng viên giữ vĩnh viễn trên cPanel sau khi sync (không purge/ẩn danh); IP ở 3 bảng | P2 | routes/console.php (rỗng); không có lệnh purge | A04 / tuân thủ NĐ 13/2023 |
| TDG-03 Không có thông báo/đồng ý xử lý dữ liệu cá nhân trên form | P2 | grep "đồng ý|consent|bảo mật" trong resources → 0 | Tuân thủ |
| TDG-08 Tải ảnh tin từ URL tuỳ ý vào public/ không kiểm content-type/size (chỉ Office đã HMAC gọi được) | P3 | WebhookController.php:262-300 | A10 SSRF (giảm nhẹ) |
| TDG-09 CRON_SECRET qua query string | P3 | CronController.php:21 | A09 |
| Deploy FTP thường (không TLS) | P2 | .github/workflows/deploycPanel.yml:59 | A02 |
| Điểm tốt: CV lưu storage/app/private/cvs tên băm (không public); mimes theo nội dung; Turnstile server-side; throttle 5/phút; HMAC S2S fail-closed; .env chưa từng commit | — | config/filesystems.php:33-39; `git log --all -- .env` rỗng; curl /storage/logs/laravel.log 404 | — |

### Hạ tầng, CI/CD & tài liệu

| ID | Mô tả | Mức | Bằng chứng | OWASP |
|---|---|---|---|---|
| SEC-01 | Backup DB FnB công khai (xem BUGS). Bản dump chứa toàn bộ `bongtrav_website` (tài khoản Back Office + hash mật khẩu, liên hệ/CSAT khách, `site_settings`…). **Phải coi như đã lộ**: chặn ngay, xem access log LiteSpeed xem ai đã tải `/backups/*`, đổi mọi secret nằm trong DB. | **P0** | như trên | A05 Security Misconfiguration, A01 |
| SEC-02 | `laravel.log` FnB công khai, chưa sửa sau 4 ngày. | P1 | như trên | A09/A05 |
| SEC-03 | **Không bảo vệ được nhánh `main`**: org GitHub gói Free + repo private → API rulesets trả 403 "Upgrade to GitHub Pro", branch protection 404. Ai có quyền write đều push thẳng `main` = deploy prod (12 repo). `SETUP_VPS.md` mục 2.6 khuyến nghị bảo vệ nhánh nhưng gói hiện tại không làm được. | P1 | `gh api repos/BongTraFnB/<repo>/rulesets` → 403 · `…/branches/main/protection` → 404 (Website, Finance, Customer, FnB) · `viewerPermission=WRITE` | A08 Software & Data Integrity |
| SEC-04 | Deploy cPanel qua **FTP không mã hoá** (`protocol: ftp`, port 21): mật khẩu FTP + mã nguồn đi dạng rõ mỗi lần deploy. Server hỗ trợ FTPS. | P1 | `deploycPanel.yml` 4 repo (FnB:56, PreOrder:65, Proposal:71, TuyenDung:59) | A02 Cryptographic Failures |
| SEC-05 | **Secret trong lịch sử git** (đã untrack nhưng vẫn còn trong history, repo private): (a) `BongTraOffice-Competency/backend/.env` commit `a647591` 17-06-2026: `APP_KEY`, `API_KEY`, `JWT_SECRET`, `DB_PASSWORD`, `BONGTRA_OFFICE_WEBHOOK_SECRET`, `…_WEBHOOK_KEY`, `…_SSO_SECRET`, `…_SERVICE_KEY` (giá trị ***); (b) `BongTraPreOrder/.env` commit `74e58ce` 29-09-2025: `APP_KEY`, `DB_HOST` = **IP công khai host cPanel**, `DB_PASSWORD`, `MAIL_PASSWORD`, `SEPAY_WEBHOOK_TOKEN`; (c) `BongTraOffice-Website/.env` commit `c7bc95a5` 26-03-2026: `POSTGRES_PASSWORD`; (d) `BongTraOffice-Website/frontend/.env` + `BongTraOffice-Competency/frontend/.env`: `VITE_API_KEY` (key này vốn nằm trong bundle). Issue #157 chỉ liệt kê DB Office/Competency/Finance, Gmail, APP_KEY Merchant, ATTENDANCE_API_KEY, PAT cũ — **chưa có** DB PreOrder, `SEPAY_WEBHOOK_TOKEN`, `MAIL_PASSWORD` PreOrder, `APP_KEY`/`JWT_SECRET` Competency. Host cPanel mở cổng 3306 (ghi nhận 04-12) → nếu mật khẩu DB PreOrder chưa đổi và MySQL cho kết nối từ xa thì có thể truy cập DB đơn hàng. **[GT]** chưa biết các giá trị này còn dùng hay đã đổi. | P1 | `git log --all --diff-filter=A --name-only` + `git show <commit>:<file>` (chỉ in tên biến + độ dài) · issue #157 | A07/A02 |
| SEC-06 | **PII khách hàng nằm trong git + Docker image**: `Loyalty/BongTraLoyalty-Customer/backend/database/legacy/fabi/member_company-2026-10-31.xlsx` (2,7 MB, **71.477 dòng hội viên FABI có SĐT, điểm, tích luỹ** theo báo cáo task). Dockerfile `COPY . .` và `.dockerignore` không loại file này → file nằm trong image `ghcr.io/bongtrafnb/bongtraloyalty-customer-backend`. **[GT]** không xác minh được visibility của package GHCR (API 404). | P1 | `backend/config/loyalty.php:104` · `prompts/TASKS/01-11-2026/186-legacy-fabi-import/REPORT.md:8-14` · `backend/Dockerfile:40` · `backend/.dockerignore` (origin/main, commit 28cf6947) | A02/A04, PDPL |
| SEC-07 | DB Merchant dev bind 0.0.0.0 (xem BUGS). | P1 | như trên | A05 |
| SEC-08 | **Dữ liệu prod/nghiệp vụ trên máy dev**: `DB_BACKUP/` 671 MB (3 bộ dump prod 7 DB Postgres 02/04/08-12 + 6 file `BangCong-*.xlsx` bảng công), `Loyalty/backups/` 3,3 GB (≥ 25 thư mục dump/env), `DEV_ZONE/` 667 MB (57 xlsx, 6 xls, 7 csv: d05 doanh thu, Grab/Shopee statements, transaction store, log voucher theo chiến dịch, tracking BCBH, đo lường), `BaoCaoBanHang/` 1 xlsx kế toán. FileVault **bật** (giảm rủi ro mất máy). Phân quyền không đồng nhất: `DB_BACKUP/prod-2026-12-04/` và file con **755/644**, `DB_BACKUP/{competency,marketing}.sql.gz` 644, `prod-2026-12-08/*.sql.gz` 644 (thư mục cha 700 nên chặn được), `local-dev/run/env-backup/*.env` phần lớn 644. Không có chính sách xoá dữ liệu cũ (bản dump 26-10 vẫn còn). | P2 | `ls -la DB_BACKUP …`, `du -sh`, `find DEV_ZONE -type f` (chỉ tên/đuôi), `fdesetup status` → On | A01/A04 |
| SEC-09 | Bản backup tự động prod kèm **file Excel bảng công** (`BangCong-HHhMM-*.xlsx`) ghi lên ổ VPS-1 + Drive, và bị rsync về máy dev cùng dump. | P2 | `DB_BACKUP/prod-2026-12-0{2,8}/BangCong-*.xlsx` (chỉ ls) · `HUONG-DAN-TAI-DB-PROD.md` mục "Không chạy db:backup" | A04 |
| SEC-10 | Secret bypass chế độ bảo trì **hardcode** trong code (24 ký tự) khi restore backup: ai đọc repo đều vào được site lúc đang restore. | P3 | `BongTraOffice-Website/backend/app/Services/Backup/BackupRestoreOps.php:29` (origin/main) | A05 |
| SEC-11 | Log bị git track: `BongTraOffice-Competency/logs/laravel.log` (34 KB, origin/main). | P3 | `git ls-tree -r -l origin/main` | A09 |
| SEC-12 | Khoá test `.pem` trong `BongTraBackend/src/test/resources/keys/` (office-test-private, rogue-private) — fixture test, chấp nhận được, nên ghi chú rõ "test only". | P3 | `git ls-files` | — |
| SEC-13 | `Loyalty/PROMPT_FIX_ISSUE_213_225.md:144` có chuỗi `APP_KEY=base64:***` (dùng cho test SQLite, ngoài git). | P3 | grep | — |
| SEC-14 | Quét secret trong file đã track: **không** thấy AWS key, private key thật, Slack/Telegram/GitHub token, Google API key trên `origin/main` của 13 repo; các secret dạng literal chỉ nằm trong `tests/` (vector HMAC giả). `.env.example` không chứa giá trị thật (1 placeholder `DB_PASSWORD` dài 17 ký tự ở Customer). | — (tích cực) | lệnh `git grep` theo mẫu (xem FILES_READ) | — |
