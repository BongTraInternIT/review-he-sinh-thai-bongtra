# 8. Từ điển: chữ trên màn hình ↔ tên trong code

Sắp theo nhóm. Cột cuối là tên bảng / cột / hàm để bạn `grep`.

## Kho và kỳ

| Trên màn hình | Nghĩa | Trong code |
|---|---|---|
| Nguyên liệu, mặt hàng | Thứ cửa hàng mua về và dùng hết | `ingredients` |
| Nhóm hàng | Nhóm để xếp trên bảng | `ingredients.group_name` |
| ĐVT, đơn vị kiểm kê | Đơn vị đếm kho (hộp, bịch, kg…) | `ingredients.inventory_unit` |
| Kỳ kiểm kê | Khoảng giữa hai lần đếm kho của một CN | `inventory_periods` |
| Khoảng ngày dữ liệu | Ngày có bán/huỷ/nhập được tính vào kỳ | `InventoryPeriod::dataWindow()`, `data_from`/`data_to` |
| Kỳ tự mở | Kỳ tạo lúc 23:30 cuối tháng | `is_auto_opened`, lệnh `measurement:auto-open-periods` |
| XNT | Xuất – Nhập – Tồn: bảng kho của kỳ | `inventory_movements` |
| Tồn đầu | Tồn lúc bắt đầu kỳ | `opening_qty` (+ `_whole`, `_loose_g`, `_semi`) |
| Nhập | Mua thêm trong kỳ (KiotViet) | `received_qty`, `received_value` |
| Xuất huỷ | Bỏ đi có phiếu | `waste_qty` |
| Tồn cuối | Đếm thực tế cuối kỳ | `closing_qty` (+ `_whole`, `_loose_g`, `_semi`) |
| Xuất thực SD, Thực SD | Lượng thật sự dùng | `actual_usage_qty` |
| SL nguyên / SL lẻ (gr) | Số đơn vị chưa mở / gram cân phần mở dở | `*_qty_whole` / `*_qty_loose_g` |
| Số âm (ô đỏ) | Thực SD < 0 | `has_data_issue` |
| Đồng kiểm | SM đếm kho cuối kỳ | quyền `measurement_mobile.co_count`; `CoCountScreen` |
| Xác nhận hoàn tất đồng kiểm | SM báo đã đếm xong | `co_count_confirmed_at`, `…_by_name` |
| Mặt hàng cần đồng kiểm | Danh sách phải đếm | `inventory_periods.excluded_ingredient_ids` (lưu danh sách **bỏ**) |
| Ngưng nhập hàng / Ngưng dùng | Ẩn khỏi đồng kiểm | `is_purchasing = false` / `is_active = false` |
| Chốt kỳ | Đóng băng số | `status = 'closed'`, `closeAndSnapshot()` |
| Số đóng băng, snapshot | Bản chụp lúc chốt | `measurement_period_snapshots` |
| Phiếu kiểm kê | Bản in danh sách đếm | `InventorySheetService`, `inventory_sheet_pdf.blade.php` |
| Lịch sử thay đổi | Log sửa ô XNT | `measurement_movement_logs` |

## Bán hàng và công thức

| Trên màn hình | Nghĩa | Trong code |
|---|---|---|
| FABI / IPOS | Máy bán hàng; nguồn số ly | `sales_items` → `dish_sales` |
| Mã món | Mã của món trên FABI | `product_code` |
| Định lượng, công thức | Nguyên liệu cho 1 ly | `recipe_items` |
| Định lượng công thức | Lượng theo cách pha (5 trái, 1 muỗng) | `recipe_quantity`, `recipe_unit` |
| Định lượng kế toán | Lượng **dùng để tính** (gram…). Trống thì dùng định lượng công thức | `accounting_quantity`, `accounting_unit` |
| Định lượng bán / NV uống | Hai bộ công thức của một món | `recipe_items.is_internal` = false / true |
| Ly dùng công thức NV uống | Đơn nội bộ + (-LK / KHÁCH MANG LY / topping) | `dish_sales.staff_recipe`, `DishSalesProjector::isStaffLine()` |
| Đơn nội bộ | Đơn thuộc chương trình loại Nội bộ | `sales_items.is_internal` |
| Mức ngọt (-100N, -70N…) | Lựa chọn độ ngọt; hậu tố mã | `recipe_sweetness_dosages.source_product_code`; `dish_sales.sweetness_suffix` |
| Ghi chú "ĐƯỜNG ĐÁ" | Dòng hoá đơn cho biết mức ngọt | `dish_sales.is_sweetness_note` |
| Món chưa xác định độ ngọt | Ly không ghi chú, tính như 100N | `GET measurement/unmatched-sweetness` |
| Ly test | Ly pha thử, khai nguyên liệu trực tiếp | `sales_item_test_ingredients` |
| Món đã bán chưa có công thức | Cảnh báo vàng | `MeasurementChangeSetService` (warnings) |
| Không cần công thức | Ẩn món khỏi cảnh báo | `measurement_settings.ignored_product_codes` |
| Áp dụng từ ngày, phiên bản | Ngày hiệu lực | `effective_from`/`effective_to`; `RecipeVersionService` |
| File Đo lường kế toán → Xem & duyệt | Nạp Excel kế toán thành bộ thay đổi chờ duyệt | `measurement_change_sets`, `MeasurementWorkbookParser` |

## Quy đổi

| Trên màn hình | Nghĩa | Trong code |
|---|---|---|
| KL / bao bì (gr) | Gram của 1 ĐVT theo bao bì | `package_weight_g`, `gramsPerInventoryUnit()` |
| KL thực dùng (gr) | Phần dùng được; dự phòng | `actual_usable_weight_g` |
| Tham chiếu lẻ (gr/ĐVT) | Gram **cân được** = 1 ĐVT (SL lẻ, huỷ) | `loose_reference_g`, `looseGramsPerUnit($date)` |
| Tỷ lệ QĐ, tỷ lệ quy đổi pha chế (gr/ĐVT) | Gram **công thức** = 1 ĐVT (Lý thuyết) | `recipe_conversion_g`, `recipeGramsPerUnit($date)` |
| (phiên bản quy đổi) | Hai số trên theo ngày | `ingredient_conversion_versions` |
| Bán thành phẩm, BTP | Cốt, trân châu nấu… tự làm | `semi_finished_products`, `semi_finished_components.qty_per_unit`, `expand()` |
| Có đếm tồn khi đồng kiểm | BTP có tồn qua kỳ | `semi_finished_products.track_stock` |
| Nhóm hàng thay thế, gộp nhãn | Nhiều nhãn dùng thay nhau | `ingredients.substitute_group`, `poolSubstituteGroups()` |
| Mã KiotViet | Mã hàng trong phần mềm mua hàng | `ingredient_kiotviet_codes` |
| Mã KiotViet chưa liên kết | Mã trong file không khớp nguyên liệu nào | `inventory_periods.kiotviet_unmatched` |
| Hàng bán thẳng | Bánh, quà… công thức 1:1 | `ConfigIngredientSync` |

## Kết quả

| Trên màn hình | Nghĩa | Trong code |
|---|---|---|
| Pha chế (bán) / (NV uống) | Tổng định lượng công thức, chưa quy đổi | `sold_recipe_qty` / `internal_recipe_qty` |
| Lượng quy đổi (lý thuyết), Định mức LT | Lý thuyết theo ĐVT | `theoretical_converted` (= `sold_converted + internal_converted`) |
| Tỷ lệ (SD) | Thực SD ÷ Lý thuyết | `ratio` |
| Bình thường / Lệch nhẹ / Lệch nhiều / Chưa có DL | 🟢 / 🟡 / 🔴 / ⚪ | `status`: `normal` / `warning` / `critical` / `no_data`; `usageStatus()` |
| Ngưỡng cảnh báo, biên độ | Mặc định 5% | `measurement_settings.deviation_margin_percent` |
| Áp dụng so sánh | Tắt thì ẩn khỏi So sánh | `ingredients.show_in_compare` |
| Lệch (SL) | Lý thuyết − Thực SD, thay cho % | `ingredients.deviation_by_quantity` |
| Tỷ lệ tuân thủ | 🟢 ÷ (🟢+🟡+🔴) | tính ở FE (`Overview/`) |
| Tỷ lệ huỷ | Huỷ ÷ (Tồn đầu + Nhập) | tính ở FE (`OverviewWasteTable`) |
| Tỷ lệ SD trung bình | TB cộng tỷ lệ của các nguyên liệu kế toán chọn | `inventory_periods.usage_avg_ingredient_ids`, `utils/usageAverage.ts` |
| Đơn giá nhập, GT tồn cuối, tiền huỷ | Tiền | `unit_price`, `closing_value`, `waste_value`; `MeasurementPriceResolver` |
| Danh sách hoá đơn | Drilldown ô Pha chế | `GET measurement/sales-drilldown` |

## Người và quyền

| Trên màn hình | Nghĩa | Trong code |
|---|---|---|
| SM, cửa hàng trưởng | Người quản lý ca của chi nhánh | quyền `shift.manage` + `authorized_branch_ids` |
| Thu ngân trong ca | Có ca thu ngân đúng ngày | `ShiftWindowHelper::cashierBranchIdsOnDate()` |
| Quản lý đo lường | Kế toán phụ trách | `finance_measurement.manage` |
| Báo huỷ / Đồng kiểm (app) | Quyền app | `measurement_mobile.cancel` / `measurement_mobile.co_count` |
| Cổng gác, gate | Office kiểm quyền rồi chuyển sang Finance | `MeasurementMobileGateController`, `MeasurementCancellationGateController`, header `X-Office-Gate` |
| Phạm vi chi nhánh | CN user được xem trong Tài chính | Finance `BranchScope`, `ScopeBranchAccess` |

## Viết tắt

| Viết tắt | Đầy đủ |
|---|---|
| CN | Chi nhánh (`CN1`…`CN5`) |
| ĐVT | Đơn vị tính (ở đây: đơn vị kiểm kê) |
| XNT | Xuất – Nhập – Tồn |
| SD, TSD | Sử dụng, thực sử dụng |
| LT | Lý thuyết |
| BTP | Bán thành phẩm |
| NV | Nhân viên |
| SM | Store Manager, cửa hàng trưởng |
| QĐ | Quy đổi |
| -LK | Khách / nhân viên mang ly riêng |
| -100N, -70N… | Mức ngọt 100%, 70%… |
| MEA-xx | Mã lỗi trong issue `BongTraOffice-Website#168` |

Quay về: [README](README.md)
