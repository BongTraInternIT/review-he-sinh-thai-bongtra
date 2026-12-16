# 10 — Cấu hình dữ liệu báo cáo (`/finance/config`)

> Mọi thứ ở trang này là **dữ liệu tham chiếu**: nó quyết định một dòng thô (từ D05 hay từ file app) được **gắn nhãn** thế nào — thuộc kênh nào, phương thức thanh toán nào, chi nhánh nào, nhóm món nào.
>
> Hai điều cần nhớ trước khi đọc tiếp:
>
> 1. **Cấu hình không lọc dữ liệu.** Thiếu cấu hình gần như không bao giờ làm mất dòng hay mất tiền — dòng vẫn được import và vẫn cộng vào doanh thu. Hậu quả thường là **gắn nhãn sai / không có nhãn**: tiền rơi sang cột lạ, sang "NGUỒN KHÁC", "Chưa gán chi nhánh", nhóm `unknown`… Lỗi kiểu này khó thấy hơn lỗi báo đỏ, nên phải chủ động soát.
> 2. **Sửa cấu hình có 3 kiểu tác động**, tuỳ cấu hình được dùng lúc nào:
>    - **Đọc lúc xem báo cáo** → sửa là số **cả quá khứ** đổi ngay.
>    - **Ghi vào dòng lúc import** → chỉ **dữ liệu import sau** đổi; dữ liệu cũ giữ nguyên trừ khi import lại.
>    - **Ghi lúc import nhưng có cơ chế áp lại** → sửa xong hệ thống tự cập nhật dữ liệu cũ (hiện chỉ có Kênh bán hàng).
>
> Bảng ở mục 1 ghi rõ từng cấu hình thuộc kiểu nào.

## Mục lục

1. [Tổng quan các cấu hình](#1-tổng-quan-các-cấu-hình)
2. [Kênh bán hàng (nguồn đơn)](#2-kênh-bán-hàng-nguồn-đơn)
3. [Map phương thức thanh toán](#3-map-phương-thức-thanh-toán)
4. [Nhóm sản phẩm](#4-nhóm-sản-phẩm)
5. [Map chi nhánh và cửa hàng trên app](#5-map-chi-nhánh-và-cửa-hàng-trên-app)
6. [Thuế suất VAT](#6-thuế-suất-vat)
7. [Mục tiêu, thứ tự chi nhánh, màu kênh](#7-mục-tiêu-thứ-tự-chi-nhánh-màu-kênh)
8. [Khi nào cần đụng tới cấu hình](#8-khi-nào-cần-đụng-tới-cấu-hình)

---

## 1. Tổng quan các cấu hình

| Cấu hình | Bảng | Dùng lúc | Sửa thì ảnh hưởng | Thiếu cấu hình thì sao |
|---|---|---|---|---|
| Kênh bán hàng | `source_channels` | Import (ghi `channel`) + báo cáo (danh sách nguồn lập lương) | **Cả quá khứ, ngay** — tự áp lại cho dòng offline cũ (mục 2) | Nguồn lạ được tự tạo, vẫn tính doanh thu |
| Map PTTT | `payment_method_mappings` | Import (ghi `payment_method`) | Chỉ dữ liệu import sau | Giữ nguyên chuỗi thô → thành cột riêng ở Đối soát |
| Nhóm sản phẩm | `product_groups` (+ `product_group_visibilities`) | Báo cáo | Ngay, cả quá khứ | Món không có nhóm → không phân loại được (ly nước/món ăn) |
| Map chi nhánh D05 | `branch_name_mappings` | Import (dự phòng) + hiển thị tên + Loyalty | Tên hiển thị: ngay. Mã đã ghi vào dòng: không tự sửa | Dòng mang tên cửa hàng làm mã chi nhánh |
| Cửa hàng trên app | `channel_partner_stores` | Import file app | Chỉ dữ liệu import sau | `branch_code` rỗng → "Chưa gán chi nhánh" |
| Thuế suất VAT | `vat_rates` | Import (VAT kênh app, VAT dự phòng) + một số bảng kênh app | Import sau; một số bảng kênh app ngay (sau tối đa 10 phút cache) | Lấy dòng sớm nhất có trong bảng |
| Target | `branch_targets` | Báo cáo | Ngay | Không có target để so |
| Thứ tự / tắt chi nhánh | `branch_order_settings` | Hiển thị + Loyalty | Ngay | Thứ tự mặc định |
| Chương trình/khuyến mãi | `programs`… | Import + job đồng bộ cờ nội bộ | Có thể cả quá khứ (chương 06) | — |

## 2. Kênh bán hàng (nguồn đơn)

Cột "Nguồn" trong D05 cho biết đơn đến từ đâu: khách ngồi tại quán, mua mang về, gọi hotline, đặt qua web… Mỗi giá trị đó là một **mã nguồn** (`code`). Tab Kênh bán hàng quy định mã nguồn nào hiển thị thành **tên kênh** (`name`) nào trên báo cáo.

**Kênh có sẵn, không cần cấu hình.** Hệ thống tự nhận 4 kênh offline theo tên, không phân biệt dấu và ký tự ngăn cách (`SourceChannel::builtinChannel`):

| Chứa chữ | → Kênh |
|---|---|
| TAI CHO | TẠI CHỖ |
| MANG VE, TAKEAWAY | MANG VỀ |
| HOTLINE | HOTLINE |
| WEB ORDER (cả "WEB-ORDER") | WEB ORDER |

PRE-ORDER **không** còn gộp vào HOTLINE (từ 21/10/2026) — là nguồn riêng, cấu hình ở đây.

**Nguồn lạ được tự tạo.** Gặp mã nguồn chưa có (VD "PRE ORDER", "EVENT"), lúc import hệ thống tự thêm một dòng `source_channels` với tên = chính mã đó, đang bật, đánh dấu "tự tạo" (`is_auto_created`). Dữ liệu vẫn được ghi và tính vào doanh thu offline ngay — không cần sửa code. Admin vào đặt tên đẹp sau; đặt tên xong thì dấu "tự tạo" tự mất.

**Thứ tự ưu tiên khi quyết định tên kênh** cho một dòng offline:
1. Có cấu hình cho mã này, đang bật, có tên → dùng tên đó.
2. Không thì → khớp 4 kênh có sẵn ở trên.
3. Không thì → dùng nguyên mã nguồn làm tên kênh.

**Những gì có thể làm ở tab này:**
- **Gộp biến thể**: nhiều mã cùng trỏ một tên (VD "WEB ORDER" và "WEB-ORDER" cùng đặt tên "WEB ORDER") → báo cáo coi là một kênh.
- **Bật/tắt** kênh.
- **Chọn màu** biểu đồ. Màu gắn theo **tên kênh**: đổi màu một mã thì các mã cùng tên đổi theo; mã mới cùng tên chưa có màu thì kế thừa màu sẵn có.

**Sửa ở đây là sửa cả quá khứ.** Mỗi lần thêm/sửa/tắt/xoá kênh, hệ thống chạy `SourceChannel::resyncSalesItems()`: duyệt mọi dòng offline đã import có `source_code`, tính lại tên kênh theo cấu hình hiện tại, cập nhật dòng nào lệch, rồi đồng bộ sang `dish_sales`. Nghĩa là:
- Đổi tên "PRE ORDER" thành "ĐẶT TRƯỚC" → mọi tháng cũ cũng hiện "ĐẶT TRƯỚC".
- Tắt một kênh → dòng cũ của kênh đó quay về tên theo bước 2–3 ở trên.
- Không ảnh hưởng dòng Grab/ShopeeFood/XanhSM (`platform_channel` có giá trị).
- Ngoại lệ: dòng import **trước khi có cột `source_code`** không có mã gốc nên không tự áp lại được. Muốn cập nhật nhóm này phải chạy `php artisan sales:backfill-source-codes` (đọc lại file D05 để khôi phục mã gốc, rồi áp mapping).

**Quan hệ với Doanh thu lập lương:**
- Danh sách nguồn của Doanh thu lập lương = các kênh **đang bật** ở đây, gộp theo tên.
- Kênh tắt / chưa map → tiền vẫn nằm trong dòng **"NGUỒN KHÁC"** để TỔNG không hụt.
- ⚠️ Đổi tên kênh → khoá nguồn đổi theo → tháng đã lưu cấu hình nguồn lập lương sẽ mất lựa chọn cũ cho kênh đó và quay về mặc định (chương 05). **Trước khi đổi tên kênh, kiểm các tháng lương chưa chốt.**

## 3. Map phương thức thanh toán

`payment_method_mappings (channel, raw_value, payment_method, is_active)`

Mục đích: chuẩn hoá tên phương thức thanh toán (PTTT) để trang **Đối soát doanh thu** gom đúng cột. Trang đó gom tiền theo **đúng chuỗi** trong `sales_items.payment_method`, nên hai cách viết khác nhau = hai cột khác nhau.

**Cách hệ thống xử lý một dòng lúc import** (`CleanDataService::resolvePaymentMethod`):

| Trường hợp | Kết quả ghi vào `payment_method` |
|---|---|
| Dòng D05 có PTTT thô, **có** cấu hình cho cặp (kênh, giá trị thô) | Tên chuẩn theo cấu hình |
| Dòng D05 có PTTT thô, **không có** cấu hình | **Giữ nguyên chuỗi thô** — dòng vẫn được ghi, không bị bỏ |
| Dòng file app (Grab/Shopee/XanhSM — không có cột PTTT) | Quy tắc mặc định của kênh (dòng cấu hình có `raw_value` rỗng) |

- Khoá tra cứu là **(kênh, giá trị thô)**, viết hoa, bỏ khoảng trắng hai đầu. Biến thể tên kênh app (VD "XANHSM" / "XANH_SM") được quy về một.
- Chỉ dòng cấu hình **đang bật** mới được dùng.

**Ví dụ.** Đã cấu hình `XANHSM → "Xanh SM"`. Một ngày D05 xuất hiện giá trị `XANHSM2`:
- Dòng đó vẫn import bình thường, tiền vẫn vào doanh thu.
- Nhưng `payment_method = "XANHSM2"` → trên Đối soát doanh thu hiện **một cột riêng "XANHSM2"**, còn cột "Xanh SM" trông như bị hụt.

**Cách xử lý:**
1. Mở danh sách giá trị đã gặp: `/payment-method-mappings/observed-values` (theo từng nguồn).
2. Thấy giá trị mới → thêm cấu hình map về tên chuẩn.
3. ⚠️ Cấu hình chỉ áp cho **dữ liệu import sau**. Dữ liệu đã import vẫn mang tên cũ — muốn sửa phải **import lại** batch của những ngày đó. (Khác với Kênh bán hàng, PTTT không có cơ chế tự áp lại.)

## 4. Nhóm sản phẩm

`product_groups (product_code, product_name, group_name, category_name, selling_price, source, status, is_active)`

Mỗi dòng = một mã món. Báo cáo đọc bảng này **lúc truy vấn**, nên sửa nhóm là số cả quá khứ đổi ngay.

**Nhóm quyết định những gì:**
- Món là **Ly nước / Món ăn / khác** ở Lưu lượng khách và Thống kê số ly.
- Bucket upsell mặc định.
- Cách gom ở bảng sản phẩm.
- `selling_price` (giá bán) dùng để chia tỉ trọng combo ở Lưu lượng khách.

**Món mới vào bảng bằng cách nào:**
- **Từ D05 (FABI)**: mã món mới chưa có nhóm → gom thành batch `pending_groups` → người dùng xác nhận nhóm → lưu vào bảng (vào là "Đã liên kết").
- **Từ file ShopeeFood**: xem phần "Liên kết" ngay dưới.
- **Import danh mục** ở `/finance/config` (chương 03 mục 11).
- Grab và XanhSM không thêm món vào bảng này.

### Cột "Liên kết" — món đã có nhóm chưa

Cột này dựa trên `status`, có 2 giá trị:

| Hiển thị | `status` | Ý nghĩa |
|---|---|---|
| 🔗 Đã liên kết | `linked` | Món đã được gán một nhóm thật |
| ⚠️ Chưa liên kết · shopeefood | `unlinked` | `group_name` trống — đang chờ người gán nhóm |

Đừng nhầm với cột **"Trạng thái"** (Đang dùng / Đã tắt = `is_active`). Một món có thể vừa "Chưa liên kết" vừa "Đang dùng".

**Vì sao có món "Chưa liên kết" — gần như chỉ từ ShopeeFood:**
1. File ShopeeFood **không có mã món thật**, chỉ có tên món. Parser tự tạo mã giả `SHOPEE-` + 8 ký tự băm từ tên (`ShopeeFoodParser`).
2. Lúc import, hệ thống thử **khớp tên món Shopee với tên món FABI** đã có (so chữ hoa, bỏ khoảng trắng hai đầu):
   - Trùng tên → dùng luôn mã FABI thật, món đã có nhóm.
   - Không trùng (VD Shopee ghi "Trà Sữa Ô Long (L)", FABI ghi "TRÀ SỮA Ô LONG") → tự thêm dòng mã `SHOPEE-xxxxxxxx`, `group_name` trống, `source = shopeefood`, `status = unlinked` (`ProcessSalesFileJob`).
3. Ngoài ra, một số dòng cũ không có nhóm được đánh dấu `unlinked` khi tính năng này ra đời (migration 18/08/2026).

**Để "Chưa liên kết" thì sao:** tiền **vẫn tính đủ** vào doanh thu. Cái mất là **phân loại** — món không có nhóm nên ở Lưu lượng khách doanh thu rơi vào nhóm `unknown` (không vào Ly nước hay Món ăn), số ly và bảng sản phẩm theo nhóm của kênh ShopeeFood bị thiếu/lệch.

**Cách xử lý:**
1. Sau mỗi lần import ShopeeFood, vào tab Nhóm sản phẩm → lọc **"Chưa liên kết"** (trang có số đếm sẵn).
2. Bấm sửa từng món → chọn một **nhóm thật**. Backend **tự đổi sang "Đã liên kết"** khi lưu một nhóm hợp lệ (không trống, không phải "-"); xoá nhóm thì tự quay về "Chưa liên kết".
3. Lưu ý:
   - Gán nhóm **không gộp** món `SHOPEE-xxxx` vào mã FABI thật — trên bảng sản phẩm nó vẫn là một dòng riêng, chỉ là đã có nhóm.
   - Muốn lần sau tự khớp vào mã FABI thật: sửa tên món trên Shopee cho giống hệt tên trên FABI.
   - Nút bật/tắt hàng loạt chỉ đổi "Trạng thái" (`is_active`), **không** đổi "Liên kết".

### Tắt một món (`is_active = false`)

Dùng cho món ngừng bán (BST cũ, SET QUÀ…) hoặc mã không phải món (tuỳ chọn đường/đá).

| Nơi | Món đã tắt |
|---|---|
| Bảng sản phẩm | **Ẩn** |
| Thống kê số ly (Báo cáo bán hàng) | **Vẫn đếm** — vẫn là ly bán thật |
| Lưu lượng khách — bảng chính theo chi nhánh | **Vẫn tính** |
| Lưu lượng khách — popup chi tiết theo giờ | **Bị loại** |

⚠️ Vì popup chi tiết giờ loại món đã tắt còn bảng chính thì không, **số trong popup có thể nhỏ hơn số cùng giờ ở bảng chính**. Đây là khác biệt đã biết trong code (`CustomerTrafficController::buildHourDetail`), chưa sửa.

### Khác

- Có màn **review** nhóm, **bật/tắt hàng loạt**, và cấu hình **hiển thị theo nhóm** (`product_group_visibilities`).
- Bẫy đã gặp: FABI từng xuất cột NHÓM = "UnCategory" cho tuỳ chọn đường/đá (26–27/11/2026), làm chúng bị tính như món bán. Hiện hệ thống coi "UnCategory"/trống/"-" là **không có nhóm** và lấy theo danh mục sản phẩm thay thế (`ProductGroupResolver`, PR #38).

## 5. Map chi nhánh và cửa hàng trên app

### Mã chi nhánh trong dữ liệu bán hàng là gì

`sales_items.branch_code` lưu **mã cửa hàng số của FABI/IPOS** (POSID, VD `68615`) — **không phải** mã Office `CN*`. Tên chi nhánh hiển thị trên báo cáo được tra lúc xem (`BongTraOfficeClient::getBranches()`): lấy danh sách chi nhánh từ Office (cache 1 giờ) rồi khớp với `branch_name_mappings` theo tên.

### `branch_name_mappings (store_name, branch_code)` — map D05

Bảng này nối **tên cửa hàng** ↔ **mã FABI**. Nó được dùng ở 4 chỗ:

1. **Import D05 (dự phòng).** Parser lấy mã chi nhánh theo thứ tự:
   1. File D05 nhiều sheet, tên sheet dạng `68615 - ...` → lấy số đầu tên sheet.
   2. Không thì → cột "CHI NHÁNH"/"BRANCH" trong file.
   3. Không thì → cột "CỬA HÀNG": tra tên trong `branch_name_mappings`. **Không thấy → ghi chính tên cửa hàng vào `branch_code`** — báo cáo sẽ hiện một "chi nhánh" lạ mang tên đó.
2. **Hiển thị tên chi nhánh** trên mọi báo cáo (như trên).
3. **Loyalty** đọc danh sách chi nhánh qua `/api/loyalty/branches` (dựa trên bảng này + chi nhánh đã tắt ở mục 7).
4. **Đơn nội bộ / ưu đãi nhân viên**: Website gửi mã `CN*`, Finance tra theo tên chi nhánh trong bảng này để ra mã FABI thật (chương 09).

⚠️ Sửa map **không tự sửa** dòng đã import mang mã sai/tên cửa hàng — phải import lại những ngày đó.

### `channel_partner_stores (channel_code, store_id, store_name, branch_code, is_active)` — map app

Nối cửa hàng trên Grab/Shopee/XanhSM (theo `store_id`, dự phòng theo tên) → mã chi nhánh. Không map được → `branch_code` rỗng → báo cáo gom vào **"Chưa gán chi nhánh"**. Chỉ áp cho dữ liệu import sau.

### Khi nào phải cập nhật

**Mở chi nhánh mới / gộp chi nhánh / app đổi tên cửa hàng → cập nhật cả hai map trước ngày đầu tiên có doanh thu.** Tiền lệ: gộp chi nhánh Lê Văn Thọ, mất tên chi nhánh Shopee (07/2026).

## 6. Thuế suất VAT

`vat_rates (effective_from, rate_percent, note, created_by_name)` — `/vat-rates`

- Thuế suất áp theo **ngày bán**: lấy dòng có `effective_from` gần nhất ≤ ngày bán. Ngày bán sớm hơn mọi dòng → dùng dòng sớm nhất.
- Hệ số tách VAT khỏi số tiền đã gồm thuế = r/(100+r). VD 8% → 8/108: đơn 108.000đ gồm 8.000đ VAT.
- Dòng **offline** lấy cột "Thuế" IPOS nên **ít phụ thuộc** bảng này; dòng **app** thì tính theo bảng.
- Bảng được **cache 10 phút**. Thêm thuế suất xong, đợi ~10 phút rồi mới import, nếu không batch đó có thể vẫn dùng thuế suất cũ.
- ⚠️ Phần kênh app trên dashboard (`SalesAnalyticsService`) lấy thuế suất theo **ngày cuối kỳ xem**, không theo từng ngày bán. Kỳ xem bắc qua ngày đổi thuế suất sẽ lệch nhẹ ở phần này.

**Khi Nhà nước đổi thuế suất:**
1. Thêm dòng mới **trước** ngày hiệu lực, ghi chú căn cứ (số nghị định…).
2. Dữ liệu đã import trước khi thêm dòng **không tự tính lại**. Nếu dữ liệu từ ngày hiệu lực đã vào, cần kế hoạch import lại có kiểm soát cho các ngày đó.

## 7. Mục tiêu, thứ tự chi nhánh, màu kênh

- `branch_targets`:
  - Target NET tháng (lập lương).
  - Target số lượng theo nhóm sản phẩm.
  - Target upsell (`product_group = 'UPSELL_RATE'`).
- `branch_order_settings` (`BranchOrderResolver`):
  - **Thứ tự** chi nhánh hiển thị trên mọi bảng.
  - **Danh sách chi nhánh đã tắt** (`inactive_codes`) — chi nhánh đóng cửa. ⚠️ Cũng ảnh hưởng **Loyalty**: `/api/loyalty/branches` đọc danh sách này.
  - Lưu xong dashboard tự xoá cache.
- Màu kênh trên biểu đồ: `/channel-colors` — chỉ trả kênh **đang bật** đã chọn màu (chọn ở tab Kênh bán hàng, mục 2).

## 8. Khi nào cần đụng tới cấu hình

| Sự kiện | Việc |
|---|---|
| Mở chi nhánh mới | Office tạo chi nhánh → Finance map D05 (`branch_name_mappings`) + cửa hàng trên từng app (`channel_partner_stores`) → thứ tự hiển thị → target → kiểm ngày đầu có doanh thu không rơi vào "Chưa gán chi nhánh" |
| Đóng chi nhánh | Tắt ở thứ tự chi nhánh (`inactive_codes`) — nhớ là Loyalty cũng ẩn theo |
| Ra món mới / menu mới | Import danh mục hoặc xác nhận nhóm khi có batch pending; cập nhật công thức upsell nếu cần; cấu hình combo ở Lưu lượng khách |
| Sau mỗi lần import ShopeeFood | Lọc "Chưa liên kết" ở Nhóm sản phẩm → gán nhóm cho món mới |
| Mở kênh bán mới (VD app mới) | ⚠️ Kênh app mới **không** tự được coi là platform — cần sửa code `FilterHelper::PLATFORM_CHANNEL_MAP`, parser, quy tắc tiền. Kênh offline mới thì tự động |
| Đổi tên kênh offline | Kiểm tháng lương chưa chốt trước (mục 2) — đổi tên áp cả quá khứ |
| Đổi thuế suất | Thêm `vat_rates` trước ngày hiệu lực, đợi 10 phút cache |
| Thêm hình thức thanh toán / thấy cột lạ ở Đối soát | Xem `observed-values` → map PTTT → import lại các ngày đã vào |
| Ra chương trình nội bộ mới | Chương trình khuyến mãi → tick Nội bộ |
