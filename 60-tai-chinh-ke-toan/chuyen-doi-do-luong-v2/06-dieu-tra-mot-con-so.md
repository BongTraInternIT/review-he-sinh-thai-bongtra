# 6. Điều tra một con số: "Sao dòng này đỏ?"

Câu hỏi bạn sẽ nhận nhiều nhất khi tiếp quản là: *"Sao vải ở CN1 lại 105%?"* hoặc *"Sao tháng này đỏ hết?"*. Chương này là quy trình lần theo.

**Nguyên tắc:** tỷ lệ = Thực SD ÷ Lý thuyết. Mọi con số sai đều nằm ở **một trong hai vế**. Tách ra từng vế mà kiểm.

## Bước 1 — Hỏi ba câu trước khi mở code

| Câu hỏi | Nếu "có" |
|---|---|
| Kỳ này **SM đã đếm kho** chưa? (nhãn "SM đã xác nhận", tiến độ "đã đếm x/y") | Chưa đếm thì tồn cuối = 0 và đỏ hàng loạt. **Không phải lỗi** |
| Đang xem **kỳ vừa tự mở** (sau 23:30 ngày cuối tháng)? | Bảng tổng hợp đã nhảy sang kỳ mới chưa đếm (MEA-09). Chọn lại kỳ trước |
| Vừa sửa gì đó **dưới 30 giây** trước? | Cache (xem [5.6](05-kien-truc-va-ban-do-code.md)). Chờ rồi tải lại |

## Bước 2 — Lệch một nơi hay lệch mọi nơi?

Mở **So sánh › Tổng hợp (tất cả CN)**, tìm nguyên liệu đó:

```
Lệch CÙNG CHIỀU ở hầu hết chi nhánh?
 ├─ Có  → nghi CHUẨN ĐO: tỷ lệ quy đổi pha chế, định lượng kế toán, đơn vị trong công thức
 │        (lỗi chung, sửa ở tab Tham chiếu / Định lượng, có "Áp dụng từ ngày")
 └─ Không, chỉ 1–2 CN → nghi DỮ LIỆU của CN đó: đếm kho, file KiotViet, phiếu huỷ, import bán
```

## Bước 3 — Bảng triệu chứng

### 🔴 Tỷ lệ quá CAO (≥ 105%): Thực SD lớn hoặc Lý thuyết nhỏ

| Nghi | Kiểm trên UI | Kiểm trong code / dữ liệu |
|---|---|---|
| Thiếu ngày bán chưa import | Trang Tài chính › Import: đủ ngày trong khoảng dữ liệu chưa? | Đếm `dish_sales` theo `order_date` cho `branch_code_canonical` trong `dataWindow()` |
| Món đã bán mà chưa có công thức | Thanh vàng "Món đã bán chưa có công thức" | `MeasurementChangeSetService` (cảnh báo); `measurement_settings.ignored_product_codes` có đang giấu món không? |
| Tỷ lệ quy đổi pha chế **quá lớn** | Tab Tham chiếu: cột Tỷ lệ QĐ | `recipeGramsPerUnit(ngày)`: có phiên bản lạ trong `ingredient_conversion_versions` không? |
| Đơn vị lạ trong công thức (`kg`, `muỗng`…) | Mở công thức món, xem đơn vị ô Kế toán | MEA-08: đơn vị không thuộc `WEIGHT_UNITS` bị cộng thẳng |
| Hàng hỏng không báo huỷ | Tab Hủy, lọc CN + tháng | `waste_qty` của dòng XNT |
| Tồn đầu bị kế thừa sai (quá cao) | Tab XNT, cột Tồn đầu; so với tồn cuối kỳ trước | Kế thừa chỉ chạy **một lần** lúc tạo kỳ |
| Nhập cộng dồn hai mã KiotViet cùng trỏ một nguyên liệu | Cột Nhập so với file | `ingredient_kiotviet_codes` của nguyên liệu |
| Đếm nhầm đơn vị (đếm "bịch" khi ĐVT là kg) | Lịch sử đồng kiểm | `measurement_movement_logs` của dòng |
| Nhãn thay thế dùng nhãn khác công thức | Có dòng "(gộp nhãn)" chưa? | `ingredients.substitute_group` |

### 🔴 Tỷ lệ quá THẤP (< 95%): Thực SD nhỏ hoặc Lý thuyết lớn

| Nghi | Kiểm trên UI | Kiểm trong code / dữ liệu |
|---|---|---|
| Mã KiotViet chưa liên kết nên Nhập thiếu | Nút vàng "Mã KiotViet chưa liên kết (n)" ở XNT | `inventory_periods.kiotviet_unmatched` |
| Chưa import KiotViet | Cột Nhập = 0 | `received_qty` |
| Tồn cuối đếm dư / tồn đầu = 0 do kỳ trước chưa đếm | Thực SD âm (ô đỏ) | `has_data_issue`; kỳ trước có đếm chưa? |
| Báo huỷ **khống** | Tổng quan › Tỷ lệ huỷ, thống kê theo lý do | Phiếu huỷ lớn bất thường |
| Định lượng công thức khai **cao** / tỷ lệ quy đổi quá **nhỏ** | So nhiều CN: thấp đều? | `recipe_items`, `ingredient_conversion_versions` |
| Nhãn trong nhóm thay thế thiếu KL / bao bì | | `poolSubstituteGroups` dùng `?: 1.0` |

### ⚪ "Chưa có DL"

| Nghi | Kiểm |
|---|---|
| Lý thuyết = 0: không món nào đã bán dùng nguyên liệu này | Đúng với hàng chậm bán. Nếu không đúng: thiếu công thức |
| **Thiếu số quy đổi** (MEA-07) | Nguyên liệu không có tỷ lệ quy đổi pha chế, KL / bao bì, KL thực dùng, ĐVT ≠ kg, mà công thức ghi gram. `missing_factor = true` |
| Chưa có dòng XNT | Nguyên liệu mới, chưa có trong kỳ |

### Thực SD âm

"Kho tăng mà không có nguồn". Hay gặp nhất: tồn đầu = 0 do kỳ trước chưa đếm; chưa import KiotViet; đếm nhầm đơn vị; phiếu huỷ khai sai đơn vị (500 gr thành 500 hộp).

## Bước 4 — Mở hoá đơn

Bấm ô **Pha chế (bán)** trên bảng So sánh để xem danh sách hoá đơn đóng góp vào Lý thuyết: mã đơn, ngày, kênh, mã món, định lượng, đóng góp.

Nhớ: với nguyên liệu theo **mức ngọt** hoặc món **`-LK` phối**, tổng danh sách **có thể khác** ô vừa bấm (MEA-10). Cột *Đóng góp* chưa quy về ĐVT kiểm kê.

## Bước 5 — Tính tay bằng tinker (ở local)

Khi UI chưa đủ, tính lại đúng như code để biết vế nào lệch. Dữ liệu local là **bản sao prod**: chỉ xem con số tổng của một nguyên liệu, **không dán kết quả ra ngoài**.

```php
// cd BongTraOffice-Finance/backend && php artisan tinker
use App\Models\{InventoryPeriod, InventoryMovement, Ingredient};
use App\Services\MeasurementCalculationService;

$p  = InventoryPeriod::find(PERIOD_ID);
[$from, $to] = $p->dataWindow();                       // khoảng ngày thật sự được tính

$calc = app(MeasurementCalculationService::class);
$e = $calc->theoreticalUsage($p->branch_code, $from, $to)->get(INGREDIENT_ID);
[$e['sold_converted'], $e['internal_converted'], $e['missing_factor']];   // vế Lý thuyết

$m = InventoryMovement::where('period_id', $p->id)->where('ingredient_id', INGREDIENT_ID)->first();
[$m->opening_qty, $m->received_qty, $m->closing_qty, $m->waste_qty, $m->actual_usage_qty];  // vế Thực SD

$i = Ingredient::find(INGREDIENT_ID);
[$i->recipeGramsPerUnit($to), $i->looseGramsPerUnit($to), $i->gramsPerInventoryUnit()];  // 3 số quy đổi
```

Kỳ đã chốt: so số trên với `measurement_period_snapshots` của kỳ. Khác nhau là bình thường nếu dữ liệu đã đổi sau khi chốt. Báo cáo đọc snapshot.

## Bước 6 — Sửa đúng chỗ

| Nguyên nhân | Sửa ở | Lưu ý |
|---|---|---|
| Số quy đổi / công thức sai **từ đầu** | Tab Tham chiếu / Định lượng, **để trống** "Áp dụng từ ngày" | Mọi kỳ chưa chốt đổi số |
| Thay đổi thật **từ một ngày** | Như trên, **chọn ngày** | Không được rơi vào kỳ đã chốt |
| Tồn đầu sai do kỳ trước đếm bù | Sửa tay ô Tồn đầu kỳ sau ở tab XNT | Không tự cập nhật |
| Kỳ đã chốt mà số sai | Mở lại kỳ → sửa → chốt lại | Snapshot cũ bị xoá, không lưu bản cũ |

---

### Tự kiểm tra

1. Ống hút lệch +12% ở cả 5 chi nhánh. Bạn nghi gì trước?
2. Đầu tháng 12, CEO hỏi "sao Tổng quan đỏ hết?". Bạn trả lời gì?
3. Một nguyên liệu mới có công thức ghi gram nhưng hiện ⚪. Kiểm gì đầu tiên?

<details><summary>Đáp án</summary>

1. Chuẩn đo: định lượng trong công thức (có thể khai thiếu ống hút ở vài món) hoặc đơn vị. Không nghi cửa hàng trước.
2. Từ 23:30 ngày 30/11, Tổng quan mặc định lấy kỳ vừa tự mở, chưa đếm kho. Chọn lại kỳ tháng 11 cho từng chi nhánh.
3. Số quy đổi: tỷ lệ quy đổi pha chế, KL / bao bì đều trống, ĐVT không phải kg nên `missing_factor` (MEA-07).

</details>

Đọc tiếp: [07 — Bẫy và lỗi đã biết](07-bay-va-loi-da-biet.md)
