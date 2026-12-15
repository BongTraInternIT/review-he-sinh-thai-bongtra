# 01 — Kiến thức nền: F&B và kế toán cho người mới

> Mục tiêu chương: sau khi đọc, bạn hiểu **một ly trà sữa đi từ quầy tới con số trên dashboard** như thế nào, và biết chính xác các từ Gross, NET, VAT, hoa hồng, voucher, đơn nội bộ, đối soát… nghĩa là gì trong bối cảnh Bông Trà.

## Mục lục

1. [Bông Trà kinh doanh thế nào](#1-bông-trà-kinh-doanh-thế-nào)
2. [Máy POS: FABI / IPOS và file D05](#2-máy-pos-fabi--ipos-và-file-d05)
3. [Kênh bán hàng (nguồn đơn)](#3-kênh-bán-hàng-nguồn-đơn)
4. [App giao đồ ăn hoạt động ra sao về tiền](#4-app-giao-đồ-ăn-hoạt-động-ra-sao-về-tiền)
5. [Các khái niệm tiền: từ giá niêm yết tới tiền về ngân hàng](#5-các-khái-niệm-tiền-từ-giá-niêm-yết-tới-tiền-về-ngân-hàng)
6. [Thuế VAT — vì sao "8/108"](#6-thuế-vat--vì-sao-8108)
7. [Khuyến mãi, voucher, combo](#7-khuyến-mãi-voucher-combo)
8. [Đơn nội bộ và vé xe](#8-đơn-nội-bộ-và-vé-xe)
9. [Doanh thu ≠ dòng tiền ≠ lợi nhuận](#9-doanh-thu--dòng-tiền--lợi-nhuận)
10. [Chỉ số vận hành F&B hay gặp](#10-chỉ-số-vận-hành-fb-hay-gặp)
11. [Đối soát là gì và vì sao tốn công](#11-đối-soát-là-gì-và-vì-sao-tốn-công)
12. [Từ điển nhanh](#12-từ-điển-nhanh)

---

## 1. Bông Trà kinh doanh thế nào

Bông Trà là **chuỗi đồ uống** (trà, trà sữa, trà trái cây, macchiato…) kèm **món ăn vặt/bánh/topping**. Chuỗi có nhiều **chi nhánh** (cửa hàng). Mỗi chi nhánh có mã nội bộ trên Office dạng `CN1`, `CN2`… và mã cũ trên máy POS (POSID dạng số như `93908`).

Một ngày của cửa hàng, nhìn từ góc độ tiền:

```mermaid
flowchart LR
  K1[Khách tại quầy] -->|gọi món, trả tiền mặt / chuyển khoản / quẹt thẻ| POS[Máy POS FABI/IPOS]
  K2[Khách gọi qua app Grab/Shopee/XanhSM] --> APP[App đối tác]
  APP -->|đơn đẩy về quầy, thu ngân bấm món vào POS| POS
  APP -->|giữ tiền khách trả, cuối kỳ trừ phí rồi chuyển khoản| NH[(Tài khoản ngân hàng công ty)]
  POS -->|cuối ngày: tiền mặt nộp về, chuyển khoản đã vào TK| NH
  POS -->|xuất file báo cáo bán hàng D05| FIN[Finance]
  APP -->|xuất file đối soát / sao kê| FIN
```

Điểm mấu chốt: **cùng một đơn app có thể xuất hiện ở 2 nơi** — trong file của app (có tiền, có phí) và trong file POS (vì thu ngân vẫn bấm món vào máy để pha chế). Nếu cộng cả hai sẽ **gấp đôi doanh thu**. Đây là lý do lớn nhất khiến code Finance phức tạp.

## 2. Máy POS: FABI / IPOS và file D05

- **POS** (Point of Sale) là phần mềm bán hàng tại quầy: thu ngân chọn món, áp mã giảm giá, in hoá đơn, ghi nhận khách trả bằng gì.
- Bông Trà dùng **FABI** (thuộc hệ sinh thái **IPOS**). Trong code và trong lời nói, "FABI", "IPOS", "D05" thường chỉ cùng một nguồn.
- **D05** là tên báo cáo "chi tiết bán hàng" (file `sale-detail-*.xlsx` / `accounting_sale*.xlsx`) xuất từ FABI. Mỗi **dòng** là **một món trong một hoá đơn**. Một hoá đơn 3 món = 3 dòng.

Các cột quan trọng của D05 (tên có thể thay đổi nhẹ theo phiên bản export, parser tự dò tiêu đề):

| Cột trong D05 | Nghĩa đời thường |
|---|---|
| Mã đơn / Hoá đơn | Số hoá đơn tại quầy. Với đơn app, cột hoá đơn hoặc cột "Bàn" có chứa mã ngắn của app (VD `GF-925`, "Kênh XANHSM (3665)") |
| Ngày, giờ | Thời điểm bán |
| Chi nhánh / POSID | Cửa hàng nào bán |
| Nguồn | Kênh: TẠI CHỖ, MANG VỀ, HOTLINE, WEB ORDER, GRAB, SHOPEEFOOD, XANH SM, PRE ORDER… |
| Mã món, Tên món, Nhóm | VD `TS01`, "Trà sữa Bông Trà", nhóm MILK TEA |
| Số lượng | Số ly/món |
| Giá niêm yết, Giá bán | Giá trên menu và giá thực bán |
| Thành tiền | Giá bán × Số lượng |
| Giảm giá, Chiết khấu, Phiếu giảm giá | Các loại tiền giảm cho khách. ⚠️ **Trong FABI, "Chiết khấu" nghĩa là giảm giá cho khách**, không phải hoa hồng |
| Thuế | VAT IPOS đã tính cho dòng đó |
| Voucher / Chương trình | Mã khuyến mãi khách dùng (VD `FBLK5K`, `FBNV100`) |
| PTTT | Phương thức thanh toán: tiền mặt, chuyển khoản, thẻ… |
| Phí ship | Với đơn HOTLINE/WEB ORDER tự giao |

Dòng cuối D05 là dòng tổng (Nguồn = "-") — code bỏ dòng này.

## 3. Kênh bán hàng (nguồn đơn)

| Kênh | Là gì | Ai thu tiền | Nguồn tiền đúng trong Finance |
|---|---|---|---|
| **TẠI CHỖ** | Khách ngồi uống tại quán | Quầy | D05 |
| **MANG VỀ** | Khách mua mang đi | Quầy | D05 |
| **HOTLINE** | Khách gọi điện đặt, quán tự giao | Quầy (có thể có phí ship) | D05 |
| **WEB ORDER** | Đặt qua web của quán | Quầy | D05 |
| **PRE ORDER, EVENT…** | Các nguồn khác phát sinh trên POS | Quầy | D05 (code tự nhận kênh mới, không cần sửa code) |
| **GRAB (GrabFood)** | Đơn qua app Grab | Grab giữ, trả sau | **File Grab** (không lấy tiền từ D05) |
| **SHOPEEFOOD** | Đơn qua app ShopeeFood | Shopee giữ, trả sau | **D05** (từ 05-11-2026) hoặc file Shopee nếu D05 chưa có |
| **XANH SM** | Đơn qua app Xanh SM | Xanh SM giữ, trả sau | **D05** (từ 05-11-2026) hoặc file Xanh SM |

Trong code, các kênh không phải app được gọi chung là **offline**; ba app gọi là **platform** (kênh nền tảng / kênh sàn).

## 4. App giao đồ ăn hoạt động ra sao về tiền

Khi khách đặt 1 ly trên GrabFood:

1. Khách trả tiền cho **Grab** (không trả cho quán).
2. Grab giữ tiền, **trừ hoa hồng** (commission, thường là một tỉ lệ % trên giá trị đơn, kèm thuế trên hoa hồng), trừ **chi phí quảng cáo** quán đã chạy trên app, trừ/cộng các **khoản điều chỉnh** (bồi thường khách, hoàn tiền sau khiếu nại…).
3. Định kỳ, Grab **chuyển khoản phần còn lại** về tài khoản công ty và gửi **file đối soát** (sao kê giao dịch).

Hệ quả cho Finance:

- **Giá trên app thường khác giá tại quầy** (app có thể niêm yết giá cao hơn để bù hoa hồng). Vì vậy tiền 1 đơn Grab phải lấy theo file Grab.
- **Giảm giá trên app có hai loại**: quán tự tài trợ (giảm doanh thu của quán) và app tài trợ / đồng tài trợ (co-funding). Xanh SM gọi là "cofund KM".
- **Tiền về ngân hàng** của kênh app = tiền khách trả (đã gồm VAT) − hoa hồng − quảng cáo ± điều chỉnh. Không bao giờ bằng doanh thu.

Ví dụ minh hoạ một đơn GrabFood:

| Khoản | Số tiền |
|---|---:|
| Giá món trên Grab (2 ly × 55.000) | 110.000 |
| Mã giảm do quán tài trợ | −20.000 |
| Khách trả (gồm VAT) | 90.000 |
| Hoa hồng Grab (gồm thuế trên hoa hồng) | −22.000 |
| **Grab chuyển về cho quán** | **68.000** |

## 5. Các khái niệm tiền: từ giá niêm yết tới tiền về ngân hàng

Hãy hình dung một chiếc "thang" đi từ trên xuống:

```
Giá niêm yết × SL
   ↓ (bán dưới giá niêm yết đã nằm sẵn trong Thành tiền)
GROSS  = "Thành tiền" (giá bán × SL)          ← doanh thu trước giảm giá
   ↓ − Giảm giá (giảm giá + chiết khấu + phiếu giảm giá ...)
DOANH THU GỒM VAT = tiền khách thực trả cho hàng hoá
   ↓ − VAT (phần thuế nằm sẵn trong giá)
NET    = doanh thu thuần quản trị              ← con số chính trên mọi trang Finance
   ↓ (chỉ với kênh app) − Hoa hồng app − Quảng cáo ± Điều chỉnh Grab ± Điều chỉnh doanh thu
TIỀN THỰC VỀ NGÂN HÀNG (tính từ Doanh thu gồm VAT, không phải từ NET)
```

| Thuật ngữ | Định nghĩa trong Bông Trà | Ví dụ (đơn tại quầy ở mục 6) |
|---|---|---:|
| **Gross** | Tổng "Thành tiền" trước giảm giá, **đã loại đơn nội bộ** | 115.000 |
| **Giảm giá** | Mọi khoản giảm cho khách (Giảm giá + Chiết khấu + Phiếu giảm giá của IPOS; với app là khuyến mãi quán/đồng tài trợ) | 11.500 |
| **Doanh thu gồm VAT** | Gross − Giảm giá = khách trả | 103.500 |
| **VAT** | Thuế giá trị gia tăng nằm trong số khách trả | 7.667 |
| **NET (Doanh thu NET)** | Gross − Giảm giá − VAT | 95.833 |
| **Hoa hồng app** | Phí app thu (trước đây UI gọi "Chiết khấu đối tác") | 0 (tại quầy) |
| **Quảng cáo app** | Chi phí quảng cáo trên Grab/Shopee | 0 |
| **Tiền thực về ngân hàng** | Doanh thu gồm VAT − Hoa hồng − Quảng cáo ± điều chỉnh | 103.500 |

> ⚠️ Quy tắc đã chốt với kế toán ngày 01-10-2026: **NET không trừ hoa hồng app và quảng cáo**. Hai khoản đó chỉ làm giảm "Tiền thực về ngân hàng". Đừng tự "sửa" NET cho "đúng hơn" — nó đã đổi đi đổi lại nhiều lần trong năm 2026 (xem chương 04, mục lịch sử).

## 6. Thuế VAT — vì sao "8/108"

- **VAT** (thuế giá trị gia tăng) là thuế cộng vào giá bán; doanh nghiệp thu hộ Nhà nước rồi kê khai nộp.
- Ở Việt Nam thuế suất phổ thông là 10%; trong các giai đoạn Chính phủ giảm thuế, nhiều ngành (có F&B) áp **8%**. ⚠️ Mức áp dụng và thời gian hiệu lực là việc của kế toán — vì thế Finance lưu thuế suất trong bảng **`vat_rates`** theo **ngày hiệu lực**, không viết cứng.
- Giá bán đồ uống là **giá đã gồm VAT**. Muốn tách phần thuế ra từ số đã gồm thuế, dùng tỉ lệ **thuế suất / (100 + thuế suất)**. Với 8%: `8/108 ≈ 7,407%`.

Ví dụ một hoá đơn tại quầy:

| Bước | Tính | Kết quả |
|---|---|---:|
| 2 ly trà sữa 45.000 + 1 bánh 25.000 | Thành tiền = Gross | 115.000 |
| Thu ngân áp giảm giá 10% (loại "Giảm giá", không phải "Phiếu giảm giá") | Giảm giá | 11.500 |
| Khách trả | 115.000 − 11.500 | 103.500 |
| VAT | 103.500 × 8/108 = 7.666,67 → IPOS làm tròn theo hoá đơn | 7.667 |
| NET | 115.000 − 11.500 − 7.667 | 95.833 |

⚠️ Một chi tiết khó: IPOS **không trừ "Phiếu giảm giá" khỏi gốc tính VAT** (gốc VAT = Thành tiền − Giảm giá − Chiết khấu). Nếu ví dụ trên dùng *phiếu* giảm 10% thay vì *giảm giá* 10%, VAT sẽ là 115.000 × 8/108 = 8.519 và NET = 94.981 (xem chương 04, mục 3.1). Vì vậy với đơn tại quầy, Finance **lấy thẳng cột "Thuế" của IPOS** thay vì tự tính — để khớp tới từng đồng với file kế toán. Với kênh app, Finance tự tính VAT = (Gross − Giảm giá) × 8/108. Chi tiết ở chương 04.

## 7. Khuyến mãi, voucher, combo

| Khái niệm | Nghĩa | Ví dụ |
|---|---|---|
| **Chương trình khuyến mãi (CTKM)** | Một chính sách giảm giá có tên, điều kiện, thời gian | "Thứ 2 giảm 20%" |
| **Voucher / mã** | Chuỗi ký tự thu ngân nhập vào POS để áp CTKM | `FBLK5K` = giảm 5.000đ/ly |
| **Mã cố định** | Một mã dùng cho mọi khách | `FBLK5K` |
| **Mã tự sinh (ngẫu nhiên)** | Mỗi khách một mã khác nhau, thuộc cùng một chiến dịch | Vòng quay may mắn, voucher sinh nhật |
| **Loại giảm** | Phần trăm, số tiền cố định, mua X tặng Y, tặng món | |
| **Áp theo** | Giảm trên cả đơn hay trên từng ly/món | `applies_per = order / item` |
| **Đồng áp dụng (stacked)** | Một đơn dùng nhiều voucher cùng lúc | Khó tách chính xác tiền giảm của từng voucher |
| **Combo / set** | Gói nhiều món một giá | Dòng cha mang giá combo, dòng con giá 0 |
| **Hạng thành viên** | Khách GOLD/SILVER được ưu đãi | Code nhận diện qua tên chương trình "KHACH HANG GOLD/SILVER" |

Finance **không tạo** khuyến mãi trên POS. Nó chỉ **đọc** khuyến mãi đã phát sinh trong file bán hàng, rồi dùng cấu hình ở trang Chương trình để đặt tên chuẩn, gom nhóm, và kiểm tra tiền giảm có đúng luật không (chương 06).

## 8. Đơn nội bộ và vé xe

**Đơn nội bộ** là các đơn không bán cho khách, ví dụ: nhân viên uống theo chế độ, ly test pha thử, đồ tài trợ sự kiện, đồ quay chụp truyền thông, bồi hoàn 100%. Trên POS chúng được bấm như đơn thường nhưng kèm một **mã voucher nội bộ** (VD `FBNV100`, `FBVP100`, `FBBH100`, `FBTEST`…).

- Đơn nội bộ **bị loại hoàn toàn khỏi doanh thu** (Gross, NET, VAT bán hàng). Nó chỉ hiện ở thẻ "ĐƠN NỘI BỘ".
- Nhưng nó **vẫn tiêu hao nguyên liệu**, nên vẫn được đếm số ly cho Đo lường.
- Một mã là "nội bộ" khi chương trình của mã đó được tick **Nội bộ** ở trang Chương trình khuyến mãi (`programs.is_internal = true`).

**Vé xe** (`FBVEXE`, `FB2XE`, `FB3XE`…) là khoản **hỗ trợ tiền gửi xe** cho khách: quán trả hộ tiền gửi xe, mỗi vé một mức cố định (cấu hình trên chương trình FBVEXE, hiện 5.000đ/vé). Kế toán coi đây **không phải giảm giá**, nên:
- Không trừ vào Giảm giá; hiển thị riêng dòng **"HỖ TRỢ VÉ XE"**.
- NET của đơn có vé xe sẽ cao hơn IPOS đúng phần vé xe — **chủ đích**, không phải lỗi.
- Số vé đọc từ chính mã: `FBVEXE` = 1 vé, `FB2XE` = 2 vé…

## 9. Doanh thu ≠ dòng tiền ≠ lợi nhuận

Đây là hiểu lầm phổ biến nhất của người mới:

| Khái niệm | Trả lời câu hỏi | Có trong Finance? |
|---|---|---|
| **Doanh thu (NET)** | Bán được bao nhiêu hàng (sau giảm giá, trừ thuế) | ✅ |
| **Dòng tiền / Tiền về ngân hàng** | Bao nhiêu tiền thực sự chảy vào tài khoản | ✅ một phần (theo kênh, theo PTTT) |
| **Lợi nhuận (P&L)** | Còn lãi bao nhiêu sau giá vốn nguyên liệu, lương, mặt bằng, điện nước, khấu hao… | ❌ không có |
| **Sổ sách kế toán chính thức** | Bút toán Nợ/Có, công nợ, hoá đơn, báo cáo thuế | ❌ không có (nằm ở công cụ kế toán khác, ❓ hỏi Kế toán trưởng) |

Nói đúng: "Finance cho biết chuỗi bán được bao nhiêu và tiền về bao nhiêu theo quy tắc quản trị". Nói sai: "Finance là sổ kế toán / NET là số nộp thuế / tiền về là lợi nhuận".

## 10. Chỉ số vận hành F&B hay gặp

| Chỉ số | Công thức | Ý nghĩa |
|---|---|---|
| **Số đơn** | Đếm hoá đơn khác nhau | Lượng giao dịch |
| **Số ly / số món** | Tổng số lượng các món thuộc nhóm đồ uống / món ăn | Sản lượng |
| **AOV** (Average Order Value) | Doanh thu ÷ số đơn | Mỗi đơn khách chi bao nhiêu |
| **Tỷ lệ upsell** | SL món ăn kèm ÷ SL món nước | Bán kèm được bao nhiêu (VD 0,25 = cứ 4 ly có 1 món ăn kèm) |
| **Lưu lượng khách (traffic)** | Phân bố đơn/ly/doanh thu theo giờ × ngày × kênh | Giờ cao điểm, thấp điểm để xếp ca |
| **SPLH** (Sales Per Labor Hour) | Tổng doanh thu ÷ tổng giờ lao động | Năng suất: 1 giờ công tạo bao nhiêu doanh thu. ⚠️ Cộng tổng rồi mới chia, không lấy trung bình các tỉ lệ |
| **Target / mức đạt** | Doanh thu thực ÷ chỉ tiêu × 100% | Cửa hàng ĐẠT hay CHƯA ĐẠT chỉ tiêu tháng, làm căn cứ thưởng |

## 11. Đối soát là gì và vì sao tốn công

**Đối soát** = so hai nguồn độc lập về cùng một sự việc để tìm chênh lệch. Ở Bông Trà có ba kiểu:

1. **POS ↔ App**: đơn Grab `GF-925` trong file Grab có khớp với hoá đơn FABI có ghi `GF-925` không? Đơn có bị thiếu ở một bên? Dùng để vừa không cộng trùng tiền vừa lấy được chi tiết món.
2. **Hệ thống ↔ Cửa hàng**: hệ thống nói ngày 10/12 chi nhánh A thu tiền mặt 5.200.000đ; cửa hàng báo nộp 5.150.000đ → lệch 50.000đ, ai sai?
3. **Finance ↔ File kế toán (BCBH, pivot D05)**: con số tháng trên dashboard có khớp bảng kế toán làm tay không? Nếu lệch thì do quy tắc tính khác nhau có chủ đích hay do lỗi?

Tốn công vì: mã đơn hai bên khác nhau, thu ngân gõ tay sai, đơn Grab đặt lịch được POS ghi trễ 1–2 ngày, đơn gộp, file export bị trùng khoảng ngày… Chương 03 và 07 nói cụ thể cách hệ thống xử lý.

## 12. Từ điển nhanh

| Từ | Nghĩa |
|---|---|
| BCBH | Báo cáo bán hàng — file Excel kế toán làm tay, là "chuẩn đối chiếu" khi phát triển Finance |
| Batch | Một lần import file, có mã `batch_key`, trạng thái, số dòng |
| BO / Back Office | Khối văn phòng |
| C&B | Bộ phận lương thưởng — chỉ được xem bản rút gọn Doanh thu lập lương |
| Cofund / Đồng tài trợ | Giảm giá do app và quán cùng chịu |
| Dish copy | Bản sao món từ D05 của một đơn app, tiền = 0 (`is_dish_copy = true`) |
| `dish_sales` | Bảng chuẩn để đếm số ly/món; không dùng tính tiền |
| D05 | File chi tiết bán hàng của FABI/IPOS |
| Gross / NET | Xem mục 5 |
| Hoa hồng app | Phí app thu trên mỗi đơn |
| Nối đơn / liên kết đơn | Ghép đơn app với hoá đơn FABI tương ứng (`linked_order_code`) |
| Nguồn khác | Kênh đã tắt hoặc chưa cấu hình, gom chung để tổng không hụt |
| Pending groups | Batch có mã món mới chưa có nhóm, chờ người xác nhận |
| PTTT | Phương thức thanh toán |
| `sales_items` | Bảng sự thật về tiền, mỗi dòng ≈ 1 món trong 1 đơn (hoặc 1 đơn app) |
| SSO | Đăng nhập một lần: Office cấp token, Finance tin token đó |
| Vé xe | Hỗ trợ tiền gửi xe, cộng vào doanh thu, không phải giảm giá |
