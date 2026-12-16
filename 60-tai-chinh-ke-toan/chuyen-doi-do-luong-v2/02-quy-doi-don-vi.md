# 2. Quy đổi đơn vị: vì sao một hộp vải có 3 con số?

Phần này hay gây rối nhất, nhưng thực ra chỉ có một ý.

## Vấn đề: ba nơi, ba kiểu đơn vị

Cùng là hộp vải, mỗi nơi ghi một kiểu:

| Nơi | Ghi bằng | Ví dụ |
|---|---|---|
| Công thức pha chế | gram **cái vải** | 40 g / ly |
| Kho khi đếm | **hộp** + gram cân phần mở dở | 12 hộp + 282,5 g |
| KiotViet khi nhập hàng | đơn vị mua | 90 hộp |

Muốn trừ được cho nhau thì mọi thứ phải đổi về **một** đơn vị chung: **ĐVT kiểm kê** (với vải là *hộp*). Toàn bộ "chuyển đổi" của module chỉ là việc đổi về hộp.

## Ý chính: gram nào thì chia cho số nào?

Hộp vải 565 g gồm khoảng 300 g cái vải và 265 g nước ngâm.

```
              HỘP VẢI 565 g
      ┌───────────────────────────────┐
      │  cái vải ≈ 300 g  │ nước ngâm │
      └───────────────────────────────┘
        ▲                        ▲
        │                        │
  Công thức pha chế ghi     SM cân hộp mở dở thì cân
  gram CÁI VẢI              CẢ CÁI LẪN NƯỚC
  → chia 300                → chia 565
  (tỷ lệ quy đổi pha chế)   (tham chiếu lẻ)
```

Nếu dùng 565 cho cả hai, 24.600 g cái vải chỉ ra 43,5 hộp thay vì 82 hộp. Lý thuyết thấp đi gần một nửa, tỷ lệ lên gần 200%, và chi nhánh nào cũng đỏ dù cửa hàng không làm sai gì.

## Ba con số trên một nguyên liệu

| Con số | Trả lời câu hỏi | Dùng khi | Để trống thì |
|---|---|---|---|
| **KL / bao bì** (`package_weight_g`) | 1 ĐVT nặng bao nhiêu gram theo bao bì? | Làm số dự phòng; đổi quy cách KiotViet; gộp nhãn | Lấy KL thực dùng (`actual_usable_weight_g`) |
| **Tham chiếu lẻ** (`loose_reference_g`) | Cân được bao nhiêu gram thì bằng 1 ĐVT? | Đổi **SL lẻ khi đếm kho**; đổi **hàng huỷ ghi bằng gram** | Lấy KL / bao bì |
| **Tỷ lệ quy đổi pha chế** (`recipe_conversion_g`) | Bao nhiêu gram *trong công thức* thì bằng 1 ĐVT? | Đổi **Lý thuyết** từ gram ra ĐVT | Lấy KL / bao bì |

Quy tắc đặc biệt: nếu ĐVT là `kg` thì 1 ĐVT **luôn = 1000 g**, bất kể KL / bao bì ghi gì.

> **Trong code** (`app/Models/Ingredient.php`, Finance):
> ```php
> gramsPerInventoryUnit()        // kg → 1000; còn lại: package_weight_g ?: actual_usable_weight_g
> looseGramsPerUnit($date)       // phiên bản tham chiếu lẻ hiệu lực ngày $date ?: gramsPerInventoryUnit()
> recipeGramsPerUnit($date)      // phiên bản tỷ lệ quy đổi hiệu lực ngày $date ?: gramsPerInventoryUnit()
> ```
> Tham số `$date` có vì hai con số dưới có **phiên bản theo ngày** (bảng `ingredient_conversion_versions`). Xem [chương 4](04-ky-xnt-huy-chot.md).

## Bảng tra: phép tính nào dùng số nào, theo ngày nào

| Phép tính | Số dùng | Lấy phiên bản của ngày | Code |
|---|---|---|---|
| Lý thuyết: gram → ĐVT | Tỷ lệ quy đổi pha chế | **ngày bán** | `MeasurementCalculationService::theoreticalUsage` |
| Tồn đầu: SL lẻ → ĐVT | Tham chiếu lẻ | **ngày bắt đầu kỳ** | `InventoryMovement::recalculate` |
| Tồn cuối: SL lẻ → ĐVT | Tham chiếu lẻ | **ngày kết thúc kỳ** | `InventoryMovement::recalculate` |
| Huỷ ghi gram → ĐVT | Tham chiếu lẻ | **ngày huỷ** | `MeasurementWasteCalculator::toInventoryUnit` |
| Bán thành phẩm → nguyên liệu | Hệ số đã lưu sẵn trên BTP | — | `SemiFinishedProduct::expand` |
| Quy cách KiotViet → ĐVT | KL / bao bì | — | `InventoryController::importKiotViet` |
| Gộp nhãn thay thế | KL / bao bì của từng nhãn | — | `MeasurementCalculationService::poolSubstituteGroups` |

<a id="don-vi-nao-duoc-hieu-la-gram"></a>

## Đơn vị nào được hiểu là gram?

Đây là chỗ dễ sai nhất trong code. **Hai nơi dùng hai danh sách khác nhau**:

| Nơi | Danh sách "đơn vị khối lượng" | Đơn vị khác thì |
|---|---|---|
| Công thức (Lý thuyết) | `mg`, `gr`, `g`, `gram`, `ml` | **Cộng thẳng**, coi như đã là ĐVT kiểm kê |
| Phiếu huỷ | `mg`, `gr`, `g`, `gram`, `ml`, `kg`, `l`, `lit`, `lít` | **Giữ nguyên số**, coi như đã là ĐVT kiểm kê |

Hệ quả: công thức ghi `0,02 kg` sẽ thành **0,02 hộp**, ghi `1 muỗng` sẽ thành **1 hộp**. Hệ thống không báo lỗi gì. Đây là lỗi đã biết **MEA-08**. Quy ước hiện tại: ô *định lượng kế toán* chỉ dùng `gr`, `ml`, `mg` hoặc đúng ĐVT kiểm kê.

Ở tầng thấp hơn: `ml` được coi như `g` (1 ml ≈ 1 g), giống cách file Excel của kế toán làm.

> **Mobile (từ 10-12-2026).** Phiếu huỷ trên app cho chọn ĐVT kiểm kê, `ml` hoặc `gr`, nhưng chỉ khi nguyên liệu có số quy đổi (catalog trả `grams_per_unit`). App hiện dòng "≈ x chai" để người nhập kiểm. Bảng đơn vị ở `mobile/screens/Measurement/utils/cancellationUnits.ts` được giữ khớp với `MeasurementWasteCalculator::GRAMS_PER_UNIT` của Finance. **Sửa bảng ở một bên thì phải sửa cả bên kia.**

## Thiếu số quy đổi thì sao?

Nếu một nguyên liệu không có tỷ lệ quy đổi pha chế, KL / bao bì lẫn KL thực dùng, và ĐVT không phải kg, mà công thức lại ghi gram:

- `recipeGramsPerUnit()` trả `null`, nên nguyên liệu bị đánh dấu `missing_factor = true`.
- **Toàn bộ phần gram của cả kỳ bị bỏ**, Lý thuyết thành `null`, và màu là ⚪ "Chưa có DL".
- Không có cảnh báo nào trên màn hình. Nguyên liệu cứ thế lặng lẽ rơi khỏi danh sách đỏ (lỗi đã biết **MEA-07**).

## Bán thành phẩm (BTP)

**BTP** là thứ cửa hàng tự làm từ nguyên liệu: cốt trà, trân châu đã nấu, trà sữa pha sẵn… BTP không có trong KiotViet và không có công thức bán. BTP chỉ xuất hiện ở hai chỗ:

- **Huỷ BTP**, ví dụ đổ 3,3 lít cốt trà cuối ngày.
- **Đếm tồn BTP** cuối kỳ, ví dụ còn 1 kg trân châu đã nấu.

Khi đó hệ thống **bung ngược** BTP ra nguyên liệu gốc:

```
CỐT TRÀ LÀI: 100 g trà lài khô → 1650 ml cốt
Trà lài có ĐVT = kg  →  1 ml cốt = 0,1 kg ÷ 1650 = 0,0000606 kg trà

Huỷ 3300 ml cốt  →  3300 × 0,0000606 = 0,2 kg trà lài  →  cộng vào cột Huỷ của TRÀ LÀI
```

> **Trong code.** Bảng `semi_finished_products` và `semi_finished_components` (`ingredient_id`, `qty_per_unit`). **Hệ số `qty_per_unit` do frontend tính** (form `SemiFinishedModal.tsx`, từ "dùng X gram làm ra N đơn vị") rồi gửi lên. Server chỉ kiểm hệ số lớn hơn 0 và lưu. `SemiFinishedProduct::expand($qty, $unit)` nhân `qty × qty_per_unit`. Nếu BTP định nghĩa theo gr/ml mà dòng huỷ ghi `kg`/`lít` thì nhân thêm 1000.
>
> Cờ `track_stock` (từ 08-12-2026): BTP loại "CỐT …" pha trong ngày rồi bỏ, nên không đếm tồn và không hiện ở màn đồng kiểm. Vẫn huỷ được bình thường.

## Nhóm nhãn thay thế (gộp nhãn)

Một số thứ có nhiều nhãn hàng dùng thay nhau, ví dụ nhãn ngâm FRESKO / NIF / YIFON. Công thức chỉ trỏ tới **một** nhãn, nhưng cửa hàng có thể dùng nhãn khác. So từng nhãn riêng thì một nhãn ra 0%, nhãn kia ra 150%.

Giải pháp: đặt cùng giá trị `substitute_group` cho các nhãn. Bảng So sánh sẽ **gộp thành một dòng**:

1. Chọn **nhãn đại diện** = nhãn có (tồn cuối + nhập) quy ra gram lớn nhất.
2. Đổi mọi số của từng nhãn ra gram (theo KL / bao bì của nhãn đó), rồi ra ĐVT của nhãn đại diện, rồi cộng.
3. Tính tỷ lệ trên tổng nhóm.

> **Cạm bẫy trong code.** `poolSubstituteGroups()` dùng `gramsPerInventoryUnit() ?: 1.0`. Nhãn thiếu KL / bao bì bị coi như **1 g/ĐVT** mà không báo gì. Ngoài ra snapshot của kỳ đã chốt **không lưu** thông tin gộp nhãn (MEA-11).

## Hàng bán thẳng

Bánh, ăn vặt, quà tặng, ấn phẩm: bán 1 cái tức là dùng 1 cái. Các món thuộc những nhóm này ở trang *Tài chính → Cấu hình* được **tự tạo thành nguyên liệu**, kèm công thức 1:1 (`ConfigIngredientSync`, lệnh `measurement:sync-config-ingredients`, nút "Đồng bộ từ Cấu hình").

---

### Tự kiểm tra

1. SM cân hộp vải mở dở được 113 g. Tồn lẻ là bao nhiêu hộp?
2. Công thức ghi "0,04 kg vải". Lý thuyết sẽ sai thế nào?
3. Bạn đổi bảng đơn vị trong `cancellationUnits.ts` của app. Còn phải sửa ở đâu nữa?

<details><summary>Đáp án</summary>

1. 113 ÷ 565 (tham chiếu lẻ) = **0,2 hộp**.
2. `kg` không nằm trong danh sách đơn vị khối lượng của công thức, nên mỗi ly bị cộng **0,04 hộp** thay vì 40 g ÷ 300 = 0,133 hộp. Lý thuyết thấp đi khoảng 3,3 lần (MEA-08).
3. `MeasurementWasteCalculator::GRAMS_PER_UNIT` ở Finance, và cách `MeasurementMobileGateController` tính `grams_per_unit` trong catalog.

</details>

Đọc tiếp: [03 — Tính Lý thuyết](03-tinh-ly-thuyet.md)
