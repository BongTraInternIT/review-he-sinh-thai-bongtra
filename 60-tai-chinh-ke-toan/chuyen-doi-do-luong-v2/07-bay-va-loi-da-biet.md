# 7. Bẫy khi sửa code và lỗi đã biết

## 7.1. Mười hai cái bẫy khi sửa code

Mỗi bẫy dưới đây đều có thể làm số sai **mà không báo lỗi gì**.

| # | Bẫy | Vì sao nguy hiểm | Cách tránh |
|---|---|---|---|
| 1 | **Ghi `inventory_movements` không qua model** (`DB::table()->update`, `insert`, `upsert` hàng loạt) | Hook `saving` không chạy, nên `opening_qty`/`closing_qty`/`actual_usage_qty` không được tính lại | Luôn `$movement->save()` |
| 2 | **Hai danh sách đơn vị khối lượng** khác nhau: công thức (`MeasurementCalculationService::WEIGHT_UNITS`, không có kg/l) và phiếu huỷ (`MeasurementWasteCalculator::GRAMS_PER_UNIT`, có kg/l) | Thêm đơn vị một bên mà quên bên kia thì cùng một chữ "kg" bị hiểu hai kiểu | Sửa cả hai, cộng với `mobile/…/utils/cancellationUnits.ts` (bản sao trên app) |
| 3 | **Quy tắc NV uống viết hai lần**: `DishSalesProjector::isStaffLine()` (PHP) và `syncFlags()` (SQL) | Sửa một chỗ thì dữ liệu chiếu mới và cũ lệch nhau | Sửa cả hai, rồi chạy `measurement:rebuild-dish-sales --sync-flags --dry-run` |
| 4 | **Drilldown hoá đơn có logic riêng** (`MeasurementReportController::salesDrilldown`) | Sửa cách tính Lý thuyết mà không sửa drilldown thì danh sách hoá đơn càng lệch ô (MEA-10) | Khi đổi `theoreticalUsage()`, kiểm luôn drilldown |
| 5 | **Route gate phải đứng trước catch-all** `finance-api/{path}` trong Office `routes/api.php` | Đặt sau thì request đi proxy thường, thiếu `X-Office-Gate`, và thu ngân bị 403 | Thêm route gate ngay dưới các route gate hiện có |
| 6 | **Endpoint Finance mới phải khai `finance_paths`** trong Office `config/page_permissions.php` | Thiếu thì proxy trả 403 | Thêm path vào đúng tab, hoặc `finance_shared_reads` nếu là GET dùng chung |
| 7 | **Ngày của kỳ dùng cast `date:Y-m-d`** (comment dài trong `InventoryPeriod`) | Đổi về `date` trơn thì JSON ra giờ UTC, và form sửa kỳ lùi một ngày thật trong DB | Đừng đổi cast; FE gửi chuỗi `YYYY-MM-DD` |
| 8 | **Hệ số BTP do frontend tính** (`SemiFinishedModal.tsx`), server chỉ lưu `qty_per_unit` | Sửa công thức quy đổi BTP ở backend sẽ không có tác dụng với BTP đã lưu | Sửa ở FE, rồi lưu lại các BTP cần thiết |
| 9 | **Snapshot không lưu thông tin gộp nhãn** (`substitute_group`, `merged_ingredients`) | Kỳ đã chốt hiện dòng gộp khác lúc chốt (MEA-11) | Nếu thêm cột hiển thị cho kỳ chốt, nhớ thêm vào snapshot |
| 10 | **Tài liệu cũ trong code**: docblock đầu `MeasurementCalculationService` ("chia `package_weight_g`") và phần cuối `prompts/FEATURES/measurement.md` | Mô tả cách tính v1, sai với code hiện tại (MEA-30) | Tin code + changelog. Sửa docblock khi chạm tới |
| 11 | **Không có idempotency / ràng buộc unique** cho phiếu huỷ và kỳ | Retry do mạng chập chờn tạo phiếu trùng, huỷ bị cộng hai lần; tạo kỳ đồng thời ra kỳ trùng | Khi sửa luồng tạo, cân nhắc thêm unique hoặc khoá |
| 12 | **Import không có transaction bao cả file** (`importMovements`, `importKiotViet`); chốt kỳ tính `compare()` **ngoài** transaction, không khoá dòng | Lỗi giữa chừng để lại dữ liệu dở; ghi XNT xen lúc chốt có thể chụp snapshot lệch (MEA-R03, R05) | Khi động tới, bọc `DB::transaction` và `lockForUpdate` |

Thêm ba điều cần biết:

- `closePeriod`, `reopenPeriod`, `storePeriod` ở Finance **không** gọi `authorizeBranchWrite()`, khác với các hàm ghi còn lại. Finance đang dựa vào proxy Office để chặn (MEA-06).
- `POST measurement/periods/monthly` và hàm `findOrCreateMonthlyPeriod` trong `inventoryService.ts` là **code chết**: không màn hình nào gọi.
- `GET measurement/overview` cũng là endpoint chết (MEA-29). Tab Tổng quan dùng `compare-all-branches`.

## 7.2. Lỗi đã biết (issue #168, cả 30 mục còn mở lúc 14-12-2026)

Chỉ liệt kê các lỗi **ảnh hưởng tới số** hoặc **tới việc bạn sẽ sửa code**. Danh sách đầy đủ nằm trong issue.

### Mức cao

| Mã | Lỗi | Tránh tạm trong lúc chờ sửa |
|---|---|---|
| **MEA-01** / BUG-028 | SM tự chốt / mở lại / xoá kỳ của chi nhánh mình (nút hiện cho người có quyền "use" tab XNT, MEA-26) | Quy ước: chỉ kế toán làm |
| **MEA-02** | Phiếu huỷ là kẽ hở hợp thức hoá hao hụt (không bắt ảnh, không duyệt) | Kế toán xem Tỷ lệ huỷ + lý do mỗi kỳ |
| **MEA-07** / BUG-048 | Thiếu số quy đổi thì nguyên liệu lặng lẽ thành ⚪ | Định kỳ lọc nguyên liệu có công thức gram mà thiếu cả 3 số |
| **MEA-14** | Chưa kỳ nào được chốt đều đặn, nên mọi sửa "tại chỗ" làm đổi số mọi tháng | Chốt kỳ sau khi đã điều tra |
| P0 dữ liệu / BUG-043 | Tồn đầu chỉ kế thừa một lần; kỳ trước thiếu đếm thì cả chuỗi sau sai | Sửa tay tồn đầu |

### Mức trung bình

| Mã | Lỗi |
|---|---|
| MEA-03 | Phiếu huỷ lập mới vào ngày thuộc kỳ đã chốt: không tính vào đâu |
| MEA-04 / BUG-085 | Người không có quyền tab Định lượng vẫn đọc / xuất được công thức qua API |
| MEA-05 / BUG-079 | `X-Office-Gate` là HMAC tĩnh |
| MEA-08 | Đơn vị `kg`, `l`, `muỗng`… trong công thức bị cộng thẳng như ĐVT |
| MEA-09 | Kỳ vừa tự mở thành "kỳ mới nhất" trên bảng tổng hợp |
| MEA-10 | Danh sách hoá đơn không cộng ra đúng ô Pha chế |
| MEA-11 | Snapshot thiếu thông tin gộp nhãn |
| MEA-12 | Tỷ lệ trễ tới 30 giây sau khi sửa ô (cache) |
| MEA-15 | "Nhập Excel công thức" bỏ qua phiên bản |
| MEA-16 | Nhập Excel XNT: cột thiếu thành 0; nhận cả cột "Xuất huỷ" từ file |
| MEA-17 | File KiotViet sai chi nhánh / sai tháng vẫn được ghi |
| MEA-22 | Mỗi dòng huỷ tính lại cả kỳ (chậm) |
| MEA-24 / BUG-044 | Lưới XNT không chặn phản hồi cũ khi đổi kỳ nhanh, nên có thể ghi nhầm kỳ (`useInventory.ts`) |
| MEA-28 | Test mỏng |

### Mức thấp / thông tin

MEA-06 (kiểm quyền kỳ không đồng nhất), MEA-13 (một ngưỡng ±5% cho mọi nguyên liệu), MEA-18 (không chặn kỳ chồng lấn), MEA-19 (checklist chốt chỉ tham khảo), MEA-20 (áp change-set đã bị thay), MEA-21 (phiếu huỷ nhận `branch_code` tuỳ ý), MEA-23 (hiệu năng), MEA-25 (ô 0 vs chưa đếm), MEA-26 (nút chốt cho SM), MEA-27 (đổi tên trang), MEA-29 (endpoint chết), MEA-30 (viết lại tài liệu feature).

## 7.3. Thứ tự sửa gợi ý (theo bản đánh giá 09-12)

1. **Cho biết dữ liệu đủ chưa trước khi đọc số**: màn "sẵn sàng" theo chi nhánh/kỳ (đủ ngày bán, đã đếm, đã import KiotViet, đủ quy đổi, đủ công thức). Chặn chốt khi thiếu. Giải luôn MEA-07, MEA-09.
2. **Siết quyền chốt / mở / xoá kỳ** (MEA-01, MEA-26, MEA-06).
3. **Sửa gate**: ký request có thời hạn thay cho HMAC tĩnh (MEA-05).
4. **Sửa race lưới XNT** (MEA-24).
5. **Thêm test** cho chuỗi đầy đủ: bán → công thức → huỷ → đếm → so sánh → chốt (MEA-28).

---

### Tự kiểm tra

1. Bạn thêm đơn vị `lít` cho công thức. Cần sửa những file nào?
2. Vì sao không nên dùng `upsert` để import XNT nhanh hơn?

<details><summary>Đáp án</summary>

1. `MeasurementCalculationService::WEIGHT_UNITS` và `toGrams()` (Finance). Kiểm lại `MeasurementWasteCalculator::GRAMS_PER_UNIT` và `cancellationUnits.ts` để ba nơi hiểu giống nhau. Thêm test.
2. `upsert` không chạy hook `saving`, nên Thực SD và tồn quy đổi không được tính.

</details>

Đọc tiếp: [08 — Từ điển](08-tu-dien.md)
