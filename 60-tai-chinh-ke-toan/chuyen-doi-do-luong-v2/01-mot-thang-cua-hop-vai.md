# 1. Một tháng của hộp vải

Chương này đi theo **một nguyên liệu** ở **một chi nhánh** trong **một tháng**. Mọi khái niệm còn lại của module chỉ là chi tiết thêm vào câu chuyện này.

> Số liệu là **minh hoạ**, giống ví dụ trong v1. Mã món `TV01` là mã giả.

## Nhân vật

| Ai / cái gì | Vai trò trong câu chuyện |
|---|---|
| **VẢI ĐÓNG HỘP 565GR** | Nguyên liệu. Kho đếm theo **hộp** |
| **Trà vải** (mã `TV01`) | Món dùng nguyên liệu này: **40 g cái vải** mỗi ly |
| **CN1** | Chi nhánh |
| **Kỳ 11** | "Kỳ 31/10/2026 - 30/11/2026": khoảng thời gian giữa hai lần đếm kho |
| **Kế toán** | Khai công thức, nhập file KiotViet, đọc kết quả, chốt kỳ |
| **SM** (cửa hàng trưởng) | Đếm kho cuối tháng, sửa phiếu huỷ |
| **Thu ngân** | Báo huỷ hàng trong ca |

## Bước 0 — Chuẩn bị (làm từ trước, một lần)

Kế toán khai **nguyên liệu** ở tab *Tham chiếu quy đổi*:

| Ô trên form | Giá trị | Ý nghĩa ngắn |
|---|---|---|
| Đơn vị kiểm kê (ĐVT) | hộp | Kho đếm bằng hộp |
| KL / bao bì | 565 g | Hộp nặng 565 g, tính cả nước ngâm |
| Tham chiếu lẻ | 565 g / hộp | Cân hộp mở dở được 565 g thì coi là 1 hộp |
| Tỷ lệ quy đổi pha chế | 300 g / hộp | Mỗi hộp chỉ cho ra khoảng 300 g cái vải dùng để pha |

Rồi khai **công thức** ở tab *Định lượng bán*: món `TV01` cần 40 g VẢI ĐÓNG HỘP 565GR. Công thức *NV uống* (ly nhân viên) của `TV01` cũng là 40 g.

> Vì sao cần tới 3 con số quy đổi: xem [chương 2](02-quy-doi-don-vi.md). Lúc này chỉ cần nhớ: **gram trong công thức chia 300**, còn **gram cân phần lẻ chia 565**.

> **Trong code.** Nguyên liệu là một dòng `ingredients` (các cột `inventory_unit`, `package_weight_g`, `loose_reference_g`, `recipe_conversion_g`). Công thức là các dòng `recipe_items` (`product_code`, `ingredient_id`, `recipe_quantity`/`recipe_unit`, `accounting_quantity`/`accounting_unit`, `is_internal`). Tất cả nằm ở DB Finance.

## Dòng thời gian của kỳ 11

```
 31/10          01/11 ─────────── trong tháng ─────────── 30/11            đầu tháng 12
   │              │                                         │                   │
 SM đếm kho     bán hàng mỗi ngày, import FABI          23:30 hệ thống      kế toán nhập KiotViet,
 cuối kỳ 10     thu ngân báo huỷ khi có hàng hỏng       TỰ MỞ kỳ 11         xem So sánh, chốt kỳ
 (= 10 hộp)                                             SM đếm kho kỳ 11
```

### ① 31/10 — đếm kho kỳ trước

SM đếm kho cuối kỳ 10: còn **10 hộp nguyên**, không có hộp mở dở. Số này lưu vào tồn cuối của kỳ 10.

### ② 01/11 → 30/11 — bán hàng

Mỗi ngày máy FABI/IPOS ghi hoá đơn. Kế toán (hoặc luồng n8n tự động) import file bán hàng vào Finance. Cả tháng CN1 bán **600 ly** `TV01` cho khách, cộng **15 ly** cho nhân viên uống.

> **Trong code.** File FABI → bảng `sales_items` → `DishSalesProjector` chép sang bảng `dish_sales`. Mỗi dòng `dish_sales` có `branch_code_canonical = 'CN1'`, `order_date`, `product_code`, `quantity`, và cờ `staff_recipe` cho biết dùng công thức *bán* hay *NV uống*. Module đo lường **chỉ đọc `dish_sales`**.

### ③ 12/11 — thu ngân báo huỷ 1 hộp

Một hộp vải bị phồng. Thu ngân mở app → *Kiểm kê hàng* → *Báo huỷ*, chọn VẢI ĐÓNG HỘP 565GR, số lượng **1 hộp**, lý do "Hư hỏng".

Điểm bất ngờ: **lúc này kỳ 11 chưa tồn tại** (đến 30/11 mới tự mở). Phiếu huỷ vẫn được lưu với ngày huỷ 12/11, chỉ là chưa được cộng vào kỳ nào.

> **Trong code.** Phiếu lưu ở `measurement_cancellations` (đầu phiếu: chi nhánh, `cancel_date`) và `measurement_cancellation_items` (từng dòng: nguyên liệu, `qty_decrease`, `unit`). Khi lưu, `MeasurementCancellationItemObserver` gọi `MeasurementWasteCalculator::recomputeForDate('CN1', '2026-11-12')`. Hàm này tìm kỳ chứa ngày 12/11, không thấy nên không làm gì.

### ④ 30/11 lúc 23:30 — hệ thống tự mở kỳ 11

Ngày cuối tháng, lúc 23:30, một tác vụ định kỳ tạo kỳ mới cho mỗi chi nhánh:

- Ngày bắt đầu = ngày kết thúc kỳ trước = **31/10**.
- Ngày kết thúc = hôm nay = **30/11**.
- **Tồn đầu** của từng nguyên liệu được chép từ tồn cuối kỳ 10, nên tồn đầu vải = **10 hộp**.
- Cột **Huỷ** được tính lại từ mọi phiếu huỷ trong khoảng 01/11 → 30/11, nên huỷ vải = **1 hộp**.

Vì sao khoảng dữ liệu bắt đầu từ 01/11 mà không phải 31/10? Vì ngày 31/10 là ngày đếm kho của kỳ 10, đã thuộc kỳ 10. Kỳ 11 lấy dữ liệu **từ ngày hôm sau**. Xem [chương 4](04-ky-xnt-huy-chot.md#khoang-ngay-du-lieu).

> **Trong code.** `routes/console.php` lên lịch lệnh `measurement:auto-open-periods` chạy 23:30 giờ VN, chỉ vào ngày cuối tháng. Lệnh (`AutoOpenInventoryPeriods`) tạo `inventory_periods` với `is_auto_opened = true`, gọi `InventoryPeriod::carryForwardOpeningBalancesFrom($previous)` rồi `MeasurementWasteCalculator::recomputePeriod()`. Mỗi nguyên liệu có một dòng `inventory_movements` trong kỳ.

### ⑤ Tối 30/11 — SM đếm kho

SM mở app → *Đồng kiểm kho*, chọn vải:

- **SL nguyên** (số hộp chưa mở): **12**
- **SL lẻ** (cân hộp đang mở dở, tính bằng gram): **282,5**

Hệ thống đổi ngay: 282,5 ÷ **565** (tham chiếu lẻ) = 0,5 hộp. Vậy **tồn cuối = 12,5 hộp**.

Đếm xong mọi mặt hàng, SM bấm **Xác nhận hoàn tất đồng kiểm**. App khoá sửa; trên web kế toán thấy nhãn "SM đã xác nhận".

> **Trong code.** App gọi `POST measurement-mobile/periods/{id}/movements` lên **Office**. `MeasurementMobileGateController` kiểm người này là SM của CN1, rồi chuyển sang Finance `POST measurement/periods/{id}/movements`. Finance lưu `closing_qty_whole = 12`, `closing_qty_loose_g = 282.5`. Trước khi ghi xuống DB, `InventoryMovement::recalculate()` tự tính `closing_qty` và `actual_usage_qty`. **Không client nào gửi Thực SD lên.**

### ⑥ Đầu tháng 12 — kế toán nhập file KiotViet

Kế toán xuất "Báo cáo xuất nhập tồn" từ KiotViet cho CN1, khoảng 01/11 → 30/11, rồi nạp vào tab XNT. Dòng vải trong file ghi nhập **90 hộp**, không trả hàng. Vậy cột **Nhập = 90**. Đơn giá nhập cũng được ghi lại để tính tiền.

> **Trong code.** `InventoryController::importKiotViet` dùng `KiotVietStockParser` đọc file `.xls`. Mỗi mã hàng KiotViet được khớp với nguyên liệu theo **mã** (bảng `ingredient_kiotviet_codes`) trước, rồi mới theo **tên**. Kết quả ghi vào `received_qty`, `received_value`, `unit_price` của dòng `inventory_movements`.

Lúc này bảng XNT của vải đã đủ số:

| Tồn đầu | + Nhập | − Tồn cuối | − Huỷ | = **Thực SD** |
|---|---|---|---|---|
| 10 | 90 | 12,5 | 1 | **86,5 hộp** |

### ⑦ Kế toán mở tab So sánh — Lý thuyết được tính

**Lý thuyết không lưu sẵn ở đâu cả.** Mỗi lần mở tab, Finance tính lại:

| Món | Loại | Số ly (01/11–30/11) | Lượng mỗi ly | Gram |
|---|---|---|---|---|
| TV01 | Bán | 600 | 40 g | 24.000 |
| TV01 | NV uống | 15 | 40 g | 600 |
| | | | **Cộng** | **24.600 g** |

Đổi ra hộp: 24.600 ÷ **300** (tỷ lệ quy đổi pha chế) = **82 hộp**.

**Tỷ lệ** = 86,5 ÷ 82 = **105,5%**, lớn hơn hoặc bằng 105% nên 🔴 **lệch nhiều**.

> **Trong code.** `GET measurement/periods/{id}/compare` → `MeasurementReportController` → (cache 30 giây) → `MeasurementCalculationService::compare()`. Hàm này gọi `theoreticalUsage()` để ra Lý thuyết, đọc `actual_usage_qty` từ `inventory_movements`, chia ra tỷ lệ, rồi gọi `usageStatus()` để chọn màu.

### ⑧ Kế toán điều tra

Cửa hàng dùng dư khoảng 4,5 hộp. Trước khi kết luận cửa hàng làm thất thoát, kế toán kiểm:

1. **Các chi nhánh khác có cùng lệch khoảng 5% không?** Nếu có, nghi con số 300 g/hộp hoặc 40 g/ly chưa đúng thực tế.
2. **Bấm ô "Pha chế"** để xem danh sách hoá đơn: có món nào dùng vải mà chưa khai công thức không?
3. **Số đếm và file KiotViet** đã đúng chưa? Xem lịch sử đồng kiểm.

Cách lần theo một con số từ góc nhìn dev: [chương 6](06-dieu-tra-mot-con-so.md).

### ⑨ Chốt kỳ

Kế toán bấm **Chốt kỳ**. Hệ thống hiện một checklist (còn thay đổi chờ duyệt không, có món chưa có công thức không, có Thực SD âm không…) chỉ để tham khảo, sau đó:

- Chụp toàn bộ bảng So sánh của kỳ lưu lại thành **snapshot**.
- Từ giờ kỳ 11 đọc số từ snapshot. Sửa công thức sau này cũng không làm đổi số kỳ 11.
- Bảng XNT bị khoá. Phiếu huỷ ngày trong kỳ không sửa / xoá được nữa.

> **Trong code.** `POST measurement/periods/{id}/close` → `MeasurementCalculationService::closeAndSnapshot()`. Hàm tính `compare()` một lần, rồi trong một transaction ghi các dòng `measurement_period_snapshots` và đặt `inventory_periods.status = 'closed'`.

## Tóm tắt: con số nào sinh ra ở bước nào

| Con số | Bước | Lưu ở | Ai/cái gì ghi |
|---|---|---|---|
| Quy đổi, công thức | 0 | `ingredients`, `recipe_items` | Kế toán (web) |
| Số ly bán | 2 | `dish_sales` | Import FABI → projector |
| Huỷ | 3, 4 | `measurement_cancellation_items` → cộng vào `inventory_movements.waste_qty` | Thu ngân/SM (app) → `MeasurementWasteCalculator` |
| Tồn đầu | 4 | `inventory_movements.opening_qty_*` | Lệnh tự mở kỳ (chép từ kỳ trước) |
| Tồn cuối | 5 | `inventory_movements.closing_qty_*` | SM (app) |
| Nhập | 6 | `inventory_movements.received_qty` | Kế toán (file KiotViet) |
| Thực SD | 5, 6 (mỗi lần lưu) | `inventory_movements.actual_usage_qty` | `InventoryMovement::recalculate()` |
| Lý thuyết, tỷ lệ, màu | 7 | **Không lưu** (tính khi xem) | `MeasurementCalculationService::compare()` |
| Số đóng băng | 9 | `measurement_period_snapshots` | `closeAndSnapshot()` |

---

### Tự kiểm tra

1. Thu ngân báo huỷ ngày 12/11 nhưng kỳ 11 chưa có. Số huỷ đó vào cột Huỷ lúc nào?
2. Lý thuyết của kỳ 11 được lưu trong bảng nào?
3. Nếu SM chưa đếm kho (tồn cuối = 0), tỷ lệ của vải sẽ là bao nhiêu?

<details><summary>Đáp án</summary>

1. Lúc 23:30 ngày 30/11, khi lệnh tự mở kỳ gọi `recomputePeriod()` cho kỳ mới.
2. Không bảng nào khi kỳ còn mở: tính lại mỗi lần xem. Khi kỳ đã chốt thì nằm trong `measurement_period_snapshots`.
3. Thực SD = 10 + 90 − 0 − 1 = 99. Tỷ lệ = 99 ÷ 82 ≈ 120,7%, 🔴 đỏ. Đây là lý do kỳ chưa đếm thì "đỏ hàng loạt".

</details>

Đọc tiếp: [02 — Quy đổi đơn vị](02-quy-doi-don-vi.md)
