# BongTraOffice-Competency (Đánh giá năng lực)

> Repo `BongTraFnB/BongTraOffice-Competency` (private) · nhánh đang xem `dev` @ `755f772` (04-12-2026) · `origin/main` @ `9093f92` hơn `dev` 3 commit nhưng **chỉ là merge commit, nội dung giống hệt** · worktree `BongTraOffice-Competency-wtsync` nhánh `fix/office-sync-network-employee-code` @ `e933ad4` (PR #7 **đang mở, chưa merge**) · ngày chốt 08-12-2026

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| Mục đích | Microservice đánh giá năng lực nhân viên: từ điển năng lực, template, chu kỳ đánh giá (tự đánh giá + quản lý), công bố kết quả, báo cáo, kho tài liệu theo vị trí |
| Người dùng | Toàn bộ nhân viên (làm phiếu), quản lý (chấm team), HR/admin (cấu hình, công bố). UI nằm trong Office (`BongTraOffice-Website/frontend/src/pages/Competency`), frontend riêng cũ đã bỏ (commit `05498af`, 17-06) |
| Trạng thái | **Prod**, deploy gần nhất 04-12-2026 09:04 thành công (`gh run list`) |
| Hạ tầng | Cùng VPS với Office (mạng docker `bongtra_shared_network`), backend `127.0.0.1:8010` (nginx + php-fpm qua supervisord), Postgres 16 `127.0.0.1:5442`, Redis 7 (cache + queue) |
| DB | Postgres riêng `bongtra_competency`, 15 bảng nghiệp vụ |
| GitHub | 43 commit từ 09-06-2026; 9 PR (8 merged, **#7 mở**); **2 issue mở**: #6, #4 |

## 2. Stack & cấu trúc code

Laravel 11/12 + `tymon/jwt-auth`, PHP 8.x. 103 file, ~7,6k LOC.

| Thư mục | Nội dung |
|---|---|
| `backend/app/Http/Controllers/Api` | 15 controller (Assessment 347 dòng, Cycle 241, PositionProfile 241, Report 194, SystemLog 215…) |
| `backend/app/Http/Controllers/Webhook/OfficeController.php` | Nhận webhook nhân viên/tổ chức từ Office |
| `backend/app/Services` | `AssessmentService` (sinh phiếu, tính điểm), `BongTraOfficeClient` (gọi Office), ActivityLog, SystemMonitor |
| `backend/app/Jobs/SyncEmployeeDataJob.php` | Full sync nhân viên mỗi 6 giờ |
| `backend/app/Console/Commands` | `competency:activate-due-cycles`, `activity-logs:prune`, cache warm |
| `backend/database/migrations` | 24 migration; seeders lớn (Template, PositionProfile, EmployeeSync, Account) |
| `backend/tests` | 3 file test (13 test) |
| `backend/docker` | nginx.conf, supervisord.conf, www.conf |
| `docs/` | 6 file + code review 19-10 — **bị `.gitignore` (`/docs`)**, chỉ có local |

## 3. Danh sách tính năng

| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| SSO từ Office → JWT Competency (60') | Đã có; **lỗi 500 khi tài khoản Office tạo lại cùng email** | Mọi NV | `backend/app/Http/Controllers/Api/AuthController.php:20-56`, issue #4 |
| Từ điển: nhóm/loại/năng lực/chỉ báo | Đã có | HR | `backend/routes/api.php:63-75` |
| Template đánh giá + gán năng lực, mức kỳ vọng | Đã có | HR | `routes/api.php:78-79`, `position-profiles/*/expected-levels` |
| Chu kỳ: tạo/kích hoạt/sinh phiếu/phân công tay/đóng/thống kê | Đã có | HR | `routes/api.php:82-90` |
| Tự kích hoạt chu kỳ đến hạn 07:00 | Đã có (**không gửi thông báo** dù mô tả nói có) | Hệ thống | `backend/app/Console/Commands/ActivateDueCycles.php:12-30` |
| Nhắc deadline đánh giá 08:00 | **Dở dang** — chỉ có comment, không có lệnh lịch | — | `backend/routes/console.php` (dòng cuối) |
| Làm phiếu: lưu nháp, nộp, so sánh self vs manager | Đã có | NV, quản lý | `routes/api.php:93-102` |
| Công bố / gỡ công bố kết quả theo NV | Đã có | HR | `AssessmentCycleController.php:214-235` |
| Gửi kết quả về Office khi hoàn thành | Đã có | Hệ thống | `backend/app/Services/AssessmentService.php:138` |
| Báo cáo tổng quan/NV/phòng ban/xu hướng/xuất chu kỳ | Đã có | HR / `competency.view_all` | `ReportController.php` |
| Kho tài liệu theo vị trí (upload/tải/đặt bản hiện hành), sync vị trí từ Office | Đã có | HR | `PositionProfileController.php` |
| Đồng bộ nhân viên: webhook realtime + full sync 6h + nút sync tay | Đã có, **full sync hỏng** (issue #6, fix ở PR #7 chưa merge) | Hệ thống | xem §4 |
| Giám sát hệ thống + log + activity log cho Office dashboard | Đã có (PR #1, 19-11) | Admin | `routes/api.php:52-55` |

## 4. API & tích hợp

```mermaid
flowchart LR
  OW[Office BFF\nCompetencyProxyController] -- "HMAC s2s:office + JWT" --> CP[Competency API]
  OW -- "HMAC s2s:office@webhook\nemployee-sync / org-sync / backup" --> CP
  CP -- "HMAC origin competency\nGET employees/departments/job-roles\nPOST assessment-completed" --> OAPI[Office /api/webhook/competency/*]
  SCH[scheduler + queue] -- SyncEmployeeDataJob 6h --> OAPI
  OB[Office backup] -- "pg_dump trực tiếp qua bongtra_shared" --> DB[(Competency Postgres)]
```

| Hướng | Cơ chế | Bằng chứng |
|---|---|---|
| Office → Competency (BFF, SSO) | `s2s:office` HMAC hoặc key cũ `X-API-KEY` theo `S2S_MODE_OFFICE`; 2 bộ key cũ tách (`default` vs `webhook`) | `backend/config/s2s.php`, `backend/app/Http/Middleware/VerifyServiceSignature.php` |
| Office → Competency (webhook) | `s2s:office@webhook`: `employee-sync` (upsert/deactivate 1 NV), `org-sync` (dispatch full sync), `system/backup/storage` | `routes/api.php:34-41`, `Webhook/OfficeController.php` |
| Competency → Office | Có `S2S_OUT_OFFICE_SECRET` → ký HMAC, chưa có → `X-Competency-Key` cũ | `backend/app/Services/BongTraOfficeClient.php:119-127` |
| Test S2S | 13 test pass, gồm test vector dùng chung | `backend/tests/Feature/ServiceSignatureTest.php`, `tests/Fixtures/s2s-test-vectors.json` |
| Mode prod | `.env.example` mặc định `hmac` (PR #8/#9, 04-12); local `.env` = hmac, có đủ 3 biến S2S. Prod: GIẢ THUYẾT `hmac` (release PR #5 01-12) — cần xác minh trên VPS | `gh pr list` |
| RBAC | 2 lớp: gateway Office (`MANAGE_ON_WRITE` cho cycles/templates/competencies/groups/types/position-profiles, `reports` cần `competency.manage`/`view_all`, DELETE assessments cần manage) + Competency tự kiểm ở luồng phiếu/công bố/system. Role Competency (`admin/hr/manager/employee`) lấy từ claim `role` do Office tính | `BongTraOffice-Website/backend/app/Http/Controllers/Api/CompetencyProxyController.php:14-37`, `backend/app/Models/Account.php:48-56` |

### Đồng bộ nhân viên với Office (employee_code)

| Đường | Ghi `employee_code` | Ghi email | Ghi chú |
|---|---|---|---|
| Webhook `employee-sync` | Có (`?? ''`) | Có (`email`) | `Webhook/OfficeController.php:49-68` |
| `SyncEmployeeDataJob` (dev/main) | **Không** → INSERT NV mới lỗi NOT NULL | **Sai cột** `work_email` (không có trong fillable) → không bao giờ lưu | `backend/app/Jobs/SyncEmployeeDataJob.php:33-47`, migration `2026_06_09_000009...:14` |
| `SyncEmployeeDataJob` (PR #7) | Có (`?? ''`) | Có (`email`) | worktree `e933ad4` |
| Office trả về | `employee_code`, `work_email`, phòng ban, vị trí, manager, status | — | `BongTraOffice-Website/backend/app/Http/Controllers/Webhook/CompetencyReceiveController.php:197-219` |

**Worktree `BongTraOffice-Competency-wtsync` / PR #7** (`fix/office-sync-network-employee-code`, mở 03-12, base `dev`): sửa 3 lỗi của issue #6 — (1) `queue`, `scheduler` thêm mạng `bongtra_shared` để resolve `bongtra-office_backend`; (2) job ghi `employee_code` + `email`; (3) migration `failed_jobs` (kiểm `hasTable`). Trạng thái: **chưa merge, chưa review, không có CI check** (CI chỉ chạy khi push `main`), nhánh lùi `dev` 2 commit (chỉ `.env.example`), mergeable chưa tính.

## 5. DB / schema chính

24 migration, 15 bảng: `accounts` (unique `office_account_id`, `office_employee_id`, `work_email`), `employee_syncs` (unique `office_employee_id`, `employee_code` NOT NULL **không unique**), `competency_groups`, `competency_types`, `competencies`, `competency_indicators`, `assessment_templates`, `template_competencies` (mức kỳ vọng), `assessment_cycles`, `assessments` (unique `cycle,employee,assessor,type`), `assessment_answers`, `assessment_result_publications`, `position_profiles`, `position_documents`, `activity_logs`.
**Thiếu**: `failed_jobs` (config queue cần — PR #7 thêm), `jobs`/`cache` (không cần vì dùng Redis). Khoá ngoại tới Office là ID số (`office_employee_id`, `office_account_id`) — không ràng buộc chéo DB; `assessment_cycles.created_by`, `position_profiles.uploaded_by` lưu `office_account_id` (issue #4).

## 6. Lỗi đã biết

| ID | Mô tả | Mức | Bằng chứng | Issue GH | Trạng thái |
|---|---|---|---|---|---|
| CMP-01 | Full sync 6h hỏng: queue/scheduler không vào `bongtra_shared` → `Could not resolve host`; job thiếu `employee_code`, ghi sai `work_email`; thiếu `failed_jobs` | P1 | `docker-compose.yml` (queue/scheduler chỉ `competency_network`), `SyncEmployeeDataJob.php:33-47` | #6 | Mở; fix ở PR #7 chưa merge |
| CMP-02 | Workaround prod `docker network connect` (03-12) **mất khi tạo lại container**; deploy 04-12 09:04 (PR #9, đổi `backend/.env.example` → build image mới → `compose up` tạo lại queue) nên **nhiều khả năng sync lại hỏng từ 04-12** — GIẢ THUYẾT, cần xem log queue | P1 | issue #6 mục 1; `gh run list` (run 47303060875); `.github/workflows/main.yml` paths-filter `backend/**` | #6 | Cần xác minh |
| CMP-03 | `sso-verify` 500 khi tài khoản Office tạo lại cùng email (unique `work_email`) → NV mất quyền vào đến khi sửa DB tay | P1 | `AuthController.php:35-48`, migration `2026_06_09_000000...:13-15` | #4 | Mở |
| CMP-04 | `save-draft` không kiểm trạng thái phiếu/chu kỳ → sửa câu trả lời **sau khi đã nộp**, `total_score` không tính lại (điểm lệch chi tiết); `competency_id` không giới hạn trong template | P1 | `backend/app/Http/Controllers/Api/AssessmentController.php:161-190` | — | Mở |
| CMP-05 | NV không có `manager_id` → phiếu `manager` giao cho chính NV (tự chấm "quản lý", xem trước công bố) | P2 | `backend/app/Services/AssessmentService.php:31-33` | — | Mở |
| CMP-06 | Cache `my_assessments:{emp}` / `team_assessments` không chứa tham số lọc `status`, `cycle_id` → trả sai kết quả lọc 2 phút | P2 | `AssessmentController.php:55-60` | — | Mở |
| CMP-07 | Full sync không deactivate NV đã nghỉ/xoá khỏi Office (chỉ webhook `employee.deactivated`) | P2 | `SyncEmployeeDataJob.php` | — | Mở |
| CMP-08 | `ActivateDueCycles` mô tả "gửi thông báo" nhưng không gửi; nhắc deadline chưa làm | P3 | `ActivateDueCycles.php:12`, `routes/console.php` cuối | — | Mở |
| CMP-09 | `per_page` không giới hạn trên (`$request->integer('per_page')`) | P3 | `EmployeeSyncController.php:24`, `AssessmentController.php:37` | — | Mở |
| CMP-10 | Webhook `employee.deactivated` thiếu `id` → TypeError 500 | P3 | `Webhook/OfficeController.php:28,70` | — | Mở |

## 7. Phát sinh / workaround / nợ kỹ thuật

- TODO/FIXME/HACK: **0**.
- Workaround prod tay `docker network connect bongtra_shared_network bongtra-competency_queue` (issue #6) — không nằm trong code, dễ mất (CMP-02).
- Hai đường upsert nhân viên viết riêng (webhook vs job) → đã lệch cột; nên gộp 1 hàm.
- Fallback cấu hình: SSO secret rỗng → dùng `JWT_SECRET` (`BongTraOfficeClient.php:27`).
- `statefulApi()` (Sanctum/CSRF) bật song song JWT, CORS `supports_credentials=true` (`bootstrap/app.php`, `config/cors.php:26`).
- `/docs` bị ignore; `logs/laravel.log` (34 KB) **vẫn được track trên `origin/main`**, có 6 dòng chứa địa chỉ email (đếm bằng grep, không in).
- Nhánh/worktree: `fix/office-sync-network-employee-code` (PR #7) còn mở — cần merge rồi xoá worktree `BongTraOffice-Competency-wtsync`. Working tree `dev` có 4 file `.gitignore` trong `backend/storage` bị sửa chưa commit.

## 8. Bảo mật

| Mục | Đánh giá | Mức |
|---|---|---|
| S2S | HMAC + nonce + skew + nhiều secret, có test vector; 2 bộ key cũ tách nhóm route | Tốt |
| RBAC trong service | Từ điển, template, chu kỳ (tạo/kích hoạt/phân công/đóng), báo cáo, vị trí/tài liệu, sync: **0 kiểm quyền** trong Competency (`grep isAdmin` = 0 ở Report/Competency/Group/Template/PositionProfile/EmployeeSync controller). Đang được gateway Office chặn; nếu ai gọi trực tiếp với HMAC + JWT hợp lệ (hoặc gateway đổi) là lộ | P2 |
| Lỗ hổng gateway | `GET employees` (danh sách NV + email), `POST employees/sync`, `GET assessment-cycles/*/stats` mở cho mọi NV (không thuộc `MANAGE_ON_WRITE`/`reports`) | P2 |
| SSO | `exp` không bắt buộc; không kiểm `alg/aud`; log email ở mức info (`AuthController.php:31`) | P2/P3 |
| Secret trong lịch sử git | Commit `a647591` (17-06-2026) đã commit `backend/.env` + `.env`: APP_KEY, API_KEY, JWT_SECRET, DB_PASSWORD, REDIS_PASSWORD, BONGTRA_OFFICE_WEBHOOK_SECRET/KEY, SSO_SECRET, SERVICE_KEY (giá trị ***); `310b186` commit `frontend/.env` (VITE_API_KEY ***). Đã untrack 17-06 (`c37e20a`, `f49dbb4`) nhưng còn trong lịch sử. So hash: khác giá trị `.env` local hiện tại; **chưa xác minh prod đã xoay** | P1 (repo private) |
| PII trong git | `logs/laravel.log` track trên main | P2 |
| DB trên mạng chung | `competency_database` gắn `bongtra_shared` để Office `pg_dump` — mọi container trên mạng đó tới được Postgres Competency (`docker-compose.yml:57-63`) | P2 |

## 9. Test & chất lượng code

- `php vendor/bin/phpunit` (sqlite in-memory, không chạm DB thật): **13 test / 34 assertion — OK** (30 s). Gồm `Feature/ServiceSignatureTest`, `Unit/ActivityLogRecorderTest`, `Unit/PruneActivityLogsTest`. Không có test cho luồng đánh giá, tính điểm, công bố, sync.
- CI không chạy test/lint; chỉ build + deploy.
- Code phần nghiệp vụ dồn ở controller (Assessment 347 dòng), validate inline, cache thủ công `Cache::forget` rải rác (dễ sót — CMP-06).

## 10. Deploy / vận hành

- Push `main` → build GHCR `bongtra-competency-backend` → SSH VPS `git reset --hard origin/main` → `compose up` → `migrate --force` → rollback image nếu lỗi (không rollback migration).
- Image chạy nginx + php-fpm (supervisord) — đã bỏ `artisan serve` (`backend/Dockerfile:41-50`).
- Lịch: `SyncEmployeeDataJob` 6h, `competency:activate-due-cycles` 07:00, `activity-logs:prune` 00:00. Queue `redis --tries=3`; không có `failed_jobs` → job lỗi cuối cùng mất dấu.
- Giám sát: chỉ dashboard Office (`system/stats`, `system/logs`); job sync hỏng nhiều ngày không ai báo (phát hiện tình cờ 03-12 khi làm #91).
- Backup: Office `pg_dump` trực tiếp qua mạng chung + kéo storage qua API.

## 11. Đánh giá điểm 1–5

| Tiêu chí | Điểm | Lý do |
|---|---|---|
| Nghiệp vụ | 3,5 | Đủ vòng đời đánh giá; thiếu thông báo/nhắc hạn, sửa sau nộp |
| Kiến trúc | 3 | Phụ thuộc Office rõ, nhưng RBAC chỉ ở gateway, 2 đường sync lệch |
| Bảo mật | 2,5 | HMAC tốt; secret cũ trong lịch sử git, log PII tracked, DB trên mạng chung |
| Chất lượng code | 3 | Controller dày, cache thủ công lỗi |
| Test | 2 | 13 test chỉ cho hạ tầng |
| Vận hành | 2,5 | Sync hỏng không cảnh báo, workaround tay, PR fix chưa merge |
| **Tổng** | **2,75** | |

## 12. Đề xuất

| Ưu tiên | Việc | Công (ngày-người) |
|---|---|---|
| 1 | Review + merge PR #7 → deploy → `schedule:test` SyncEmployeeDataJob; kiểm log queue từ 04-12 (CMP-01/02) | 0,5 |
| 1 | Sửa `sso-verify` theo đề xuất issue #4 (tìm theo account → email → employee, transaction, 409) | 1 |
| 1 | Chặn `save-draft` khi phiếu đã nộp/chu kỳ đóng, giới hạn `competency_id` trong template (CMP-04) | 0,5 |
| 1 | Xác minh & xoay toàn bộ secret từng commit ở `a647591`/`310b186`; `git rm --cached logs/laravel.log` | 0,5 |
| 2 | Middleware `role:hr` trong Competency cho nhóm route quản trị + báo cáo; gateway bổ sung `employees`, `employees/sync`, `stats` | 1–1,5 |
| 2 | Gộp hàm upsert nhân viên dùng chung webhook/job; full sync deactivate NV vắng mặt; cảnh báo khi sync lỗi | 1 |
| 2 | Phiếu manager khi không có quản lý → giao HR/bỏ qua (CMP-05); sửa key cache (CMP-06) | 0,5 |
| 3 | Test feature cho sinh phiếu/nộp/công bố; CI chạy phpunit trước build | 2–3 |
| 3 | Thông báo kích hoạt chu kỳ + nhắc deadline (CMP-08) — cần chốt kênh (Office notification/email) | 1–2 |
| 3 | Cho Office backup qua API thay vì mở Postgres trên mạng chung | 1 |
