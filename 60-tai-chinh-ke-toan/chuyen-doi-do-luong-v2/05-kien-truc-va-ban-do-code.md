# 5. Kiến trúc và bản đồ code

Chương này để bạn **tìm đúng file trong 30 giây**. Đường dẫn tính từ gốc của từng repo.

## 5.1. Một request đi qua những đâu

### Từ web (kế toán, SM)

```
Trình duyệt  /finance/measurement?tab=inventory
  │  financeApi.post("/measurement/periods/42/movements", …)
  ▼
Office backend   POST /api/finance-api/measurement/periods/42/movements
  │  FinanceProxyController::forward()
  │    └─ authorizePath() → PageAccessService::canFinancePath(user, path, method)
  │         path có khớp `finance_paths` của tab user được phép không? GET cần quyền "view", ghi cần "use"
  │  FinanceClient::forward()  (gắn JWT Finance, đổi từ SSO token; ký riêng cho từng account)
  ▼
Finance backend  POST /api/measurement/periods/42/movements
  │  middleware auth.sso   → xác thực JWT
  │  middleware branch.scope (ScopeBranchAccess) → {period} có thuộc chi nhánh user được xem không? Không thì 403
  │  InventoryController::storeMovement()
  │    └─ authorizeBranchWrite() → kiểm quyền ghi theo chi nhánh lần nữa
  ▼
inventory_movements.save()  →  InventoryMovement::recalculate()  →  DB
```

### Từ app hoặc phiếu huỷ (thu ngân, SM): qua "gate"

```
App  POST /api/measurement-mobile/periods/42/movements
  ▼
Office  MeasurementMobileGateController
  │  MeasurementMobileAccessService: có quyền measurement_mobile.co_count? là SM (shift.manage) của CN của kỳ 42?
  │  FinanceClient::forward(..., ['gate' => true])   →  thêm header X-Office-Gate
  ▼
Finance  ScopeBranchAccess thấy X-Office-Gate  →  BỎ QUA kiểm phạm vi chi nhánh (Office đã kiểm theo ca)
```

**Vì sao cần gate?** Thu ngân không có "phạm vi chi nhánh" trong Tài chính. Quyền của họ đến từ **ca làm hôm nay**, mà Finance thì không biết gì về ca. Nên Office kiểm ca rồi báo cho Finance "đã kiểm rồi, cho qua".

Lập/sửa/xoá phiếu huỷ trên **web** cũng đi qua gate: Office đăng ký `POST|PUT|DELETE finance-api/measurement/cancellations…` → `MeasurementCancellationGateController` **trước** route catch-all `finance-api/{path}`. Thêm route gate mới thì phải đặt **trên** catch-all.

> ⚠️ `X-Office-Gate` hiện là `hash_hmac('sha256', 'measurement-gate', sso_secret)`, một giá trị **tĩnh**: ai biết nó thì vượt được phạm vi chi nhánh (MEA-05 / BUG-079). Đừng nhân rộng cách này sang module khác.

## 5.2. Repo Finance (`BongTraOffice-Finance/backend`)

### Tính toán (đọc theo thứ tự này)

| File | Làm gì |
|---|---|
| `app/Services/MeasurementCalculationService.php` | **Trái tim.** `theoreticalUsage()`, `usageStatus()`, `compare()`, `poolSubstituteGroups()`, `closeAndSnapshot()`, `reopenPeriod()`. Docblock đầu class còn nói "chia `package_weight_g`": **đã cũ**, code thật dùng `recipeGramsPerUnit()` |
| `app/Models/InventoryMovement.php` | `recalculate()`: tồn đầu/cuối và Thực SD |
| `app/Models/Ingredient.php` | 3 hàm quy đổi: `gramsPerInventoryUnit`, `looseGramsPerUnit`, `recipeGramsPerUnit` |
| `app/Models/InventoryPeriod.php` | `dataWindow()`, `coveringDate()`, `carryForwardOpeningBalancesFrom()`, `latestPopulated()` |
| `app/Services/MeasurementWasteCalculator.php` | Phiếu huỷ → `waste_qty` |
| `app/Models/SemiFinishedProduct.php` | `expand()`: bung BTP |
| `app/Services/DishSalesProjector.php` | `sales_items` → `dish_sales`, cờ `staff_recipe`, mức ngọt |

### Phiên bản, duyệt thay đổi, giá

| File | Làm gì |
|---|---|
| `app/Services/RecipeVersionService.php` | Tách / ghi đè phiên bản công thức, chặn ngày rơi vào kỳ đã chốt |
| `app/Services/IngredientConversionVersions.php` | `forDate()`, `setVersion()` cho tham chiếu lẻ / tỷ lệ quy đổi; tính lại các kỳ mở |
| `app/Services/MeasurementWorkbookParser.php` | Đọc file "ĐO LƯỜNG MM_YYYY.xlsx" của kế toán |
| `app/Services/MeasurementChangeSetService.php` | Lập / áp bộ thay đổi chờ duyệt; cảnh báo "món chưa có công thức"; checklist chốt kỳ |
| `app/Services/MeasurementPriceResolver.php`, `app/Support/MeasurementPriceVisibility.php` | Chọn đơn giá; ẩn/hiện giá theo quyền |
| `app/Services/Parsers/KiotVietStockParser.php`, `IngredientKiotvietCodes.php` | Đọc file KiotViet (.xls BIFF8), khớp mã/tên |
| `app/Services/MeasurementCancellationService.php`, `MeasurementCancellationRelinker.php`, `MeasurementCancelReasonStats.php` | Lập/sửa phiếu huỷ + revision; tự liên kết dòng huỷ mồ côi; thống kê lý do |
| `app/Services/MeasurementMovementLogger.php` | Log mọi lần sửa ô XNT |
| `app/Services/InventorySheetService.php`, `SemiFinishedCountService.php` | Dữ liệu phiếu kiểm kê / màn đồng kiểm; tồn BTP |
| `app/Services/TestCupIngredientService.php`, `ConfigIngredientSync.php` | Ly test; hàng bán thẳng |
| `app/Observers/MeasurementCancellationItemObserver.php` | Dòng huỷ đổi → tính lại Huỷ của kỳ |
| `app/Http/Middleware/ScopeBranchAccess.php`, `app/Support/BranchScope.php` | Kiểm phạm vi chi nhánh; nhận diện `X-Office-Gate` |

### Controller (`app/Http/Controllers/Api/`)

| Controller | Phụ trách |
|---|---|
| `InventoryController` (787 dòng) | Kỳ (tạo/sửa/xoá/chốt/mở lại/xác nhận), XNT (ô, import Excel, import KiotViet, export), BTP tồn, phiếu kiểm kê, log |
| `MeasurementReportController` | `compare` (cache 30 giây), `compare-all-branches` (nguồn của tab Tổng quan), `settings` (ngưỡng), drilldown hoá đơn, mức ngọt chưa xác định, thống kê lý do. `overview` là endpoint chết |
| `RecipeController` | Công thức, bảng mức ngọt, lịch sử phiên bản, import/export, SL bán theo chi nhánh |
| `MeasurementChangeSetController` | Bộ thay đổi chờ duyệt, cảnh báo, bỏ qua món, checklist chốt |
| `ConfigController` (dùng chung) | CRUD `measurement/ingredients` (+ import/export, sync-config) |
| `SemiFinishedProductController`, `MeasurementCancellationController`, `MeasurementCancelReasonController`, `KiotvietCodeController` | Như tên |

Toàn bộ route ở `routes/api.php`, khoảng **dòng 286–364**, prefix `/measurement`. Route export/import phải khai **trước** `apiResource`, nếu không route model binding `{ingredient}` sẽ "nuốt" mất.

### Lệnh artisan

| Lệnh | Dùng khi |
|---|---|
| `measurement:auto-open-periods` | Tự chạy 23:30 ngày cuối tháng. Chạy tay nếu lịch bị lỡ |
| `measurement:rebuild-dish-sales --month=YYYY-MM [--branch=] [--sync-flags] [--dry-run]` | Đổi quy tắc chiếu bán hàng, hoặc `dish_sales` lệch `sales_items` |
| `measurement:sync-config-ingredients` | Tạo nguyên liệu cho hàng bán thẳng |
| `measurement:seed-semi-finished [--dry-run]` | Tạo BTP mặc định |
| `measurement:collapse-sweetness-recipes [--dry-run]` | Dọn công thức tách theo mức ngọt về món gốc + bảng mức ngọt |
| `measurement:reconcile-excel --path=…` | Đối soát số module với file ĐO LƯỜNG của kế toán |
| `measurement:seed-real-excel`, `measurement:seed-snapshot`, `measurement:export-snapshot` | Nạp dữ liệu lịch sử. **Cẩn thận** trên prod |

### Test

Chỉ có 5 file unit test: `tests/Unit/Measurement{Conversion,Versioning,CancellationDate,CancellationEdit,BranchScope}Test.php`. Lần review 09-12 chạy được 23 test, xanh. Chưa có test API, test tích hợp hay E2E (MEA-28).

```bash
cd BongTraOffice-Finance/backend
php vendor/bin/phpunit tests/Unit/MeasurementConversionTest.php   # hoặc --filter Measurement
```

## 5.3. Repo Office (`BongTraOffice-Website`)

### Backend (cổng gác)

| File | Làm gì |
|---|---|
| `backend/routes/api.php` (dòng ~207–278, 376) | Route gate huỷ, `measurement-mobile/*`, ảnh, in phiếu; catch-all `finance-api/{path}` |
| `backend/app/Http/Controllers/Api/FinanceProxyController.php` | Proxy chung sang Finance, kiểm path theo tab |
| `backend/app/Services/PageAccessService.php` + `backend/config/page_permissions.php` | Tab nào được gọi path Finance nào |
| `backend/app/Services/FinanceClient.php` | Gọi Finance (JWT, header gate, circuit breaker). Measurement **không** bị Office cache |
| `backend/app/Http/Controllers/Api/MeasurementCancellationGateController.php` | Gate lập/sửa/xoá phiếu huỷ từ web |
| `backend/app/Http/Controllers/Api/MeasurementMobileGateController.php` | Mọi API của app: catalog, phiếu huỷ, đồng kiểm, xác nhận, log, in phiếu |
| `backend/app/Services/MeasurementMobileAccessService.php` | **Luật ai được làm gì**: ca thu ngân, SM, 60 ngày gần đây |
| `backend/app/Http/Controllers/Api/MeasurementPhotoController.php`, `Services/MeasurementPhotoService.php` | Ảnh đồng kiểm / ảnh phiếu huỷ (lưu **ở Office**, bảng `measurement_photos`, trỏ tới id của Finance) |
| `backend/resources/views/measurement/inventory_sheet_pdf.blade.php` | PDF phiếu kiểm kê |

### Web (`frontend/src/pages/Finance/Measurement/`)

`index.tsx` render 7 tab theo `?tab=`:

| `?tab=` | Thư mục | Page key (quyền) | Hook chính |
|---|---|---|---|
| `overview` | `Overview/` | `fin_meas_overview` | `useOverviewSummary` |
| `ingredients` | `Ingredients/` + `SemiFinished/` | `fin_meas_ingredients` | `useIngredients`, `useSemiFinished` |
| `recipes` | `Recipes/` (`isInternal=false`) | `fin_meas_recipes` | `useRecipes` |
| `recipes-internal` | `Recipes/` (`isInternal`) | `fin_meas_recipes_internal` | `useRecipes` |
| `cancellations` | `Cancellations/` | `fin_meas_cancellations` | `useCancellations`, `useCancellationForm` |
| `inventory` | `Inventory/` | `fin_meas_inventory` | `useInventory` (421 dòng, có race đổi kỳ MEA-24) |
| `compare` | `Compare/` | `fin_meas_compare` | `useCompare` |

Dùng chung: `components/` (chọn chi nhánh/kỳ, bảng nhiều chi nhánh, drilldown hoá đơn, duyệt thay đổi, ngưỡng…), `hooks/`, `context/MeasurementAccessContext.tsx` (tab hiện tại có quyền "use" không).

### App (`mobile/screens/Measurement/`)

| Màn | File | Route trong `RootNavigator.tsx` |
|---|---|---|
| Kiểm kê hàng (hub) | `screens/InventoryHubScreen.tsx` | `MeasurementHub` |
| Báo / sửa phiếu huỷ | `screens/CancellationCreateScreen.tsx` | |
| Lịch sử phiếu huỷ | `screens/CancellationHistoryScreen.tsx` | |
| Đồng kiểm kho | `screens/CoCountScreen.tsx` | `MeasurementCoCount` |
| Lịch sử đồng kiểm, ảnh, phiếu kiểm kê | `CoCountLogsScreen`, `PeriodPhotosScreen`, `InventorySheetScreen` | |
| Thẻ nhắc việc trên Lịch | `mobile/screens/Attendance/components/MeasurementTaskCards.tsx` | |

API của app: `services/measurementMobile.ts`, toàn bộ gọi `/measurement-mobile/*` và `/measurement-photos*` của Office. Đổi code JS của app thì phát hành bằng **OTA**; đổi code Office backend thì **không cần OTA**.

## 5.4. Phân quyền: bảng tra

**Tên slug cũ dễ gây nhầm:** quyền tab không khớp tên tab.

| Tab | Page key | Ai mặc định được vào (`access_permissions`) | Slug cũ hiện ở cột phụ trên trang /roles |
|---|---|---|---|
| Tổng quan | `fin_meas_overview` | `finance_measurement.manage` | `finance_measurement.view/view_all/manage` |
| Tham chiếu quy đổi | `fin_meas_ingredients` | `finance_measurement.manage` | `finance_measurement.programs` (!) |
| Định lượng bán / NV uống | `fin_meas_recipes(_internal)` | `finance_measurement.manage` | — |
| Hủy | `fin_meas_cancellations` | `.manage` **hoặc `shift.manage`**, + thu ngân có ca hôm nay (chỉ xem) | — |
| XNT | `fin_meas_inventory` | `.manage` **hoặc `shift.manage`**, + thu ngân hôm nay (xem) | `finance_measurement.tracking` (!) |
| So sánh | `fin_meas_compare` | `.manage` **hoặc `shift.manage`**, + thu ngân hôm nay (xem) | `finance_measurement.config` (!) |
| App › Kiểm kê hàng | `m_inventory` | — | `measurement_mobile.cancel`, `measurement_mobile.co_count` |

Mỗi page có hai mức: `view` (đọc) và `use` (ghi). Mức "use" của tab XNT là thứ khiến SM thấy nút Chốt kỳ (MEA-01).

Thêm endpoint Finance mới cho một tab thì phải thêm path vào `finance_paths` của tab đó trong `page_permissions.php`. Nếu không, proxy trả 403 dù Finance có route. GET dùng chung nhiều tab thì đặt ở `finance_shared_reads`.

## 5.5. Bảng dữ liệu (DB Finance)

```
ingredients ──< ingredient_conversion_versions        (quy đổi theo ngày)
     │    └──< ingredient_kiotviet_codes              (mã KiotViet; ingredient_id NULL = bỏ qua)
     │
     ├──< recipe_items             (product_code, is_internal, effective_from/to)
     ├──< recipe_sweetness_dosages (source_product_code "TS01-70N", is_internal, effective_*)
     ├──< semi_finished_components >── semi_finished_products
     │
     ├──< inventory_movements >── inventory_periods ──< measurement_period_snapshots
     │         (unique period+ingredient)    │       ──< inventory_semi_finished_counts
     │                                       └──< measurement_movement_logs
     │
     └──< measurement_cancellation_items >── measurement_cancellations ──< measurement_cancellation_revisions
                    └── measurement_cancel_reasons

dish_sales  (chiếu từ sales_items)     sales_item_test_ingredients (ly test)
measurement_settings (ngưỡng %, ignored_product_codes)
measurement_change_sets ──< measurement_change_items (thay đổi chờ duyệt từ file kế toán)
```

**Ràng buộc DB còn thiếu** (đừng giả định là có): không có unique / exclusion chống **kỳ chồng lấn** (MEA-18, MEA-R01/R02); không có unique chống **phiếu huỷ trùng** khi retry (không có idempotency key).

DB **Office** chỉ giữ: `measurement_photos`, quyền, ca làm, chi nhánh của nhân viên.

## 5.6. Cache: vì sao "sửa xong mà số chưa đổi"

| Ở đâu | Key | TTL | Hệ quả |
|---|---|---|---|
| Finance `compare` (cả `compare-all-branches`, dùng cho Tổng quan và các bảng Tổng hợp) | `finance:measurement:compare:{periodId}` | 30 giây | Sửa ô XNT xong, cột Tỷ lệ có thể trễ tới 30 giây (MEA-12) |
| Finance `overview` | `finance:measurement:overview:{md5}` | 180 giây | Endpoint chết (MEA-29), web không gọi nữa |
| Office proxy | — | không cache measurement | |

Khi debug ở local mà thấy số "không đổi", hãy chờ hết TTL hoặc xoá cache Finance trước khi nghi code.

## 5.7. Ngày đầu tiên tiếp quản

1. Chạy hệ thống ở local theo `local-dev/README.md` (web `http://localhost:2016`, Finance `:8020`). DB local là **bản sao prod**: chỉ xem số đếm / tổng hợp, **không in dữ liệu dòng** của Finance ra log, chat hay tài liệu.
2. Mở `/finance/measurement`, đi qua 7 tab theo đúng câu chuyện ở [chương 1](01-mot-thang-cua-hop-vai.md).
3. Chạy 5 file test Measurement ở Finance.
4. Đọc `MeasurementCalculationService.php` từ trên xuống, đối chiếu với chương 3.
5. Đọc issue #168 (MEA-01…30) và [chương 7](07-bay-va-loi-da-biet.md) trước khi sửa bất kỳ chỗ nào.

---

### Tự kiểm tra

1. Bạn thêm endpoint `GET measurement/periods/{id}/readiness` ở Finance, gọi từ tab XNT. Web nhận 403. Thiếu gì?
2. Thu ngân báo huỷ trên web bị lỗi "không có quyền với chi nhánh này" từ Finance. Bạn nghi request đi đường nào?
3. Bạn sửa `MeasurementMobileGateController`. Có cần OTA app không?

<details><summary>Đáp án</summary>

1. Thêm path `measurement/periods/*/readiness` vào `finance_paths` của `fin_meas_inventory` (hoặc `finance_shared_reads`) trong `backend/config/page_permissions.php` của Office.
2. Có thể request không đi qua `MeasurementCancellationGateController` (route gate phải đứng **trước** catch-all), nên thiếu header `X-Office-Gate`, và Finance kiểm phạm vi chi nhánh của thu ngân.
3. Không. Đó là code backend Office, chỉ cần deploy Office.

</details>

Đọc tiếp: [06 — Điều tra một con số](06-dieu-tra-mot-con-so.md)
