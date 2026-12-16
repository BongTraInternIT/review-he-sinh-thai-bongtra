# 03 — Nguồn dữ liệu và import

> Đây là "cửa vào" của toàn bộ số liệu. **Dữ liệu vào sai thì mọi báo cáo đều sai.** Phần lớn sự cố của Finance bắt nguồn ở đây.

## Mục lục

1. [Bốn nguồn file](#1-bốn-nguồn-file)
2. [Ai đưa file vào, lúc nào](#2-ai-đưa-file-vào-lúc-nào)
3. [Vòng đời một batch](#3-vòng-đời-một-batch)
4. [Pipeline xử lý chi tiết](#4-pipeline-xử-lý-chi-tiết)
5. [Chống cộng trùng — 4 lớp](#5-chống-cộng-trùng--4-lớp)
6. [Nối đơn app với hoá đơn FABI](#6-nối-đơn-app-với-hoá-đơn-fabi)
7. [Shopee và XanhSM lấy tiền từ D05](#7-shopee-và-xanhsm-lấy-tiền-từ-d05)
8. [File Grab và các dòng đặc biệt](#8-file-grab-và-các-dòng-đặc-biệt)
9. [Map chi nhánh](#9-map-chi-nhánh)
10. [Xoá batch, chạy tiếp, xuất dữ liệu](#10-xoá-batch-chạy-tiếp-xuất-dữ-liệu)
11. [Import danh mục món](#11-import-danh-mục-món)
12. [Thao tác chuẩn cho người dùng](#12-thao-tác-chuẩn-cho-người-dùng)

---

## 1. Bốn nguồn file

| Nguồn (`source`) | File | Parser | Lấy gì |
|---|---|---|---|
| `d05` / `fabi` / `ipos` | `sale-detail-*.xlsx`, `accounting_sale*.xlsx` | `FabiParser` | Tiền mọi kênh offline + đơn nội bộ; **chi tiết món của mọi kênh** (kể cả app); từ 05-11-2026 thêm tiền ShopeeFood + XanhSM |
| `grab` / `grabfood` | CSV "Chi tiết tất cả giao dịch" (Transaction Store) | `GrabCsvParser` | Tiền đơn Grab, hoa hồng, thuế; dòng Quảng cáo; dòng Điều chỉnh (bồi thường, hoàn tiền) |
| `shopee` / `shopeefood` | Excel đối soát ShopeeFood | `ShopeeFoodParser` | Tiền + món Shopee (chỉ dùng khi D05 chưa có tiền đơn đó) |
| `xanhsm` / `xanh_sm` | `Financial_Statements_*.xlsx` | `XanhSmParser` | Tiền XanhSM (chỉ dùng khi D05 chưa có). Parser chặn file sai nguồn (từng có file Shopee bị upload nhầm vào ô XanhSM) |

Ngoài ra Finance nhận **đơn nhân viên / ưu đãi nội bộ** do Office gửi qua API (không phải file) — xem chương 09.

🔧 Parser dò tiêu đề cột bằng chữ hoa tiếng Việt (`mb_strtoupper`), không dựa vị trí cột cố định. Khi đối tác đổi tên cột, parser là chỗ đầu tiên cần xem.

## 2. Ai đưa file vào, lúc nào

| Nguồn | Tự động | Tay |
|---|---|---|
| D05 | **n8n** đọc email "Báo cáo bán hàng" của FABI mỗi sáng (dữ liệu hôm qua), gọi `POST /api/automation/imports/d05` với header `X-N8N-Key`. ❓ Workflow n8n, hộp mail, người nhận cảnh báo **không nằm trong repo** — phải hỏi người phụ trách | Upload ở `/finance/import` |
| Grab | **grab-fetcher** (thư mục `BongTraOffice-Finance/grab-fetcher`, container `bongtraoffice-finance_grab-fetcher`) chạy **08:15** mỗi ngày: dùng trình duyệt tự động đăng nhập Grab Merchant, tải CSV ngày hôm qua, gửi `POST /api/automation/imports/grabfood`, chờ batch xong, xoá CSV. Nếu container khởi động muộn, tự chạy bù | Upload ở `/finance/import` |
| ShopeeFood, XanhSM | Không cần — tiền đến từ D05 | Upload nếu cần bù đơn D05 không có |

Theo dõi grab-fetcher: Office → **Activity Logs → module `grab_fetcher`**; hoặc log container. ⚠️ Phiên đăng nhập Grab sống chưa tới 1 ngày, nên `.env` của grab-fetcher phải có `GRAB_USERNAME`/`GRAB_PASSWORD` để tự đăng nhập lại; nếu Grab đổi giao diện hoặc bật xác thực thêm, tool sẽ lỗi và cần người xử lý (hướng dẫn trong `grab-fetcher/README.md`).

## 3. Vòng đời một batch

```mermaid
stateDiagram-v2
  [*] --> queued: upload (kiểm SHA1 chống file trùng)
  queued --> processing: worker nhận job
  processing --> completed: lưu xong, không có món mới
  processing --> pending_groups: có mã món chưa có nhóm
  pending_groups --> completed: người dùng xác nhận nhóm
  processing --> failed: lỗi (file giữ 3 ngày để "chạy tiếp")
  failed --> processing: resume
  completed --> deleting: người dùng xoá
  deleting --> [*]: xoá theo khối xong
```

Bảng `import_batches` lưu: `batch_key`, `source`, tên file, `file_signature` (SHA1), trạng thái, tổng dòng, dòng đã xử lý, **`skipped_rows`** (dòng bỏ qua vì trùng), người upload, `parent_batch_key` (batch con Shopee/XanhSM sinh từ D05).

- Giới hạn file upload: 500 MB. Có thể chọn nhiều file một lần.
- Job import timeout 60 phút (`queue` mặc định). File gốc **không giữ** sau khi lưu xong; batch lỗi giữ file 3 ngày (`imports:prune-failed` lúc 03:10).
- Khi có món mới, Finance gửi webhook `import-pending-groups` về Office để báo người có quyền `finance_analyst.notify`.

## 4. Pipeline xử lý chi tiết

```
1. ImportController: lưu file, tính SHA1, từ chối nếu file y hệt đã import → tạo batch queued
2. ProcessSalesFileJob:
   a. ParserFactory chọn parser theo source → đọc từng dòng thành mảng chuẩn
   b. CleanDataService::transformRow()            (dòng D05)
      CleanDataService::transformPlatformRow()    (dòng file app)
        - nhận diện kênh (offline/platform), PTTT, voucher, đơn nội bộ, vé xe, hạng thành viên
        - tính gross / discount / vat / net / commission  (chương 04)
   c. Dòng D05 thuộc kênh app → đánh dấu is_dish_copy = true, mọi cột tiền = 0
      (riêng Shopee/XanhSM: tiền được gom lại cho D05AppOrderService)
   d. excludeDuplicatesAcrossBatches(): bỏ đơn đã có ở batch khác cùng nguồn
   e. SalesItem::insert theo khối 1.000 dòng
   f. D05AppOrderService::finalize(): ghi tiền Shopee/XanhSM vào batch con
   g. DishSalesProjector: dựng dish_sales
   h. OrderAllocationService::autoLinkBatch(): nối đơn app ↔ hoá đơn FABI
   i. Món chưa có nhóm → pending_groups
3. clearDashboardCache() + hẹn NotifySplhRevenueChangedJob (30 giây) báo Office dựng lại SPLH
```

## 5. Chống cộng trùng — 4 lớp

| Lớp | Cơ chế | Chặn được | Không chặn được |
|---|---|---|---|
| 1. File | SHA1 nội dung file | Upload lại đúng file cũ | File khác nội dung nhưng trùng khoảng ngày (Shopee export có hậu tố ngẫu nhiên → SHA1 khác) |
| 2. Đơn giữa các batch | Cùng `source`, `order_code` đã có ở batch khác → bỏ, tăng `skipped_rows`. **Batch nào nhập trước thì thắng** | Hai file chồng lấn ngày | — |
| 3. Kênh ↔ nguồn | `FilterHelper::scopeChannelSource()` khi truy vấn: kênh offline/nội bộ chỉ lấy dòng từ batch D05; kênh app chỉ lấy dòng từ batch của chính app đó | Đơn Grab xuất hiện trong cả D05 và file Grab | — |
| 4. Dish copy | Dòng D05 của đơn app có `is_dish_copy = true`, tiền = 0 | Cộng tiền món lần hai | — |

⚠️ **Bẫy nguy hiểm của lớp 2**: nếu bạn import file A (tháng 11), rồi import file B (cũng tháng 11) → toàn bộ đơn của B bị skip. Sau đó bạn **xoá batch A** → dữ liệu tháng 11 **biến mất**, vì B không chứa dòng nào. Cách sửa: xoá batch B (rỗng) rồi import lại file. Luôn nhìn cột "Bỏ qua" trước khi xoá batch.

🔧 Khi viết truy vấn tiền mới, **bắt buộc** dùng `FilterHelper::scopeChannelSource()` hoặc `onlyPlatformSource()`. Tự viết điều kiện là cách nhanh nhất để gây cộng trùng.

## 6. Nối đơn app với hoá đơn FABI

Vì sao cần: file Grab và XanhSM **không có chi tiết món** (chỉ một dòng tổng `GRAB-ORDER` / `XANHSM-ORDER`). Muốn biết đơn đó gồm những ly nào, phải ghép với hoá đơn FABI tương ứng.

| Kênh | Khoá ghép chính | Bẫy |
|---|---|---|
| Grab | Mã ngắn Grab (`GF-925`) có trong cột hoá đơn FABI | Đơn **đặt lịch** có hậu tố chữ (`GF-344F`), FABI ghi vào ngày giao, có thể trễ vài ngày. Đơn **gộp** (`GF-742, GF-397`): 1 dòng tiền Grab ↔ nhiều hoá đơn FABI → `linked_order_code` chứa nhiều mã cách nhau dấu phẩy |
| XanhSM | Cột "Bàn" FABI "Kênh XANHSM (3665)" ↔ "Đơn Xanh SM #3665" | Thu ngân gõ tay: sai 1 ký tự, đảo chữ số → code chấp nhận gần đúng trong cửa sổ 60 phút |
| Không có mã | Số tiền khớp + giờ lệch vài phút | Chỉ so tiền thì đúng khoảng 53% — luôn ưu tiên mã |

Sau khi nối, tiền của đơn app được **phân bổ xuống các dòng món** để hiển thị trong "Chi tiết đơn hàng". An toàn vì các dòng đó vẫn là `is_dish_copy` và bị loại khỏi mọi truy vấn doanh thu.

Nối tay: trang Tổng quan doanh số → Chi tiết đơn hàng → chọn ứng viên (`/order-corrections/link-candidates`, `/order-corrections/link`). Nối lại hàng loạt: lệnh `sales:auto-link-platform-orders --start= --end= [--commit] [--reset]`.

XanhSM sau khi nối còn được **căn giá theo IPOS** (`alignXanhSmToIpos`): nếu hoá đơn FABI khớp, Gross/Giảm giá lấy theo hoá đơn IPOS.

## 7. Shopee và XanhSM lấy tiền từ D05

Từ **05-11-2026** (đối chiếu tháng 08/2026 khớp 100% NET/hoa hồng/thực thu với file app):

- Khi import D05, các dòng kênh ShopeeFood/XanhSM vừa được lưu làm **dish copy** (tiền 0, giữ món), vừa được `D05AppOrderService` gom lại để ghi **dòng tiền** vào một **batch con** `source = shopee | xanhsm` (có `parent_batch_key` trỏ về batch D05). Trên danh sách import hiển thị "D05 → ShopeeFood · tên file".
- Mã đơn của dòng tiền = **mã hoá đơn FABI**. Ô tìm kiếm mã đơn vẫn tìm được bằng mã ngắn của app (`3139`, `SPF-7825`, `GF-552`) nhờ `OrderCodeSearch`.
- Mỗi đơn chỉ có tiền từ **một** nguồn: nguồn nào vào trước giữ. Nhập file Shopee sau D05 → đơn đã có từ D05 bị bỏ qua. Nhập D05 sau file Shopee → không sinh trùng.
- ⚠️ **Xoá batch D05 = mất luôn tiền Shopee/XanhSM của nó.** Đơn của file app từng bị bỏ qua sẽ không tự quay lại; phải import lại file app.
- Không backfill: dữ liệu trước 05-11-2026 vẫn là tiền từ file app.
- **Grab vẫn bắt buộc file riêng** vì quảng cáo và điều chỉnh của Grab không suy ra được từ D05.

## 8. File Grab và các dòng đặc biệt

File Grab có cột "Danh mục" (và "Danh mục con"). Parser xử lý:

| Danh mục | Xử lý |
|---|---|
| Thanh toán (không huỷ) | Dòng tiền đơn → `sales_items` (gross, giảm giá, hoa hồng = phí Grab + các cột chiết khấu + thuế) |
| Đã huỷ | Bỏ |
| Quảng cáo | → bảng `grab_marketing_programs` (theo chi nhánh, có giờ để trừ theo khung giờ) |
| Điều chỉnh | → điều chỉnh; một số danh mục con map thẳng vào `grab_refunds` (loại `customer` = khấu trừ bồi thường khách, `cancel` = bồi thường huỷ, `report` = hoàn tiền kháng cáo) |

Bẫy đã gặp: dòng "Bổ sung do lỗi" mang ngày của **đơn gốc** nên rơi ra ngoài tháng đối soát; hậu tố tên chương trình "Bổ sung sai lệch" làm tách đôi nhóm Đồng tài trợ. Cả hai đã sửa (09/2026) nhưng là dấu hiệu Grab hay đổi định dạng.

## 9. Map chi nhánh

**Mã chi nhánh lưu trong `sales_items.branch_code` là mã cửa hàng số của FABI/IPOS (POSID, VD `93908`), không phải mã Office `CN*`.** Tên chi nhánh chỉ được tra lúc hiển thị: danh sách chi nhánh từ Office (cache 1 giờ) khớp với `branch_name_mappings` theo tên. Chi tiết ở chương 10 mục 5.

**D05** — parser lấy mã chi nhánh theo thứ tự (`FabiParser`):

1. File nhiều sheet, tên sheet dạng `93908 - ...` → lấy số đầu tên sheet.
2. Không thì → cột "CHI NHÁNH"/"BRANCH" trong file.
3. Không thì → cột "CỬA HÀNG": tra tên trong **`branch_name_mappings`** (`store_name` → mã FABI). Không thấy → **ghi chính tên cửa hàng vào `branch_code`**, và báo cáo hiện một "chi nhánh" lạ mang tên đó.

**File app** ghi theo **cửa hàng trên app** (store id/tên của Grab, Shopee…). Map qua **`channel_partner_stores`** (`channel_code`, `store_id`, `store_name`, `branch_code`), tra theo `store_id` trước, rồi theo tên. Không map được → `branch_code` rỗng → báo cáo gom vào **"Chưa gán chi nhánh"** và **bị bỏ khỏi Doanh thu lập lương**.

⚠️ Mã chi nhánh được **ghi vào dòng lúc import**. Sửa map sau đó **không tự sửa** dòng đã vào; phải import lại những ngày đó. Vì vậy khi mở chi nhánh mới, gộp chi nhánh, hoặc đối tác đổi tên cửa hàng, **phải cập nhật map trước khi import**.

## 10. Xoá batch, chạy tiếp, xuất dữ liệu

- **Xoá batch**: chạy nền theo khối (queue `deletes`, `DeleteImportBatchJob`), có tiến độ. Không cho xoá batch đang `queued/processing` dưới 10 phút (từng gây dòng mồ côi). Batch kẹt `deleting` sau khi worker chết được nhận diện theo thời gian.
- **Dòng mồ côi** (`sales_items` trỏ tới batch đã xoá): lệnh `sales:purge-orphan-rows` (chạy thử) → `--commit`.
- **Chạy tiếp (resume)**: batch lỗi trong 3 ngày còn file có thể chạy lại.
- **Xuất Excel theo nguồn** (`/exports/sales-items`): chạy nền ở queue `exports` (timeout 60 phút), tải về qua `/exports/batches/{id}/download`; file giữ 7 ngày (`export-batches:cleanup` 03:00). Cột thông tin khách được lọc theo danh sách trắng.

## 11. Import danh mục món

`/finance/config` → import danh mục (`ItemImportController`, `ProcessItemImportJob`, `ItemCatalogImportService`): đưa danh sách món/nhóm/giá bán vào `product_groups`, có bước **duyệt** (`approve`) trước khi áp. Quy trình import menu FABI đầy đủ: `Loyalty/NghiepVu/import-menu-fabi/QUY_TRINH.md` và kiến thức FABI ở `Loyalty/NghiepVu/fabi-he-thong/KIEN_THUC_FABI.md`.

## 12. Thao tác chuẩn cho người dùng

1. Office → Tài chính → **Import dữ liệu**.
2. Kiểm danh sách batch: hôm qua n8n (D05) và grab-fetcher (Grab) đã chạy chưa, trạng thái `completed` chưa.
3. Nếu thiếu: tải file gốc từ FABI/Grab Merchant, chọn đúng nguồn, upload. Không đổi tên/sửa nội dung file.
4. Theo dõi modal tiến độ. Đóng modal không làm dừng job.
5. Nếu batch ở `pending_groups`: mở, kiểm từng mã món mới, gán nhóm đúng (MILK TEA, FRUIT TEA, ĂN VẶT…), xác nhận.
6. Kiểm cột "Bỏ qua": nếu lớn bất thường → có thể trùng khoảng ngày (mục 5).
7. Mở Tổng quan doanh số đúng ngày đó, xem có kênh/chi nhánh nào bằng 0 bất thường.
8. Muốn làm lại một file: xoá batch, đợi xoá xong, import lại. **Không sửa trực tiếp database.**

Mẹo XanhSM (khi còn dùng file): ngày kết thúc trong file export là **không bao gồm** (exclusive) — lần export sau phải bắt đầu từ chính ngày kết thúc lần trước.
