# 4. Kỳ, bảng XNT, phiếu huỷ, chốt kỳ, phiên bản theo ngày

Chương 3 lo vế **Lý thuyết**. Chương này lo vế **Thực SD** và "khung thời gian" bao quanh nó.

## 4.1. Kỳ kiểm kê

**Kỳ** là khoảng giữa hai lần đếm kho của **một chi nhánh**. Mỗi chi nhánh có chuỗi kỳ riêng, nối đuôi nhau:

```
CN1:  [ 30/09 ── Kỳ 10 ── 31/10 ][ 31/10 ── Kỳ 11 ── 30/11 ][ 30/11 ── Kỳ 12 ── 31/12 ]
                    đếm kho ▲                  đếm kho ▲                  đếm kho ▲
```

Hai kỳ liền nhau **chạm nhau đúng một ngày** (31/10 vừa là ngày kết thúc kỳ 10, vừa là ngày bắt đầu kỳ 11). Đây là thiết kế, không phải lỗi.

> **Trong code.** Bảng `inventory_periods`: `branch_code`, `name`, `start_date`, `end_date`, `status` (`open`/`closed`), `is_auto_opened`, `has_recorded_data`, `excluded_ingredient_ids` (mặt hàng bỏ đếm), `co_count_confirmed_at/_by_name`, `closed_at/_by_name`, `kiotviet_unmatched`, `usage_avg_ingredient_ids`.

<a id="khoang-ngay-du-lieu"></a>

### Khoảng ngày dữ liệu

Ngày 31/10 thuộc kỳ nào? Theo cách kế toán làm Excel: **ngày đếm kho thuộc kỳ kết thúc ở ngày đó**. Vì vậy:

> **Khoảng ngày dữ liệu** = từ **ngày hôm sau** ngày bắt đầu → tới **hết** ngày kết thúc. Quy tắc này chỉ áp khi có kỳ trước chạm vào. Không có (kỳ đầu tiên, hoặc có khoảng trống) thì tính từ chính ngày bắt đầu.

| Kỳ | Bắt đầu → kết thúc | Dữ liệu bán / huỷ / nhập lấy từ |
|---|---|---|
| Kỳ 10 | 30/09 → 31/10 | 01/10 → 31/10 |
| Kỳ 11 | 31/10 → 30/11 | 01/11 → 30/11 |

> **Trong code.** `InventoryPeriod::dataWindow()` (trả `[from, to]`, cache theo instance). API trả thêm hai trường `data_from` / `data_to`. Kỳ nào chứa một ngày cho trước: `InventoryPeriod::coveringDate($branch, $date)`. Nếu có kỳ chồng lấn, hàm ưu tiên kỳ bắt đầu muộn nhất (không có ràng buộc DB chống chồng kỳ, xem MEA-18).

### Ba cách một kỳ được tạo

| Cách | Khi nào | Code |
|---|---|---|
| **Tự mở** | 23:30 ngày cuối tháng, cho mọi chi nhánh **đã từng có kỳ** | `measurement:auto-open-periods` (lịch ở `routes/console.php`) |
| **Kế toán tạo tay** | Chi nhánh mới, hoặc ngày đếm khác ngày cuối tháng | `POST measurement/periods` → `InventoryController::storePeriod` |
| ~~Theo tháng dương lịch~~ | Không màn hình nào gọi nữa | `POST measurement/periods/monthly` vẫn còn ở Finance và trong `inventoryService.ts`. Đây là code chết |

Khi kỳ mới được tạo, hệ thống **kế thừa tồn đầu** (`carryForwardOpeningBalancesFrom`):

1. Chép tồn cuối (SL nguyên, SL lẻ, phần BTP) của kỳ trước sang tồn đầu kỳ mới.
2. Chép số BTP tồn cuối (`SemiFinishedCountService::carryForward`).
3. Chép danh sách mặt hàng bỏ đếm, nếu kỳ mới chưa có.
4. Đặt Nhập = 0, Tồn cuối = 0.
5. Tính lại Huỷ từ các phiếu đã có.

> ⚠️ **Chỉ chép MỘT LẦN, lúc tạo kỳ.** Nếu sau đó tồn cuối kỳ trước bị sửa (ví dụ SM đếm bù), tồn đầu kỳ sau **không tự cập nhật**. Hệ quả hay gặp: kỳ trước chưa đếm (tồn cuối = 0), nên kỳ sau tồn đầu = 0, và Thực SD âm.

### "Kỳ mới nhất" trên bảng tổng hợp

Các bảng nhiều chi nhánh (Tổng quan, XNT › Tổng hợp, So sánh › Tổng hợp) mặc định lấy **kỳ mới nhất đã có dòng XNT** (`InventoryPeriod::latestPopulated`). Kỳ tự mở có dòng ngay (do chép tồn đầu), nên **từ 23:30 ngày cuối tháng các bảng tổng hợp nhảy sang kỳ vừa mở, chưa đếm**, và gần như mọi dòng đỏ (MEA-09).

## 4.2. Bảng XNT: một dòng = một nguyên liệu trong một kỳ

Bảng `inventory_movements`, **unique `(period_id, ingredient_id)`**.

| Nhóm | Cột người nhập | Cột hệ thống tự tính |
|---|---|---|
| Tồn đầu | `opening_qty_whole` (SL nguyên), `opening_qty_loose_g` (SL lẻ, gram) | `opening_qty_semi` (từ BTP), `opening_qty` |
| Nhập | `received_qty` (thường từ KiotViet), `received_value`, `unit_price` | |
| Huỷ | — | `waste_qty` (từ phiếu huỷ) |
| Tồn cuối | `closing_qty_whole`, `closing_qty_loose_g` | `closing_qty_semi`, `closing_qty` |
| Kết quả | — | `actual_usage_qty` (**Thực SD**), `has_data_issue` (= Thực SD < 0) |

**Bất biến quan trọng nhất của module:** mọi lần `save()` một dòng đều chạy `InventoryMovement::recalculate()` (hook `saving`):

```php
opening_qty = whole + loose_g ÷ looseGramsPerUnit(start_date) + semi
closing_qty = whole + loose_g ÷ looseGramsPerUnit(end_date)   + semi
actual_usage_qty = opening_qty + received_qty − closing_qty − waste_qty
```

Client **không bao giờ** gửi `actual_usage_qty` hay `waste_qty`. Nếu bạn ghi DB bằng `DB::table()->update()` hoặc `insert()` thì hook không chạy và các số suy ra sẽ sai. **Luôn ghi qua model.**

> Ô chưa đếm có giá trị **0**, giống hệt "đếm được 0". Hệ thống không phân biệt hai trường hợp này (MEA-25).

### Các đường ghi vào XNT

| Đường | Ai | Ghi được | Code (Finance) |
|---|---|---|---|
| Sửa từng ô trên web | Kế toán, SM | Tồn đầu, Nhập, Tồn cuối | `storeMovement` |
| App "Đồng kiểm kho" | SM | **Chỉ Tồn cuối** + BTP tồn cuối | qua gate Office → `storeMovement`, `saveSemiFinishedCount` |
| Nhập từ KiotViet | Kế toán, SM | Nhập + giá | `importKiotViet` |
| Nhập Excel kiểm kê | Kế toán, SM | Mọi cột theo mẫu xuất | `importMovements`. ⚠️ cột thiếu sẽ bị ghi 0 (MEA-16) |
| Bảng BTP tồn | Kế toán, SM | Số BTP đầu/cuối | `saveSemiFinishedCount` |

Mọi đường đều bị chặn khi kỳ đã chốt (`abort_if($period->isClosed(), 422, …)`), và mọi lần ghi đều có log trước → sau ở `measurement_movement_logs` (`MeasurementMovementLogger`). Log vẫn còn kể cả khi kỳ bị xoá.

### Nhập KiotViet chi tiết

```
Dòng file KiotViet (mã, tên, SL nhập, SL xuất, giá trị nhập, giá trị xuất)
  ├─ mã đã đánh dấu "Bỏ qua"            → bỏ   (ingredient_kiotviet_codes.ingredient_id = NULL)
  ├─ mã đã liên kết nguyên liệu         → dùng
  ├─ tên (bỏ quy cách cuối) trùng tên NL → dùng, và TỰ GHI NHỚ mã cho lần sau
  ├─ mã bắt đầu DC / NYP / VPP / DP     → bỏ   (dụng cụ, nhu yếu phẩm, văn phòng phẩm, đồng phục)
  └─ không khớp                         → danh sách "Mã KiotViet chưa liên kết" (lưu ở period.kiotviet_unmatched)

Nhập = SL nhập − SL xuất                (đổi theo quy cách nếu tên có "500GR", "1KG"… khác ĐVT)
Đơn giá = (GT nhập − GT xuất) ÷ Nhập    (chỉ khi cả hai > 0)
```

Nhập lại file thì **ghi đè** các nguyên liệu có trong file mới, nguyên liệu không có trong file **giữ số cũ**. Không có transaction bao cả file (MEA-R03). File sai chi nhánh vẫn được ghi, chỉ kèm cảnh báo (MEA-17).

## 4.3. Phiếu huỷ

```
measurement_cancellations          (đầu phiếu: branch_code, cancel_date, canceller_name,
                                    updated_by_name; mã phiếu hiển thị = id đệm 6 số)
   └─ measurement_cancellation_items  (dòng: ingredient_id HOẶC semi_finished_product_id,
                                       item_name, item_type, qty_decrease, unit, reason_id, reason)
measurement_cancellation_revisions (lịch sử lập/sửa: before/after JSON)
measurement_cancel_reasons         (danh mục lý do)
```

**Luồng tính Huỷ:**

```
lưu / sửa / xoá dòng huỷ
   → MeasurementCancellationItemObserver
   → MeasurementWasteCalculator::recomputeForDate(branch, cancel_date)
   → InventoryPeriod::coveringDate()  ── không có kỳ? dừng (sẽ tính khi kỳ được tạo)
   → recomputePeriod(period)          ── kỳ đã chốt? dừng
        = cộng MỌI dòng huỷ trong dataWindow, quy về ĐVT, ghi vào waste_qty
```

Mỗi dòng huỷ kích hoạt tính lại **cả kỳ** (MEA-22, chậm nhưng đúng). Quy đổi từng dòng:

| Dòng huỷ ghi | Cách đổi |
|---|---|
| Nguyên liệu, đơn vị khối lượng | gram ÷ tham chiếu lẻ của **ngày huỷ** |
| Nguyên liệu, đơn vị khác | giữ nguyên số |
| Bán thành phẩm | `expand()` theo thành phần |
| Không liên kết gì (dữ liệu cũ) | **bỏ**, đếm vào checklist chốt kỳ |

Chỉ tính cột "lượng huỷ" (giảm). Cột "điều chỉnh tăng" cũ đã bỏ từ 13-10-2026.

**Ai được lập / sửa** (kiểm ở **Office**, `MeasurementMobileAccessService`):

| Việc | Điều kiện |
|---|---|
| Lập phiếu | quyền `measurement_mobile.cancel` + (**ca thu ngân đúng ngày huỷ** ở chi nhánh đó, hoặc là SM của chi nhánh). App luôn dùng ngày hôm nay |
| Sửa / xoá phiếu | SM của chi nhánh (`measurement_mobile.co_count`) hoặc `finance_measurement.manage` / admin. Thu ngân **không** sửa được, kể cả phiếu của mình |
| Chặn | Kỳ chứa ngày huỷ đã chốt thì trả 422 (Finance). Lập mới thì **chưa** chặn ngày tương lai hay ngày thuộc kỳ đã chốt trên web (MEA-02/03) |

Xoá phiếu thì lịch sử sửa của phiếu **mất theo**, không có bản ghi "deleted".

## 4.4. Đồng kiểm và xác nhận

SM bấm **Xác nhận hoàn tất đồng kiểm** (`POST …/co-count-confirm`), hệ thống ghi `co_count_confirmed_at/_by_name`.
- App: khoá sửa (muốn sửa phải huỷ xác nhận).
- Web: **vẫn sửa được**, có chủ ý để kế toán chỉnh. Chỉ hiện nhãn "SM đã xác nhận".

## 4.5. Chốt kỳ và mở lại

```
 Chốt (POST periods/{id}/close)                Mở lại (POST periods/{id}/reopen)
 ─────────────────────────────                 ─────────────────────────────────
 compare() một lần (ngoài transaction)         transaction:
 transaction:                                    xoá snapshot
   xoá snapshot cũ                               status = 'open'
   insert measurement_period_snapshots
   status = 'closed', closed_at, closed_by_name
```

Snapshot lưu mỗi nguyên liệu một dòng: tên/nhóm/ĐVT **tại lúc chốt**, Lý thuyết, Thực SD, tồn, huỷ, tỷ lệ, trạng thái, đơn giá, tiền huỷ, giá trị tồn, `margin_percent_at_close`.

Khi đọc báo cáo, `MeasurementReportController::compareRespectingSnapshot()` chọn: kỳ `closed` thì đọc snapshot, kỳ `open` thì gọi `compare()` sống (cache 30 giây).

Checklist trước khi chốt (`GET periods/{id}/close-checklist`) **chỉ để tham khảo**: vẫn có nút "Vẫn chốt kỳ". Hiện **SM cũng thấy và bấm được** Chốt / Mở lại / Xoá kỳ của chi nhánh mình (MEA-01, MEA-26). Quy ước vận hành: chỉ kế toán làm việc này.

## 4.6. Phiên bản theo ngày ("Áp dụng từ ngày")

**Vấn đề:** ngày 15/11, trà sữa giảm đường từ 20 g xuống 18 g. Nếu sửa thẳng thành 18 g, các ly bán **trước** 15/11 cũng bị tính 18 g.

**Giải pháp:** mỗi công thức và mỗi tỷ lệ quy đổi có nhiều **phiên bản**. Công thức lưu `effective_from` / `effective_to` ngay trên dòng `recipe_items`. Quy đổi lưu ở bảng riêng `ingredient_conversion_versions`, mỗi bản chỉ có `effective_from`; bản sau tự kết thúc bản trước.

```
TS01 – Đường:  [ từ đầu ─── 20 g ─── 14/11 ][ 15/11 ─── 18 g ─── nay ]
                ly bán ngày 10/11 → 20 g      ly bán ngày 20/11 → 18 g
```

| Có phiên bản | Không có phiên bản (sửa là áp ngay cho mọi kỳ mở) |
|---|---|
| `recipe_items`, `recipe_sweetness_dosages` (theo **cả món**) | KL / bao bì, tên, nhóm, ĐVT của nguyên liệu |
| Tham chiếu lẻ, tỷ lệ quy đổi (`ingredient_conversion_versions`, theo nguyên liệu) | Thành phần BTP |
| | Ngưỡng cảnh báo (kỳ chốt lưu ngưỡng lúc chốt) |

**Hai cách sửa** (mọi form đều có ô "Áp dụng từ ngày"):

| Cách | Dùng khi | Điều xảy ra |
|---|---|---|
| **Để trống ngày** | Sửa lỗi nhập liệu (số sai từ đầu) | Ghi đè phiên bản đang dùng. **Mọi kỳ chưa chốt** tính lại |
| **Chọn ngày X** | Thay đổi thật từ một ngày | Bản cũ kết thúc ngày X−1, bản mới bắt đầu ngày X |

Ngày X **không được** rơi vào hoặc trước ngày kết thúc của **kỳ đã chốt muộn nhất** (của bất kỳ chi nhánh nào). Để trống ngày thì không kiểm điều này.

> **Trong code.** `RecipeVersionService` (công thức), `IngredientConversionVersions::setVersion()` và `forDate()` (quy đổi). Ba đường đổi công thức:
> 1. **Sửa trên giao diện**: theo ô ngày. Đây là đường chuẩn.
> 2. **Nạp file Đo lường kế toán → duyệt** (`MeasurementWorkbookParser` → `MeasurementChangeSetService`, bảng `measurement_change_sets` / `measurement_change_items`): bắt buộc chọn ngày khi duyệt.
> 3. **"Nhập Excel công thức – ghi thẳng"** (`RecipeController::import`): **bỏ qua phiên bản**, ghi đè (MEA-15). Tránh dùng.

## 4.7. Tiền

Từ 10-11-2026, module tính thêm tiền:

```
Đơn giá kỳ = giá import KiotViet của chính kỳ
           → không có: kỳ gần nhất trước đó cùng CN có giá
           → không có: ingredients.last_unit_price (mọi CN)
           → không có: "Chưa có giá"
Tiền huỷ = lượng huỷ (ĐVT) × đơn giá        Giá trị tồn cuối = closing_qty × đơn giá
```

`MeasurementPriceResolver` lo việc chọn giá. Các cột giá bị `$hidden` trên model và chỉ được `makeVisible` khi người gọi có quyền `finance_measurement.manage` (`MeasurementPriceVisibility`). Nghĩa là giá được giấu **ngay từ Finance**, không chỉ trên giao diện. SM thấy được tiền huỷ của chi nhánh mình.

---

### Tự kiểm tra

1. Kỳ 12 của CN1 là 30/11 → 31/12. Phiếu huỷ ngày 30/11 thuộc kỳ nào?
2. Bạn viết một lệnh artisan sửa `closing_qty_loose_g` hàng loạt bằng `DB::table('inventory_movements')->update(...)`. Có vấn đề gì?
3. Kỳ 11 đã chốt. Kế toán đổi tỷ lệ quy đổi vải từ 300 thành 320 với ngày áp dụng 15/11. Chuyện gì xảy ra?

<details><summary>Đáp án</summary>

1. **Kỳ 11**: ngày 30/11 là ngày đếm kho kết thúc kỳ 11. Kỳ 12 lấy dữ liệu từ 01/12.
2. Hook `saving` không chạy, nên `closing_qty` và `actual_usage_qty` không được tính lại, và số sai. Phải lặp qua model rồi `save()`.
3. Bị từ chối: 15/11 rơi vào kỳ đã chốt ("Ngày áp dụng phải sau ngày 30/11/2026 (kỳ đã chốt)").

</details>

Đọc tiếp: [05 — Kiến trúc và bản đồ code](05-kien-truc-va-ban-do-code.md)
