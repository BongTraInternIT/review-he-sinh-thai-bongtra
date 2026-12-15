# 11 — Kỹ thuật, tích hợp, phân quyền (cho người maintain)

## Mục lục

1. [Kiến trúc và repo](#1-kiến-trúc-và-repo)
2. [Bản đồ code](#2-bản-đồ-code)
3. [Bảng dữ liệu (ngoài Đo lường)](#3-bảng-dữ-liệu-ngoài-đo-lường)
4. [API và cơ chế xác thực](#4-api-và-cơ-chế-xác-thực)
5. [Tích hợp với hệ thống khác](#5-tích-hợp-với-hệ-thống-khác)
6. [Container, queue, lịch chạy](#6-container-queue-lịch-chạy)
7. [Lệnh artisan](#7-lệnh-artisan)
8. [Cache](#8-cache)
9. [Phân quyền (RBAC)](#9-phân-quyền-rbac)
10. [Môi trường local, test, deploy](#10-môi-trường-local-test-deploy)
11. [Nhật ký, giám sát, sao lưu](#11-nhật-ký-giám-sát-sao-lưu)
12. [Bảo mật dữ liệu](#12-bảo-mật-dữ-liệu)

---

## 1. Kiến trúc và repo

| | |
|---|---|
| Backend | `BongTraOffice-Finance/backend` — Laravel 12, PHP, PostgreSQL 16 (`bongtra_finance`), Redis 7 (cache + queue) |
| Frontend | `BongTraOffice-Website/frontend/src/pages/Finance/` — React, gọi `/finance-api` qua `services/financeApi.ts` |
| Proxy | `BongTraOffice-Website/backend/app/Http/Controllers/Api/FinanceProxyController.php` (+ `PageAccessService`, `config/page_permissions.php`) |
| Grab tự động | `BongTraOffice-Finance/grab-fetcher` (Node + Playwright) |
| Thư viện | SimpleXLSX, PhpSpreadsheet (Excel), Gemini (AI) |
| Knowledge base | `BongTraOffice-Website/prompts/FEATURES/finance.md` (changelog rất chi tiết — đọc trước khi sửa một tính năng), `technical_docs/service-Finance/` |

## 2. Bản đồ code

```
backend/app/
├── Http/Controllers/Api/
│   ├── DashboardController         tổng quan, xu hướng, doanh thu lập lương, target, cấu hình nguồn
│   ├── SalesReportController       báo cáo bán hàng, combo, upsell, target nhóm SP
│   ├── KpiController               thẻ KPI, so sánh
│   ├── CustomerTrafficController   lưu lượng khách; TrafficComboConfigController
│   ├── PromotionController         ma trận nguồn × KM, voucher audit, drilldown hoá đơn
│   ├── SalesDataController         dữ liệu thô, point-check, voucher-codes-used
│   ├── RevenueReconciliationController  đối soát theo PTTT
│   ├── ImportController / ItemImportController / SalesExportController
│   ├── ProgramController / CampaignController
│   ├── RevenueNoteController / GrabRefundController / MarketingFeeController
│   ├── OrderCorrectionController / DiscrepancyReportController / PartnerReportController (cũ)
│   ├── ConfigController / VatRateController
│   ├── EmployeeDrinkOrderController   đơn nội bộ từ Office
│   ├── SplhController / LoyaltyApiController / SystemBackupController
│   ├── AiInsightController / AgentController
│   └── AuthController / ActivityLogController / SystemLogController / SystemMonitorController
├── Services/
│   ├── Parsers/  FabiParser, GrabCsvParser, ShopeeFoodParser, XanhSmParser, KiotVietStockParser, ParserFactory
│   ├── CleanDataService       ⭐ tính tiền từng dòng
│   ├── D05AppOrderService     tiền Shopee/XanhSM từ D05
│   ├── OrderAllocationService nối/phân bổ đơn app ↔ FABI
│   ├── DishSalesProjector     dựng dish_sales
│   ├── SalesAnalyticsService  ⭐ tổng hợp doanh thu, lập lương, kênh app
│   ├── KpiCalculator, PlatformMetrics, DiscountAttributionService, ProgramInferenceService
│   ├── SupportVoucherMatcher (vé xe), InternalProgramSync (cờ nội bộ), TrafficComboService
│   ├── EmployeeDrinkOrderService, TestCupIngredientService
│   ├── SalesDataPointCheckService, SplhRevenueService, Loyalty/LoyaltyExportService
│   ├── BongTraOfficeClient (gọi Office), FinanceAgentService (AI), ActivityLogRecorder
│   └── Measurement*  (ngoài phạm vi)
├── Support/  FilterHelper ⭐, BranchScope, BranchPermissionGuard, BranchOrderResolver,
│             InternalVoucherMatcher, PlatformOrderRef, OrderCodeSearch, ProductGroupResolver, LogRedactor…
├── Jobs/     ProcessSalesFileJob, DeleteImportBatchJob, ProcessItemImportJob, ProcessSalesExportJob,
│             ProcessInvoiceDrilldownExportJob, ProcessComboInvoiceExportJob, ProcessTrafficInvoiceExportJob,
│             SyncInternalProgramFlagsJob, NotifySplhRevenueChangedJob, ProcessPartnerReportJob (cũ)
└── Console/Commands/  (mục 7)
```

## 3. Bảng dữ liệu (ngoài Đo lường)

| Nhóm | Bảng |
|---|---|
| Sự thật | `sales_items`, `dish_sales`, `import_batches`, `sales_item_test_ingredients` |
| Cấu hình | `source_channels`, `payment_method_mappings`, `product_groups`, `product_group_visibilities`, `branch_name_mappings`, `channel_partner_stores`, `vat_rates`, `branch_targets`, `branch_order_settings`, `payroll_source_configs`, `upsell_formulas`, `traffic_combo_configs`, `traffic_combo_components` |
| Khuyến mãi | `programs`, `program_voucher_codes`, `program_conditions`, `combo_codes`, `campaigns`, `campaign_voucher_codes` |
| Điều chỉnh | `revenue_notes` (+media), `grab_refunds`, `grab_marketing_programs`, `shopee_marketing_fees`, `order_correction_logs`, `discrepancy_reports` (+media), `revenue_reconciliation_checks`, `revenue_store_reports` |
| Cũ | `partner_reports`, `channel_financial_metrics`, `channel_bank_adjustments` |
| Hệ thống | `item_import_batches`, `item_import_logs`, `export_batches`, `activity_logs`, `agent_sessions`, `users` |

Xem cấu trúc bằng migration trong `backend/database/migrations/`. ⚠️ Không in dữ liệu dòng từ DB bản sao production (dữ liệu tài chính và thông tin khách) — chỉ đếm/tổng/schema.

## 4. API và cơ chế xác thực

| Nhóm route | Middleware | Ai gọi |
|---|---|---|
| `/auth/sso-verify` | — | Office đổi SSO token lấy JWT |
| Phần lớn API | `auth.sso` + `branch.scope` | Office proxy thay người dùng (kèm `auth_user`) |
| `/system/backup`, `/system/backup/storage`, `/splh/*` | `s2s:office` (chữ ký HMAC, issue #91) | Office server |
| `/automation/imports/*` | `n8n.key` (header `X-N8N-Key`) | n8n, grab-fetcher |
| `/loyalty/*` | `loyalty.key` + giới hạn 60 req/phút | Loyalty |
| `/ai/*` | + `throttle:ai` | |

Quy ước response: `{ success, data, message }`. Khoảng 170+ route, xem `backend/routes/api.php`.

## 5. Tích hợp với hệ thống khác

| Tích hợp | Chiều | Chi tiết |
|---|---|---|
| Chi nhánh | Finance → Office | `GET /api/webhook/finance/branches` (key dịch vụ), cache 1 giờ, không cache kết quả rỗng |
| Nhóm món mới | Finance → Office | webhook `import-pending-groups` → thông báo người có `finance_analyst.notify` |
| SPLH | hai chiều | Finance báo `splh-revenue-changed` (debounce 30 giây, best-effort); Office gọi `/splh/revenue`, `/splh/branches`, `/splh/invoices`; Office tự rebuild 45 ngày lúc 03:15 |
| eVoucher | Office → Finance | `evouchers:sync-usage` 15 phút, `POST /sales-items/voucher-codes-used` |
| Đơn nhân viên | Office → Finance | `/employee-drink-orders*`, `/order-corrections/{id}` (gate) |
| Loyalty | Loyalty → Finance | `/loyalty/branches`, `/sales-days`, `/bills`, `/bills/lines`, `/source-channels` (issue #68, #69) — cấp hoá đơn bán hàng cho tích điểm |
| n8n | n8n → Finance | `/automation/imports/d05` |
| grab-fetcher | → Finance | `/automation/imports/grabfood`, `/grabfood/log`, `/batches/{id}` |
| Backup | Office → Finance | `pg_dump` trả file |
| Gemini | Finance → Google | AI insight/agent |

## 6. Container, queue, lịch chạy

| Container | Việc | Ghi chú |
|---|---|---|
| `bongtraoffice-finance_backend` | API (php-fpm + nginx) | |
| `_database` | Postgres 16 | |
| `_redis` | cache + queue, 128 MB LRU | |
| `_queue` | queue mặc định: import file | `--tries=3 --timeout=3600` |
| `_queue_exports` | xuất Excel lớn | `--tries=1`, RAM lớn |
| `_queue_deletes` | xoá batch theo khối | `--tries=1` |
| `_scheduler` | `schedule:work` | |
| `_grab-fetcher` | tải file Grab 08:15 | Playwright |
| `_docker-socket-proxy` | cho trang giám sát Docker | |

Backend và các queue **phải dùng chung volume storage** (file upload ở `storage/app/imports`).

| Lịch (giờ VN) | Lệnh |
|---|---|
| 00:00 | `activity-logs:prune` (giữ 30 ngày) |
| mỗi 4 phút | `finance:warm-cache` |
| 03:00 | `export-batches:cleanup` (file export > 7 ngày) |
| 03:10 | `imports:prune-failed` (file batch lỗi > 3 ngày) |
| 23:30 ngày cuối tháng | `measurement:auto-open-periods` (Đo lường) |
| 08:15 | grab-fetcher (không phải Laravel scheduler) |
| ❓ buổi sáng | n8n D05 (ngoài repo) |

## 7. Lệnh artisan

Chạy: `docker exec bongtraoffice-finance_backend php artisan <lệnh>`. Lệnh ghi dữ liệu luôn **chạy thử trước**, thêm `--commit` khi chắc chắn, sau đó `cache:clear`. **Trên production, lệnh ghi do người phụ trách chạy.**

| Lệnh | Mục đích |
|---|---|
| `sales:recalc-net-revenue {--commit}` | Tính lại `net_revenue` = gross − \|discount\| − vat |
| `sales:backfill-offline-gross [--from --to] [--commit]` | Tính lại Gross/NET dòng FABI offline/nội bộ theo "Thành tiền"; bỏ qua đơn sửa tay; khoá tháng 2026-06 |
| `sales:backfill-source-codes` | Bổ sung `source_code` cho dữ liệu cũ |
| `sales:sync-internal-flags [mã…]` | Đồng bộ cờ nội bộ theo `programs` |
| `sales:auto-link-platform-orders --start= --end= [--branch=] [--commit] [--reset]` | Nối lại đơn app ↔ FABI |
| `sales:xanhsm-ipos-price [--start --end] [--commit]` | Đưa giá XanhSM về giá IPOS |
| `sales:purge-orphan-rows [--commit]` | Dọn dòng của batch đã xoá |
| `grab:backfill-marketing-datetime {files*} [--commit]` | Bổ sung giờ cho dòng quảng cáo Grab |
| `promotions:unconfigured [--month=] [--branch=]` | Liệt kê mã có giảm giá nhưng chưa có luật |
| `measurement:rebuild-dish-sales {--all\|--month=\|--branch=} [--sync-flags]` | Dựng lại `dish_sales` |
| `finance:warm-cache`, `export-batches:cleanup`, `imports:prune-failed`, `activity-logs:prune` | Bảo trì (đã lên lịch) |
| `app:import-legacy-sales` | Nhập dữ liệu hệ thống cũ (dùng một lần) |

Lệnh nhắc trong tài liệu cũ nhưng **không còn**: `sales:backfill-ipos-vat`, `sales:backfill-platform-refs`.

## 8. Cache

| Lớp | Cơ chế |
|---|---|
| Finance | `Cache::remember` (khoá `finance:*`, `report.*`, `promotions.*`…), TTL ~5 phút (upsell 30 phút); `SalesAnalyticsService::clearDashboardCache()` gọi ở mọi luồng ghi; warm-cache 4 phút. Khoá có số phiên bản (VD `report.upsell.v4`) — đổi công thức thì tăng phiên bản |
| Office proxy | Redis tag `finance:dashboard|analytics|reports|config|user:{id}`; dashboard/report 5 phút, config 10 phút, branches 1 giờ; tự xoá khi ghi qua proxy |
| Trình duyệt | `sessionStorage` stale-while-revalidate |

Ghi dữ liệu bằng lệnh/SQL ngoài API → **phải** `cache:clear`.

## 9. Phân quyền (RBAC)

Quyền quản lý ở **Office** (`/roles`), khai báo trong `BongTraOffice-Website/backend/config/page_permissions.php`. Mỗi trang có quyền **Xem** (view) và **Dùng** (use), cùng danh sách `finance_paths` mà trang được gọi qua proxy.

| Trang (khoá) | Route | Path Finance được phép |
|---|---|---|
| `fin_sales_overview` | `/finance/sales-analysis` | `dashboard/*`, `analytics/promotions*`, `grab-refunds*`, `marketing-fees*`, `revenue-notes*`, `kpi/*`, `order-corrections*`, `partner-reports*` |
| `fin_payroll_revenue` | `/finance/payroll-revenue` | `dashboard/payroll-revenue*`, upsell, target nhóm SP |
| `fin_sales_report` | `/finance/sales-report` | `reports/sales*` |
| `fin_customer_traffic` | `/finance/customer-traffic` | `analytics/traffic*` |
| `fin_sales_data` | `/finance/sales-data` | `sales-items*`, `revenue-reconciliation*` |
| `fin_import` | `/finance/import` | `imports*`, `exports*` |
| `fin_programs` | `/finance/programs` | `programs*`, `promotions*`, `campaigns*` |
| `fin_report_config` | `/finance/config` | `config*`, `branch-order*`, `vat-rates*`, `items/import*`, `source-channels*`, `payment-method-mappings*`, `product-groups*` |
| `fin_internal_perks` | `/finance/internal-perks` | (`internal_perk.view` / `.manage`) |

Quyền đặc biệt:
- **`finance.view_all`**: xem mọi chi nhánh. Không có → chỉ chi nhánh làm việc + chi nhánh quản lý (Finance tự giới hạn qua `BranchScope` / middleware `branch.scope`).
- **`finance_analyst.payroll_revenue`** / **`payroll_detail`** / **`payroll_revenue.config`** / **`payroll_revenue.upsell_config`**: chương 05.
- **`finance_analyst.notify`**: nhận thông báo batch có món mới.
- Quyền cũ `finance_analyst.view|view_all|manage|tracking|config|programs` vẫn được hiểu (legacy).
- Ghi qua proxy chỉ được phép khi path khớp `finance_write_permissions` của slug tương ứng (`PageAccessService::canFinancePath`).
- Xem nhật ký Finance: Admin hoặc `system.config`.

## 10. Môi trường local, test, deploy

- **Local**: `local-dev/up.sh` (khởi động toàn bộ), `local-dev/status.sh`, `local-dev/import-prod-db.sh` (nạp bản sao DB prod từ `DB_BACKUP/`). Finance API `localhost:8020`, Postgres `127.0.0.1:5443`. Xem `local-dev/README.md`.
- **Test**: `backend/tests/Unit` (VatRate, PlatformOrderRef, TrafficComboService, PointCheck, LoyaltyApi, chữ ký S2S…). Độ phủ phần tính tiền còn mỏng — khi sửa công thức, đối chiếu bằng dữ liệu thật một tháng (cách các changelog đã làm) và cân nhắc thêm unit test.
- **Deploy**: GitHub Actions `.github/workflows/main.yml` — **push vào `main` = tự deploy production** (build image GHCR `bongtraoffice-finance-backend`, SSH VPS-2, `migrate --force`, rollback qua `.deployed-tag`). Làm việc trên nhánh từ `dev`, PR vào `dev`, rồi `dev` → `main` khi được duyệt.
- **Thứ tự deploy liên service**: thay đổi hợp đồng API giữa Office và Finance → deploy **Finance trước**, Office sau, mobile OTA cuối.

## 11. Nhật ký, giám sát, sao lưu

- `activity_logs`: tự ghi tạo/sửa/xoá model (người, hành động, trước/sau), xem qua Office; giữ 30 ngày.
- `/system/logs` (+summary): đọc `laravel.log` có che dữ liệu nhạy cảm (`LogRedactor`).
- `/system/stats`, `/system/docker`: tình trạng máy và container (qua docker-socket-proxy), có thao tác start/stop.
- Backup: Office gọi `/system/backup` để lấy `pg_dump`; bản sao prod gần nhất trong `DB_BACKUP/prod-YYYY-MM-DD/service-Finance`.

## 12. Bảo mật dữ liệu

- `sales_items.customer_name`, `customer_phone` là **thông tin cá nhân khách**. API/xuất file mới **không** `select('*')`; dùng danh sách cột (mẫu: `SalesDataController::index()` `makeHidden`, `SalesExportController::bySource()`). Finance chỉ trả khi `include_customer_data=true` và Office chỉ gọi từ trang có quyền `fin_sales_data`.
- Dữ liệu doanh thu là dữ liệu kinh doanh nhạy cảm: không chép ra ngoài, không dán vào công cụ AI bên ngoài khi chưa được phép.
- Key: `N8N_IMPORT_KEY`, key Loyalty, bí mật S2S, `GEMINI_API_KEY`, tài khoản Grab (grab-fetcher `.env`) — không commit, không in ra log.
