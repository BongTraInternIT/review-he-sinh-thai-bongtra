# Đánh giá quá trình xây dựng và chất lượng — Chuyển đổi đo lường

> **Ngày khảo sát:** 09-12-2026 (Asia/Ho_Chi_Minh).  
> **Phạm vi:** code đang checkout của `BongTraOffice-Finance` (nhánh `feat/sweetness-dosage-edit`, HEAD `85ad4c34`), `BongTraOffice-Website` (cùng tên nhánh, HEAD `df6c9b9d`), Git history có trong máy, tài liệu task/spec và bộ dữ liệu mẫu tại `DEV_ZONE/MEASUREMENT/`.  
> **Không làm:** không sửa code, không truy cập production, không tạo/sửa dữ liệu, không đăng nhập Web/App thật. Vì vậy các kết luận về giao diện là **review tĩnh + typecheck**, không phải xác nhận E2E trên production.

## Kết luận điều hành

Đây **không phải** một tính năng “đổi đơn vị” đơn lẻ. Nó là module kiểm soát hao hụt nguyên liệu theo kỳ/cửa hàng, gồm tham chiếu quy đổi, công thức, doanh số món, XNT, nhập KiotViet, huỷ, bán thành phẩm, ảnh/đồng kiểm, khóa kỳ/snapshot, quyền và phạm vi chi nhánh. Phần hiện hữu có quy mô lớn: khoảng **7.564 dòng PHP** ở các tệp Finance có tên/liên quan Measurement/Inventory/Ingredient/Recipe/KiotViet, **9.349 dòng Web Measurement** và **3.398 dòng Mobile Measurement** (đếm theo tệp hiện checkout; chỉ là chỉ báo quy mô, không phải LOC thuần chức năng).

Có bằng chứng rõ rằng người làm đã hiểu nhiều chi tiết nghiệp vụ thực tế: phân biệt ba hệ quy chiếu gram/ĐVT; không dùng tồn KiotViet làm tồn chính thức; tách công thức bán và NV uống; đọc mức ngọt từ dòng ghi chú; quy BTP ngược về nguyên liệu; khóa số theo kỳ; dùng ca thu ngân/SM và phạm vi chi nhánh. Các rule đó bám vào file Excel thực và đều xuất hiện trong model/service/test, nên không phù hợp với kết luận “vibe code hoàn toàn”.

Nhưng chất lượng xây dựng chưa đạt mức có thể tin kết quả để chấm hiệu quả cửa hàng một cách tự động: dữ liệu mở kỳ/tồn đầu chưa được chứng minh đã hoàn chỉnh; nguyên liệu thiếu hệ số quy đổi biến mất khỏi lý thuyết/cảnh báo; phân quyền cho phép SM tự chốt/mở/xóa kỳ; Web còn race khi đổi kỳ; gateway liên dịch vụ có lỗ hổng phạm vi; và bộ kiểm thử mới chủ yếu kiểm các hàm/nhánh riêng lẻ. Do đó trạng thái hợp lý là **hệ thống trợ giúp đối soát có kiểm soát người**, chưa phải sổ đo lường đáng tin để tự ra kết luận/kỷ luật/đánh giá KPI.

## 1. Phạm vi nghiệp vụ và kiến trúc đã xây

### Bài toán mà hệ thống thực sự giải

Với từng chi nhánh và kỳ kiểm kê:

```text
Lý thuyết = số ly/món từ IPOS/FABI × công thức tại ngày bán
Thực sử dụng = tồn đầu + nhập - tồn cuối - huỷ
Tỷ lệ sử dụng = thực sử dụng / lý thuyết
```

Kết quả không chỉ là một con số: hệ thống phải lý giải lệch theo nguyên liệu, nhãn thay thế, món, ca/kỳ, huỷ, BTP và giá trị tiền. Đó là lý do đơn vị của công thức, cân đếm kho và file mua hàng không thể xử lý bằng một bảng conversion chung đơn giản.

### Sơ đồ thực thi

```text
Kế toán / vận hành                         Cửa hàng
Excel ĐO + công thức + KiotViet            App: đếm kho, đồng kiểm, ảnh, báo huỷ
          |                                             |
          v                                             v
     Office Web (React)  <--- Office backend: xác thực, quyền, ca, branch scope
          |                                             |
          +---------------- HMAC/SSO proxy ------------+
                                                        v
                         Finance Laravel: DB + conversion + XNT + report + snapshot
                              ^                  ^
                              |                  |
                        import IPOS/FABI      import KiotViet
                        -> dish_sales        (chỉ nhận SL nhập/giá)
```

**Phân vai kỹ thuật đã đúng hướng:** Finance giữ dữ liệu/tính toán; Office không nhân bản thuật toán mà làm BFF/gate kiểm danh tính, chi nhánh và ca. Route Finance có một bề mặt Measurement đầy đủ (`BongTraOffice-Finance/backend/routes/api.php:286-364`); Office đặt các route gate cụ thể trước proxy catch-all (`BongTraOffice-Website/backend/routes/api.php:248-278`).

## 2. Cách module được xây và dữ liệu đã được thu thập

### 2.1. Nguồn đầu vào đã thấy bằng chứng

| Nguồn / phòng ban | Dữ liệu đưa vào | Cách hệ thống dùng | Bằng chứng |
|---|---|---|---|
| Kế toán / Finance | File `ĐO LƯỜNG 06_2026.xlsx`, sau đó workbook tham chiếu | Danh mục nguyên liệu, 3 tham số quy đổi, công thức bán/NV uống, XNT, huỷ, số mẫu để seed/đối chiếu | `prompts/TASKS/14-07-2026/BUILD_MEASUREMENT.MD`; `MeasurementWorkbookParser`, `ReconcileMeasurementExcel`, `SeedMeasurementFromRealExcel` |
| Cửa hàng / SM / thu ngân | Đồng kiểm, tồn đầu/cuối nguyên + lẻ, BTP, ảnh, phiếu huỷ/lý do | Ghi XNT/huỷ; app đếm/đồng kiểm; cổng Office kiểm ca và branch | `MeasurementMobileGateController`, `MeasurementPhotoService`, `MeasurementCancellationGateController` |
| Mua hàng / kho | Excel BIFF8/XLS KiotViet xuất-nhập-tồn, mã hàng và giá trị | Chỉ lấy `Nhập = SL nhập - SL xuất trả`; map mã trước rồi mới map tên; ghi giá nhập | `InventoryController::importKiotViet`, `Parsers/KiotVietStockParser`, `IngredientKiotvietCodes` |
| Bán hàng / POS | FABI/IPOS đã import vào Finance | Project sang `dish_sales`, nhóm theo chi nhánh chuẩn, ngày, mã món, món NV/mức ngọt | `DishSalesProjector`; `MeasurementCalculationService::salesByProductQuery()` |
| Vận hành/menu/pha chế | Món mới, đổi công thức, mức ngọt, nhãn thay thế/BTP | Change set có cảnh báo và phê duyệt; version có ngày hiệu lực | `MeasurementChangeSetService`, `RecipeVersionService`, `IngredientConversionVersions` |
| Office HR/ca làm | Account, role, ca thu ngân, SM, branch assignment | Gate lập huỷ/đồng kiểm trên Web/App trước khi chuyển Finance | `MeasurementMobileAccessService`, `MeasurementCancellationGateController` |

### 2.2. Những chi tiết cho thấy đã khảo sát dữ liệu thật

- Tài liệu build chỉ rõ ba file nguồn và đặc điểm khó: ĐO có nhiều mini-table/công thức lồng, đồng kiểm có từng sheet ngày, KiotViet là BIFF8 nên không thể dùng reader XLSX. Đây là vấn đề đặc trưng dữ liệu, không phải thuật toán chung chung.
- `MeasurementCalculationService` dùng `dish_sales`, không lấy thẳng tổng tiền `sales_items`; tách `staff_recipe`, ngày bán và dòng mức ngọt. Có fallback cho mã khách mang ly `-LK` và quy ước mức ngọt thiếu ghi chú về `-100N` (`.../MeasurementCalculationService.php:68-185`).
- Một nguyên liệu có ba đại lượng khác nhau: khối lượng bao bì, tham chiếu lẻ và quy đổi pha chế. Hệ thống dùng phiên bản hiệu lực theo ngày cho các đại lượng đó, thay vì lấy một gram/ĐVT cố định.
- BTP không bị coi như nguyên liệu mua vào: khi huỷ/đếm, nó bung thành nguyên liệu gốc. Test đã ghi các case cốt trà và topping nấu chín (`tests/Unit/MeasurementConversionTest.php:16-38`).
- KiotViet được dùng cho nhập/đơn giá chứ không thay thế tồn thực tế. Đây là một quyết định nghiệp vụ đúng vì tồn chính thức đến từ đồng kiểm.

### 2.3. Các khoảng trống trong thu thập dữ liệu

1. Không có bằng chứng trong checkout rằng đã chốt một **data contract có owner/SLA** giữa Kế toán, Store, Mua hàng/KiotViet và POS: ai chịu trách nhiệm mã hàng mới, cutoff file, sửa số lịch sử, và thời hạn xử lý unmatched.
2. Nhập KiotViet vẫn có nhánh “bỏ qua/đánh dấu không đo lường” và mapping tên/mã. Đây là UX cần thiết, nhưng nếu không có quy trình duyệt định kỳ sẽ làm thiếu Nhập một cách hợp lệ về mặt kỹ thuật mà sai về kinh doanh.
3. `dish_sales` phụ thuộc pipeline import IPOS/FABI. Nếu file bán bị thiếu, nạp lại hoặc mapping branch/mã món sai, Lý thuyết sai trước khi module đo lường chạy. Không thấy test E2E từ file thô đến kết quả so sánh.
4. Lịch sử Excel có command seed/snapshot, nhưng không có bằng chứng run log/prod reconciliation để kết luận dữ liệu 5 chi nhánh đã khớp sổ thật.

## 3. Luồng tính toán và các biện pháp toàn vẹn

| Nhu cầu | Cách đã xây | Nhận xét |
|---|---|---|
| Đếm nguyên/lẻ | `InventoryMovement::recalculate()` đổi số nguyên + gram lẻ về ĐVT theo ngày đầu/cuối kỳ | Có tư duy đúng về thay đổi tham chiếu qua thời gian; xem `InventoryMovement.php:58-80` |
| Thực sử dụng | Server suy ra `opening + received - closing - waste`, không tin client gửi trực tiếp | Đúng hướng, và số âm được gắn `has_data_issue`, không che số |
| Huỷ | Header/dòng riêng, observer tính lại waste theo ngày/kỳ; transaction khi create/update | Có audit/revision và các lý do hủy; dữ liệu chưa map vẫn giữ để đối soát |
| Kỳ lịch sử | `closeAndSnapshot()` ghi snapshot trong transaction; report đọc snapshot khi closed | Là lớp bảo vệ quan trọng chống đổi công thức làm sai kỳ cũ |
| Đổi công thức/quy đổi | effective date, chặn sửa vào ngày đã bị kỳ closed bao phủ; change set áp dụng vào kỳ open | Hiểu đúng xung đột giữa linh hoạt và số lịch sử |
| Phạm vi | JWT/gate Office và Finance lọc branch lần hai | Thiết kế phòng thủ tốt trên giấy, nhưng có lỗ hổng gateway nêu ở §6 |
| Giá tiền | Giá ẩn theo quyền, resolver ưu tiên kỳ/ kỳ trước / nguyên liệu | Tốt hơn nhiều module chỉ tính lượng, nhưng cần kiểm audit thực tế |

## 4. Web và mobile: bề mặt đã có và đánh giá tĩnh

### Web

Route `/finance/measurement` có các vùng: tổng quan, tham chiếu/quy đổi-nguyên liệu, định lượng/công thức/mức ngọt, huỷ, XNT/nhập-export-KiotViet/chốt kỳ, so sánh và BTP. Từ code có các lớp hook/service/component riêng; không phải một trang CRUD monolithic.

Điểm tốt:

- Các thao tác chốt/mở, import, link mã, xử lý unmatched, log/ảnh, XNT và so sánh đều có luồng UI tương ứng.
- Nút huỷ, reason, lịch sử revision và cách hiện giá đã được tách theo quyền.
- Có cảnh báo món chưa có công thức, mức ngọt chưa khớp, mã KiotViet chưa map.

Điểm yếu xác nhận được:

- `SweetnessDosageModal.tsx:90,97` còn dùng `window.confirm`, trái với quy ước dự án yêu cầu `ConfirmModal`; đây là lỗi UX/nhất quán nhỏ nhưng là dấu hiệu review chưa chặt.
- Nhiều service/hook Measurement còn dùng `any` cho payload/response. Đây chưa phải lỗi nghiệp vụ, nhưng giảm sức mạnh typecheck đúng chỗ có số liệu nhạy cảm.
- Race đổi kỳ vẫn có cơ sở: `loadGrid` đóng over `period` (`useInventory.ts:134-151`), được gọi lại sau request lưu ô (`201-205`) mà không có abort controller/request sequence/kiểm tra period còn hiện hành. Khi người dùng đổi kỳ nhanh, response cũ có thể ghi movements/compare của kỳ cũ lên state của kỳ mới. Sổ lỗi đã ghi cùng finding (BUG-044).

### Mobile

App có hub Kiểm kê hàng, sheet kiểm kê, đồng kiểm, ảnh, lịch sử/lập-sửa huỷ, chọn chi nhánh, danh sách việc đo lường. Phân lớp Screen → hook → service nhìn chung đúng quy ước app (`mobile/screens/Measurement/` có 33 tệp; `measurementMobile.ts` làm API).

Điểm tốt:

- Giao diện app không chỉ hiển thị; có entry nghiệp vụ tại nơi phát sinh số: thu ngân/SM có thể báo huỷ, SM đồng kiểm, đính ảnh và xác nhận hoàn tất.
- Gate backend Office không tin UI: route mobile riêng kiểm user, ca/SM, branch và forward sang Finance (`MeasurementMobileGateController`).

Rủi ro vận hành:

- Xác nhận đồng kiểm **không tự khóa** sửa trên Web; app khóa ghi sau confirm nhưng Web vẫn là bề mặt có thể sửa cho người có quyền. Điều này có thể đúng chủ đích “kế toán cần chỉnh”, nhưng cần quy trình hai người hoặc audit review trước chốt kỳ.
- App phụ thuộc kết nối/proxy và không thấy hàng đợi offline/idempotency key cho việc lập huỷ/ghi số. Timeout/retry có thể tạo thao tác lặp nếu gateway hoặc client retry không có contract chống trùng.
- Không có kết quả kiểm E2E trên máy thật (camera upload, Android keyboard/modal, mạng kém, đặc quyền SM/cashier) trong checkout. Không được suy diễn là đã qua UAT.

## 5. Lịch sử Git: thời gian, nhịp phát triển và quy mô thay đổi

### Mốc nhìn thấy trong Git

| Thời gian | Bằng chứng | Ý nghĩa |
|---|---|---|
| 30-06–14-07-2026 | migration mang ngày 30-06/03-07; tài liệu `BUILD_MEASUREMENT.MD` mô tả phase 0–6 và file Excel thật | Có thiết kế/đợt xây nền ban đầu từ cuối tháng 6–giữa tháng 7; timestamp tên migration không tự chứng minh ngày deploy |
| 20-08 | Web commit `7c3807a8`: SweetnessDosageModal | Bắt đầu xử lý biến thể mức ngọt trên UI |
| 04–15-09 | Finance `a779bb3`, `deba4c7`, `745bdbf` | Chuyển nguồn món sang `dish_sales`, log movement, branch guard, sửa kỳ trước/matching |
| 09–14-10 | Finance `35c1bf6`, `4c31bc9`; Web `0c85d5e9` | Version effective-date/change set, snapshot seed; hub mobile/ảnh/đồng kiểm |
| 09-11 | Finance `7aae140`, `d2a03fc`; Web `d0709a6b`, `fd78e720` | Scope chi nhánh, sửa phiếu huỷ, reason/revision, giá KiotViet, usage average |
| 04–09-12 | Các commit Web/Finance cuối | Fix quyền xem huỷ app; lọc ngưng nhập/BTP; thử rồi revert UI average; sửa gram mức ngọt |

### Ước lượng thời lượng

- Khoảng lịch sử **nhìn thấy được**: cuối 06 đến 09-12-2026, gần **5 tháng rưỡi lịch**, không có cách đáng tin để đổi thành số giờ người làm.
- Nếu chỉ dùng các commit có message measurement rõ ràng: Finance có hoạt động ở 08 (1), 09 (4), 10 (2), 11 (3), 12 (7); Web ở 08 (1), 10 (2), 11 (4), 12 (8). Đây là **không liên tục** theo ngày và theo từng đợt, đặc biệt dồn mạnh vào 08–09/12.
- Commit lớn có mức thay đổi hàng nghìn dòng cùng nhiều domain: Finance `a779bb3` 73 files/2.872 thêm/1.282 xóa; Web `0c85d5e9` 92 files/5.686 thêm/422 xóa; Finance `35c1bf6` là đợt lớn bao gồm versioning, change set, reconciliation. Điều này phản ánh scope thực sự lớn, nhưng cũng làm review/change isolation khó.
- Cùng ngày 08-12 có feature usage-average rồi revert khoảng 16 phút sau ở cả Finance và Web. Đây là bằng chứng vòng phản hồi nhanh hoặc yêu cầu đổi, **không đủ** để kết luận cẩu thả; nó cho thấy thay đổi UI/nghiệp vụ cần UAT/gate tốt hơn.

## 6. Bug, lỗi nghiệp vụ và lỗi vận hành

Mức độ dưới đây đánh giá theo rủi ro số liệu đo lường; “xác nhận” nghĩa là thấy trong source hiện checkout, không đồng nghĩa đã tái hiện trên production.

| Ưu tiên | Tình trạng | Vấn đề / hậu quả | Bằng chứng | Việc nên làm |
|---|---|---|---|---|
| P0 trước khi dùng KPI | Xác nhận code + cần kiểm dữ liệu | Chưa chứng minh tồn đầu/lịch sử đã hoàn chỉnh; mở kỳ tự tạo/không có movement có thể làm tồn đầu 0, tỷ lệ đỏ hàng loạt. Kết quả không đủ để kết luận thất thoát. | BUG-043; `InventoryPeriod::carryForwardOpeningBalancesFrom()` chỉ kế thừa khi có kỳ/movement trước | Reconcile từng CN/kỳ với file gốc, dashboard “data readiness”, chặn báo cáo KPI nếu thiếu opening/closing/sales/mapping |
| P0 an ninh/phạm vi | Xác nhận từ review source | `X-Office-Gate` là HMAC tĩnh để bypass scope; JWT SSO không có `aud`, token không exp có thể được nhận vĩnh viễn. Nếu lộ/giả mạo gateway, có thể vượt branch scope. | BUG-079; Finance `BranchScope`, Office `FinanceClient` | Ký request có timestamp, nonce, method/path/body hash; exp/aud/issuer; Finance kiểm permission độc lập; revoke/rotate secret |
| P1 governance | Xác nhận từ quyền/issue review | SM có thể chốt/mở/xóa kỳ chi nhánh mình. Chốt là điểm đóng băng dữ liệu, không nên chỉ là thao tác của một người vận hành. | BUG-028 / issue #168; endpoint `periods/{period}/close|reopen|delete` | Tách quyền create/edit khỏi close/reopen/delete; close checklist + kế toán phê duyệt, reopen có lý do/audit và có thể cần hai người |
| P1 nghiệp vụ | Xác nhận code | Thiếu `recipeGramsPerUnit` đặt `missing_factor`; sau đó lý thuyết converted thành `null`. Thành phần vẫn có thể thực dùng nhưng mất mẫu số/cảnh báo. | `MeasurementCalculationService.php:222-235,295`; BUG-048 | Đưa vào hàng “chưa đủ quy đổi” luôn hiện, block close/đánh dấu report không đủ dữ liệu; alert owner mapping |
| P1 UI dữ liệu | Xác nhận tĩnh, chưa tái hiện | Race đổi kỳ: response cũ có thể thay state period mới; người dùng có thể nhìn/sửa nhầm bối cảnh. | `useInventory.ts:134-151,201-205`; BUG-044 | `AbortController` hoặc request id; reset state khi period đổi; chỉ apply response nếu `period.id` hiện tại khớp |
| P1 dữ liệu nguồn | Xác nhận thiết kế | Pipeline sale import có lỗi batch bị nuốt và dedupe “batch đầu thắng”, nên Lý thuyết có thể sai từ đầu mà Measurement không biết. | BUG-045, BUG-046 | Hợp đồng data quality giữa sales import và Measurement; hiển thị coverage/cảnh báo batch lỗi trước close |
| P2 phân quyền | Xác nhận từ review | Thu ngân/SM có thể tải toàn bộ công thức qua API, vượt nhu cầu tác nghiệp trên app. | BUG-085; Office `page_permissions.php` | Tách catalog tối thiểu mobile khỏi API công thức đầy đủ, kiểm Finance scope/field-level response |
| P2 vận hành | Suy luận có cơ sở | Map tên/mã KiotViet và “bỏ qua” unmatched có thể làm bỏ sót nhập hoặc gắn nhầm nguyên liệu; hệ thống cảnh báo nhưng không thấy workflow phê duyệt/đối soát định kỳ. | `InventoryController.php:490-581`, `IngredientKiotvietCodes` | Không cho close khi còn unmatched chưa được phê duyệt; log người bỏ qua; báo cáo mapping mới/đổi mapping |
| P2 UX/code health | Xác nhận tĩnh | `window.confirm` và nhiều `any` trong core web làm lệch quy ước và giảm kiểm soát type. | `SweetnessDosageModal.tsx:90,97`; các services/hooks Measurement | Thay bằng ConfirmModal; định nghĩa DTO/API type; thêm test UI cho update dosage |
| P2 test/release | Xác nhận trong môi trường này | PHP targeted pass, nhưng Web tsc toàn repo fail do `Finance/SalesReport/index.tsx` (unused imports/variables); không có E2E web/mobile của Measurement. | Lệnh kiểm thử §8 | Sửa baseline typecheck, thêm workflow test module + contract/integration test; UAT thiết bị thật |

## 7. Có phải AI code 100%? Người làm có hiểu nghiệp vụ không?

### Điều có thể khẳng định

- Repository có quy trình dành cho AI agent (CLAUDE.md, SPEC_DRIVEN, GOLDEN_RULES), và một số task/spec/report được viết theo form rất đầy đủ. Điều đó chỉ chứng minh **AI được dùng trong quy trình**, không chứng minh tỉ lệ dòng code do AI viết.
- Không tìm thấy marker đáng tin “generated by ChatGPT/Copilot/Claude” trong các file Measurement; Git author/commit message cũng không là bằng chứng nhận diện tác giả con người hay AI.
- Vì vậy, **không thể kết luận 100% AI code**, và cũng không thể kết luận “không có AI”, chỉ từ source và Git local.

### Đánh giá chất lượng tư duy nghiệp vụ

**Bằng chứng hiểu nghiệp vụ khá mạnh**

1. Đơn vị quy đổi không bị đánh đồng: bao bì, cân lẻ và định lượng pha chế được tách, còn phiên bản theo ngày.
2. Đã nhận diện đúng nguồn dữ liệu nào là canonical: IPOS/FABI cho món, đồng kiểm cho tồn, KiotViet cho nhập/giá.
3. Có các ngoại lệ rất cụ thể: `-LK`, ghi chú đường đá, `-100N`, NV uống, BTP, nhãn thay thế, ngày bị kỳ trước bao phủ.
4. Có đưa vào invariants kế toán: actual usage server-derived, kỳ closed snapshot, lịch sử sửa huỷ, giá ẩn theo quyền.
5. Có unit test tính cốt trà, topping, quy cách KiotViet, mapping code và version hiệu lực.

**Dấu hiệu phát triển vội/AI-assisted có thể có, nhưng không đủ để gán nhãn vibe-code**

- Commit lớn, nhiều module trong cùng lượt; tài liệu/comment dài hơn style dự án; nhiều `any`; một thay đổi usage-average bị revert rất nhanh.
- Có những rule quan trọng chưa được chốt bằng guard/test E2E: quyền close/reopen, readiness tồn đầu, dữ liệu source batch, race UI, gateway scope.
- Đây phù hợp hơn với nhận định: **một module có domain research thật, được triển khai nhanh qua nhiều vòng chỉnh sửa (có thể có trợ lý AI), nhưng thiếu sản phẩm hóa/QA/governance tương xứng**, thay vì “viết bừa hoàn toàn”.

## 8. Kiểm thử đã thực hiện trong lần review

| Kiểm tra | Kết quả | Diễn giải |
|---|---|---|
| `php vendor/bin/phpunit` với 5 test file Measurement Finance (conversion, versioning, cancellation date/edit, branch scope) | **PASS**: 23 tests, 68 assertions, 0.41s | Có bằng chứng các hàm/guard được chọn chạy được ở local; không chứng minh DB/API/UI E2E |
| `frontend npx tsc --noEmit -p tsconfig.app.json` | **FAIL baseline ngoài Measurement** | 7 lỗi TS6133 ở `pages/Finance/SalesReport/index.tsx`: import/biến không dùng. Không thấy lỗi Measurement trong output lần chạy này |
| `mobile npx tsc --noEmit` | **PASS** | TypeScript app hiện xanh trong checkout này; vẫn không thay thế build Expo hay UAT camera/mạng/thiết bị thật |
| Production/Web/App thật | Không chạy | Không có quyền/credential và không được giả lập kết quả |

## 9. Kế hoạch khắc phục theo thứ tự

1. **Đóng điều kiện tin dữ liệu trước:** dashboard readiness theo CN/kỳ (sales coverage, opening/closing, Kiot mapping, conversion factor, recipe/mức ngọt); close bị chặn khi còn lỗi P0/P1 dữ liệu.
2. **Siết governance kỳ:** tách quyền, close checklist, phê duyệt kế toán, reopen/delete có lý do/audit và thông báo; không dùng kết quả cho KPI khi kỳ chưa closed/readiness fail.
3. **Sửa security gateway:** thay static HMAC bằng signed request ngắn hạn; JWT aud/exp/issuer; Finance tự kiểm permission/branch theo identity, không tin bypass tĩnh.
4. **Sửa race Web và test nó:** hủy request cũ/sequence id; Playwright test đổi kỳ khi save ô; test API không được ghi/read cross-branch.
5. **Cứng hóa data contract:** unmatched KiotViet/map mới cần owner + phê duyệt; sales import phải phát coverage/failure sang measurement; có reconciliation report theo file, chi nhánh, kỳ.
6. **Test E2E/UAT:** import IPOS + KiotViet + app báo huỷ + đồng kiểm + ảnh + close/reopen + đổi công thức ngày hiệu lực + snapshot. Chạy trên Android/iOS, mạng chập chờn, cashier/SM/finance-manager/admin.
7. **Dọn chất lượng delivery:** thay `window.confirm`, bỏ `any` ở request/response trọng yếu, đưa typecheck toàn repo về xanh và bắt buộc CI/PR trước deploy.

## 10. Những điều cần hỏi người sở hữu nghiệp vụ trước khi gọi module “đã xong”

- Ai là owner cuối cùng cho từng mapping (món, nguyên liệu, mã KiotViet, quy đổi, BTP), và SLA khi cửa hàng thêm/đổi hàng?
- Kỳ nào/cửa hàng nào đã đối chiếu đạt với file ĐO gốc? Có biên bản số liệu chênh lệch và lý do từng chênh lệch không?
- “Chốt kỳ” là quyền của SM hay phải có kế toán/kiểm soát nội bộ phê duyệt? “Mở lại/xóa” có được phép sau khi đã dùng số báo cáo không?
- Có được dùng tỷ lệ này để đánh giá cá nhân/cửa hàng chưa, hay chỉ là tín hiệu điều tra? Ngưỡng đỏ/vàng ai phê duyệt?
- Khi POS/KiotViet/file source đến trễ hoặc bị sửa, ai quyết định nạp lại và snapshot/kỳ đã chốt xử lý thế nào?

## Phụ lục: các file trọng yếu đã soi

- Finance: `app/Services/MeasurementCalculationService.php`, `MeasurementChangeSetService.php`, `IngredientConversionVersions.php`, `MeasurementWasteCalculator.php`, `MeasurementCancellationService.php`; `app/Models/InventoryMovement.php`, `InventoryPeriod.php`; `app/Http/Controllers/Api/InventoryController.php`, `MeasurementReportController.php`; routes/migrations/tests Measurement.
- Office backend: `MeasurementMobileGateController.php`, `MeasurementCancellationGateController.php`, `MeasurementMobileAccessService.php`, `routes/api.php`.
- Web: `frontend/src/pages/Finance/Measurement/**`, đặc biệt `Inventory/hooks/useInventory.ts`, `Recipes/components/SweetnessDosageModal.tsx`.
- App: `mobile/screens/Measurement/**`, `Attendance/components/MeasurementTaskCards.tsx`, navigation/service liên quan.
- Nghiệp vụ/lịch sử: `prompts/FEATURES/measurement.md`, `prompts/TASKS/14-07-2026/BUILD_MEASUREMENT.MD`, task 09-11, Git log Finance/Website và `DEV_ZONE/MEASUREMENT/`.
