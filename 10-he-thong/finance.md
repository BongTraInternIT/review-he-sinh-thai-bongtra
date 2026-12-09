# BongTraOffice-Finance (Finance Analyst microservice)
> Repo `BongTraOffice-Finance` · working tree nhánh `fix/cancel-date-serialize` (upstream đã xoá, lùi 15 commit so với `origin/main`) · HEAD `233568f` (04-12-2026) · `origin/main` = `f45f7e3` (08-12-2026, PR #38) · ngày chốt 08-12-2026
>
> Các phát hiện quan trọng đã đối chiếu lại trên `origin/main` (ghi rõ ở từng dòng).

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| Mục đích | Kho doanh thu bán hàng của chuỗi: nhập file IPOS/FABI (D05), GrabFood, ShopeeFood, XanhSM → làm sạch (VAT, giảm giá, voucher, combo, nội bộ) → dashboard, báo cáo bán hàng, đối soát doanh thu, KPI, traffic, khuyến mãi; module **Đo lường** (định mức, kiểm kê, huỷ hàng, so sánh hao hụt); cung cấp dữ liệu cho Website (SPLH, backup) và Loyalty (hoá đơn D05). |
| Người dùng | Kế toán/Tài chính, Marketing, Quản lý cửa hàng (đo lường, huỷ hàng), C&B (doanh thu lập lương). Không có UI riêng: giao diện nằm ở Website Office (`/finance/*`), gọi qua BFF `finance-api/{path}`. |
| Trạng thái | **Production**. Domain API: `bo-api-finance.bongtra.vn` (`setup/SETUP_VPS.md:83`). Deploy tự động khi push `main` (`.github/workflows/main.yml`). |
| DB | PostgreSQL 16 (`docker-compose.yml`), Redis 7 (cache + queue). Bản sao local: ~1,81 triệu dòng `sales_items`, 261 import batch (d05 86 · grab 62 · shopee 51 · xanhsm 62) — chỉ đếm, không đọc dòng. |
| Nguồn dữ liệu vào | (1) n8n tự tải mail FABI "Báo cáo bán hàng" mỗi sáng → `POST /api/automation/imports/d05`; (2) container `grab-fetcher` (Playwright) 08:15 → `POST /api/automation/imports/grabfood`; (3) upload tay Excel/CSV qua Website. **Không có API IPOS/FABI hay Grab.** |

```mermaid
flowchart LR
  FABI[Mail FABI D05] -->|n8n, X-N8N-Key| IMP[/automation/imports/d05/]
  GRAB[merchant.grab.com] -->|Playwright + session.json| GF[grab-fetcher] -->|X-N8N-Key| IMPG[/automation/imports/grabfood/]
  USER[Website Office BFF] -->|JWT SSO Finance| API[Finance API auth.sso + branch.scope]
  IMP & IMPG & API --> Q[(Redis queue)] --> JOB[ProcessSalesFileJob] --> PG[(Postgres sales_items)]
  WEB[Website] -->|HMAC s2s:office| SPLH[/splh/*, /system/backup/]
  LOY[Loyalty Customer] -->|X-API-Key hoặc HMAC office| LAPI[/loyalty/*/]
  API -->|HMAC outbound| OFFWH[Office webhook /api/webhook/finance/*]
```

## 2. Stack & cấu trúc code

Laravel 12 · PHP 8.2+ · PhpSpreadsheet + SimpleXLSX · predis · firebase/php-jwt (khai báo nhưng JWT tự viết tay) · Node 20 + Playwright 1.64 (grab-fetcher).

| Thư mục | Số file | LOC | Ghi chú |
|---|---|---|---|
| `backend/app/Http/Controllers/Api` | 39 | 9.833 | `PromotionController` 1.660, `CustomerTrafficController` 939, `SalesReportController` 796, `InventoryController` 787 dòng |
| `backend/app/Services` (+Parsers, Loyalty, SalesReport) | 51 | 12.032 | `SalesAnalyticsService` 1.029, `CleanDataService` 540, `GrabCsvParser` 489, `FabiParser` 437 |
| `backend/app/Jobs` | 10 | 921 | import, export, xoá batch, notify SPLH |
| `backend/app/Console/Commands` | 23 | 2.863 | nhiều lệnh backfill/seed một lần |
| `backend/app/Models` | 61 | 2.307 | |
| `backend/app/Support` | 16 | 1.370 | BranchScope, S2s, LogRedactor |
| `backend/database/migrations` | 140 | 4.880 | |
| `backend/tests` | 14 | 1.647 | chỉ Unit |
| `grab-fetcher/src` | 2 | 575 | `fetch-grab.mjs`, `scheduler.mjs` |
| `backend/routes/api.php` | 1 | 377 | 239 lệnh `Route::` |

Tổng repo (theo thống kê chung): 394 file, ~39,5k LOC.

## 3. Danh sách tính năng

| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| Import D05 FABI/IPOS (tay + n8n tự động) | Đã có | Kế toán, n8n | `ImportController.php:20-74`, `Parsers/FabiParser.php` |
| Import GrabFood CSV (tay + grab-fetcher 08:15) | Đã có | Kế toán, hệ thống | `ImportController.php:81`, `grab-fetcher/src/fetch-grab.mjs` |
| Import ShopeeFood / XanhSM, gộp đơn app trong D05 | Đã có | Kế toán | `Parsers/ShopeeFoodParser.php`, `XanhSmParser.php`, `D05AppOrderService.php` |
| Chống trùng: theo SHA1 file + theo `order_code` khác batch cùng nguồn | Đã có | – | `ImportController.php:32-35`, `CleanDataService.php:354-388` |
| Duyệt nhóm món mới (batch `pending_groups`) | Đã có | Kế toán | `routes/api.php` `imports/batches/{batch}/confirm-groups` |
| Dashboard, báo cáo bán hàng, combo, upsell, KPI | Đã có | Kế toán, BGĐ | `DashboardController`, `SalesReportController`, `KpiController` |
| Doanh thu lập lương (payroll revenue + target) | Đã có | C&B | `routes/api.php` `dashboard/payroll-revenue*` |
| Traffic / heatmap / combo traffic | Đã có | Marketing | `CustomerTrafficController.php` |
| Khuyến mãi: chương trình, combo code, campaign mã tự sinh, voucher audit | Đã có | Marketing | `ProgramController`, `CampaignController`, `PromotionController` |
| Đối soát doanh thu (check theo ngày/CN, báo cáo cửa hàng) | Đã có | Kế toán | `RevenueReconciliationController` |
| Ghi chú doanh thu, báo cáo chênh lệch (kèm ảnh) | Đã có | CH, Kế toán | `RevenueNoteController`, `DiscrepancyReportController` |
| Sửa đơn / gắn đơn platform (order corrections) | Đã có | Kế toán, thu ngân (qua gate Website) | `OrderCorrectionController` |
| Đơn nhân viên uống / ly test | Đã có | Ca trưởng (qua gate Website) | `EmployeeDrinkOrderService.php` |
| Thuế suất VAT theo ngày hiệu lực | Đã có | Kế toán | `VatRateController.php`, `Models/VatRate.php` (PR #15) |
| Đo lường: nguyên liệu, công thức, kỳ kiểm kê, nhập KiotViet, huỷ hàng, đồng kiểm, so sánh, snapshot | Đã có (còn 30 mục review mở) | QLCH, Kế toán | `routes/api.php` `measurement/*`; Website issue #168 (0/33 checkbox đã tick) |
| API cho Loyalty (branches, bills, bill lines, source channels) | Đã có | Loyalty Customer | `LoyaltyApiController.php` (PR #2, #14, #25) |
| API cho Loyalty `cancelled-bills` | **Dở dang** — bảng `cancelled_bills` không có code nào ghi; local DB 0 dòng | Loyalty | `LoyaltyExportService.php:494-508`; `grep cancelled_bills` chỉ thấy migration + service |
| SPLH feed cho Website, backup DB/storage cho Website | Đã có | Website | `SplhController`, `SystemBackupController.php` |
| Giám sát hệ thống, log, docker panel (qua socket-proxy chỉ GET + start/stop/restart) | Đã có | IT | `SystemMonitorController`, `docker/socket-proxy` |
| Agent chat phân tích + "huấn luyện" sửa cấu hình (`/ai/agent/*`, Google Gemini API) | Đã có | quyền `finance.training` | `AgentController.php:63-93`, `FinanceAgentService.php:76-106`, `config/services.php:6-16` |
| CI chạy test trên PR | **Chưa có** (PR #13 đóng, không merge) | – | `gh pr list` #13 CLOSED; `.github/workflows/main.yml` chỉ build + deploy |

## 4. API & tích hợp

| Chiều | Endpoint | Xác thực | Ghi chú |
|---|---|---|---|
| Vào – người dùng | ~220 route dưới `auth.sso` + `branch.scope` | JWT HS256 tự viết, ký bằng `FINANCE_SSO_SECRET` dùng chung với Website | Website BFF đổi SSO token 300s → Finance JWT 8h (`AuthController.php:26-80`); token lưu cache Website 7h, không xuống trình duyệt |
| Vào – n8n / grab-fetcher | `/automation/imports/{d05,grabfood,grabfood/log,batches/{id}}` | Header tĩnh `X-N8N-Key` (`N8nKeyMiddleware.php`) | chung 1 key cho n8n và grab-fetcher; chưa thuộc phạm vi HMAC #91 |
| Vào – Website | `/splh/*`, `/system/backup*` | `s2s:office` HMAC (timestamp + nonce + body) | `VerifyServiceSignature.php`, `ServiceSignatureVerifier.php`; mặc định code `legacy`, prod đã `hmac` (PR #29, #33) |
| Vào – Loyalty | `/loyalty/*` (throttle 60/phút) | `X-API-Key` (current + previous) hoặc HMAC office | `LoyaltyApiKeyMiddleware.php:11-26` |
| Ra – Office | `/api/webhook/finance/branches`, `splh-revenue-changed`, thông báo batch chờ duyệt | HMAC outbound (`S2S_OUT_OFFICE_SECRET`) hoặc X-API-Key cũ | `BongTraOfficeClient.php` |
| Ra – Google Gemini | agent chat | API key | gửi dữ liệu tài chính ra dịch vụ ngoài — cần chính sách dữ liệu |
| Ra – Telegram | grab-fetcher báo lỗi | bot token (tuỳ chọn) | `fetch-grab.mjs` `notify()` |

**Grab fetcher — cách lấy dữ liệu & nơi giữ bí mật:**
- Không có API: Playwright mở `merchant.grab.com/finances?page=tx`, bấm "Tải về → Chi tiết tất cả giao dịch", kiểm header + cột "Ngày tạo", tối đa 3 lần (`fetch-grab.mjs:47-87, 359-377`).
- Phiên đăng nhập: `grab-fetcher/data/session.json` (cookie + localStorage + IndexedDB, plaintext) — ghi lại sau mỗi lần đăng nhập (`fetch-grab.mjs:16-32, 215`). Phiên sống < 1 ngày nên **bắt buộc** để `GRAB_USERNAME`/`GRAB_PASSWORD` plaintext trong `grab-fetcher/.env` trên VPS (README). `data/` và `.env` đã gitignore.
- Debug: ảnh PNG + HTML trang Grab (và HAR khi `--debug`) lưu `data/debug/`, tự xoá sau 7 ngày — nhưng chỉ xoá khi tool chạy lại; máy dev hiện còn file debug từ 11-11-2026 (`grab-fetcher/data/debug/`).
- Lịch: `scheduler.mjs` chỉ tải **ngày hôm qua**; chạy bù khi khởi động nếu `last-success.txt` ≠ hôm qua. Nghỉ ≥ 2 ngày thì các ngày trước đó **không tự bù**.

## 5. DB / schema chính

- 140 migration; bảng lõi: `sales_items` (dòng bán hàng, tiền `decimal(14,2)`), `import_batches` (`file_signature`, `parent_batch_key`), `product_groups`, `source_channels`, `programs`/`combo_codes`/`campaigns`/`campaign_voucher_codes`, `vat_rates`, `revenue_reconciliation_checks`, `grab_refunds`, `grab_marketing_programs`, `channel_bank_adjustments`; đo lường: `ingredients`, `recipe_items`, `inventory_periods`, `inventory_movements`, `measurement_cancellations(+items, revisions)`, `measurement_change_sets`, `semi_finished_products`.
- `sales_items` **không có ràng buộc UNIQUE** nào (chỉ index `order_date+branch_code+is_internal`, `import_batch`, `channel`, `order_code`) — chống trùng chỉ ở tầng ứng dụng (`create_sales_items_table.php`, `add_order_code_index...php`).
- Một số bảng tiền dùng `double` (`grab_refunds.amount`, `voucher_support_fee.support_fee`, `revenue_notes.fabi_amount/app_amount`).
- Kiểm tra tổng hợp trên DB local (chỉ COUNT): 0 `order_code` nằm trong >1 batch cùng nguồn (chống trùng theo đơn đang hoạt động); 4.285 dòng `sales_items` có `import_batch` không khớp `import_batches` (GIẢ THUYẾT: dữ liệu legacy/batch con — cần xác minh bằng `PurgeOrphanImportRows`).
- Dấu vết sự cố trùng dòng: `DEV_ZONE/TRACKING DATA/sales_items_duplicate_wave_backup_20260818.csv` (121.036 dòng dữ liệu, 2 bản giống hệt 42 MB) — bản sao lưu dòng bị xoá đợt 18-08-2026; logic chống trùng theo đơn được viết lại 07-09-2026 (`56bb304`).

## 6. Lỗi đã biết

| ID tạm | Mô tả | Mức | Bằng chứng | Issue GH | Trạng thái |
|---|---|---|---|---|---|
| FIN-01 | Insert chunk 1000 dòng lỗi bị **nuốt**: chỉ ghi log, không tăng `failed_rows`, batch vẫn `completed` với số dòng "đã xử lý" sai → mất doanh thu âm thầm | P1 | `backend/app/Services/CleanDataService.php:329-339`; `Jobs/ProcessSalesFileJob.php:175-177, 265` (origin/main giống) | – | Mở |
| FIN-02 | Chống trùng "batch đầu tiên thắng": file FABI xuất lại có đơn đã sửa/huỷ thì dòng mới bị bỏ qua lặng lẽ (đếm vào `skipped`) — số liệu không tự cập nhật | P1 | `CleanDataService.php:344-388` | – | Mở (thiết kế) |
| FIN-03 | Cast `'date'` (không định dạng) còn ở 6 model → JSON ISO UTC lùi 1 ngày (cùng lỗi vừa sửa cho `cancel_date`). Campaign: modal sửa cắt `slice(0,10)` → mỗi lần mở-lưu, `start_date/end_date` **lùi 1 ngày** | P2 | `Models/Campaign.php:17-18`, `PartnerReport.php:17-18`, `RevenueNote.php:15`, `DishSale.php:36`, `ChannelBankAdjustment.php:15`, `GrabMarketingProgram.php:12` (origin/main giống); `BongTraOffice-Website/frontend/src/pages/Finance/Programs/components/CampaignModal.tsx:33-34`; commit `d50fa63` mô tả cơ chế | – | Mở |
| FIN-04 | `/loyalty/cancelled-bills` luôn rỗng: bảng `cancelled_bills` không có luồng ghi | P2 | `Services/Loyalty/LoyaltyExportService.php:494-508`; grep toàn `app/` | Loyalty #68/#69 | Dở dang |
| FIN-05 | grab-fetcher chỉ tải "hôm qua": nghỉ ≥2 ngày thì thiếu dữ liệu không tự bù; thiếu `FINANCE_API_URL` vẫn ghi `last-success` | P2 | `grab-fetcher/src/scheduler.mjs:37-43, 67-70`; `fetch-grab.mjs:73-77` | – | Mở |
| FIN-06 | Chống trùng theo chuỗi `source` thô: `grab`/`grabfood`, `d05`/`fabi`/`ipos` là các nguồn khác nhau với bộ lọc trùng → cùng dữ liệu upload với nhãn khác sẽ nhân đôi | P2 | `Parsers/ParserFactory.php:9-13`; `CleanDataService.php:359-361` | – | Mở |
| FIN-07 | 3/61 unit test hỏng: schema test lệch model (`is_auto_created`), test S2S/Loyalty phụ thuộc `.env` thật | P2 | lệnh `php vendor/bin/phpunit --testsuite Unit` → 2 errors, 1 failure; `tests/Unit/ActivityLogRecorderTest.php:17`, `LoyaltyApiTest.php:429`, `ServiceSignatureTest.php:129` | PR #13 (đóng) | Mở |
| FIN-08 | `phpunit.xml` khai báo testsuite `Feature` nhưng thư mục không tồn tại → chạy `phpunit` không tham số báo lỗi | P3 | `backend/phpunit.xml`; output "Test directory .../tests/Feature not found" | – | Mở |
| FIN-09 | Đo lường còn 30 phát hiện review (MEA-01…30) | P1–P3 | Website issue #168 (0/33 mục đã tick ngày 08-12) | #168 | Mở |
| FIN-10 | VAT tính float từng dòng không làm tròn, DB làm tròn 2 số lẻ → có thể lệch vài đồng so với IPOS làm tròn theo bill | P3 | `CleanDataService.php:390-413` — GIẢ THUYẾT, cần đối chiếu tổng VAT 1 tháng với IPOS | – | Cần xác minh |

## 7. Phát sinh / workaround / nợ kỹ thuật

- TODO/FIXME/HACK trong `app/ routes/ config/ database/ grab-fetcher/src`: **0** (nợ không được đánh dấu — ghi chú nằm trong comment dài).
- 23 lệnh artisan, phần lớn là backfill/seed một lần (`BackfillOfflineGross`, `BackfillSourceCodes`, `SeedMeasurementFromRealExcel`, `XanhSmIposPrice`…) + `backend/seed_remaining.php` ở gốc backend — dấu vết sửa dữ liệu tay, chưa dọn.
- Controller "béo": `PromotionController` 1.660 dòng, `CustomerTrafficController` 939 — SQL phân tích viết trong controller.
- 42 khối `catch (\Throwable|\Exception)` trong `app/` — nhiều chỗ nuốt lỗi "best-effort".
- Phân quyền chi tiết nằm ở Website BFF (`FinanceProxyController::authorizePath`), Finance chỉ lọc chi nhánh → logic quyền phân tán 2 repo.
- Working tree đang ở nhánh `fix/cancel-date-serialize` đã merge (upstream đã xoá), lùi 15 commit; thư mục chưa track `local-dev/` (có `local-dev/run/secrets.env`) và `logs/laravel.log` **không bị gitignore** → dễ commit nhầm bằng `git add -A`.
- `logs/laravel-2026-08-12.log` vẫn tracked (rỗng; lịch sử `075db34` từng có 127 dòng log, đã kiểm: không có chuỗi token/mật khẩu/email).
- PR #35→#36→#37: tính năng "TB tỷ lệ sử dụng theo danh sách loại trừ" merge rồi revert trong cùng ngày 08-12 — quy trình phát hành dev→main chưa có bước kiểm thử.
- `config/s2s.php`: mặc định `legacy` trong code (prod đã `hmac` qua env); key tĩnh cũ còn đường vào cho tới khi làm #140.

## 8. Bảo mật

| Mô tả | Mức | Bằng chứng |
|---|---|---|
| Finance API public (`bo-api-finance.bongtra.vn`) nhưng **không kiểm quyền chức năng** cho phần lớn route ghi (import, xoá batch, VAT, cấu hình, programs, order-corrections…): chỉ cần JWT hợp lệ + lọc chi nhánh. Phòng thủ duy nhất là Website BFF và bí mật SSO | P2 | `routes/api.php` nhóm `auth.sso, branch.scope`; chỉ `SystemLog/SystemMonitor/ActivityLog/Agent/Inventory/DiscrepancyReport` tự kiểm quyền (grep `permissions`) |
| JWT tự viết: token **không có `exp` được chấp nhận vĩnh viễn**; không kiểm `alg`/`iss`/`aud`; cùng 1 secret vừa ký token Website→Finance vừa ký token Finance | P2 | `Services/BongTraOfficeClient.php:125-166`; `AuthController.php:43-57` |
| Header `X-Office-Gate` = HMAC(secret, chuỗi cố định) → giá trị tĩnh vĩnh viễn, không timestamp/nonce; ai có giá trị này (log, proxy) bỏ qua giới hạn chi nhánh | P2 | `Support/BranchScope.php:12-23`; `BongTraOffice-Website/backend/app/Services/FinanceClient.php:65` |
| Mật khẩu Grab Merchant + session cookie plaintext trên VPS (`grab-fetcher/.env`, `data/session.json`); key `X-N8N-Key` tĩnh dùng chung n8n + grab-fetcher | P2 | `grab-fetcher/README.md`, `fetch-grab.mjs:16-32` |
| Mật khẩu DB Finance từng lộ, việc đổi đang hoãn | P2 | Website issue #157 |
| Nonce chống replay lưu Redis `allkeys-lru` 128 MB chung với cache dashboard → có thể bị evict trong cửa sổ skew | P3 | `docker-compose.yml` (redis command), `ServiceSignatureVerifier.php:38` |
| Agent "huấn luyện" ghi thẳng `Model::create/update($payload)` không validate từng trường (chỉ whitelist model + quyền `finance.training`) | P3 | `FinanceAgentService.php:76-99` |
| Điểm tốt: DB/Redis/backend bind `127.0.0.1`; socket-proxy chỉ cho GET + start/stop/restart; so khoá `hash_equals`; LogRedactor che PII (PR #22); test guard chặn xoá DB thật (PR #27) | – | `docker-compose.yml`, `tests/TestCase.php:12-21` |

## 9. Test & chất lượng code

- 14 file test (13 Unit + TestCase), **61 test / 238 assertion**: 58 pass, 2 error, 1 failure (chạy local 08-12-2026, sqlite `:memory:`, không chạm DB).
- Không có test cho đường đi tiền quan trọng nhất: `CleanDataService` (VAT/giảm giá/voucher), `FabiParser`, `GrabCsvParser`, `ProcessSalesFileJob`, chống trùng, đối soát.
- Không có CI chạy test/lint; `laravel/pint` có trong require-dev nhưng không có `pint.json` và không chạy tự động.
- Comment giải thích nghiệp vụ tốt (lý do từng quyết định), nhưng file lớn, SQL thô rải trong controller.

## 10. Deploy / vận hành

- Push `main` → build image GHCR (chỉ khi `backend/**` đổi) → SSH VPS `git reset --hard origin/main` → `docker compose up --wait` → `artisan migrate --force`; lỗi thì quay về tag trước (`.deployed-tag`). Không có bước test trước deploy.
- 8 service: backend, database, redis, queue (default, tries=3), queue-exports, queue-deletes, scheduler, grab-fetcher, docker-socket-proxy.
- Scheduler: prune activity log 00:00, mở kỳ kiểm kê ngày cuối tháng 23:30, warm cache 4 phút/lần, dọn export 03:00, dọn file import lỗi 03:10 (`routes/console.php`). Không có job kiểm "hôm qua đã có dữ liệu D05/Grab chưa".
- Backup: Website gọi `/system/backup` (pg_dump) + `/system/backup/storage`; đích Google Drive đang hết dung lượng (Website issue #158).
- Giám sát import: grab-fetcher ghi `activity_logs` module `grab_fetcher` + Telegram tuỳ chọn; n8n D05 không có cảnh báo phía Finance khi mail không tới.
- Postgres `statement_timeout=60s`; migration nặng phải tự `SET statement_timeout = 0`.

## 11. Đánh giá điểm 1–5

| Tiêu chí | Điểm | Lý do |
|---|---|---|
| Nghiệp vụ | 4 | Bao phủ rộng (4 nguồn, VAT theo ngày, combo/voucher, đối soát, đo lường); còn lỗ hổng cập nhật đơn sửa/huỷ, cancelled-bills dở |
| Kiến trúc | 3 | Tách microservice + BFF rõ, queue tách theo loại; nhưng quyền phân tán, không UNIQUE ở DB, controller béo |
| Bảo mật | 3 | HMAC S2S tốt, bind localhost; JWT tự viết, thiếu kiểm quyền chức năng tại Finance, secret Grab plaintext |
| Chất lượng code | 3 | Comment nghiệp vụ tốt; nuốt lỗi khi insert, float cho tiền, file lớn |
| Test | 2 | 61 unit test, 3 hỏng, không test luồng tiền, không CI |
| Vận hành | 3 | Deploy tự động có rollback; thiếu cảnh báo thiếu dữ liệu ngày, backup Drive đầy |
| **Tổng** | **3,0** | |

## 12. Đề xuất

| Ưu tiên | Việc | Công (ngày-người) |
|---|---|---|
| 1 | FIN-01: insert lỗi → tăng `failed_rows`, batch `failed/partial`, không đánh dấu completed; thêm test | 0,5 |
| 1 | FIN-03: đổi toàn bộ cast `'date'` → `'date:Y-m-d'` (6 model), kiểm Campaign đã bị lùi ngày chưa (so log activity) | 0,5 |
| 1 | Job kiểm tra hằng sáng 09:30: mỗi chi nhánh × nguồn (D05, Grab) đã có dữ liệu hôm qua chưa → cảnh báo Telegram/Office; grab-fetcher bù mọi ngày thiếu từ `last-success` | 1,5 |
| 2 | FIN-02: chế độ "nhập lại thay thế" theo ngày + chi nhánh (xoá dòng cũ của đơn rồi ghi mới, có log), thay cho "batch đầu thắng" | 2–3 |
| 2 | Chuẩn hoá `source` (`grabfood→grab`, `fabi/ipos→d05`) trước khi lưu batch (FIN-06) | 0,5 |
| 2 | Kiểm quyền chức năng ngay tại Finance (middleware theo prefix route + slug quyền), bắt buộc `exp`, kiểm `iss/aud`; thay `X-Office-Gate` tĩnh bằng HMAC có timestamp | 2 |
| 2 | Test cho `CleanDataService`/parsers bằng file mẫu ẩn danh + bật CI (phpunit + pint) trên PR; sửa 3 test hỏng, bỏ testsuite Feature rỗng | 3 |
| 3 | Hoàn thiện hoặc gỡ `/loyalty/cancelled-bills` (FIN-04) — cần nguồn huỷ từ FABI | 1–2 |
| 3 | Gitignore `local-dev/`, `logs/*.log`; xoá bản CSV trùng ở `DEV_ZONE/TRACKING DATA`; đưa mật khẩu Grab vào kho secret | 0,5 |
| 3 | Tách SQL phân tích khỏi `PromotionController`/`CustomerTrafficController` vào service | 3–5 |
