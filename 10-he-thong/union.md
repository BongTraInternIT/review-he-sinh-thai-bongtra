# BongTraOffice-Union (Công đoàn)
> Repo `BongTraOffice-Union` · nhánh đang xem `perf/union-cache-optimize` (= origin/main `f53e72b` + 1 commit của PR #15 đang mở) · commit `aefeae8` (03-12-2026) · ngày chốt 08-12-2026

## 1. Tổng quan
| Mục | Nội dung |
|---|---|
| Mục đích | Microservice Công đoàn (yêu cầu Office #80): đoàn viên, chức vụ/BCH, bản tin, tài liệu, thu chi & sao kê, phản hồi, nhật ký |
| Người dùng | Nhân viên là đoàn viên (xem), BCH (Chủ tịch/Phó CT/ủy viên/kế toán theo chức vụ), HR Office (gắn cờ đoàn viên, đặt Chủ tịch) |
| Cách truy cập | Không có người dùng gọi trực tiếp. Web/mobile Office → Office BFF `union-api/*` → ký HMAC + `X-Actor` → Union `/api/v1/*` |
| Trạng thái | **Production** (CI deploy lên VPS từ 28-11; tính năng DOB/giới tính, chứng từ, sắp xếp chức vụ lên prod 03-12 — PR #13/#14). Mobile Office (51 file `mobile/screens/Union`) đã ra bằng OTA |
| DB | PostgreSQL 17 riêng (`bongtraoffice_union`), Redis 7 (cache, queue, nonce S2S). Tách role `union_owner` (DDL) / `union_app` (DML) |
| Domain | Không mở cổng ra ngoài; chỉ alias `union-backend` trên mạng Docker `bongtra_shared_network` (`docker-compose.yml`) |
| GitHub | 15 PR (14 merged, #15 mở từ 03-12, chưa review), **0 issue** |

```mermaid
flowchart LR
  W[Web Office] -->|Bearer + X-API-KEY| O[Office BFF union-api/*]
  M[Mobile Office] -->|Bearer / ?ft=| O
  O -->|HMAC origin=office + X-Actor + Idempotency-Key| U[Union API v1]
  OB[Office BackupService] -->|HMAC origin=office-backup| UB[Union /system/backup]
  U -->|HMAC origin=union: employees/lookup, search, notifications| O
  U --- PG[(Postgres)] & R[(Redis)]
```

## 2. Stack & cấu trúc code
Laravel 13 (`laravel/framework ^13.43`), PHP 8.5, Postgres 17, Redis 7, Docker (prod image `target: prod`, read-only FS, cap_drop ALL).

| Thư mục | File PHP | LOC | Ghi chú |
|---|---|---|---|
| `backend/app` | 215 | 12 528 | Controller mỏng → FormRequest `toData()` → Service → Resource; 20 Enum, 20 Model, 9 Policy, 6 Middleware |
| `backend/app/Services` | 31 | ~4 100 | Lớn nhất: `Finance/FinanceService.php` 371, `Members/BoardService.php` 293, `Feed/PostService.php` 291 |
| `backend/database` | 29 | 1 495 | 16 migration (23-11 → 03-12) |
| `backend/routes` | 2 | 194 | `api.php` ~95 route, `console.php` 3 lịch |
| `backend/tests` | 21 | 3 501 | 20 file test, 172 phương thức test |
| `prompts/` | 14 md + FEATURES/TASKS | — | Tài liệu dự án rất đầy đủ (ADR, PERMISSIONS, DOMAIN, KNOWN_ISSUES) |
| `scripts/` | deploy.sh, dev.sh, init-env.sh | — | |

## 3. Danh sách tính năng
| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| Gắn/gỡ cờ đoàn viên (toggle trên hồ sơ nhân sự Office) | Đã có | HR, Chủ tịch (Office Admin cũng có quyền ở API) | `backend/routes/api.php` `members/{id}/membership`; `app/Services/Access/AbilityResolver.php:24-26` |
| Đặt Chủ tịch (chỉ từ Office, permission `union.chair_appoint`) | Đã có | HR/Admin | `routes/api.php` `chair`; `Ability::forChair()` loại `chair.appoint` |
| Chức vụ: thêm/sửa/xoá, bộ quyền tích chọn, sắp xếp kéo thả (`position.reorder`) | Đã có | Chủ tịch / chức vụ được giao | `app/Models/Position.php:68-76`; `routes/api.php` `positions/reorder` |
| Bổ nhiệm/miễn nhiệm BCH, nhiệm kỳ | Đã có | `board.appoint`, `position.manage` | `BoardAssignmentController`, `TermController` |
| Danh sách đoàn viên: lọc cửa hàng/khối/FT-PT/chức vụ/tháng sinh/giới tính, sắp theo chức vụ | Đã có (perf JOIN ở PR #15 chưa merge) | Mọi đoàn viên | `app/Services/Members/MemberDirectoryService.php:136-201`; `Http/Requests/Members/ListMembersRequest.php` |
| Ngày sinh / giới tính (năm sinh + giới tính chỉ `member.view_contact`; lọc giới tính bị chặn nếu không có quyền) | Đã có (03-12) | BCH | `Http/Resources/Members/MemberListResource.php:26-47`; migration `2026_12_03_100001_*` |
| Xuất CSV đoàn viên | Đã có | `member.export` | `Controllers/Api/V1/Members/MemberController.php:55-107` |
| Sửa ngày kết nạp | Đã có (01-12) | `member.manage` | `routes/api.php` `joined-on` |
| Đồng bộ snapshot nhân viên từ Office (tên, cửa hàng, DOB, giới tính…) hằng ngày 02:30 | Đã có | Hệ thống | `routes/console.php`; `Console/Commands/SyncMemberSnapshots.php` |
| Bản tin: bài, ghim, đối tượng xem, bình luận kèm ảnh, cảm xúc, video | Đã có | Đoàn viên / `feed.post` | `routes/api.php` `posts`, `comments`; `Enums/FilePurpose.php:38` |
| Tài liệu & thư mục, xem trước/tải | Đã có | `document.*` | `DocumentController`, `DocumentFolderController` |
| Thu chi: khởi tạo số dư, nhập thu/chi, đảo bút toán, duyệt chi, chốt/mở tháng, chốt quý, báo cáo quý, hạng mục chi | Đã có | Kế toán/Chủ tịch/người duyệt | `Services/Finance/FinanceService.php` |
| Chứng từ: khoản thu bắt buộc chứng từ; khoản chi bổ sung sau nhưng phải đủ trước khi chốt tháng | Đã có (01-12, 03-12) | Kế toán | `FinanceService.php:160-164, 330-339` |
| Phản hồi đoàn viên → BCH (đọc/trả lời/đóng) | Đã có | Đoàn viên / `feedback.manage` | `routes/api.php` `feedback` |
| Nhật ký thao tác append-only, đọc từ BCH và bảng điều khiển Office | Đã có | BCH `audit.view`, Office `can_view_system_audit` | `AuditLogController.php:21-24`; migration activity_logs |
| Badge/tổng quan | Đã có | Đoàn viên | `Services/Access/UnionOverviewService.php` |
| Thông báo đẩy qua Office (queue, retry 5 lần) | Đã có | Hệ thống | `Jobs/SendUnionNotification.php` |
| Backup DB + tệp qua Office BackupService | Đã có | Office | `Services/System/BackupExporter.php`; Office `config/backup_services.php:96-110` |
| Cache ứng dụng (tên nhánh "cache-optimize") | Không có — chỉ dùng Redis cho nonce/rate-limit; PR #15 thực chất tối ưu SQL | — | `grep Cache:: app` chỉ ra 2 chỗ trong `EnsureServiceToServiceSecret.php` |
| Quét virus tệp tải lên | Chỉ trên tài liệu (KNOWN_ISSUES "Mở") | — | `prompts/KNOWN_ISSUES.md` |

## 4. API & tích hợp
| Chiều | Endpoint | Xác thực | Ghi chú |
|---|---|---|---|
| Office → Union | `/api/v1/*` (~90 route) | HMAC-SHA256 origin `office`, canonical 5 dòng + `sha256(X-Actor)`, TTL 300 s, nonce chống replay (Redis `Cache::add` sau khi chữ ký đúng), hỗ trợ secret cũ khi xoay key | `app/Http/Middleware/EnsureServiceToServiceSecret.php`, `app/Support/InternalRequestSignature.php` |
| Office Backup → Union | `/api/system/backup`, `/backup/storage` | HMAC origin `office-backup`, throttle 12/giờ | `routes/api.php` cuối file |
| Union → Office | `service/union/employees/lookup`, `search`, `notifications` | HMAC origin `union` (Office `VerifyUnionSignature`) | Office `routes/api.php:111-116`; Union `app/Infrastructure/Office/OfficeClient.php` |
| Client → Office BFF | `union-api/{path}` (auth:sanctum, throttle 120/phút) và 6 route tệp ngoài auth (`?ft=`) | Office không tự kiểm quyền Công đoàn | Office `backend/routes/api.php:215-246` (origin/main) |

Điểm mạnh: actor nằm trong chữ ký (không giả được người thao tác), Office chỉ chuyển 3 header cho phép (`UnionClient::FORWARDED_HEADERS`), circuit breaker 5 lỗi/30 s, idempotency bắt buộc cho route ghi (`EnforceIdempotency`). S2S đã ở chế độ `hmac` toàn hệ thống từ 03-12 (Office #91).
Điểm yếu: Office route tệp `union-api/*` chấp nhận `?token=` (Sanctum token đầy đủ trên URL) và `?employee_code=` (xem §8, UNI-01).

## 5. DB / schema chính
- 16 migration, 22 bảng: `union_members`, `union_terms`, `union_positions`, `union_board_assignments`, `union_posts`/`_comments`/`_reactions`/`_reads`, `union_documents`, `union_document_folders`, `union_files`, `union_feedback`/`_replies`, `union_finance_months`, `union_finance_quarters`, `union_ledger_entries`, `union_expense_approvals`, `union_expense_categories`, `activity_logs`, `idempotency_keys`, `failed_jobs`, `job_batches`.
- Append-only bằng trigger DB: `activity_logs`, `union_ledger_entries`, `union_expense_approvals` (+ quý) — `database/migrations/2026_11_23_000001_create_platform_tables.php:17`, `…500001_create_union_finance_tables.php:81`. Sửa sổ = bút toán đảo.
- Tiền số nguyên VND; mọi ghi sổ khoá dòng tháng `lockForUpdate` trong transaction (`FinanceService.php:28`).
- Khoá ngoài: 43 lệnh FK/`Schema::table`. Nguồn sự thật nhân sự là Office; Union lưu snapshot (tên, cửa hàng, DOB, giới tính, SĐT chỉ cho BCH được ghim).
- Số liệu DB local (bản sao prod, chỉ đếm): 16 đoàn viên active + 1 inactive; 14/16 có ngày sinh, 16/16 có giới tính; 96 dòng nhật ký; 16 migration đã chạy.

## 6. Lỗi đã biết
| ID | Mô tả | Mức | Bằng chứng | Issue GH | Trạng thái |
|---|---|---|---|---|---|
| UNI-01 | Route tệp `union-api/*` của Office (gồm `members/export`, báo cáo quý, chứng từ) nằm ngoài `auth:sanctum`, dùng `FileRequestAuth` chấp nhận `?employee_code=` khi `FILE_AUTH_ALLOW_EMPLOYEE_CODE` bật (mặc định `true`) → biết mã NV của Chủ tịch là tải được CSV đoàn viên (SĐT, email, ngày sinh, giới tính) và chứng từ tài chính. GIẢ THUYẾT — cần xác minh giá trị cờ trên prod | P1 (P0 nếu cờ đang bật) | Office `backend/routes/api.php:215-220`, `app/Support/FileRequestAuth.php`, `config/filesystems.php:32`, `prompts/SECURITY.md:26` (origin/main) | Office #140 (gỡ `?token=`, liên quan) | Mở |
| UNI-02 | CI không chạy test/lint: workflow chỉ build+deploy khi push `main`; PR không có status check | P2 | `.github/workflows/main.yml`; `gh pr view 15` → `statusCheckRollup: []` | — | Mở |
| UNI-03 | Rollback deploy chỉ đổi image, không lùi migration; container mới chạy trước khi `migrate` | P2 | `scripts/deploy.sh` (khối `docker compose up` → `migrate` → rollback `PREV_TAG`) | — | Mở |
| UNI-04 | `composer audit`: 6 advisory / 4 gói, gồm `laravel/framework` mức high CVE-2026-142610 (validate numeric với số mũ cực lớn gây cạn tài nguyên; cần ≥13.44.1) + symfony http-kernel/mailer/routing | P2 | Lệnh `composer audit` trong `bongtraoffice-union_backend_dev` (08-12) | — (PR #15 có ghi nhận) | Mở |
| UNI-05 | Office Admin có `membership.flag`/`chair.appoint` ở API (`isAdmin`) trong khi UI cố ý ẩn toggle với Admin → quy tắc "chỉ HR/Chủ tịch" chỉ đúng ở UI | P3 | Office `app/Services/Union/UnionActor.php` (`can_flag_membership => $isAdmin || …`); Union `AbilityResolver.php:24` | — | Cần quyết định |
| UNI-06 | Xuất CSV đoàn viên (dữ liệu cá nhân) không ghi nhật ký thao tác | P3 | `MemberController.php:55-107` (không gọi ActivityLogger) | — | Mở |
| UNI-07 | CSV export không vô hiệu hoá công thức (`=`,`+`,`-`,`@`) trong tên/phòng ban lấy từ Office | P3 | `MemberController.php:92-103` | — | Mở |
| UNI-08 | Redis `maxmemory 96mb noeviction` dùng chung cache+queue+nonce: khi đầy, `Cache::add` nonce lỗi → mọi request S2S bị từ chối. GIẢ THUYẾT về dung lượng | P3 | `docker-compose.yml` service `redis` | — | Mở |
| UNI-09 | `deploy.sh` prune image/container/builder toàn host VPS dùng chung (`container prune --filter until=168h`, `image prune -a`) | P3 | `scripts/deploy.sh` 4 dòng cuối | — | Mở |
| UNI-10 | Tệp tải về không hỗ trợ Range; Office proxy đệm toàn bộ body ≤20 MB trong RAM → video phải tải hết mới phát | P3 | `app/Services/Files/FileStore.php:64-66`; Office `UnionProxyController.php` (`MAX_BODY_BYTES`, `response($upstream->body())`) | — | Mở (workaround mobile tải về cache) |

## 7. Phát sinh / workaround / nợ kỹ thuật
- TODO/FIXME/HACK trong `app config routes database tests`: **0**.
- Tài liệu lệch thực tế: `[tệp hướng dẫn gốc repo]` ghi "Chưa có 4 tab + phản hồi. Chưa CI/CD" (23-11); `docker-compose.yml:1` "CHƯA deploy"; `prompts/KNOWN_ISSUES.md` (cập nhật 23-11) vẫn để "Snapshot nhân viên chưa đồng bộ định kỳ — Mở" dù đã có lịch 02:30 (`routes/console.php`).
- Nhánh: local `dev`, `main` cũ; nhánh `perf/union-cache-optimize` (PR #15) mở 5 ngày, chưa review, tên nhánh không phản ánh nội dung (tối ưu SQL, không phải cache).
- Workaround đã biết: `Auth::forgetGuards()` trước/sau request để tránh giữ principal (KNOWN_ISSUES); PR rebase-merge ở Office gây trùng commit → quy ước merge commit vào dev.
- Dữ liệu: 2/16 đoàn viên active chưa có ngày sinh từ Office → lọc sinh nhật thiếu người (chất lượng dữ liệu phía Office).
- Chưa quét virus tệp tải lên (ADR-007 — mới kiểm MIME, chặn macro/SVG/HTML, re-encode ảnh).

## 8. Bảo mật
| Hạng mục | Đánh giá |
|---|---|
| S2S | Tốt: HMAC theo request, nonce, TTL, secret ≥32 ký tự, hỗ trợ xoay key, ghi `s2s.rejected` có giới hạn tần suất |
| RBAC | Tốt: `Ability` nguyên tử + Policy theo bản ghi; middleware cố định thứ tự (chữ ký → principal → throttle → đoàn viên → bind model → quyền → idempotency) để không lộ tồn tại bản ghi; `RouteGuardTest` buộc mọi route ngoài nhóm `union.member` phải có lý do |
| Dữ liệu cá nhân | SĐT/email chỉ BCH được ghim + người có quyền; năm sinh/giới tính chỉ `member.view_contact`; lọc giới tính bị khoá theo quyền (`ListMembersRequest.php` dòng "tránh suy ra giới tính") |
| Tệp | Disk private, tải qua `StoredFilePolicy` (tệp chưa gắn chỉ người tải; đã gắn theo quyền bản ghi; chứng từ chỉ thấy khi tháng đã chốt — `LedgerEntryPolicy.php`) |
| DB | Role app chỉ DML; trigger append-only |
| Container | read_only, cap_drop ALL, no-new-privileges, không mở cổng host |
| Rủi ro | UNI-01 (Office `?employee_code=`/`?token=` trên route tệp Union — A01/A07), UNI-04 (thư viện có CVE), audit Union đọc được bởi mọi người có `sys_dashboard` Office dù không phải đoàn viên (thiết kế, cần xác nhận) |
| Secret | Không tìm thấy secret trong git (`git ls-files` chỉ có `.env.example`, `[thư mục cấu hình công cụ dev]/project.env` không chứa secret) |

## 9. Test & chất lượng code
| Chỉ số | Giá trị |
|---|---|
| File test | 20 file `*Test.php` (+ TestCase) — 172 phương thức; PR #15 báo 188 test pass (tính cả data provider) |
| Phủ | Mạnh ở Members (53), Feed (19), Finance (13), Documents (13), Feedback (12), Security (13), AppendOnly (6). Mỏng: Backup (3), Health (2), không có test riêng cho `members/export` thành công, idempotency được kiểm gián tiếp |
| Pint | `pint --test` PASS 280 file (chạy 08-12 trong container dev) |
| Larastan | `phpstan analyse` **No errors** (08-12) |
| Test | Chưa chạy (chạm DB test) — dựa vào báo cáo PR #15 |
| CI | Không có job test/lint (UNI-02) |
| Phía Office | Chỉ 1 file test tích hợp Union (`backend/tests/Unit/Union/UnionIntegrationTest.php`) |
| Phong cách | `declare(strict_types=1)`, `final`, readonly DTO, comment 1 dòng nói WHY, response chuẩn `{success,data,message}` |

## 10. Deploy / vận hành
- GitHub Actions `main.yml`: push `main` → build image GHCR (`sha-<commit>`) → SSH VPS (`/root/var/www/BongTra/BongTraOffice-Union`) → `git reset --hard origin/main` → `scripts/deploy.sh`: pull, `up -d`, chờ healthy, `migrate` + `db:seed` bằng `pgsql_owner`, bootstrap Chủ tịch nếu thiếu, rollback image nếu lỗi.
- Container: backend (1 CPU/384 MB), queue (`queue:work --tries=3`), scheduler (`schedule:work`), postgres, redis (AOF). Lịch: prune idempotency 03:10, prune failed jobs 03:20, sync snapshot 02:30.
- Backup: Office BackupService gọi `system/backup` (pg_dump gzip) và `backup/storage` (tar toàn bộ `private/` mỗi lần — dung lượng tăng tuyến tính theo tệp/video).
- Log: json-file 10 MB × 3; log redact (`Support/LogRedactor.php`); không thấy giám sát/alert ngoài healthcheck Docker và audit log.
- Thiếu: test gate trước deploy, rollback migration, runbook khôi phục riêng cho Union (đang dựa vào tài liệu local-dev `HUONG-DAN-TAI-DB-PROD.md`).

## 11. Đánh giá điểm 1–5
| Tiêu chí | Điểm | Lý do |
|---|---|---|
| Nghiệp vụ | 4.5 | Đủ 4 tab + phản hồi + nhật ký, quy tắc tài chính chặt (khoá tháng/quý, duyệt chi, chứng từ) |
| Kiến trúc | 4.5 | Microservice tách DB, BFF, S2S HMAC, idempotency, append-only |
| Bảo mật | 3.5 | Union tốt; điểm trừ do đường tệp phía Office (UNI-01) và CVE thư viện |
| Chất lượng code | 4.5 | Pint/Larastan sạch, 0 TODO, kiến trúc lớp rõ |
| Test | 3.5 | 172 test tốt nhưng không chạy trong CI |
| Vận hành | 3 | Có CI deploy + backup; thiếu test gate, rollback migration, giám sát; tài liệu trạng thái lệch |
| **Tổng** | **3.9 / 5** | |

## 12. Đề xuất
| Ưu tiên | Việc | Công (ngày-người) |
|---|---|---|
| 1 | Xác minh `FILE_AUTH_ALLOW_EMPLOYEE_CODE` trên prod Office; tắt nếu OTA đã phủ, hoặc ít nhất loại `?employee_code=`/`?token=` khỏi route `union-api/*` (chỉ nhận `?ft=`) | 0.5 |
| 2 | Nâng `laravel/framework` ≥13.44.1 và symfony vá CVE; chạy lại run-checks | 0.5 |
| 3 | Thêm job CI cho PR (pint, phpstan, phpunit với Postgres service) và bắt buộc trước khi deploy | 1 |
| 4 | Review + merge PR #15 (hoặc đóng) | 0.25 |
| 5 | Deploy: migrate trước khi chuyển traffic, migration tương thích ngược, ghi rõ rollback DB | 1 |
| 6 | Ghi nhật ký khi xuất CSV + chặn CSV formula injection | 0.5 |
| 7 | Chốt quy tắc Admin có/không quyền gắn đoàn viên ở API (UNI-05) và quyền đọc audit Union của Office | 0.25 (quyết định) + 0.25 |
| 8 | Cập nhật [tệp hướng dẫn gốc repo], KNOWN_ISSUES, header docker-compose theo thực tế | 0.25 |
| 9 | Redis: tách DB/giới hạn cho queue, cảnh báo dung lượng; prune Docker chỉ theo label của dự án | 0.5 |
| 10 | Hỗ trợ Range/stream cho video (Union + Office proxy) | 1–2 |
