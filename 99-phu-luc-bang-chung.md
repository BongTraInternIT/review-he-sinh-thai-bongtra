# 99 — Phụ lục bằng chứng

> Ngày chốt dữ liệu: 08-12-2026 (dữ liệu GitHub lấy tối 08-12). Mọi lệnh dưới đây **chỉ đọc**. Riêng `git fetch` chỉ cập nhật ref `origin/*` trên máy, không đụng working tree. Với prod, review chỉ gửi request `HEAD`/`GET` để đọc mã trạng thái và tiêu đề trang, không tải nội dung file nhạy cảm. Với DB local (bản sao prod), chỉ chạy `COUNT`/schema.

## 1. Kiểm kê repo

| Repo (thư mục) | Remote | Nhánh working tree | Commit HEAD | So với nhánh mặc định (ahead/behind) | File chưa commit | Tổng commit | Commit đầu |
|---|---|---|---|---|---|---|---|
| BongTraOffice-Website | BongTraFnB/BongTraOffice-Website | fix/84-mobile-refetch | eb884a8e (05-12) | 0 / 8 | 13 | 988 | 2026-02-03 |
| BongTraOffice-Website-playstore (worktree) | cùng repo | chore/mobile-playstore-build | 4412acac (03-12) | 1 commit chưa push | — | — | — |
| BongTraOffice-Website-union-bff | — (không phải git) | — | — | thư mục rỗng | — | — | — |
| BongTraOffice-Finance | BongTraFnB/BongTraOffice-Finance | fix/cancel-date-serialize | 233568f (04-12) | 1 / 15 | 2 | 111 | 2026-06-18 |
| BongTraOffice-Marketing | BongTraFnB/BongTraOffice-Marketing | dev | 955f4dc (04-12) | 0 / 3 (merge commit, nội dung giống) | 9 | 34 | 2026-08-20 |
| BongTraOffice-Competency | BongTraFnB/BongTraOffice-Competency | dev | 755f772 (04-12) | 0 / 3 (merge commit) | 10 | 43 | 2026-06-09 |
| BongTraOffice-Competency-wtsync (worktree) | cùng repo | fix/office-sync-network-employee-code | e933ad4 (03-12) | PR #7 mở | — | — | — |
| BongTraOffice-Union | BongTraFnB/BongTraOffice-Union | perf/union-cache-optimize | aefeae8 (03-12) | 1 / 6 (PR #15) | 0 | 34 | 2026-11-23 |
| Loyalty/BongTraLoyalty-Customer | BongTraFnB/BongTraLoyalty-Customer | dev | 2c9ce57 (03-12) | 0 / 1 | 3 | 518 | 2026-10-22 |
| Loyalty/customer-mobile, Loyalty/BongTraLoyalty-Customer-wtsegment | cùng repo Customer | dev / — | — | worktree/bản sao | — | — | — |
| Loyalty/BongTraLoyalty-Merchant | BongTraFnB/BongTraLoyalty-Merchant | main | e0e7ef9 (04-12) | 0 / 0 (`dev` thiếu 6 commit của main) | 1 | 162 | 2026-10-22 |
| Loyalty/BongTraLoyalty-Website | BongTraFnB/BongTraLoyalty-Website | dev | 2e82e08 (11-11) | 0 / 3 | 0 | 8 | 2026-10-30 |
| BongTraBackend | **không có remote** | dev | e99e71e (21-10) | — | 1 | 21 | 2026-10-21 |
| BongTraFnB | BongTraFnB/BongTraFnB | feat/preorder-the-wondertea-land | 447ee6d (10-11) | 0 / 5 | 21 | 187 | 2025-06-23 |
| BongTraPreOrder | BongTraFnB/BongTraPreOrder | feat/preorder-the-wondertea-land | e555488 (20-10) | 0 / 0 (vs dev: 1 / 3) | 20 | 43 | 2025-09-29 |
| BongTraPreOrder-Proposal | BongTraFnB/BongTraPreOrder-Proposal | main | a9d4dcc (24-09) | 0 / 0 | 1 | 12 | 2026-09-16 |
| BongTraTuyenDung | BongTraFnB/BongTraTuyenDung | main | 05a4200 (04-12) | 0 / 0 | 0 | 43 | 2026-05-25 |

Lệnh: `git -C <repo> fetch --quiet origin`, `git rev-list --left-right --count HEAD...origin/main`, `git status --porcelain | wc -l`, `git rev-list --count HEAD`, `git worktree list`.

## 2. GitHub (org BongTraFnB, đọc bằng `gh`)

| Repo | Issue mở | Issue đóng | PR mở | PR merged |
|---|---|---|---|---|
| BongTraOffice-Website | 11 | 10 | 0 | 149 |
| BongTraOffice-Finance | 0 | 0 | 0 | 37 |
| BongTraOffice-Marketing | 0 | 0 | 0 | 6 |
| BongTraOffice-Competency | 2 | 0 | 1 | 6 |
| BongTraOffice-Union | 0 | 0 | 1 | 14 |
| BongTraLoyalty-Customer | 0 | 13 | 0 | 171 |
| BongTraLoyalty-Merchant | 0 | 1 | 0 | 63 |
| BongTraLoyalty-Website | 0 | 0 | 0 | 5 |
| BongTraFnB | 0 | 0 | 0 | 8 |
| BongTraPreOrder | 0 | 0 | 0 | 2 |
| BongTraPreOrder-Proposal | 0 | 0 | 0 | 0 |
| BongTraTuyenDung | 0 | 0 | 0 | 4 |

Lệnh: `gh issue list -R BongTraFnB/<repo> --state open|closed --limit 1000 --json number`, `gh pr list ... --state open|merged`. Phần lớn issue Loyalty được theo dõi ở repo khác (`BongTraInternIT/BongTraLoyalty`).

### Issue/PR đang mở

Lệnh: `gh issue list -R BongTraFnB/<repo> --state all --limit 1000 --json …`, `gh pr list … --state all` (08-12-2026). Repo có issue mở: Office-Website, Office-Competency. 10 repo còn lại: 0 issue mở (Finance, Marketing, Union, Loyalty-Website, BongTraFnB, PreOrder, PreOrder-Proposal, TuyenDung chưa từng có issue; Loyalty-Customer 13/13 và Merchant 1/1 đã đóng).

##### Issue đang mở (13)

| Repo | # | Tiêu đề | Nhãn | Ngày tạo | Tóm tắt | Bảo mật/Hotfix |
|---|---|---|---|---|---|---|
| Office-Website | 170 | Phát hành app Bông Trà Office lên Google Play | enhancement | 2026-12-04 | Thay phát APK bằng Google Play | — |
| Office-Website | 168 | [Office/Finance · Đo lường] Sửa MEA-01…30 | bug, enhancement | 2026-12-04 | 30 phát hiện review đo lường, chia P0/P1/P2 | Có (MEA-01/04/05) |
| Office-Website | 159 | [Security] Deploy cPanel qua FTP không mã hoá (TuyenDung, FnB, PreOrder, Proposal) | — | 2026-12-03 | 4 site deploy bằng `protocol: ftp` | **Bảo mật** |
| Office-Website | 158 | [Backup] Google Drive hết dung lượng (storageQuotaExceeded) | — | 2026-12-03 | Sao lưu storage lên Drive thất bại, 3 lần/ngày | **Vận hành khẩn** (mất backup) |
| Office-Website | 157 | [Security] Đổi các secret đã lộ (tách từ #91) | — | 2026-12-03 | Danh sách secret từng lộ cần xoay | **Bảo mật** |
| Office-Website | 146 | [Office/Security] Giới hạn đăng nhập theo IP chặn chung mọi cửa hàng qua app Merchant (N18) | bug | 2026-12-01 | Rate-limit IP server Merchant khoá chung mọi quầy | **Bảo mật/khả dụng** |
| Office-Website | 145 | [Office/Competency] Thông báo nhắc hạn & bắt đầu kỳ đánh giá năng lực | enhancement | 2026-12-01 | Thay 2 webhook cũ của Competency | — |
| Office-Website | 141 | [S2S #91 · I] Docs: SPEC/PLAN, ADR-010, SECURITY, status.sh | documentation | 2026-12-01 | Tài liệu đi kèm HMAC | Bảo mật (docs) |
| Office-Website | 140 | [S2S #91 · H] Gỡ key tĩnh, ?api_key=, ?token=, verify-token sau 7 ngày log | enhancement | 2026-12-01 | Gỡ cơ chế xác thực cũ khi log = 0 đủ 7 ngày | **Bảo mật** |
| Office-Website | 134 | [S2S #91 · B] Merchant ↔ Office + Customer → Merchant sang HMAC | enhancement | 2026-12-01 | Cặp nguy cấp nhất (key mở được dump DB Merchant) | **Bảo mật** |
| Office-Website | 91 | [Office/Security] Refactor xác thực S2S sang HMAC — 2 chiều, mọi dịch vụ | enhancement | 2026-11-17 | Issue mẹ; con A, C–G đã đóng 02–04/12; B, H, I còn mở | **Bảo mật** |
| Office-Competency | 6 | [Office sync] queue/scheduler không gọi được Office, SyncEmployeeDataJob lỗi employee_code, thiếu failed_jobs | — | 2026-12-03 | Đồng bộ nhân sự Office→Competency hỏng từ trước | Lỗi vận hành (có PR #7) |
| Office-Competency | 4 | [Competency/SSO] sso-verify lỗi 500 khi tài khoản Office tạo lại với email cũ (N28) | bug | 2026-12-01 | Mở Đánh giá năng lực lỗi 500 | Lỗi xác thực |

##### PR đang mở (2)

| Repo | # | Tiêu đề | Nhánh | Ngày tạo |
|---|---|---|---|---|
| Office-Competency | 7 | fix(office-sync): queue/scheduler gọi được Office, job ghi employee_code, tạo failed_jobs | fix/office-sync-network-employee-code → dev | 2026-12-03 |
| Office-Union | 15 | perf(union): sắp xếp đoàn viên theo chức vụ bằng 1 JOIN | perf/union-cache-optimize → dev | 2026-12-03 |

##### Issue bảo mật/hotfix đã đóng gần đây (tham khảo)
Office #132, #133, #135–#139 (HMAC #91, đóng 02–04/12); Office #89 (proxy Loyalty lệch, đóng 19-11); Customer #155 (NĐ 13: Office xem dữ liệu không ghi log, `phone_masked` trả SĐT đầy đủ — đóng 19-11); Customer #156–#161 (gia cố API Office quản trị Loyalty, đóng 19–22/11).

---

### Thống kê theo tháng

PR merged theo tháng (theo `mergedAt`; "release" = PR `dev→main`, bị đếm trùng với PR tính năng; "fix-branch" = nhánh `fix/*|hotfix/*`). Không repo nào có PR merged trong 09/2026 (GitHub flow bắt đầu dùng từ 10/2026; Office-Website có 1 PR 06/2026).

| Repo | 2026-09 | 2026-10 | 2026-11 | 2026-12 (đến 08) | Trong đó release dev→main | fix-branch | PR đóng không merge |
|---|---|---|---|---|---|---|---|
| Office-Website | 0 | 17 | 99 | 32 | 65 | 21 | 12 (10:5, 11:4, 12:3) |
| Office-Finance | 0 | 2 | 23 | 12 | 20 | 5 | 1 |
| Office-Marketing | 0 | 0 | 2 | 4 | 3 | 1 | 0 |
| Office-Competency | 0 | 0 | 2 | 4 | 3 | 1 | 0 |
| Office-Union | 0 | 0 | 10 | 4 | 6 | 1 | 0 |
| Loyalty-Customer | 0 | 65 | 96 | 10 | 33 | 25 | 11 |
| Loyalty-Merchant | 0 | 7 | 48 | 8 | 25 | 11 | 2 |
| Loyalty-Website | 0 | 0 | 5 | 0 | 3 | 1 | 0 |
| BongTraFnB | 0 | 1 | 4 | 3 | 3 | 2 | 2 |
| PreOrder | 0 | 0 | 0 | 2 | 1 | 0 | 0 |
| PreOrder-Proposal | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| TuyenDung | 0 | 0 | 0 | 4 | 2 | 0 | 0 |
| **Tổng** | **0** | **92** | **289** | **83** | **164** | **68** | **28** |

Issue đóng theo tháng: Office-Website 11:3, 12:7 (tạo 11:4, 12:17); Loyalty-Customer 11:13 (tạo 11:13); Loyalty-Merchant 11:1. 09–10/2026: 0 issue đóng ở mọi repo. Tổng issue toàn org: 37 (24 đóng, 13 mở) — GitHub Issues mới được dùng làm sổ việc từ 11/2026, phần lớn việc trước đó nằm trong `prompts/TASKS/*` và tài liệu local.

---

## 3. Số liệu mã nguồn

| Thư mục | Số file nguồn | LOC | File test (theo tên) | Phân bố đuôi file |
|---|---|---|---|---|
| BongTraOffice-Website/backend | 928 | 94071 | 44 | php:924 js:4 |
| BongTraOffice-Website/frontend | 1435 | 194836 | 6 | tsx:978 ts:454 js:3 |
| BongTraOffice-Website/mobile | 423 | 84509 | 4 | tsx:253 ts:168 js:2 |
| BongTraOffice-Finance | 394 | 39523 | 17 | php:391 js:3 |
| BongTraOffice-Marketing | 152 | 7621 | 6 | php:149 js:3 |
| BongTraOffice-Competency | 103 | 7566 | 4 | php:103 |
| BongTraOffice-Union | 282 | 18573 | 21 | php:282 |
| Loyalty/BongTraLoyalty-Customer | 1357 | 104320 | 159 | php:987 tsx:193 ts:167 py:5 |
| Loyalty/BongTraLoyalty-Merchant | 615 | 41960 | 45 | php:308 tsx:161 ts:134 js:6 |
| Loyalty/BongTraLoyalty-Website | 106 | 13141 | 14 | tsx:53 ts:31 py:19 js:3 |
| BongTraBackend | 284 | 22095 | 37 | java:269 sql:15 |
| BongTraFnB | 514 | 79918 | 0 | php:406 js:106 ts:1 sql:1 |
| BongTraPreOrder | 158 | 16419 | 1 | php:141 js:17 |
| BongTraPreOrder-Proposal | 75 | 4188 | 7 | php:66 js:9 |
| BongTraTuyenDung | 70 | 6675 | 3 | php:64 js:6 |

Lệnh: `find <dir> -type f \( -name '*.php' -o -name '*.ts' -o -name '*.tsx' -o -name '*.js' -o -name '*.jsx' -o -name '*.vue' -o -name '*.java' -o -name '*.py' -o -name '*.sql' ... \) -not -path '*/node_modules/*' -not -path '*/vendor/*' -not -path '*/target/*' -not -path '*/dist/*' -not -path '*/build/*' -not -path '*/storage/*'`, rồi `wc -l`. **Tổng ≈ 735 nghìn dòng**, 6.876 file nguồn.

## 4. Tài liệu đã kiểm kê

| Đường dẫn | Nội dung | Ngày sửa | Đánh giá |
|---|---|---|---|
| `local-dev/README.md` | Chạy toàn hệ thống ở local, 15 đường giao tiếp, tài khoản demo, lỗi đã biết | 26-10 (bổ sung tới 27-11) | **Phần lớn đúng**, lỗi thời: TL;DR bảo đăng nhập `admin@bongtra.vn/***` (DB prod-copy không có tài khoản này, chính mục 7 thừa nhận); "Office DB không publish port" (nay proxy `127.0.0.1:5441`); bảng 2.1 dùng key tĩnh trước #91 HMAC; "34/34 kiểm tra" vs `status.sh` 40 |
| `local-dev/HUONG-DAN-TAI-DB-PROD.md` | Quy trình rsync backup prod + export phpMyAdmin + nạp/làm sạch | 12-2026 | Đúng, đã dùng 02/04/08-12. Chứa IP VPS-1 + `ssh root@` (trái GOLDEN_RULES G1.2 cho agent, hợp lệ cho người vận hành) |
| `local-dev/docs-91/*` (8 file) | Runbook, checklist, tiến độ #91 HMAC | 27-11 → 03-12 | `PROGRESS.md` **lỗi thời** (bảng còn "PR mở 01-12, còn deploy prod" dù prod đã HMAC từ 03-12); runbook theo ngày nên lưu trữ sau khi #91 đóng |
| `SETUP_VPS.md` (gốc) = `Loyalty/SETUP_VPS.md` = `BongTraOffice-Finance/setup/SETUP_VPS.md` | Chuẩn dựng VPS + CI/CD (ufw, fail2ban, Docker log rotation, Nginx, GHCR, secrets) | 06-11 | Nội dung tốt; **3 bản giống hệt** (nguồn thật nên là bản trong repo Finance); mục 2.6 bảo vệ nhánh không làm được với gói GitHub hiện tại |
| `GOLDEN_RULES.md` | Luật chung: file không commit, không push main, không SSH prod | 24-11 | Đúng; thiếu luật về dữ liệu prod trên máy dev, quét secret trước commit |
| `DevZone/Commands.txt` | Lệnh tay: psql, eas build/update, backup thư mục VPS | 14-11 | Lỗi thời (dùng `cmd /c` Windows, `docker-compose.dev.yml` Office) |
| `BongTraOffice-Website/technical_docs/` (40+ file, trong git) | Tài liệu kỹ thuật chính thức Office: hệ sinh thái, CI/CD, VPS, vận hành, service | 16-10 (01-he-sinh-thai) | **Lỗi thời một phần**: sơ đồ triển khai thiếu Union, Loyalty Customer/Merchant/Website, VPS-3, FnB/PreOrder; nói đường dẫn `F:\BongTra\` (Windows) |
| `docs/technical-audit/` (13 file) | Báo cáo audit 9 repo | 22-10 | Lỗi thời (nay 13 repo, #91 HMAC đã làm, Loyalty đã prod); văn phong "hội đồng kiểm toán" không có thật; một số nhận định vẫn đúng (FTP plaintext, thiếu APM) |
| `docs/business/` (~40 file) | Nghiệp vụ: import, đồng bộ, Office, Finance, câu hỏi mở | 22-10 | Chưa kiểm chi tiết; mục `08-java-loyalty-va-hoa-don.md` dựa trên giả định Loyalty = Java → **lỗi thời** **[GT]** |
| `docs/HUONG_DAN_CH_PLAY_OFFICE.md` (+ `play-office-assets/`) | Đưa app Office lên Google Play | 03-12 | Mới, còn đúng |
| `docs-bongtra/BAO-CAO-TONG-HOP.md` = `BAO-CAO-TONG-HOP-4-repo.md` | Đánh giá 4 repo cPanel | 20-10 | **Trùng lặp 100%**; nhận định chung vẫn hữu ích nhưng trước #91 |
| `docs-bongtra/app-loyalty/` (16 file) | Thiết kế + quyết định công nghệ Loyalty (doc 14: Spring vs Laravel) | 21-10 | **Lỗi thời**: thực tế Loyalty đã build bằng Laravel và chạy prod (`api-loyalty-customer.bongtra.vn`); cần banner "đã quyết định" |
| `docs-bongtra/loyalty-outline/` (7 file) | Outline màn hình v1–v4 | 21-10 | Kế hoạch; chưa đối chiếu với app thật |
| `docs-bongtra/danh-gia-office-25-11-2026/` (5 file) | Đánh giá thiết kế/bảo mật Office | 25-11 | Gần đúng; trước #91 xong |
| `Loyalty/PROJECT_CODEBASE_AND_BUSINESS_GUIDE.md` | Cẩm nang nghiệp vụ + codebase Loyalty | 29-10 | Có thể lỗi thời sau nhiều issue 11/2026 **[GT]** |
| `Loyalty/RA_SOAT_TINH_NANG_LOYALTY.md`, `doi-chieu-thiet-ke-*.md`, `de-xuat-chuyen-loyalty-sang-java-22-11-2026.md`, `TIMELINE_CUSTOMER.md`, `HUONG_DAN_CH_PLAY.md` | Rà soát tính năng, đối chiếu thiết kế, đề xuất Java, lộ trình, phát hành Play | 24-10 → 22-11 | Ảnh chụp tại thời điểm; đề xuất Java chưa có quyết định |
| `Loyalty/PROMPT_*.md`, `PROMT_REVIEW_PROJECT.md` (6 file) | Prompt làm việc | 24-10 → 28-11 | Không phải tài liệu; nên tách khỏi thư mục tài liệu |
| `Loyalty/*.html`, `bongtra-loyalty-new-flow.html` | Mockup thiết kế | 14–18-11 | Tham khảo thiết kế |
| `danh-gia-quan-ly-phan-ca-27-11-2026.md`, `huong-dan-chuyen-doi-do-luong-04-12-2026.md`, `lich-su-phat-trien-office-bongtra-29-11-2026.md` | Đánh giá phân ca, giải thích đo lường, lịch sử Office | 27-11 → 04-12 | Mới; nằm ngoài git |
| `Loyalty/khao-sat-log-16-11-2026/`, `Loyalty/backups/` | Khảo sát log; thư mục backup DB/env | 11–12 | `backups/` là **dữ liệu**, không phải tài liệu (SEC-08) |
| `_worktree-backup-2026-12-01/` | Patch + prompt #91 nhóm 1/2 trước khi gỡ worktree | 01–03-12 | Rác sau khi #91 merge |
| `.idea/` | Cấu hình IDE (5 data source Postgres local, mật khẩu ở secret-storage) | 28-11 | Không có secret dạng rõ |

## 5. File và lệnh đã đọc/chạy theo từng phần

### Office Website · [chi tiết](10-he-thong/office-website.md)

- `[tệp hướng dẫn gốc repo]`, `prompts/SECURITY.md`, `prompts/KNOWN_ISSUES.md`
- `backend/routes/api.php`, `routes/web.php`, `routes/career.php`, `routes/console.php`, `bootstrap/app.php`
- `backend/app/Http/Middleware/{ApiKeyMiddleware,TokenToHeader,VerifyServiceSignature,VerifyUnionSignature,CheckPermission,EnforceBackupMode}.php`
- `backend/app/Support/{FileRequestAuth,FileAccessToken,PrivateFile}.php`, `Support/S2s/*`
- `backend/app/Http/Controllers/{StorageGateController,Api/AuthController,Api/BackupRestoreController,Api/DocumentController,Api/FinanceProxyController,Api/UnionProxyController,Api/EmployeeController}.php`
- `backend/app/Policies/EmployeePolicy.php`, `app/Providers/AppServiceProvider.php`
- `backend/config/{cors,sanctum,s2s,security,filesystems,logging,services}.php`, `phpunit.xml`
- `frontend/src/components/common/RichEditor/RichContent.tsx`, `pages/Finance/components/BongBotWidget.tsx`, `security-headers.conf`, `src/services/api.ts`
- `mobile/app.json`, `eas.json`, `app.config.js`, `package.json`, `constants/env.ts`, `services/api.ts`, `utils/url.ts`
- `.github/workflows/main.yml`, `docker-compose.yml`
- Lệnh: `git status/log/rev-list/branch/worktree`, `git show origin/main:<files>`, `php vendor/bin/phpunit tests/Unit`, `npx tsc --noEmit` (frontend, mobile), `gh issue list/view` (#140,#146,#157,#158,#168,#170), `gh pr list`, `find/wc/grep` thống kê
- Biến thể: `BongTraOffice-Website-playstore` (`git log/diff --stat origin/main...HEAD`), `BongTraOffice-Website-union-bff` (`find`, không phải git)

### Finance · [chi tiết](10-he-thong/finance.md)

- git status/log/branch; `git log HEAD..origin/main`; `git show origin/main:backend/app/Models/*.php`; `gh pr list -R BongTraFnB/BongTraOffice-Finance`; `gh issue list/view -R BongTraFnB/BongTraOffice-Website` (#157, #158, #168)
- backend/routes/api.php, routes/console.php, config/s2s.php, config/services.php, phpunit.xml, composer.json
- Middleware: SsoAuthMiddleware, N8nKeyMiddleware, LoyaltyApiKeyMiddleware, ScopeBranchAccess, VerifyServiceSignature; Support: BranchScope, BranchPermissionGuard, S2s/ServiceSignatureVerifier
- Services: BongTraOfficeClient, CleanDataService (saveBatch, excludeDuplicatesAcrossBatches, VAT), FinanceAgentService, Loyalty/LoyaltyExportService, Parsers/ParserFactory
- Controllers: ImportController, AuthController, VatRateController, CampaignController, AgentController, SystemBackupController, SystemMonitorController
- Jobs/ProcessSalesFileJob; Models VatRate, Campaign, MeasurementCancellation…; migrations sales_items, cancelled_bills, order_code index, add_source_code
- grab-fetcher: README.md, .env.example, src/fetch-grab.mjs, src/scheduler.mjs
- docker-compose.yml, .github/workflows/main.yml, setup/SETUP_VPS.md, .gitignore
- Website: backend/routes/api.php (finance-api), FinanceProxyController, FinanceClient; frontend Campaign hooks/modal
- Lệnh: `php vendor/bin/phpunit --testsuite Unit`; COUNT/GROUP BY trên DB local Finance (không đọc dòng); `wc -l` + header CSV DEV_ZONE

### Marketing · [chi tiết](10-he-thong/marketing.md)

- git status/log/rev-list/diff HEAD origin/main; gh pr list/issue list (Marketing)
- backend/routes/{api,web,console}.php; backend/bootstrap/app.php; app/Modules/*/routes.php
- app/Http/Middleware/VerifyServiceSignature.php; app/Support/S2s/ServiceSignatureVerifier.php; config/s2s.php; config/services.php
- app/Core/Auth/*; app/Core/Http/Middleware/*; app/Core/Http/Controllers/{AuthController,SystemBackupController,SystemLogController}.php
- Sources/UpdateSourceConfigRequest.php; Consultation/Services/*Client.php; Traffic/Services/ProposalTrafficClient.php; EmailMarketing/Services/{EmailDeliverabilityChecker,UnsubscribeService,RecipientOutcomeRecorder}.php; EmailContactController.php
- docker-compose.yml; backend/Dockerfile; .github/workflows/main.yml; .gitignore; .env.example (key names only, giá trị che)
- docs/{code-review,modules,operations}.md (local)
- BongTraOffice-Website/backend/app/Http/Controllers/Api/MarketingProxyController.php

### Competency · [chi tiết](10-he-thong/competency.md)

- git status/log/rev-list/diff (dev, origin/main, origin/dev, wtsync); gh issue view 4, 6; gh pr view 7; gh pr list/issue list; gh run list
- backend/routes/{api,console}.php; backend/bootstrap/app.php; config/{s2s,cors,jwt,queue,cache}.php
- app/Http/Controllers/Api/{AuthController,AssessmentController,AssessmentCycleController,EmployeeSyncController}.php; Webhook/OfficeController.php
- app/Jobs/SyncEmployeeDataJob.php (dev + diff PR #7); app/Services/{BongTraOfficeClient,AssessmentService}.php; app/Models/Account.php; app/Console/Commands/ActivateDueCycles.php
- database/migrations (24, grep Schema::create/unique); tests/*; phpunit.xml
- docker-compose.yml; backend/Dockerfile; .github/workflows/main.yml; .gitignore
- git show a647591/310b186 (chỉ tên biến + độ dài, giá trị che; so hash với .env local)
- docs/code-review.md (local)
- BongTraOffice-Website/backend/app/Http/Controllers/Api/CompetencyProxyController.php; Webhook/CompetencyReceiveController.php:197-237; routes/api.php:140-154,235-241
- Lệnh: `php vendor/bin/phpunit` (sqlite :memory:) → 13/13 OK

### Union (Công đoàn) · [chi tiết](10-he-thong/union.md)

- BongTraOffice-Union: [tệp hướng dẫn gốc repo], prompts/KNOWN_ISSUES.md, .github/workflows/main.yml, docker-compose.yml, scripts/deploy.sh, docker/postgres/init-roles.sh, backend/routes/api.php, routes/console.php, bootstrap/app.php, config/services.php, app/Http/Middleware/{EnsureServiceToServiceSecret,EnforceIdempotency,EnsureUnionMember}.php, app/Support/InternalRequestSignature.php, app/Services/Access/*, app/Enums/{Ability,Gender}.php, app/Data/Access/OfficeActor.php, app/Models/Position.php, app/Policies/{StoredFile,LedgerEntry,Post}Policy.php, app/Services/Members/MemberDirectoryService.php, Http/Requests/Members/ListMembersRequest.php, Http/Resources/Members/MemberListResource.php, Controllers/.../MemberController.php, AuditLogController.php, Services/Finance/FinanceService.php, Services/System/BackupExporter.php, Console/Commands/SyncMemberSnapshots.php, AppServiceProvider.php (rate limit), migrations (danh sách + append-only)
- BongTraOffice-Website (origin/main): backend/routes/api.php, UnionProxyController.php, Services/Union/{UnionClient,UnionActor}.php, Support/FileRequestAuth.php, config/{filesystems,backup_services}.php, prompts/SECURITY.md
- local-dev: README.md, HUONG-DAN-TAI-DB-PROD.md, import-prod-all.sh (grep union)
- Lệnh: git log/diff/branch, `gh pr list/view` (Union), `gh issue list` (Union: 0 issue; Office search), `pint --test`, `phpstan analyse`, `composer audit` (container dev), psql count/aggregate trên DB union local

### Loyalty Customer · [chi tiết](10-he-thong/loyalty-customer.md)

- `git worktree list`, `git branch -a`, `git log`, `git status`, `ls -la Loyalty/`, `diff` file wtsegment
- `[tệp hướng dẫn gốc repo]`, `prompts/PROJECT.md`, `prompts/KNOWN_ISSUES.md` (lướt), `prompts/DEPLOY_VPS.md` (grep), `Loyalty/RA_SOAT_TINH_NANG_LOYALTY.md` (lướt, GAP-05/06), `Loyalty/TIMELINE_CUSTOMER.md` (grep), `Loyalty/docs/production-audit/{17,18}*.md` (grep)
- `backend/routes/api.php`, `backend/routes/console.php`, `backend/config/loyalty.php`, `backend/config/sanctum.php`
- `backend/app/Http/Middleware/{EnsureServiceToServiceSecret,EnsureOfficeMemberInBranchScope}.php`, `Support/InternalRequestSignature.php`
- `backend/app/Services/Auth/{OtpService,OtpTestPhones,PinService,AuthService}.php`, `Http/Controllers/Api/V1/Auth/OtpController.php`, `Providers/AppServiceProvider.php` (rate limiter)
- `backend/app/Services/Earn/{EarnClaimService,ClaimReconciler,SelfScanClaimService,ClaimSourceGuard,EarnClaimFlagger}.php` (đọc/grep)
- `backend/app/Services/Catalog/RewardRedemptionService.php`, `Services/Voucher/MerchantVoucherService.php`, `Services/Gift/PointGiftService.php`, `Services/Point/PointLedger.php` (grep), `Services/Membership/TierPeriodService.php`, `Services/Finance/FinancePullService.php`
- `backend/app/Infrastructure/Merchant/MerchantEventClient.php`, `Http/Controllers/Api/V1/Internal/Office/{OfficeSystemController,OfficeSystemMonitorController}.php`, `docker-compose.yml`
- `.github/workflows/{ci,main}.yml`, `mobile/{app.json,eas.json}`, `mobile/src/{utils/secureStorage.ts,features/web-order/services/webOrderConfig.ts,features/notifications/services/pushNotificationService.ts}`
- Lệnh: `php vendor/bin/phpunit` (env URL ngoài ép rỗng), `phpstan analyse`, `pint --test`, `npx tsc --noEmit`, `npx jest --ci`, `git grep` mẫu secret
- `gh issue list -R BongTraFnB/BongTraLoyalty-Customer`, `gh pr list`, `gh run list`, `gh issue list/view -R BongTraInternIT/BongTraLoyalty` (#247, #249, #254)

### Loyalty Merchant · [chi tiết](10-he-thong/loyalty-merchant.md)

- [tệp hướng dẫn gốc repo], AGENTS.md, prompts/{PROJECT,ARCHITECTURE,KNOWN_ISSUES,CONTEXT_MAP}.md, docker-compose.yml, .github/workflows/{main,test}.yml
- backend/routes/{api,console}.php, backend/app/Http/Middleware/*.php, backend/app/Support/S2s/ServiceSignatureVerifier.php, backend/app/Models/User.php, backend/app/Services/Menu/MenuService.php, backend/app/Http/Controllers/Api/Earn/EarnRequestController.php, backend/app/Http/Controllers/Api/Service/SystemController.php, backend/config/{s2s,loyalty}.php, backend/phpunit.xml, backend/docker-entrypoint.sh, mobile/{package,app,eas}.json
- NghiepVu/import-menu-fabi/QUY_TRINH.md, NghiepVu/fabi-he-thong/KIEN_THUC_FABI.md (lướt), NghiepVu/ra-soat-merchant-12-11-2026/BAO_CAO.md
- Lệnh: git log/diff/branch, `gh issue list`, `gh pr list --state all` (Merchant: 1 issue, 66 PR), `gh issue view 134|146 -R BongTraFnB/BongTraOffice-Website`, `php vendor/bin/phpunit` (sqlite memory), `npx tsc --noEmit` (mobile), grep TODO/FIXME

### Loyalty Website · [chi tiết](10-he-thong/loyalty-website.md)

- [tệp hướng dẫn gốc repo], README.md, docker-compose.yml, .gitignore, .github/workflows/main.yml, prompts/{ARCHITECTURE,DEPLOY_VPS,GOLDEN_RULES}.md
- frontend/{package.json,.env.example (tên biến),Dockerfile,nginx.conf,eslint.config.js}, frontend/src/routes/*.tsx, src/pages/Member/services/customerClient.ts, src/utils/{memberSession,format}.ts, src/hooks/useMemberSession.ts, Member/Login/services/authService.ts, Member/Dashboard/services/memberService.ts, Member/Dashboard/hooks/useRewardRedeem.ts, LandingPage/services/landingService.ts, Policy/services/policyService.ts
- Lệnh: git log/diff, `gh issue list` (0), `gh pr list --state all` (5), `npx tsc --noEmit -p tsconfig.app.json`, `npx eslint src`, `npm audit --omit=dev`, grep dependency imports, grep TODO

### Backend Spring · [chi tiết](10-he-thong/backend-spring.md)

- `BongTraBackend/README.md`, `.gitignore`, `Makefile`, `Dockerfile`, `.github/workflows/ci.yml`, `src/main/resources/application*.yml`, `docs/adr/0008-*.md`, `scripts/dev-staff-token.sh`
- `git log/branch/remote/stash/reflog`, `ls target/*-reports`, `target/site/jacoco/index.html`
- `mvn -o -q test` (lỗi plugin offline) — log tại (log chạy thử lưu tạm trên máy review, không đính kèm)
- `docs-bongtra/app-loyalty/14-danh-gia-kien-truc-xac-thuc-cong-nghe.md`, `11-cau-hoi-va-quyet-dinh.md`, `Loyalty/de-xuat-chuyen-loyalty-sang-java-22-11-2026.md`, `Loyalty/danh-gia-he-thong-15-11-2026/11-cac-repo-ve-tinh.md`, `local-dev/up.sh`

### FnB (bongtra.vn) · [chi tiết](10-he-thong/fnb.md)

- `BongTraFnB/routes/web.php`, `routes/api.php`, `.gitignore`, `public/.htaccess`, `.github/workflows/deploycPanel.yml`, `README.md`, `composer.json/lock`, `config/database.php`, `config/services.php`, `app/Console/Kernel.php`, `app/Console/Commands/DatabaseBackup.php`, `app/Http/Middleware/{EnsureBranchAccess,RoleMiddleware}.php`, `app/Http/Kernel.php`, `app/Http/Controllers/{API/FABIUploadController,Admin/ChatbotController,Admin/PreOrderWonderteaLandController,Portal/LoginController}.php`, `prompts/{ENVIRONMENT,DEPLOYMENT}.md`
- `git status/log/diff/rev-list/show 1c24a00`, `git diff HEAD origin/main --stat`, `git show origin/main:routes/api.php`
- `gh pr list -R BongTraFnB/BongTraFnB --state all` (10 PR), `gh issue list` (rỗng)
- Ghi chú nội bộ dự án về kiểm hộp đen docroot 04-12-2026 (không truy cập URL prod trong lần review này)

### PreOrder + Proposal · [chi tiết](10-he-thong/preorder.md)

- review-preorder-28-11-2026/BAO_CAO.md
- BongTraPreOrder: routes/web.php, routes/api.php, bootstrap/app.php, app/Http/Kernel.php, CheckoutController.php (cancel, webhook, resend, manual-recover), ConfigController.php (show, uploadImage, isAdminRequest), SearchController.php, CronController.php, ResendPaidMailController.php, InternalAccessController.php, Client/ClientController.php, Console/Commands/PurgeExpiredOrders.php, Jobs/PurgeExpiredOrders.php, .github/workflows/deploycPanel.yml, .gitignore, BUGS-don-da-thanh-toan-bi-xoa.md
- BongTraFnB: routes/api.php (+ origin/main), Admin/PreOrderController.php, PreOrder2010Controller.php (grep)
- BongTraPreOrder-Proposal: routes/*, MarketingClient, QuoteRequestSyncService, QuoteRequestSyncController, VerifyMarketingPullKey, StoreQuoteRequest, workflow
- BongTraOffice-Marketing: ConsultationSource enum, routes/console.php
- Lệnh: git log/branch/status/diff, `gh pr list/view`, `gh api .../activity`, `gh api .../branches/main/protection`, `gh run list`, `php artisan test` (Proposal), `dig`, `curl -I` (chỉ mã trạng thái)

### Tuyển dụng · [chi tiết](10-he-thong/tuyen-dung.md)

- BongTraTuyenDung: routes/web.php, routes/api.php, bootstrap/app.php, config/filesystems.php, app/Http/Controllers/CareerApiController.php, WebhookController.php, CronController.php, app/Http/Middleware/VerifyServiceSignature.php, app/Jobs/*, database/migrations (list), resources/views/careers.blade.php (grep), resources/js (grep), .github/workflows/deploycPanel.yml, phpunit.xml
- BongTraOffice-Website/technical_docs/01-ha-tang-va-van-hanh/05-ket-noi-giua-cac-service.md, 00-tong-quan/01-he-sinh-thai.md
- Lệnh: git log/branch/status, `gh pr list`, `gh issue list`, `gh run list`, `php artisan test`, `dig careers|tuyendung.bongtra.vn`, `curl -I` (chỉ mã trạng thái)

### Hạ tầng, CI/CD & tài liệu

- `QUY_TAC_CHUNG.md`; `local-dev/README.md`, `HUONG-DAN-TAI-DB-PROD.md`, `backup-all.sh`, `safety-check.sh`, `import-prod-all.sh` (1-60), `config.sh` (ports), `compose/*.yml`, `docs-91/PROGRESS.md` (1-40), `ls local-dev/{run,logs,prod-import}`
- `GOLDEN_RULES.md`, `SETUP_VPS.md` (mục lục, 1.5, 1.6, 2.5, 2.6; `cmp` với `Loyalty/SETUP_VPS.md` và `BongTraOffice-Finance/setup/SETUP_VPS.md` → giống hệt), `DevZone/Commands.txt` (đã che), `docker-db/docker-compose.yml`, `.idea/dataSources*.xml` (chỉ cấu trúc)
- `ls`/`du`/`stat`: `DB_BACKUP/`, `DEV_ZONE/`, `Loyalty/backups/`, `BaoCaoBanHang/`, `_worktree-backup-2026-12-01/`; `fdesetup status`, `tmutil destinationinfo`, `docker ps`
- `.github/workflows/*` trên `origin/main` của 12 repo + `HEAD` BongTraBackend; `backend/Dockerfile`, `.dockerignore` Customer; `mobile/eas.json` ×3; `BongTraFnB/app/Console/Commands/DatabaseBackup.php`, `Kernel.php`; `BongTraOffice-Website/backend/routes/console.php`, `config/backup.php`, `BackupRestoreOps.php:20-35`
- Quét secret: `git ls-files | grep -iE '\.env|\.pem|\.key|credentials|service-account|google-services…'`; `git grep` mẫu APP_KEY/AKIA/PRIVATE KEY/slack/xox/ghp_/AIza/telegram; quét literal `password|secret|token|api_key = '…'` (script `scratchpad/scan.sh`); `git log --all --diff-filter=A --name-only | grep .env/.pem/.key`; `git show <commit>:<.env>` chỉ in tên biến + độ dài (`scratchpad/hist.sh`)
- `gh repo view` (visibility), `gh api …/rulesets`, `…/branches/main/protection`, `gh run list`, `gh issue view 91 134 140 141 157 158 159`, `gh issue list` (FnB, Website)
- `curl -I` (HEAD, không tải nội dung) 5 URL trên `bongtra.vn`
- Tài liệu: `docs/technical-audit/{00,08,10,AUDIT_PROGRESS}`, `docs-bongtra/BAO-CAO-TONG-HOP*.md` (cmp), `docs-bongtra/app-loyalty/14-*.md` (đầu file), `technical_docs/00-tong-quan/01-he-sinh-thai.md` (Office origin/main), `Loyalty/BongTraLoyalty-Customer/prompts/DEPLOY_VPS.md`; danh mục + ngày sửa của mọi `.md/.html` trong phạm vi

---
