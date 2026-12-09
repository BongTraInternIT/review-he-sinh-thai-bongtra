# 31 — Phát sinh và nợ kỹ thuật

> Ngày chốt dữ liệu: 08-12-2026 · Ký hiệu: **[GT]** hoặc “GIẢ THUYẾT” = chưa xác minh. Mã lỗi xem [30-so-dang-ky-loi.md](30-so-dang-ky-loi.md).

## 1. Bức tranh chung

- **Việc ngoài kế hoạch chiếm phần lớn thời gian 4 tuần qua.** Gồm: chuyển S2S sang HMAC (#91, kéo dài từ 01-12 đến 04-12, động tới 8 repo), đưa Office lên CH Play (#170), đưa Loyalty Customer/Merchant lên store, vá docroot bongtra.vn (phát hiện 04-12 nhưng **đến 08-12 vẫn chưa vá**), và hotfix đo lường. Trong cùng thời gian, các lỗi Critical/High của review 11-11 gần như chưa được xử lý (xem [32](32-doi-chieu-review-cu.md)).
- **Merge rồi revert trong cùng ngày** (Finance PR #35–#37 ngày 08-12), **force-push `main`** (PreOrder 08-12) và **workaround tay trên prod** (Competency `docker network connect` 03-12) đều có chung một nguyên nhân: không có CI chạy test và không có bảo vệ nhánh (BUG-061).
- **Worktree và bản sao thừa:**
  - `BongTraOffice-Website-union-bff` là thư mục rỗng.
  - `BongTraOffice-Website-playstore` có commit chưa push (BUG-087).
  - `BongTraOffice-Competency-wtsync` là PR #7, chưa merge.
  - `Loyalty/customer-mobile` và `Loyalty/BongTraLoyalty-Customer-wtsegment` là worktree hoặc bản sao của Customer.
  - `_worktree-backup-2026-12-01/` chứa patch #91 đã merge.
  - `BongTraBackend` có stash chưa áp dụng (BUG-158).
- **Số TODO/FIXME trong code rất thấp** (Office 0, Union 0, Marketing 0, FnB 1). Nợ kỹ thuật thật nằm ở chỗ khác: file quá lớn (Office có 16 file trên 1.000 dòng; `routes/api.php` dài 1.162 dòng), logic trùng lặp (5 proxy/client cùng một mẫu ở Office, 3 bản logic khuyến mãi/ship ở PreOrder, module accountant ở FnB trùng Finance, pre-order copy-paste theo mùa) và tài liệu lệch thực tế.
- **Tài liệu lệch code:**
  - `[tệp hướng dẫn gốc repo]`/`PROJECT.md` của Customer và Union vẫn ghi "chưa production".
  - `docs-bongtra/app-loyalty/11` vẫn để K1 "Mở".
  - Loyalty Website được mô tả là "dashboard quản trị".
  - Tài liệu Office ghi domain `careers.bongtra.vn`, nhưng domain này không phân giải.
  - `local-dev/README` vẫn mô tả S2S trước khi chuyển sang HMAC.

## 2. Hotfix / việc phát sinh nhận diện từ git và GitHub

Lệnh: `git -C <repo> log origin/main --no-merges --oneline --since=2026-10-01 | grep -ciE 'hotfix|revert|fix|khẩn|urgent'` (08-12-2026). Lưu ý: Customer/Merchant cherry-pick cùng commit lên `dev` và `main` nên một số dòng bị lặp (vd `b609ece`/`0e7348f`, `7b649a3`/`80db470`).

| Repo | Commit (no-merge) từ 01-10 | Khớp fix/hotfix/revert/khẩn | Tỷ lệ | hotfix | revert | khẩn/urgent | fix theo tháng (10/11/12) |
|---|---|---|---|---|---|---|---|
| Office-Website | 222 | 63 | 28% | 0 | 4 | 0 | 10 / 49 / 4 |
| Office-Finance | 45 | 10 | 22% | 0 | 1 | 0 | 0 / 7 / 3 |
| Office-Marketing | 9 | 1 | 11% | 0 | 0 | 0 | — |
| Office-Competency | 9 | 2 | 22% | 0 | 0 | 0 | — |
| Office-Union | 29 | 2 | 7% | 0 | 0 | 0 | — |
| Loyalty-Customer | 378 | 70 | 19% | 0 | 0 | 0 | 18 / 51 / 1 |
| Loyalty-Merchant | 116 | 24 | 21% | 0 | 3 | 0 | 2 / 21 / 1 |
| Loyalty-Website | 6 | 1 | 17% | 0 | 0 | 0 | — |
| BongTraFnB | 38 | 4 | 11% | 0 | 0 | 0 | 3 / 0 / 1 |
| PreOrder | 9 | 0 | 0% | 0 | 0 | 0 | — |
| PreOrder-Proposal | 0 | 0 | — | 0 | 0 | 0 | — |
| TuyenDung | 5 | 1 | 20% | 0 | 0 | 0 | — |
| **Tổng** | **866** | **178** | **21%** | **0** | **8** | **0** | |

Việc ngoài kế hoạch nhận diện được (sự cố prod / sửa gấp / quay lui):

| Ngày | Repo | Commit | Loại | Nội dung |
|---|---|---|---|---|
| 2026-10-08 | BongTraFnB | `20b9320` | Sự cố prod | JS không chạy trên production, Swiper giật |
| 2026-10-29 | Customer | `4ffab5e` | Crash app | `useUnreadCount` thiếu queryFn → crash (TanStack v5) |
| 2026-10-31 | Customer | `1ae64ca` | An toàn dữ liệu | Chặn test chạy `migrate:fresh` trên DB thật/production (#145) |
| 2026-11-03 | Office-Website | `a07395d2`, `aa6e5979` | Revert | Gỡ tính năng quản lý support/legal docs Loyalty (#188) |
| 2026-11-05 | Customer | `6efd74f` | Lỗi 500 prod | Danh sách thành viên thiếu cột email |
| 2026-11-07 | Customer | `7b649a3` | Timeout prod | settings/tiers đếm thành viên quá 8s trên production |
| 2026-11-10 | Customer | `ad604e0` | Lỗi 500 prod | Lịch sử voucher lỗi 500 trên PostgreSQL (#227) |
| 2026-11-10 | Customer | `b609ece` | Deploy | Sai đường dẫn deploy VPS prod |
| 2026-11-10 | Merchant | `3352f71` | Bảo mật cấu hình | Chặn driver fake ở production, bỏ nhánh QR fake (#234) |
| 2026-11-11/12 | Merchant | `dcfa484`, `8ec4032`, `34a44ce` | Revert ×3 | Quay lui thay đổi màn khoá/chi nhánh (auth) |
| 2026-11-23 | Office-Website | `b765e0b3` | Sai dữ liệu nghiệp vụ | Đề nghị đổi hạng bị áp thành huỷ hạng do mất payload |
| 2026-11-28 | Union | `4c9a7c8` | Deploy | Quyền thư mục runtime prod (tmpfs uid/gid) |
| 2026-11-29 | Office-Website | `607e203a` | Lỗi prod | Lỗi SQL PostgreSQL 42804 khi sắp xếp NV (phân ca) |
| 2026-12-03 | Office/Competency | issue #158, #6, #4 | Sự cố vận hành | Backup Drive hết dung lượng; sync Competency hỏng; SSO 500 |
| 2026-12-08 | Office-Finance | `8856293` (+ Office dev `0465a4e5`) | Revert | Gỡ tính năng TB tỷ lệ sử dụng 2 giờ sau khi merge |

Nhận xét: không dùng tiền tố `hotfix`, nên "hotfix" thực tế ẩn trong `fix(...)`. Đỉnh sửa lỗi là 11/2026 (Office 49, Customer 51, Merchant 21) trùng giai đoạn đưa Loyalty lên prod. Revert tập trung ở Merchant (auth) và Office/Finance (tính năng merge rồi gỡ trong ngày) → thiếu bước kiểm duyệt trước merge.

---

## 3. Nợ kỹ thuật theo hệ thống

### Office Website · [chi tiết](10-he-thong/office-website.md)

| Mô tả | Mức | Bằng chứng |
|---|---|---|
| Cơ chế auth tạm thời còn sống (`employee_code`, `token`, `api_key` qua query) chờ 7 ngày log | P1 | #140 |
| RBAC 2 lớp `permission:` + `page:` với logic defer, đã gây nhiều 403 sai | P2 | `app/Http/Middleware/CheckPermission.php:37-56`; `prompts/KNOWN_ISSUES.md` |
| 459/687 khai báo route không có `permission:`/`page:` ngay tại dòng → kiểm quyền phân tán (group/controller/service) | P2 | `grep` trên `backend/routes/api.php` |
| `routes/api.php` 1.162 dòng 1 file; route Merchant khai trùng 2 nơi | P3 | `routes/api.php:131-136` vs `408-413` |
| 5 proxy controller + 6 HTTP client trùng mẫu forward/ký | P3 | `app/Services/*Client.php` (1.346 dòng), `Api/*ProxyController.php` |
| Secret Union inbound cấu hình ngoài `config/s2s.php` | P3 | `VerifyUnionSignature.php:21` |
| File > 1.000 dòng: BranchShiftScreen 2.944, TicketDetailScreen 2.330, Scheduling 1.692, PreviewActions 1.493, LeaveService 1.368, CsatController 1.294, ApprovalRequestController 1.260 | P2 | `wc -l` |
| Bảng mồ côi `internal_ios_icloud` | P3 | `database/migrations/2026_04_15_111219_create_internal_ios_icloud_table.php` |
| Worktree `BongTraOffice-Website-playstore`: 1 commit 4412acac chưa push/không PR, lùi 19 commit | P2 | `git status -sb`; `gh pr list --head chore/mobile-playstore-build` rỗng |
| `BongTraOffice-Website-union-bff`: không phải git repo, khung thư mục rỗng 0 file → thừa | P3 | `find . -type f | wc -l` = 0 |
| 6 nhánh remote feature chưa xoá; working tree có thay đổi chưa commit (PerkCard.tsx, prompts/TASKS) | P3 | `git branch -a`, `git status` |
| TODO/FIXME = 0 (nợ ghi ở KNOWN_ISSUES/issue, không trong code) | — | grep |

### Finance · [chi tiết](10-he-thong/finance.md)

| Mô tả | Mức | Bằng chứng |
|---|---|---|
| TODO/FIXME/HACK = 0 (nợ không được đánh dấu) | P3 | grep app routes config database grab-fetcher/src |
| 23 lệnh artisan, nhiều backfill/seed một lần + backend/seed_remaining.php | P3 | backend/app/Console/Commands/, backend/seed_remaining.php |
| Controller béo: PromotionController 1.660, CustomerTrafficController 939, SalesReportController 796 dòng | P2 | wc -l backend/app/Http/Controllers/Api/*.php |
| 42 khối catch Throwable/Exception, nhiều chỗ nuốt lỗi | P2 | grep backend/app |
| Phân quyền chức năng nằm ở Website BFF, Finance chỉ lọc chi nhánh | P2 | BongTraOffice-Website/backend/app/Http/Controllers/Api/FinanceProxyController.php:30-75; backend/routes/api.php |
| Không UNIQUE nào trên sales_items, chống trùng chỉ tầng app | P2 | backend/database/migrations/2026_06_19_020752_create_sales_items_table.php |
| Tiền một số bảng dùng double (grab_refunds, voucher_support_fee, revenue_notes) | P3 | migrations 2026_06_25_010004, 010013, 2026_07_13_020000 |
| Working tree ở nhánh đã merge, upstream gone, lùi 15 commit | P3 | git status; git log HEAD..origin/main |
| local-dev/ (có run/secrets.env) và logs/laravel.log không gitignore → dễ commit nhầm | P2 | git check-ignore rc=1 |
| PR #35→#36→#37 merge rồi revert cùng ngày 08-12 | P3 | gh pr list |
| config/s2s.php mặc định 'legacy'; key tĩnh cũ còn tới #140 | P3 | backend/config/s2s.php; Website #140 |
| 2 bản CSV backup trùng dòng 42 MB/bản (121.036 dòng) nằm ở DEV_ZONE máy dev | P3 | DEV_ZONE/TRACKING DATA/sales_items_duplicate_wave_backup_20260818.csv (+ bản tên lặp) |

### Marketing · [chi tiết](10-he-thong/marketing.md)

| Mô tả | Mức | Bằng chứng |
|---|---|---|
| `tests` và `/docs` bị .gitignore → 0 test trong repo, docs/review chỉ ở local | P2 | BongTraOffice-Marketing/.gitignore:21,27 |
| Biến .env chết: BONGTRA_OFFICE_WEBHOOK_SECRET/KEY, SERVICE_KEY, URL (Marketing không gọi Office) | P3 | backend/.env.example; backend/config/services.php:6-10 |
| Bảng users/password_reset_tokens không dùng | P3 | database/migrations/0001_01_01_000000_create_users_table.php |
| Mount .env 2 chỗ | P3 | docker-compose.yml (volumes) |
| Route /storage/{path} phục vụ volume legacy read-only (workaround 09-10) | P3 | backend/routes/web.php:14-19 |
| docs/app-loyalty-*.md (4 file) lạc chỗ | P3 | docs/ |
| TODO/FIXME = 0 | — | grep |

### Competency · [chi tiết](10-he-thong/competency.md)

| Mô tả | Mức | Bằng chứng |
|---|---|---|
| PR #7 (fix sync) mở từ 03-12, chưa review/merge; worktree wtsync tồn tại chờ merge | P1 | gh pr view 7; git -C BongTraOffice-Competency-wtsync log |
| Workaround tay trên prod (docker network connect) ngoài code | P1 | issue #6 |
| 2 đường upsert NV (webhook/job) viết riêng → lệch cột | P2 | Webhook/OfficeController.php:49-68 vs SyncEmployeeDataJob.php |
| Không kiểm quyền trong controller quản trị/báo cáo; dựa gateway | P2 | grep isAdmin = 0 ở Report/Competency/Group/Template/PositionProfile/EmployeeSync controller |
| statefulApi + CORS supports_credentials cùng JWT | P3 | backend/bootstrap/app.php; config/cors.php:26 |
| SSO secret rỗng → fallback JWT_SECRET | P3 | backend/app/Services/BongTraOfficeClient.php:27 |
| /docs bị .gitignore; logs/laravel.log tracked | P2 | .gitignore; git ls-files logs/laravel.log |
| TODO/FIXME = 0 | — | grep |

### Union (Công đoàn) · [chi tiết](10-he-thong/union.md)

| Mô tả | Mức | Bằng chứng |
|---|---|---|
| CI không chạy test/lint; PR không có status check (UNI-02) | P2 | .github/workflows/main.yml; `gh pr view 15 --json statusCheckRollup` → [] |
| 6 advisory composer (laravel/framework high CVE-2026-142610, symfony http-kernel/mailer/routing) (UNI-04) | P2 | `composer audit` trong container dev 08-12 |
| Tài liệu trạng thái lệch: [tệp hướng dẫn gốc repo] "Chưa CI/CD, chưa 4 tab"; docker-compose.yml:1 "CHƯA deploy"; KNOWN_ISSUES snapshot "Mở" dù đã có lịch 02:30 | P3 | [tệp hướng dẫn gốc repo] dòng 4; docker-compose.yml:1; prompts/KNOWN_ISSUES.md; backend/routes/console.php |
| PR #15 mở 5 ngày chưa review; tên nhánh "cache-optimize" nhưng không có cache ứng dụng | P3 | `gh pr list`; `grep Cache:: app` → 2 chỗ (nonce) |
| Chưa quét virus tệp tải lên (ADR-007) | P3 | prompts/KNOWN_ISSUES.md |
| Xuất CSV dữ liệu cá nhân không ghi audit (UNI-06) | P3 | MemberController.php:55-107 |
| Backup storage tar toàn bộ private/ mỗi lần, timeout 1500 s | P3 | backend/app/Services/System/BackupExporter.php |
| TODO/FIXME = 0 | — | grep app config routes database tests |

### Loyalty Customer · [chi tiết](10-he-thong/loyalty-customer.md)

| Mô tả | Mức | Bằng chứng |
|---|---|---|
| TODO/FIXME/HACK = 0 | — | `grep -rnE "TODO|FIXME|HACK" backend/app backend/routes backend/config backend/database mobile/src` |
| `Loyalty/BongTraLoyalty-Customer-wtsegment` không phải git repo: tàn dư worktree đã xoá (30-11), chứa 1 file `OfficeSaveSegmentRequest.php` có đoạn code dở sai cú pháp | P3 | `ls -la Loyalty/`; `diff` với bản trong repo |
| `Loyalty/customer-mobile` là symlink → `BongTraLoyalty-Customer/mobile` (không phải bản sao); `git worktree list` chỉ 1 worktree | P3 (dễ nhầm) | `ls -la Loyalty/` |
| Larastan L8 146 lỗi (139 ngoài migration), Pint 11 file; CI `continue-on-error` | P2 | `.github/workflows/ci.yml:61-67` |
| Service quá lớn: `ClaimReconciler.php` 1056 dòng, `OfficeVoucherService.php` 718, `VoucherAutoGrantService.php` 554 | P3 | `wc -l` |
| Workaround OTP: mã cố định + số test thay nhà cung cấp OTP | P1 | `OtpService.php:148`, `OtpTestPhones.php` |
| Tài liệu lệch: `[tệp hướng dẫn gốc repo]:4`, `prompts/PROJECT.md` §1/§6 ghi "chưa production", "chưa có eas.json"; `prompts/DEPLOY_VPS.md:370` ghi route backup chưa có (đã có) | P3 | như dẫn |
| Append-only sổ điểm chỉ ở tầng app, không trigger DB | P3 | migrations `point_transactions` |
| Test không bật `Http::preventStrayRequests()` toàn cục (chỉ 3 test) | P3 | `grep -rn preventStrayRequests backend/tests` |
| Untracked `[thư mục cấu hình công cụ dev]/skills/ui-ux-pro-max`, `vercel-react-native-skills` trong working tree | P3 | `git status` |

### Loyalty Merchant · [chi tiết](10-he-thong/loyalty-merchant.md)

| Mô tả | Mức | Bằng chứng |
|---|---|---|
| Thực đơn ở Merchant chỉ là bảng seed, không nối menu FABI (FABI → Finance product_groups/Office); Đơn hàng cũng seed; cả hai sau cờ tắt | P2 | `backend/database/seeders/MenuSeeder.php:31`, `backend/app/Services/Menu/MenuService.php`, `backend/config/loyalty.php:59-61`, NghiepVu/import-menu-fabi/QUY_TRINH.md §1 |
| Code + 10 bảng chỉ phục vụ fake/seed còn trong prod (FakeLoyaltyGateway, FakeStoreDataGateway, Order/Menu/Program/Review Service, bảng members/orders/menu_*/programs/reviews) | P3 | `backend/app/Services/Customer/Fake*.php`, migrations |
| Route trùng `vouchers/*` và `v1/vouchers/*` | P3 | `backend/routes/api.php:132-141` |
| Tài liệu lệch code: PROJECT.md còn `OFFICE_LOYALTY_DRIVER`, "Chưa có CI"; ARCHITECTURE.md "Merchant chưa có API routes" | P3 | `prompts/PROJECT.md:52`, §6; `prompts/ARCHITECTURE.md` §2 |
| `predis/predis` còn giữ chờ đổi `.env` prod sang phpredis | P3 | `prompts/KNOWN_ISSUES.md` (#245) |
| Mobile chưa có ESLint | P3 | không có `mobile/eslint.config.js`; KNOWN_ISSUES "Chưa có eslint config" |
| Migrate chạy 2 lần mỗi deploy (entrypoint + workflow); migration lỗi rollback image nhưng không rollback schema | P3 | `backend/docker-entrypoint.sh:55`, `.github/workflows/main.yml` |
| Remote branch thừa đã merge (`chore/logo-moi-1.0.4`, `fix/app-update-nag`); `.idea/` chưa ignore | P3 | `git branch -a`, `git status` |
| TODO/FIXME | — | 0 (grep backend/app, routes, mobile/src) |

### Loyalty Website · [chi tiết](10-he-thong/loyalty-website.md)

| Mô tả | Mức | Bằng chứng |
|---|---|---|
| 11 dependency thừa từ template admin (apexcharts, react-data-table-component, flatpickr, xlsx, sweetalert2, react-dropzone, date-fns, heroicons, helmet…) 0 import | P3 | grep `from '<pkg>'` trong `frontend/src` = 0; `frontend/package.json` |
| `npm audit --omit=dev`: 1 high (nhiều khả năng xlsx 0.18.5, không bundle) | P3 | lệnh đã chạy 08-12-2026 |
| Biến `.env.example` không dùng: VITE_MERCHANT_API_URL, VITE_FINANCE_API_URL, VITE_API_BASE_URL, VITE_API_KEY | P3 | `frontend/.env.example`; `grep import.meta.env src` chỉ 2 biến Customer |
| Nội dung nghiệp vụ ghi cứng thay vì đọc API Customer (tiers, rewards, policy) | P2 | landingService.ts, policyService.ts |
| `__pycache__/*.pyc` commit; README gốc UTF-16; `homepage` sai domain | P3 | `git ls-files | grep __pycache__`; `README.md`; `frontend/package.json` |
| Không phát triển từ 09-11-2026, không owner rõ | P3 | `git log -- frontend/src` |
| TODO/FIXME | — | 0 |

### Backend Spring · [chi tiết](10-he-thong/backend-spring.md)

| Mô tả | Mức | Bằng chứng |
|---|---|---|
| `main` chỉ có initial import; tất cả ở `dev`, merge tự làm, không PR/review | P2 | `git log main` = `faa0e16` |
| 10 lát L0–L9 làm trong ~2h20 chiều 21-10, không commit sau đó → nghiệp vụ chưa review người thứ hai | P2 | `git log --date=iso` |
| Tích hợp Office/Finance/IPOS/SMS/Expo đều adapter giả lập | P2 | ADR-0008 `docs/adr/0008-loyalty-trong-bongtrabackend.md` |
| Schema riêng 34 bảng ≠ DB Loyalty Laravel; đề xuất 22-11 muốn dùng lại DB cũ → phải viết lại persistence | P2 | `src/main/resources/db/migration/V1–V15`; `Loyalty/de-xuat-chuyen-loyalty-sang-java-22-11-2026.md:13` |
| Danh mục chi nhánh tĩnh trong config | P3 | `application.yml:120` |
| `scripts/` untracked | P3 | `git status` |
| TODO/FIXME = 0 | — | `grep -rn TODO src` |

### FnB (bongtra.vn) · [chi tiết](10-he-thong/fnb.md)

| Mô tả | Mức | Bằng chứng |
|---|---|---|
| Preorder copy-paste mỗi mùa (0803: 664 dòng, 2010: 1.063 dòng); WIP refactor kế thừa chưa commit | P2 | `app/Http/Controllers/Admin/PreOrder*.php` |
| Module accountant 4.983 LOC trùng Finance → 2 nguồn sự thật doanh thu | P2 | `app/Http/Controllers/Analyst/` (18 file) |
| Phân quyền bị comment thay vì sửa | P1 | `routes/web.php:300-330` |
| Laravel 9.52.21 hết hỗ trợ; README ghi Laravel 10 | P2 | `composer.lock`; `README.md` |
| `vendor/` không deploy → composer trên server quản lý tay | P2 | `deploycPanel.yml` exclude `vendor/**` |
| TODO/FIXME: 1 | P3 | `app/Console/Commands/DataCleaner.php:39` |
| `.DS_Store` rải rác chưa ignore; file rỗng `php` ở gốc | P3 | `git status` |

### PreOrder + Proposal · [chi tiết](10-he-thong/preorder.md)

| Mô tả | Mức | Bằng chứng |
|---|---|---|
| CheckoutController 1.630 dòng gom tính giá, geocode, SePay, webhook | P2 | BongTraPreOrder/app/Http/Controllers/CheckoutController.php |
| Code chết MBBank_CheckoutController 973 dòng; middleware SepayWebhook không dùng; StockService::commit rỗng (PRE-20) | P3 | app/Http/Controllers/MBBank_CheckoutController.php |
| 17 lời gọi env() trong app/ → hỏng khi config:cache | P2 | `grep -rn "env(" app` |
| Mỗi đợt bán = seed migration + controller riêng ở FnB (PreOrder2010Controller, PreOrder0803Controller) | P2 | database/migrations/2026_09_22_000000_seed_sethoatra_20_10_2026_campaign.php; BongTraFnB/app/Http/Controllers/Admin/ |
| Đợt Giáng sinh: 15 view sửa chưa commit + ảnh/public/uploads untracked; `.env.bak-20261201091237` không bị gitignore (PRE-23) | P2 | `git status --short`; `git check-ignore` |
| Tài liệu untracked (docs/01-TONG-QUAN.md, BUGS-don-da-thanh-toan-bi-xoa.md); README UTF-16 | P3 | `git status` |
| TODO/FIXME: 4 | P3 | grep |
| Nhánh thừa: luukiet (2025-09), feat/christmas-event-ui, staging | P3 | `git branch -a` |

### Tuyển dụng · [chi tiết](10-he-thong/tuyen-dung.md)

| Mô tả | Mức | Bằng chứng |
|---|---|---|
| Code chết SyncApplicationToOffice (push model cũ) | P3 | app/Jobs/SyncApplicationToOffice.php; grep không có dispatch |
| Hosting không có worker → queue chạy qua URL /api/cron/queue | P3 | app/Http/Controllers/CronController.php |
| Migrate prod làm tay (đã gỡ khỏi workflow) | P3 | commit e773fb9 |
| README 1 dòng | P3 | README.md |
| TODO/FIXME: 0 | — | grep |

### Hạ tầng, CI/CD & tài liệu

| ID | Mô tả | Mức | Bằng chứng |
|---|---|---|---|
| OPS-02 | 5 repo Office (Website, Finance, Marketing, Competency, Union) **deploy prod khi push `main` mà không chạy test/lint** (0 bước phpunit/pint/phpstan/eslint trong workflow). Office có 44 file test, Union có `phpstan.neon` + `pint.json`, Website frontend có `eslint.config.js`, nhưng CI không chạy. | P1 | `.github/workflows/main.yml` của 5 repo (grep phpunit/lint = 0) · `scratchpad/findings/_loc.txt` |
| OPS-03 | Deploy chạy `php artisan migrate --force` **sau** khi container mới lên, **không** sao lưu DB trước. Rollback tự động chỉ đổi lại image (`PREV_TAG`), không lùi schema. Migration lỗi giữa chừng = DB nửa vời + code cũ. | P1 | Website `main.yml:187,208` · Finance `main.yml:134,150` · Competency `main.yml:138,154` · Marketing `main.yml:138` · Union `scripts/deploy.sh:52` (grep `pg_dump\|db:backup` trong workflow = 0) |
| OPS-04 | 4 site cPanel (FnB, PreOrder, Proposal, TuyenDung): deploy FTP, **không test, không migrate, không health check**. FnB loại `vendor/**` khỏi upload và **không chạy `composer install`** trong CI → `vendor/` trên server do người sửa tay, lệch với `composer.lock`. | P2 | `BongTraFnB/.github/workflows/deploycPanel.yml:44-67` · 3 repo còn lại có `composer install --no-dev` |
| OPS-05 | Không có môi trường staging. Nhánh `dev` không được deploy đi đâu. "Dev" = Cloudflare Tunnel `dev.bongtra.vn`/`dev-api.bongtra.vn` trỏ vào **máy cá nhân** đang chạy DB bản sao prod với mật khẩu chung `***` cho **mọi** tài khoản. Bật tunnel = đưa dữ liệu prod ra internet sau một mật khẩu ai cũng biết. Hôm nay tunnel không chạy (`pgrep cloudflared` rỗng). | P2 | `technical_docs/00-tong-quan/01-he-sinh-thai.md` (Office, mục 3) · `local-dev/README.md` mục 4, 7 · `local-dev/HUONG-DAN-TAI-DB-PROD.md` (đặt ***) |
| OPS-06 | Toàn bộ `local-dev/` (scripts, compose override, runbook #91, `safety-check`, `prod-import/*.sql`) và các tài liệu ở thư mục gốc **không nằm trong git nào**; máy không cấu hình Time Machine. Mất máy = mất công cụ vận hành + runbook. | P2 | `git -C local-dev rev-parse` → not a git repository · `tmutil destinationinfo` → No destinations configured |
| OPS-07 | Phát hành app mobile (Office, Loyalty Customer, Merchant) làm tay bằng `eas build/submit/update` từ máy dev, không có pipeline. | P2 | `DevZone/Commands.txt` · `*/mobile/eas.json` (channel development/preview/production) · không có `.eas/workflows` |
| OPS-08 | Workflow Office/Finance/Marketing/Competency/Union/Merchant **không có `concurrency`**: hai lần merge sát nhau có thể deploy chồng lên nhau trên cùng VPS. Customer và Loyalty-Website đã có `concurrency: deploy-vps`. | P2 | grep `concurrency` trong `main.yml` các repo = 0 |
| OPS-09 | Deploy SSH bằng **root** (`VPS_USER=root`) cho mọi VPS. Deploy cPanel dùng tài khoản FTP có quyền ghi toàn bộ gốc Laravel. | P2 | `SETUP_VPS.md:436` (bảng secret) · `Loyalty/BongTraLoyalty-Customer/prompts/DEPLOY_VPS.md:70-71` · issue #159 |
| OPS-10 | Repo `BongTraBackend` (Spring Boot, ~22k LOC) **không có remote**. CI/CodeQL/Dependabot/CODEOWNERS có trong repo nhưng không bao giờ chạy; commit cuối 21-10-2026. Mất máy = mất code. | P2 | `git -C BongTraBackend remote -v` rỗng · `git log -1` → e99e71e 2026-10-21 |
| OPS-11 | `local-dev/run/` chứa 5 file `*.bak-91-b0` + `status.sh.bak-2026-12-04`; `_worktree-backup-2026-12-01/` chứa patch #91 đã merge. Rác vận hành. | P3 | `ls local-dev/run`, `_worktree-backup-2026-12-01/` (91-s2s-nhom1/2 *.patch, PROMPT_NEXT_91.md) |
| OPS-12 | FnB ghi log Laravel một file duy nhất (`storage/logs/laravel.log` ~30 MB, không xoay vòng theo ngày ở prod). Các app khác: Laravel `daily` 14 ngày (Office, Finance, Marketing, Competency, PreOrder…), Loyalty `daily,stderr` 30 ngày; Docker `json-file` 20m×5 (theo tài liệu). | P3 | `config/logging.php` từng repo · `SETUP_VPS.md:281-282` · SEC-02 |
| OPS-13 | Image tag `latest` + `sha-<commit>` (Website) và `PREV_TAG` lưu trong file `.deployed-tag` trên VPS. Không có danh sách release/changelog. | P3 | Website `main.yml:69,81,115-126` |
