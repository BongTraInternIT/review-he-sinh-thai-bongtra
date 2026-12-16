# 3. Tính Lý thuyết: từ hoá đơn ra "lượng đáng lẽ dùng"

Ở chương 1, Lý thuyết của vải chỉ là `615 ly × 40 g ÷ 300`. Ngoài đời có thêm bốn chi tiết làm phép tính phức tạp hơn. Chương này đi qua từng chi tiết theo đúng thứ tự trong code.

Toàn bộ nằm trong **một hàm**: `MeasurementCalculationService::theoreticalUsage($branchCode, $from, $to)` ở Finance.

```
LÝ THUYẾT = (A) phần CỐ ĐỊNH của công thức       × số ly
          + (B) phần THEO MỨC NGỌT               × số lượt chọn từng mức
          + (C) LY TEST nội bộ                   (lượng khai sẵn)
          rồi (D) đổi gram → ĐVT kiểm kê         (theo ngày bán)
```

## Nguồn số ly: bảng `dish_sales`

Module **không đọc thẳng `sales_items`** (bảng doanh thu). Nó đọc `dish_sales`, một bảng chiếu riêng cho đo lường do `DishSalesProjector` sinh ra mỗi khi import file bán hàng.

Vì sao có bảng riêng? Bông Trà bán qua nhiều kênh (tại chỗ, Grab, ShopeeFood, Xanh SM…). File đối soát của các sàn không có chi tiết món, còn máy FABI/IPOS ở quầy thì **luôn bấm từng ly**, kể cả đơn app. Vì vậy số ly cho đo lường **luôn lấy từ FABI/IPOS**.

| Cột `dish_sales` | Dùng để |
|---|---|
| `branch_code_canonical` | Mã chi nhánh chuẩn `CN1`…`CN5`. FABI dùng mã số riêng (ví dụ `68614`); projector tự đổi |
| `order_date`, `order_code` | Lọc theo khoảng ngày của kỳ; ghép ly với ghi chú mức ngọt cùng đơn |
| `product_code`, `quantity` | Món nào, bao nhiêu ly |
| `staff_recipe` | `true` thì dùng công thức **NV uống** (xem dưới) |
| `is_sweetness_note`, `sweetness_suffix`, `base_product_code` | Dòng ghi chú "ĐƯỜNG ĐÁ" (mức ngọt) |

> Nếu file bán của một ngày **chưa được import**, Lý thuyết của ngày đó bằng 0, dẫn tới tỷ lệ cao giả. Khi số lạ, việc đầu tiên là kiểm trang Import.
>
> Sau khi đổi quy tắc chiếu, chạy lại bằng `php artisan measurement:rebuild-dish-sales --month=YYYY-MM` (có `--sync-flags`, `--dry-run`).

## Công thức bán hay công thức NV uống?

Mỗi mã món có thể có **hai bộ công thức**: *bán* (`recipe_items.is_internal = false`) và *NV uống* (`is_internal = true`). Ly nào dùng bộ nào là do cờ `dish_sales.staff_recipe` quyết định. Quy tắc kế toán chốt ngày 13-10-2026:

```
Dòng bán thuộc chương trình loại "Nội bộ"?
 ├─ Không → công thức BÁN
 └─ Có ───┬─ mã có đoạn "-LK" hoặc tên có "KHÁCH MANG LY"  → công thức NV UỐNG
          ├─ món TOPPING (nhóm TOPPING hoặc mã bắt đầu "TP") → công thức NV UỐNG
          └─ còn lại                                        → công thức BÁN
```

> **Trong code.** `DishSalesProjector::isStaffLine()`. Cùng quy tắc được viết lại bằng SQL trong `syncFlags()`; **sửa một chỗ thì sửa cả hai**. Ly dùng công thức NV uống mà món chưa có công thức NV uống thì đóng góp 0.

**Tên gọi gây nhầm:** cột tên `is_internal` có ở cả `sales_items` (đơn thuộc chương trình nội bộ, dùng cho doanh thu) lẫn `recipe_items` (công thức NV uống). Trong `theoreticalUsage()`, câu SQL đặt alias `staff_recipe AS is_internal`. Đọc code nhớ phân biệt ba nghĩa này.

## (A) Phần cố định của công thức

Với mỗi dòng (món, ngày bán, bán/NV):

1. Lấy các dòng `recipe_items` của món, **lọc theo phiên bản hiệu lực ngày bán** (`activeOn()`: `effective_from <= ngày <= effective_to`).
2. Với mỗi nguyên liệu: `số ly × định lượng kế toán`. Nếu `accounting_quantity` trống thì dùng `recipe_quantity`.
3. Đơn vị là gram/ml/mg thì cộng vào "gram". Đơn vị khác thì cộng vào "đếm" (xem [chương 2](02-quy-doi-don-vi.md#don-vi-nao-duoc-hieu-la-gram)).

**Hai loại định lượng trên một dòng công thức:**

| | Ví dụ | Dùng để |
|---|---|---|
| Định lượng **công thức** (`recipe_quantity`/`recipe_unit`) | "5 trái vải" | Hiển thị cột *Pha chế* (đơn vị gốc, chưa quy đổi) |
| Định lượng **kế toán** (`accounting_quantity`/`accounting_unit`) | "40 gr" | **Tính Lý thuyết** |

### Quy tắc mã "khách mang ly" của món phối

FABI ghi ly khách mang ly của món phối dạng `SSN02-TTC01-LK`, trong khi kế toán khai công thức cho `SSN02-LK`. Nếu mã dạng `<A>-<B>-LK` chưa có công thức, hệ thống dùng công thức của `<A>-LK` (`salesByProduct()`).

## (B) Phần theo mức ngọt

Món có tuỳ chọn độ ngọt (100%, 70%, 50%, 30%, 0%) có phần nguyên liệu thay đổi theo mức: đường, sữa đặc, syrup… Phần này **không nằm trong `recipe_items`** mà ở bảng `recipe_sweetness_dosages`:

| `source_product_code` | Nguyên liệu | `quantity` |
|---|---|---|
| TS01-100N | ĐƯỜNG CÁT | 20 gr |
| TS01-70N | ĐƯỜNG CÁT | 14 gr |
| TS01-50N | ĐƯỜNG CÁT | 10 gr |

*(Số minh hoạ.)*

**Đếm số lượt chọn mỗi mức** (`sweetnessSelections()`):

1. Mỗi dòng ghi chú "ĐƯỜNG ĐÁ" trên hoá đơn (`is_sweetness_note = true`, mã kiểu `TS01-70N`) là một lượt chọn mức đó.
2. Ly **không có ghi chú** được tính **theo từng đơn**: lấy số ly của món trong đơn trừ số ghi chú mức ngọt của món đó trong cùng đơn. Phần còn lại quy về **`-100N`**, nhưng chỉ khi món có khai mức `-100N`. Đây là cách kế toán lập báo cáo món (quyết định 08-10-2026). Phần này được tính bằng một câu SQL CTE trong code.

Rồi lấy `số lượt × lượng của mức` cộng vào nguyên liệu, cũng theo phiên bản hiệu lực ngày bán.

> Nút **"Chưa xác định"** ở tab Định lượng (`GET measurement/unmatched-sweetness`) liệt kê các đơn thiếu ghi chú, tức những ly đang được "đoán" là 100N.
>
> Từ 09-12-2026, kế toán sửa được số trong bảng mức ngọt ngay trên web (`PUT measurement/recipes/sweetness-dosages`, `SweetnessDosageModal.tsx`).

## (C) Ly test nội bộ

Ly pha thử được ghi ở trang *Ưu đãi nội bộ* (Office). Người lập khai thẳng nguyên liệu và lượng đã dùng. Lượng kế toán được **chốt lúc tạo đơn**, không tính lại khi công thức đổi.

> **Trong code.** Bảng `sales_item_test_ingredients` (Finance), nối với `sales_items` theo `sales_item_id`. Lượng này cộng vào nhóm **NV uống**. Lưu ý: phần này lọc chi nhánh bằng `branchCodeAliases()` trên `sales_items.branch_code` (mã FABI), không qua `dish_sales`.

## (D) Đổi gram ra ĐVT kiểm kê

Mỗi lần cộng gram, hàm chia luôn cho `recipeGramsPerUnit(ngày bán)`. Nhờ vậy nếu tỷ lệ quy đổi đổi giữa tháng thì mỗi ngày bán dùng đúng tỷ lệ của ngày đó.

```
Lý thuyết (ĐVT) = Σ theo ngày [ gram ngày đó ÷ tỷ lệ quy đổi ngày đó ]
                + phần "đếm" (cộng thẳng)
```

Thiếu tỷ lệ ở **bất kỳ ngày nào** thì `missing_factor = true`, và **toàn bộ** phần gram của cả kỳ thành `null`. Phần "đếm" vẫn giữ (MEA-07).

## Kết quả trả ra

`theoreticalUsage()` trả về một collection theo `ingredient_id`:

| Khoá | Nghĩa | Hiện ở cột |
|---|---|---|
| `sold_recipe_qty` | Tổng định lượng **công thức** của ly bán (đơn vị gốc) | Pha chế (bán) |
| `internal_recipe_qty` | Như trên cho NV uống + ly test | Pha chế (NV uống) |
| `sold_converted`, `internal_converted` | Đã đổi ra ĐVT. Cộng hai số này được **Lý thuyết** | Lượng quy đổi (lý thuyết) |
| `missing_factor` | Có gram mà không đổi được | (không hiện, MEA-07) |

`compare()` sau đó:
- **Hợp** (union) nguyên liệu có Lý thuyết với nguyên liệu có dòng XNT, để nguyên liệu có kho mà không có bán vẫn hiện.
- `ratio = actual_usage_qty / lý thuyết` (chỉ khi lý thuyết > 0, nếu không thì `null`).
- `usageStatus(ratio)` trả `normal` / `warning` / `critical` / `no_data`.
- Gộp nhãn thay thế (`poolSubstituteGroups`).

## Món bị bỏ qua

- Dòng đánh dấu đơn sàn (`GRAB-ORDER`, `XANHSM-ORDER`, `SHOPEE-<md5>` chưa giải mã): không bao giờ được chiếu vào `dish_sales`.
- Dòng combo/chương trình (`COMBO-…`, nhóm "chương trình"): là dòng đánh dấu, ly thật đã có dòng riêng. Không có công thức nên đóng góp 0, và bị loại khỏi cảnh báo "Món đã bán chưa có công thức" (`MeasurementChangeSetService`, quanh dòng 209).
- Món được bấm **"Không cần công thức"** ở cảnh báo: lưu trong `measurement_settings.ignored_product_codes`, ẩn khỏi cảnh báo, vẫn đóng góp 0.

## Danh sách hoá đơn ("drilldown") có thể không cộng ra đúng ô

Bấm ô *Pha chế* sẽ gọi `GET measurement/sales-drilldown`. Endpoint này **viết lại** logic lấy số ly theo cách riêng, chưa áp hai quy tắc *mức ngọt thiếu ghi chú → -100N* và *`-LK` món phối*. Nên với các nguyên liệu đó, tổng danh sách có thể khác ô đã bấm (MEA-10). Khi sửa logic Lý thuyết, nhớ kiểm cả endpoint này.

---

### Tự kiểm tra

1. Đơn nội bộ gồm 1 ly `TS01-LK-70N`. Dùng công thức nào?
2. Một đơn có 3 ly `TS01` và 1 ghi chú `TS01-50N`. Có bao nhiêu lượt 100N, bao nhiêu lượt 50N?
3. Kế toán sửa công thức `TV01` từ 40 g thành 45 g, để trống "Áp dụng từ ngày". Lý thuyết kỳ 11 (chưa chốt) có đổi không?

<details><summary>Đáp án</summary>

1. NV uống: thuộc chương trình Nội bộ và mã có đoạn `-LK`.
2. 1 lượt 50N, và 3 − 1 = **2 lượt 100N** (nếu `TS01` có khai mức -100N).
3. **Có.** Để trống ngày là ghi đè phiên bản đang dùng, và Lý thuyết của mọi kỳ chưa chốt được tính lại ngay lần mở bảng sau (cache tối đa 30 giây).

</details>

Đọc tiếp: [04 — Kỳ, XNT, huỷ, chốt](04-ky-xnt-huy-chot.md)
