# 43 — Chất lượng code và test

> Ngày chốt dữ liệu: 08-12-2026 · Ký hiệu: **[GT]** hoặc “GIẢ THUYẾT” = chưa xác minh. Mã lỗi xem [30-so-dang-ky-loi.md](30-so-dang-ky-loi.md).

## 1. Số liệu tổng hợp

| Hệ thống | Số file nguồn | LOC | File test | Kết quả test lần này | CI chạy test? | Lint/static |
|---|---|---|---|---|---|---|
| Office backend | 928 | 94.071 | 44 | Unit 215 test: 1 error, 4 failure (BUG-076) | Không | Không chạy trong CI |
| Office frontend | 1.435 | 194.836 | 6 | `tsc` sạch | Không | ESLint có, không chạy trong CI |
| Office mobile | 423 | 84.509 | 4 | `tsc` sạch | Không | — |
| Finance | 394 | 39.523 | 17 | Unit 61 test: 58 pass, 3 hỏng (BUG-091) | Không (PR #13 đóng, chưa merge) | — |
| Marketing | 152 | 7.621 | 0 trong git (`tests/` bị gitignore) | — | Không | — |
| Competency | 103 | 7.566 | 4 | 13/13 pass (sqlite memory) | Không | — |
| Union | 282 | 18.573 | 20 (172 phương thức test) | Chưa chạy (cần DB); Pint pass, Larastan sạch | Không | Pint + Larastan (chạy tay) |
| Loyalty Customer | 1.357 | 104.320 | 159 | phpunit / phpstan / pint / tsc / jest đã chạy, CI xanh; 1 test lỗi khi chạy local (BUG-144) | **Có** (Pint, Larastan, PHPUnit SQLite + Postgres, rollback migration, tsc, Jest) | Có |
| Loyalty Merchant | 615 | 41.960 | 45 | 261 test OK khi trung hoà biến S2S; 113 fail nếu đọc `.env` local (BUG-101) | **Có** (PHPUnit) | Pint chưa có trong CI |
| Loyalty Website | 106 | 13.141 | 0 test sản phẩm (14 file khớp mẫu test là của công cụ thiết kế được vendor vào) | `tsc` sạch; ESLint crash (BUG-146) | Không | ESLint hỏng |
| Backend Spring | 284 | 22.095 | 37 (154 `@Test`) | Báo cáo cũ 21-10: 183 test pass, coverage 89%/69%. Chạy lại offline thì thiếu plugin | Có workflow nhưng **chưa từng chạy** (repo không có remote) | JaCoCo, CodeQL, Trivy |
| FnB | 514 | 79.918 | 0 | — | Không | — |
| PreOrder | 158 | 16.419 | 1 (mặc định) | — | Không | — |
| PreOrder-Proposal | 75 | 4.188 | 7 | 14 pass / 1 fail (BUG-159) | Không | — |
| TuyenDung | 70 | 6.675 | 3 | 10/10 pass (chỉ phần S2S) | Không | — |

LOC tính bằng `wc -l`: các file php/ts/tsx/js/java/py/sql, bỏ `vendor`, `node_modules`, `build`, `dist`, `storage`. Lệnh cụ thể ghi ở [99](99-phu-luc-bang-chung.md).

## 2. Nhận định

- **Chỉ 2/13 hệ thống có test gate trước khi deploy** (Loyalty Customer, Loyalty Merchant). Hai hệ thống này cũng có tỉ lệ lỗi mới thấp nhất. Hệ thống tiền và dữ liệu lớn nhất (Office, Finance) lại không có test gate. Phần tính tiền, parser và chống trùng của Finance không có test nào.
- **Test phụ thuộc `.env` local** (Finance, Merchant, Customer): khi chạy local đọc phải secret thật nên fail, còn CI xanh vì không có `.env`. Nên ghim biến trong `phpunit.xml`.
- **Code đọc được.** Tiếng Việt trong comment và commit nhất quán. Số TODO gần như bằng 0. Vấn đề chính là file quá lớn, logic trùng lặp (xem [31](31-phat-sinh-va-no-ky-thuat.md)) và kiểm quyền rải ở nhiều lớp.
- **Các repo không nhất quán với nhau:**
  - phiên bản Laravel trải từ 9 (FnB, đã EOL) tới 13 (Union);
  - mỗi nơi tự viết JWT/SSO riêng;
  - cấu trúc thư mục khác nhau: `backend/` có nơi có, nơi không; Marketing dùng `Modules/`;
  - nơi thì `tests/` bị gitignore (Marketing), nơi có CI đầy đủ (Customer).
- **Hình mẫu nên nhân rộng:** CI của Loyalty Customer (`ci.yml`) và `TestCase` guard chặn chạm DB thật (Finance, Office).

## 3. Chi tiết theo hệ thống

### Office Website · [chi tiết](10-he-thong/office-website.md)

- Backend: 41 file test (chỉ Unit); `phpunit tests/Unit` (SQLite :memory:) → 215 test / 887 assertion / 1 error / 4 failure.
- Frontend: 0 test; `tsc --noEmit` sạch; có ESLint config (chưa chạy).
- Mobile: 0 test; `tsc --noEmit` sạch.
- CI: chỉ workflow deploy, không gate chất lượng.
- TODO/FIXME/HACK: 0.
- LOC: backend 94k (928 file), frontend 195k (1.435), mobile 85k (423). 349 migration / 151 bảng / 134 model / 108 controller.
- Tài liệu: docs 26 md, technical_docs 44 md, prompts 126 md (~15,7k dòng).
- GitHub: 21 issue (11 mở), 161 PR (149 merged, 0 mở).

### Finance · [chi tiết](10-he-thong/finance.md)

- 61 test / 238 assertion (Unit), 58 pass, 2 error, 1 failure (chạy local, sqlite memory).
- 14 file test; không test parser/CleanDataService/ProcessSalesFileJob.
- Lint: pint có trong require-dev, không pint.json, không chạy CI.
- TODO/FIXME = 0; 42 catch-all; 140 migration; 239 Route:: trong api.php.
- LOC: Controllers 9.833 · Services 12.032 · Jobs 921 · Commands 2.863 · Models 2.307 · tests 1.647 · grab-fetcher 575.

### Marketing · [chi tiết](10-he-thong/marketing.md)

- Test: 0 (thư mục tests ignore). CI: không test/lint. Pint có trong require-dev, không chạy.
- 152 file / ~7,6k LOC; 34 commit; 6 PR merged; 0 issue.
- TODO/FIXME: 0.

### Competency · [chi tiết](10-he-thong/competency.md)

- phpunit (sqlite :memory:): 13 test / 34 assertion OK, 30 s — `php vendor/bin/phpunit` trong backend/.
- Test chỉ cho S2S, ActivityLogRecorder, PruneActivityLogs; 0 test nghiệp vụ đánh giá.
- CI không chạy test/lint.
- 103 file / ~7,6k LOC; 43 commit; 9 PR (8 merged, 1 mở); 2 issue mở (#4, #6).
- TODO/FIXME: 0.

### Union (Công đoàn) · [chi tiết](10-he-thong/union.md)

| Chỉ số | Giá trị |
|---|---|
| File PHP / LOC | 282 / 18 573 (app 215/12 528, tests 21/3 501) |
| Test | 20 file Test, 172 phương thức (PR #15 báo 188 test pass); chưa chạy lại (chạm DB) |
| Pint | PASS 280 file (08-12) |
| Larastan | No errors (08-12) |
| composer audit | 6 advisory / 4 gói |
| CI | Chỉ deploy, không test |
| TODO/FIXME | 0 |
| Migration | 16 |
| Office phía tích hợp | 1 file test Union |

### Loyalty Customer · [chi tiết](10-he-thong/loyalty-customer.md)

- PHPUnit: 1014 test, 7716 assertion, 5 skipped, 1 error (LCU-05) — 38s, SQLite memory.
- 143 file `*Test.php` (159 file trong `backend/tests`); 967 phương thức `test*`/`#[Test]` đếm thô.
- Mobile: jest 9 suite / 85 test pass; `tsc --noEmit` 0 lỗi.
- Larastan level 8: 146 lỗi; Pint: 11 file lệch (CI chỉ báo).
- CI `ci.yml` trên PR vào dev/main: SQLite + PostgreSQL 16, rollback migration, build image; gần nhất xanh.
- TODO/FIXME: 0. LOC: backend/app ~42,6k (668 file), mobile/src ~24k.
- 518 commit từ 22-10-2026; 171 PR merged, 11 closed; 13 issue trong repo (đều đóng).

### Loyalty Merchant · [chi tiết](10-he-thong/loyalty-merchant.md)

| Chỉ số | Giá trị |
|---|---|
| Backend | 202 file app, ~11.4k LOC; 29 migration; ~109 route |
| Test | 43 file, 261 test, 1411 assertion — OK khi trung hoà S2S; 113 fail với .env local |
| Mobile | 293 file TS/TSX ~16.6k LOC; `tsc --noEmit` 0 lỗi; 0 test; không ESLint |
| CI | Có test PR + deploy; không Pint/tsc trong CI |
| TODO/FIXME | 0 |
| PR | 66 PR (dev→main), issue theo dõi ở repo Office |

### Loyalty Website · [chi tiết](10-he-thong/loyalty-website.md)

| Chỉ số | Giá trị |
|---|---|
| src | 115 file, ~6,7k LOC; 244 file tracked; 8 commit; 5 PR; 0 issue |
| tsc (tsconfig.app.json) | 0 lỗi |
| ESLint | crash |
| Test | 0 (7 test Python thuộc skill thiết kế, không liên quan) |
| CI | chỉ build+deploy, không lint/test trên PR |

### Backend Spring · [chi tiết](10-he-thong/backend-spring.md)

- 251 file main / 16.921 LOC; 37 file test, 154 `@Test`.
- Báo cáo `target/` 21-10: surefire 59 pass/0 fail, failsafe 124 pass/0 fail; JaCoCo merged 89% instruction, 69% branch.
- `mvn -o -q test` 08-12: **không chạy được** (thiếu `maven-enforcer-plugin` 3.6.3 offline) → chưa chạy lại.
- Spotless/Palantir, ArchUnit, Modulith verify, JaCoCo gate ≥70% trong `make verify`.
- TODO/FIXME: 0.

### FnB (bongtra.vn) · [chi tiết](10-he-thong/fnb.md)

- 0 test, không `tests/`, không PHPStan/Pint, CI không chạy kiểm tra.
- 26.043 LOC `app/`; 1.016 file tracked; 187 commit từ 23-06-2025; 28 migration.
- TODO/FIXME: 1; nhiều khối middleware/permission bị comment.
- 10 PR (8 merged, 2 closed).

### PreOrder + Proposal · [chi tiết](10-he-thong/preorder.md)

| Chỉ số | PreOrder | Proposal |
|---|---|---|
| File / LOC | 158 / 16.4k | 75 / 4.2k |
| Test | 0 (không có tests/) | 15 (1 fail) |
| CI test | Không | Không |
| Lint config | Không thấy | Không thấy |
| TODO/FIXME | 4 | 0 |
| Commit | 53 | 12 |
| PR | 2 (không mô tả) | 0 |
| Issue | 0 | 0 |

### Tuyển dụng · [chi tiết](10-he-thong/tuyen-dung.md)

| Chỉ số | Giá trị |
|---|---|
| File / LOC | 70 / 6.7k |
| Migration | 14 |
| Test | 10 passed (17 assertions), chỉ ServiceSignatureTest; 0 test cho apply — `php artisan test` (sqlite :memory:) |
| CI test | Không |
| TODO/FIXME | 0 |
| Commit / PR / Issue | 43 / 4 (đều #91, merged) / 0 |

### Hạ tầng, CI/CD & tài liệu

| Chỉ số | Giá trị | Nguồn |
|---|---|---|
| Repo có workflow | 13/13 (12 chạy được; Backend không remote) | `ls-tree .github/workflows` |
| Repo có test gate trước deploy | 2/12 (Loyalty Customer, Merchant) | workflow |
| Repo có lint trong CI | 1/12 (Customer: Pint + Larastan + tsc) (+ Backend nếu có remote) | `ci.yml` |
| Repo có cấu hình lint nhưng CI không chạy | Union (`phpstan.neon`, `pint.json`), Website frontend + Loyalty-Website (`eslint.config.js`) | `ls-tree` |
| Dependabot/CODEOWNERS | chỉ BongTraBackend | `ls-tree .github` |
| Số file test (ước) | Website 44+6+4, Finance 17, Marketing 6, Competency 4, Union 21, Customer 159, Merchant 45, Loyalty-Website 14, Backend 37, FnB 0, PreOrder 1, Proposal 7, TuyenDung 3 | `findings/_loc.txt` |
| Lint/test đã chạy trong đợt này | **chưa chạy** (cần composer/npm install) | — |
