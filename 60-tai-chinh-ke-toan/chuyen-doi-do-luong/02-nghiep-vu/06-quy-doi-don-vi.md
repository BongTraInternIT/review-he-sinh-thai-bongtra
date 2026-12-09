# Quy đổi đơn vị, bán thành phẩm, nhóm nhãn thay thế

## 1. Vì sao cần quy đổi

Ba nơi dùng ba kiểu đơn vị khác nhau cho **cùng một nguyên liệu**:

| Nơi | Đơn vị | Ví dụ (vải đóng hộp) |
|---|---|---|
| Công thức pha chế | gram định lượng | 40 g vải / ly |
| Kho đếm | ĐVT kiểm kê + gram cân phần lẻ | 12 hộp + 282,5 g |
| KiotViet | Đơn vị nhập hàng | 90 hộp (hoặc "thùng 24 hộp") |

Để so sánh, mọi thứ phải đổi về **ĐVT kiểm kê**.

## 2. Ba con số quy đổi của một nguyên liệu

| Con số | Câu hỏi nó trả lời | Dùng cho | Nếu để trống |
|---|---|---|---|
| **KL / bao bì (gr)** | 1 ĐVT nặng bao nhiêu gram theo bao bì? | Dự phòng cho 2 số dưới; quy đổi quy cách KiotViet; quy BTP | Lấy **KL thực dùng** |
| **Tham chiếu lẻ (gr / ĐVT)** | Cân được **bao nhiêu gram** thì bằng 1 ĐVT? | Đổi **SL lẻ** khi đếm kho, đổi **hàng huỷ ghi theo gram** | Lấy KL / bao bì (ĐVT `kg` ⇒ 1000) |
| **Tỷ lệ quy đổi pha chế (gr / ĐVT)** | Bao nhiêu **gram định lượng kế toán** thì bằng 1 ĐVT? | Đổi **Lý thuyết** từ gram ra ĐVT | Lấy KL / bao bì (ĐVT `kg` ⇒ 1000) |

**Vì sao tham chiếu lẻ và tỷ lệ quy đổi pha chế có thể khác nhau?** Với vải hộp 565 g: khi cân hộp mở dở, người đếm cân **cả nước lẫn cái** ⇒ 565 g = 1 hộp. Nhưng công thức ghi 40 g **cái vải** ⇒ 1 hộp chỉ cho ra khoảng 300 g cái ⇒ tỷ lệ quy đổi pha chế = 300. Nếu dùng 565 cho cả hai thì Lý thuyết bị thấp, tỷ lệ cao giả.

Ví dụ khác: trà khô gói 1 kg. Công thức ghi gram trà khô ⇒ tỷ lệ quy đổi = 1000; tham chiếu lẻ = 1000.

**Ngày áp dụng:** tham chiếu lẻ và tỷ lệ quy đổi pha chế có **phiên bản theo ngày**. Bán tính theo tỷ lệ của **ngày bán**, huỷ theo **ngày huỷ**, tồn đầu / cuối theo **ngày đếm**. Xem [07-phien-ban-theo-ngay.md](07-phien-ban-theo-ngay.md).

### Các thông số khác trên nguyên liệu

| Trường | Ý nghĩa |
|---|---|
| Tên hàng hoá, nhóm hàng | Hiển thị, tìm kiếm. **Tên được dùng để khớp file** (KiotViet, Excel), nên đặt đúng tên trên KiotViet |
| Mã hàng hoá KiotViet | Một hoặc nhiều mã, cách nhau dấu phẩy. Khớp file KiotViet theo mã trước tên. Một mã chỉ thuộc một nguyên liệu |
| Nhóm hàng thay thế | Xem mục 4 |
| Đơn vị kiểm kê (ĐVT) | Đơn vị đếm kho và tính toán |
| Cách kiểm kê | Đếm nguyên / cân lẻ, để hiển thị |
| Định lượng pha chế, định lượng quy đổi, số phần / ĐVT, ĐL Kiot | Thông tin tham khảo theo file kế toán |
| **Áp dụng so sánh** | Tắt ⇒ ẩn khỏi bảng So sánh |
| **Ngưng nhập hàng** | Bật ⇒ ẩn khỏi đồng kiểm; ẩn mặc định ở XNT và Tham chiếu |
| Đang dùng / ngưng dùng | Ngưng dùng ⇒ ẩn khỏi đồng kiểm, phiếu kiểm kê |
| Giá nhập gần nhất | Tự cập nhật khi import KiotViet (chỉ quản lý đo lường thấy) |

### Hàng bán thẳng (bánh, ăn vặt, quà tặng, ấn phẩm)

Món ở trang **Tài chính → Cấu hình** thuộc nhóm BÁNH, ĂN VẶT, KHÁC, QUÀ TẶNG, ẤN PHẨM BÔNG TRÀ được **tự tạo thành nguyên liệu** kèm công thức 1:1 (bán 1 cái = dùng 1 cái). Tự chạy khi món được thêm / sửa ở Cấu hình; có nút **Đồng bộ từ Cấu hình** để chạy lại. Nguyên liệu này có tag mã món bên cạnh tên.

## 3. Bán thành phẩm (BTP)

**BTP** là thứ cửa hàng tự làm từ nguyên liệu: cốt trà, cốt chanh, trân châu đã nấu, trà sữa pha sẵn, macchiato… BTP **không** có trong KiotViet và không có công thức bán riêng; nó chỉ xuất hiện khi:
- **Huỷ BTP** (ví dụ đổ bỏ 2 lít cốt trà cuối ngày), hoặc
- **Đếm tồn BTP** cuối kỳ (ví dụ còn 1 kg trân châu đã nấu).

Khi đó hệ thống **bung ngược** BTP về nguyên liệu gốc.

### Khai báo một BTP

| Trường | Ý nghĩa | Ví dụ |
|---|---|---|
| Tên | | CỐT TRÀ LÀI MOLI |
| Đơn vị huỷ / đếm | Đơn vị dùng khi huỷ / đếm | ml |
| Tên khác | Tên thay thế, để khớp khi nhập file huỷ | CỐT TRÀ DÀNH DÀNH |
| Ghi chú | | 100 g trà nấu ra 1650 ml cốt |
| **Có đếm tồn khi đồng kiểm** | Tắt cho thứ pha trong ngày rồi bỏ (các loại CỐT). Tắt thì không hiện ở màn đồng kiểm / phiếu in | Cốt: tắt; trân châu: bật |
| **Thành phần quy đổi** | Với mỗi nguyên liệu: "dùng X (gr/ml/kg/mg/ĐVT) để làm ra N đơn vị BTP" | 100 gr trà lài → 1650 ml |

Hệ thống tự tính **"quy đổi cho 1 đơn vị BTP"** = số ĐVT kiểm kê nguyên liệu / 1 đơn vị BTP. Ví dụ trà lài ĐVT `kg`: 100 g = 0,1 kg cho 1650 ml ⇒ 0,0000606 kg / ml.

**Bung:** huỷ 3300 ml cốt trà lài ⇒ 3300 × 0,0000606 = **0,2 kg** trà lài vào cột Huỷ của trà lài.

Dòng huỷ ghi `kg` / `lít` cho BTP định nghĩa theo `gr` / `ml` ⇒ tự nhân 1000. Đơn vị khác ⇒ giữ nguyên số (cẩn thận "cái" cho BTP định nghĩa theo ml).

Sửa thành phần BTP ⇒ tự tính lại tồn BTP và huỷ của **các kỳ đang mở**. Xoá BTP là xoá mềm: phiếu cũ vẫn quy đổi được.

## 4. Nhóm nhãn thay thế (gộp nhãn)

Khi một thứ có **nhiều nhãn hàng dùng thay nhau** (nhãn ngâm FRESKO / NIF / YIFON; vải đóng hộp các hãng; hạt sen LOTUS / TIM…), công thức có thể chỉ trỏ vào một nhãn, trong khi cửa hàng dùng nhãn khác. So từng nhãn riêng sẽ ra một nhãn 0% và nhãn kia 150%.

Đặt cùng **Nhóm hàng thay thế** cho các nhãn ⇒ bảng So sánh **gộp thành 1 dòng**:
1. Chọn **nhãn đại diện** = nhãn có (tồn cuối + nhập) quy ra gram lớn nhất (nhãn đang dùng nhiều nhất).
2. Mọi số (Lý thuyết, Thực SD, tồn, nhập, huỷ) của từng nhãn được đổi ra gram (theo KL / bao bì của nhãn đó), rồi đổi sang ĐVT của nhãn đại diện, rồi cộng.
3. Tỷ lệ tính trên tổng nhóm. Dòng gộp có chú thích "Gộp nhãn thay thế: …".
4. Bảng nhiều chi nhánh hiện dòng gộp với tên "<nhóm> (gộp nhãn)".

> Nhãn trong nhóm mà **thiếu quy đổi** sẽ góp 0 vào Lý thuyết nhưng góp đủ vào Thực SD ⇒ tỷ lệ cả nhóm bị đẩy lên. Kiểm đủ quy đổi cho **mọi** nhãn trong nhóm.

## 5. Quy đổi quy cách KiotViet

Xem [04-tinh-thuc-su-dung.md](04-tinh-thuc-su-dung.md#2-nhập-từ-file-kiotviet). Lưu ý cách đọc số kiểu Việt Nam trong tên hàng KiotViet: "1,1kg" = 1,1 kg; "1.284gr" = 1284 g.

## 6. Bảng tóm tắt: con số nào dùng ở đâu

| Phép tính | Con số dùng | Theo ngày |
|---|---|---|
| Lý thuyết (gram ⇒ ĐVT) | Tỷ lệ quy đổi pha chế | Ngày bán |
| SL lẻ khi đếm ⇒ ĐVT | Tham chiếu lẻ | Ngày đếm (đầu / cuối kỳ) |
| Huỷ ghi gram ⇒ ĐVT | Tham chiếu lẻ | Ngày huỷ |
| BTP ⇒ nguyên liệu | Thành phần BTP (đã quy theo tham chiếu lẻ / KL bao bì lúc khai) | — |
| Quy cách KiotViet ⇒ ĐVT | KL / bao bì (kg ⇒ 1000) | — |
| Gộp nhãn thay thế | KL / bao bì của từng nhãn | — |
