# BongTraOffice-Website (Back Office: Laravel API + React web + Expo app nhân viên)
> Repo `BongTraOffice-Website` · working tree nhánh `fix/84-mobile-refetch` @ `eb884a8e` (lùi 8 commit so với `origin/main` @ `d879a81b`, 08-12-2026) · ngày chốt 08-12-2026
> Những phát hiện quan trọng đều đã đối chiếu lại trên `origin/main` (ghi rõ ở cột bằng chứng).

## 1. Tổng quan
| Mục | Nội dung |
|---|---|
| Mục đích | Hệ thống quản trị nội bộ chuỗi Bông Trà: nhân sự, chấm công/phân ca, nghỉ phép, đơn từ/phê duyệt, tuyển dụng, ưu đãi nội bộ NV, tài liệu/hướng dẫn, ticket, họp, khảo sát, CSAT, SPLH; đồng thời là **BFF/gateway** cho Finance, Marketing, Competency, Loyalty, Union |
| Người dùng | Back Office (HR, kế toán, IT, CEO), quản lý cửa hàng (SM), nhân viên cửa hàng (app mobile), thu ngân (app Merchant gọi qua S2S) |
| Trạng thái | **Prod**, đang phát triển rất tích cực (188 commit trên `main` trong 30 ngày; 161 PR, 149 đã merge) |
| Domain | Web `office.bongtra.vn`, API `bo-api.bongtra.vn` (dev: `dev.bongtra.vn`, `dev-api.bongtra.vn`) — `backend/config/cors.php` |
| DB | PostgreSQL 16 (container `bongtra-office_database`), Redis 7 (cache + queue) — `docker-compose.yml` |
| Deploy | Push `main` → GitHub Actions build image GHCR → SSH VPS `docker compose up` + `migrate --force` — `.github/workflows/main.yml` |

## 2. Stack & cấu trúc code
| Thư mục | Nội dung | Số file / LOC |
|---|---|---|
| `backend/` | Laravel 12, PHP 8.3, Sanctum. 108 controller, ~75 service, 134 model, 13 middleware | 928 file / ~94k LOC (app/: 70k) |
| `backend/routes/api.php` | 1.162 dòng, 687 khai báo route (một file duy nhất) | — |
| `backend/database/migrations` | 349 migration, 151 bảng `Schema::create` | — |
| `frontend/` | React 18 + Vite 6 + TS 5.7 + Tailwind; module `pages/X/{components,hooks,services,types}` (38 module) | 1.435 file / ~195k LOC |
| `mobile/` | Expo (runtime `1.0.15`), EAS Build/Update, 18 nhóm màn hình | 423 file / ~85k LOC |
| `docker/`, `docker-compose.yml` | 8 container: backend, queue, queue-heavy, scheduler, frontend, database, redis, docker-socket-proxy (haproxy chỉ cho GET + start/stop/restart) | — |
| `docs/` (26 md), `technical_docs/` (44 md), `prompts/` (126 md, ~15,7k dòng), `setup/SETUP_VPS.md` | Tài liệu rất dày; `prompts/` là bộ quy tắc/ngữ cảnh cho người phát triển (GOLDEN_RULES, CONTEXT_MAP, KNOWN_ISSUES, SECURITY, FEATURES/*) | — |

File cực lớn (khó bảo trì):
| File | Dòng |
|---|---|
| `mobile/screens/Attendance/screens/BranchShiftScreen.tsx` | 2.944 |
| `mobile/screens/Ticket/screens/TicketDetailScreen.tsx` | 2.330 |
| `frontend/src/pages/Attendance/Shifts/Scheduling/index.tsx` | 1.692 |
| `backend/app/Http/Controllers/Api/Attendance/PreviewActions.php` | 1.493 |
| `backend/app/Services/LeaveService.php` | 1.368 |
| `backend/app/Http/Controllers/Api/CsatController.php` | 1.294 |
| `backend/app/Http/Controllers/Api/ApprovalRequestController.php` | 1.260 |

## 3. Danh sách tính năng
| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| Đăng nhập mật khẩu / PIN / mã đăng nhập 1 lần, quản lý phiên, đổi mật khẩu bắt buộc | Đã có | Tất cả | `backend/app/Http/Controllers/Api/AuthController.php:230,438`; `RequirePasswordChange.php` |
| RBAC 2 lớp: permission slug + quyền theo trang (`page:`), role kế thừa | Đã có | Admin/IT | `Middleware/CheckPermission.php`, `CheckPagePermission.php`, `config/page_permissions.php`, `Services/RoleGraph.php` |
| Hồ sơ nhân sự, thăng chức/hợp đồng, thử việc, đào tạo, báo cáo NV, yêu cầu sửa hồ sơ | Đã có | HR, SM | `routes/api.php:466-500`, `EmployeeController.php` (750 dòng) |
| Chấm công (đồng bộ máy WiseEye), bảng công, xuất PDF/Excel/ZIP qua job | Đã có | HR, SM, NV | `Services/Attendance/SyncOps.php`, `Attendance/ExportActions.php`, `routes/console.php:29` |
| Phân ca, đăng ký ca, tự đóng ca, SPLH (doanh thu/giờ công) | Đã có | SM, NV | `ShiftController.php`, `ShiftSignupController.php`, `SplhController.php`, `console.php:24,215,222` |
| Nghỉ phép (tích luỹ tháng, part-time), ngày lễ | Đã có | NV, HR | `LeaveService.php`, `console.php:47` |
| Đơn từ / phê duyệt nhiều bước, thanh toán trả góp | Đã có | Tất cả | `ApprovalRequestController.php`, bảng `approval_*` |
| Ưu đãi nội bộ NV (đồ uống, e-voucher, sửa/huỷ đơn, điều chỉnh sự kiện) | Đã có (đang sửa #84) | NV, thu ngân, admin | `InternalPerkOrderService.php`; PR #173–#178 |
| Tuyển dụng (ứng viên, phỏng vấn, mail offer, đồng bộ từ TuyenDung) | Đã có | HR | `CandidateController.php`, `webhook/careers` (`routes/api.php:106`) |
| Tài liệu nội bộ, thư mục, sách hướng dẫn | Đã có | Tất cả | `DocumentController.php`, `Guides/*` |
| Ticket/Todo, họp (đặt phòng, OT họp), khảo sát, thông báo, bảng tin | Đã có | Tất cả | `TicketController.php`, `MeetingController.php`, `SurveyController.php` |
| Sự kiện Marketing (chấm công sự kiện, ảnh, GPS) | Đã có | MKT, NV | `MarketingEventService.php` |
| CSAT (crawl Google review, liên hệ website) | Đã có | CEO/MKT | `CsatController.php`, `console.php:166,180` |
| Đo lường (BFF sang Finance; huỷ hàng, đồng kiểm trên mobile) | Đã có nhưng **chưa tin cậy để đánh giá cửa hàng** (30 phát hiện MEA mở) | Kế toán, SM, thu ngân | `MeasurementMobileGateController.php`; issue #168 |
| Loyalty admin (BFF sang Loyalty Merchant/Customer, duyệt điều chỉnh điểm) | Đã có | Loyalty team | `routes/api.php:384-405,414` |
| Công đoàn (Union) — proxy, Union tự kiểm quyền theo `X-Actor` | Đã có (web + mobile) | Ban chấp hành, đoàn viên | `UnionProxyController.php`, `routes/api.php:112,215-220,240` |
| Năng lực (Competency) — SSO + proxy | Đã có; nhắc hạn đánh giá **chưa làm** | HR | `CompetencySsoController.php`; issue #145 |
| Sao lưu DB/storage lên Google Drive 3 lần/ngày + chế độ khôi phục thảm hoạ | Đã có; **Drive đầy** | IT | `console.php:134,141`; `BackupRestoreController.php`; issue #158 |
| Giám sát hệ thống (Docker qua socket-proxy), log hoạt động | Đã có | IT | `SystemMonitorService.php`, `docker/socket-proxy` |
| App mobile phát hành CH Play | Dở dang (build 25 chưa gửi duyệt; commit profile `playstore` chỉ ở worktree local) | NV | issue #170; worktree `BongTraOffice-Website-playstore` |
| Bảng `internal_ios_icloud` | Bỏ dở (có migration, không model/route) | — | `database/migrations/2026_04_15_111219_create_internal_ios_icloud_table.php` |

## 4. API & tích hợp
```mermaid
flowchart LR
  Web[React web] -->|Bearer + X-API-KEY| API[Office API]
  App[Expo app NV] -->|Bearer + X-API-KEY| API
  Merchant[App Merchant VPS] -->|HMAC origin merchant| API
  TD[TuyenDung] -->|HMAC careers| API
  Comp[Competency] -->|HMAC competency| API
  Fin[Finance] -->|HMAC finance| API
  Union[Union] -->|HMAC union| API
  API -->|HMAC out + X-Actor| Fin
  API -->|HMAC out| Mkt[Marketing]
  API -->|HMAC out| Comp
  API -->|HMAC out| Union
  API -->|LoyaltyServiceClient| Loy[Loyalty Merchant/Customer]
  API -->|HMAC fnb| FnB[bongtra.vn]
  API --> GD[Google Drive backup]
  API --> Expo[Expo push]
  API --> Gem[Gemini CV parser]
```
| Hướng | Điểm cuối | Cơ chế | Bằng chứng |
|---|---|---|---|
| Vào | `webhook/careers/*`, `webhook/competency/*`, `webhook/finance/*`, `service/merchant/*` | `VerifyServiceSignature` (`s2s:<origin>`): HMAC-SHA256 trên ts+nonce+method+URI+sha256(body)+sha256(actor), lệch giờ ≤300s, nonce chống replay qua cache, xoay secret nhiều giá trị, `throttle:s2s` theo origin | `app/Http/Middleware/VerifyServiceSignature.php`, `app/Support/S2s/ServiceSignatureVerifier.php`, `config/s2s.php` |
| Vào | `service/union/*` | `VerifyUnionSignature` (middleware riêng, secret ở `services.union.inbound_secrets` chứ không ở `config/s2s.php`) | `VerifyUnionSignature.php:21` |
| Ra (BFF) | `finance-api/*`, `marketing-api/*`, `competency-api/*`, `loyalty-api/*`, `union-api/*` | Catch-all proxy; Finance kiểm quyền theo path (`authorizePath`), Union để bên Union tự quyết | `routes/api.php:236-246,376-414`; `FinanceProxyController.php:65` |
| Ra | Google Drive, Expo push, Gemini, Apify (crawl review) | `config/services.php` | — |
| Theo dõi | Chuỗi #91 HMAC: Office bước H xong prod 04-12; còn #134, #140 (vệ tinh + gỡ `?api_key=`, `?token=`, `?employee_code=`), #141 docs | GH #91, #134, #140, #141 |

## 5. DB / schema chính
- 349 migration (`0001_01_01_000000` → `2026_12_04_100001`), 151 bảng.
- Nhóm chính: `accounts`/`roles`/`permissions`/`role_permissions`/`role_inheritances`/`account_managed_branches` (RBAC + phạm vi chi nhánh); `employees` + `employee_profiles|jobs|contracts|bank_accounts|insurance|household|promotions` (PII, lương); `attendances`, `shift_assignments`, `shifts`, `shift_signups`, `splh_*`; `leave_*`; `approval_*`; `internal_perk_*`, `internal_evoucher_*`; `candidates`, `interviews`, `job_posts`; `marketing_event_*`; `guide_*`, `internal_documents`; `database_backups`, `activity_logs`, `personal_access_tokens`, `login_tokens`.
- Dữ liệu tài chính/đo lường nằm ở DB Finance (Office chỉ là BFF); dữ liệu Công đoàn ở DB Union.
- Bảng mồ côi: `internal_ios_icloud` (không model/route).

## 6. Lỗi đã biết
| ID | Mô tả | Mức | Bằng chứng | Issue GH | Trạng thái |
|---|---|---|---|---|---|
| WEB-01 | Xác thực file bằng `?employee_code=` **mặc định bật**: ai biết/đoán mã NV (dạng số tăng dần) đều được coi như đăng nhập bằng tài khoản đó trên ~25 route file không cần API key (CV ứng viên, hợp đồng, đơn nghỉ việc, minh chứng chấm công, tệp Công đoàn, `/storage/*`). Rate limit file 600/phút/IP đủ để dò | **P0** (nếu prod chưa tắt cờ — GIẢ THUYẾT về giá trị env prod, cần xác minh) | `backend/app/Support/FileRequestAuth.php:36-45`; `backend/config/filesystems.php:32` (`env('FILE_AUTH_ALLOW_EMPLOYEE_CODE', true)`) — giống hệt trên `origin/main`; `routes/api.php:184-220`; `EmployeeController.php:720` (mã số); `AppServiceProvider.php:68` | #140 (mục chưa tick) | Mở |
| WEB-02 | Token Sanctum đầy đủ đi qua query `?token=` (`TokenToHeader` cho cả nhóm auth, `FileRequestAuth`) → lọt vào access log nginx, lịch sử trình duyệt, Referer | P1 | `Middleware/TokenToHeader.php:13-15`; `routes/api.php:223`; `FileRequestAuth.php:24` (cả `origin/main`) | #140 | Mở |
| WEB-03 | 5/215 unit test đang FAIL trên nhánh hiện tại (1 test bảo mật `EmployeeVisibilityTest`: chủ hồ sơ không còn thấy `cccd` — hoặc hồi quy từ commit `cd4a56ef` ẩn PII mặc định, hoặc test lỗi thời; 3 test Loyalty; 1 test tối ưu ảnh) | P2 | Lệnh `php vendor/bin/phpunit tests/Unit` → `Tests: 215, Errors: 1, Failures: 4`; `Policies/EmployeePolicy.php:58` | — | Mở |
| WEB-04 | Giới hạn đăng nhập theo IP áp lên app Merchant (mọi cửa hàng chung 1 IP VPS) → 20 lượt/phút toàn chuỗi, giờ giao ca dễ 429 | P1 | `AppServiceProvider.php:59-64`; `routes/api.php:119-122` | #146 | Mở |
| WEB-05 | Đo lường: SM tự chốt/mở/xoá kỳ đo của chi nhánh mình, khai huỷ kéo tỷ lệ về 100%; 22/80 NL lệch đồng loạt do chuẩn đo; chưa kỳ nào chốt (30 mục MEA, 5 High) | P1 | issue #168 | #168 | Mở |
| WEB-06 | Sao lưu storage lên Google Drive lỗi `storageQuotaExceeded` (3 lần/ngày kèm storage, giữ 5 ngày, ~9 GB) → bản sao lưu đêm có thể thiếu storage | P1 | issue #158; `routes/console.php:134,141` | #158 | Mở |
| WEB-07 | Secret đã lộ chưa đổi (mật khẩu app Gmail, mật khẩu DB Office/Finance/Competency, `APP_KEY` Merchant, `ATTENDANCE_API_KEY` dễ đoán) | P1 | issue #157 (không ghi giá trị) | #157 | Mở (hoãn) |
| WEB-08 | `?api_key=` vẫn được nhận qua query; `ApiKeyMiddleware` fail-open ngoài production khi chưa cấu hình | P3 | `Middleware/ApiKeyMiddleware.php:14-20` (cả `origin/main`) | #140 | Mở |
| WEB-09 | `/storage/*` (approval, meeting, announcements/attachments) chỉ kiểm "đã đăng nhập", không kiểm quyền theo bản ghi (trừ hợp đồng). Tên file ngẫu nhiên nên rủi ro thấp, nhưng cộng với WEB-01 thì người ngoài cũng vào được nếu biết đường dẫn | P2 | `app/Http/Controllers/StorageGateController.php:28-35,59-66` | — | Mở |
| WEB-10 | Thông báo 404 lộ đường dẫn file nội bộ (`'File path not found: '.$filePath`) và đọc trực tiếp đường dẫn tuyệt đối lưu trong DB | P3 | `DocumentController.php:94-99` | — | Mở |
| WEB-11 | Tài liệu bảo mật ghi "GitHub Actions pinned by commit SHA; Dependabot" nhưng workflow dùng tag `@v4/@v3/@v1`, không có `dependabot.yml` | P3 | `prompts/SECURITY.md:50` vs `.github/workflows/main.yml:16-97` (cả `origin/main`); `ls .github` chỉ có `workflows` | — | Mở |

## 7. Phát sinh / workaround / nợ kỹ thuật
- TODO/FIXME/HACK: **0** trong `backend/app`, `frontend/src`, `mobile` (quy ước "không comment" — nợ không được ghi trong code mà nằm ở `prompts/KNOWN_ISSUES.md` và issue GH).
- Cơ chế xác thực tạm thời còn sống: `?employee_code=` (từ 09-10-2026, "tắt khi OTA phủ"), `?token=`, `?api_key=` — tất cả chờ #140.
- RBAC 2 lớp chồng nhau (`permission:` + `page:` với logic "defer" khi slug thuộc trang) — khó suy luận, đã gây nhiều lỗi 403 sai (KNOWN_ISSUES: marketing confirm, cashier huỷ hàng). `CheckPermission.php:37-56`.
- 459/687 khai báo route trong `api.php` không có `permission:`/`page:` ở chính dòng đó (một phần thừa hưởng từ group, phần còn lại kiểm trong controller/service) — kiểm quyền phân tán, khó audit.
- Route Merchant khai trùng 2 nơi (`routes/api.php:131-136` và `408-413`).
- 5 proxy controller + 6 client HTTP (`FinanceClient` 475 dòng, `CompetencyClient`, `MarketingClient`, `UnionClient`, `LoyaltyServiceClient`…) cùng mẫu ký/forward → nên gom 1 lớp gateway chung.
- Secret inbound Union cấu hình riêng (`services.union.inbound_secrets`) khác các origin khác (`config/s2s.php`) — 2 nguồn cấu hình.
- File > 1.000 dòng: 7 file backend, 4 web, 5 mobile (xem §2).
- Worktree/thư mục thừa:
  - `BongTraOffice-Website-playstore`: worktree nhánh `chore/mobile-playstore-build`, **1 commit `4412acac` chưa push/chưa có PR** (profile EAS `playstore` AAB, bỏ quyền `REQUEST_INSTALL_PACKAGES`, cập nhật qua CH Play; 5 file mobile), **lùi 19 commit** so với `origin/main`. Là phần code của #170 — cần đẩy lên PR hoặc sẽ mất.
  - `BongTraOffice-Website-union-bff`: **không phải repo git**, chỉ là khung thư mục rỗng (`backend/{app,config,routes,…}`, 0 file, 0 B, tạo 03-12). Thừa, có thể xoá.
- Nhánh local `dev`, `main` cũ (04-12); 6 nhánh remote feature chưa xoá sau merge.
- Thư mục local `backend/backups/` 2,6 GB (322 file, 241 dump SQL, gitignored) trên máy dev — bản sao dữ liệu prod chứa PII/lương nằm trên laptop.
- Working tree có `PerkCard.tsx` sửa dở + nhiều thư mục `prompts/TASKS/*` chưa commit.

## 8. Bảo mật
| Hạng mục | Đánh giá |
|---|---|
| Auth | Sanctum token, hết hạn trượt web 14 ngày / mobile 30 ngày (`UpdateLastActive::tokenLifetimeDays`, `AuthController.php:538`); `sanctum:prune-expired` hằng ngày; PIN khoá sau 3 lần; mã đăng nhập 1 lần hash SHA-256. Tốt. |
| File URL | `?ft=` HMAC (APP_KEY) gắn PAT, TTL 12h (`FileAccessToken.php`) — tốt; **nhưng** fallback `?employee_code=` (WEB-01) và `?token=` (WEB-02) phá vỡ mô hình. |
| S2S | HMAC chuẩn, chống replay, fail-closed 503 khi thiếu secret, audit có chống spam — tốt nhất hệ sinh thái. |
| X-API-KEY | Nằm trong bundle web (`VITE_API_KEY`) và app (`EXPO_PUBLIC_API_KEY`) → không phải secret, chỉ chống scraping. |
| RBAC & phạm vi | `BranchScope` (rỗng = không có gì), `EmployeePolicy::applyVisibility` ẩn lương/PII; admin theo cờ `is_super_admin`. |
| CORS | Danh sách origin cố định + mọi `http://localhost:*`/`127.0.0.1:*` với `supports_credentials=true` trên prod (`config/cors.php`) — chấp nhận được vì auth bằng Bearer, nhưng nên tách theo môi trường. |
| Rate limit | api 300/phút/user, login 5/phút/email + 20/phút/IP, file 600/phút/IP, s2s 600/phút/origin. |
| XSS | Web render HTML qua DOMPurify (`utils/sanitizeHtml.ts`); 14 `dangerouslySetInnerHTML` đều đã sanitize/escape hoặc CSS tĩnh. CSP chỉ ở chế độ **Report-Only** (`frontend/security-headers.conf`). |
| Upload | Đuôi file lấy từ nội dung (`PrivateFile::safeExtension`), `nosniff`; `php.ini` cho tới 1 GB (cho backup/APK). |
| Lỗi 5xx | `MaskServerErrors` + `ApiResponse::safeMessage` ẩn lỗi SQL trên prod. |
| Mobile | Token lưu `AsyncStorage` (không mã hoá) thay vì `expo-secure-store` (`mobile/services/api.ts:53`). App tự tải APK (`REQUEST_INSTALL_PACKAGES`) cho tới khi lên CH Play. |
| Secret | `.env` không bị track (`git ls-files` chỉ có `.env.example`); secret đã lộ chờ đổi (#157). |
| Hạ tầng | Docker socket qua haproxy proxy giới hạn; backend/frontend chỉ bind `127.0.0.1`; deploy chạy dưới `/root/...`. |

## 9. Test & chất lượng code
| Hạng mục | Kết quả |
|---|---|
| Backend PHPUnit | 41 file test, chỉ `tests/Unit` (không Feature). Chạy `php vendor/bin/phpunit tests/Unit` (SQLite in-memory, ép trong `phpunit.xml:27-32`, không chạm DB thật): **215 test, 887 assertion, 1 error, 4 failure** (5,3 s) |
| Có test cho | S2S (test vector dùng chung), public route allowlist, visibility PII, Loyalty, đo lường quy đổi, internal perk quota |
| Frontend | 0 test; `tsc -p tsconfig.app.json --noEmit` **sạch**; ESLint có cấu hình (`eslint.config.js`), chưa chạy |
| Mobile | 0 test; `tsc --noEmit` **sạch** |
| CI | Workflow duy nhất là **deploy**; **không chạy test/lint/tsc trước khi deploy prod** (`.github/workflows/main.yml`). Kiểm tra chỉ dựa vào script local `bt-verify/run-checks.sh` |
| Quy ước | Rất rõ ràng ([tệp hướng dẫn gốc repo]/AGENTS.md, GOLDEN_RULES, SPEC_DRIVEN), controller mỏng – service dày được tuân thủ một phần (nhiều controller > 1.000 dòng) |

## 10. Deploy / vận hành
- Push `main` = deploy prod tự động: build image backend/frontend (chỉ khi path đổi) → SSH → `git reset --hard origin/main` → `docker compose pull/up` → chờ `/healthz.php` → `migrate --force`; lỗi thì rollback **image** (migration không rollback). Image gắn tag `sha-<commit>`, lưu tag đang chạy ở `.deployed-*-tag`.
- Không có môi trường staging tự động (nhánh `dev` → PR → `main`).
- Queue: `queue` (redis, tries 3, timeout 90) + `queue-heavy` (watchdog, timeout 1800); scheduler có watchdog. 30 lịch chạy (`routes/console.php`): sync chấm công, backup DB 3 lần/ngày + đẩy Drive, prune log/token/temp, đồng bộ Loyalty/Careers/CSAT/SPLH.
- Log: `stack` + `RedactingFormatter`/`StructuredLogging`, mã `X-Request-Id` lần vết sang Loyalty; mức mặc định `debug` nếu không đặt `LOG_LEVEL`.
- Sao lưu: Google Drive (đang đầy, #158); chế độ `BACKUP_MODE` cho khôi phục thảm hoạ có token riêng.
- Mobile: OTA qua `npm run update` (`scripts/with-main-env.js`, chặn `.env.local`), build EAS `production` ra **APK** phát nội bộ; profile CH Play chưa merge (#170).

## 11. Đánh giá điểm 1–5
| Tiêu chí | Điểm | Lý do ngắn |
|---|---|---|
| Nghiệp vụ | 4,0 | Phủ rộng, nhiều module chạy thật; đo lường chưa đáng tin (#168) |
| Kiến trúc | 3,5 | BFF rõ ràng, S2S chuẩn; nhưng monolith lớn, RBAC 2 lớp, file khổng lồ |
| Bảo mật | 2,5 | S2S/Sanctum/PII tốt, nhưng `?employee_code=` mặc định bật + token qua query + secret lộ chưa đổi |
| Chất lượng code | 3,0 | tsc sạch, quy ước tốt; file > 1.000 dòng, route 1 file 1.162 dòng, kiểm quyền phân tán |
| Test | 2,0 | Chỉ unit backend, 5 đang fail; 0 test web/mobile; CI không chạy test |
| Vận hành | 3,0 | Deploy có healthcheck/rollback image, watchdog; backup đang lỗi dung lượng, không staging |
| **Tổng** | **3,0 / 5** | |

## 12. Đề xuất
| Ưu tiên | Việc | Công (ngày-người) |
|---|---|---|
| 1 (ngay) | Xác minh và đặt `FILE_AUTH_ALLOW_EMPLOYEE_CODE=false` trên prod; đổi default trong code thành `false`; rà log `file-auth: legacy employee_code used` | 0,5 |
| 2 (tuần này) | Đổi secret đã lộ (#157), ưu tiên mật khẩu app Gmail | 1 |
| 3 | Dọn Drive + chỉ kèm storage 1 lần/đêm, cảnh báo dung lượng (#158) | 1 |
| 4 | Gỡ `?token=`/`TokenToHeader`/`?api_key=`, ApiKey fail-closed mọi môi trường (#140) | 1–2 |
| 5 | Thêm job CI chạy `phpunit tests/Unit` + `tsc` web/mobile trước deploy; sửa 5 test fail | 1,5 |
| 6 | Limiter riêng cho `service/merchant/*` theo email + trần theo origin (#146) | 0,5 |
| 7 | Push nhánh `chore/mobile-playstore-build` thành PR (rebase lên `main`), xoá thư mục `-union-bff` rỗng, xoá nhánh đã merge | 0,5 |
| 8 | Xử lý 5 mục High của đo lường (#168), đặc biệt tách quyền chốt/mở kỳ khỏi SM | 3–5 |
| 9 | Mobile: chuyển token sang `expo-secure-store`; bật CSP enforce sau khi đọc báo cáo Report-Only | 1–2 |
| 10 | Tách `routes/api.php` theo domain, gom lớp gateway/proxy chung, chia nhỏ file > 1.000 dòng dần theo task | 5–10 (dàn trải) |
