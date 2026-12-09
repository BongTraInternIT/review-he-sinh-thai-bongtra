# Tab So sánh

**Để làm gì:** kết quả cuối cùng — Lý thuyết vs Thực SD, tỷ lệ, màu; tìm ra nguyên liệu lệch và xem hoá đơn tạo ra con số.
**Ai dùng:** kế toán; SM (chi nhánh mình); thu ngân có ca hôm nay (chỉ xem).
Cách đọc và điều tra: [06-van-hanh/05](../06-van-hanh/05-doc-ket-qua-va-dieu-tra-lech.md).

Đầu tab: công tắc **Tổng hợp (tất cả CN)** | **Chi tiết 1 chi nhánh**, nút ⚙ **Ngưỡng cảnh báo**.

## 1. Chế độ "Tổng hợp"

Giống "Xem tổng hợp" của tab XNT (mỗi CN một nhóm cột, mặc định kỳ gần nhất có dữ liệu, chọn kỳ riêng từng CN được), kèm khối **Tỷ lệ sử dụng trung bình**. Nguyên liệu tắt "Áp dụng so sánh" bị ẩn; nguyên liệu "lệch theo số lượng" nằm ở khu riêng với cột **Lệch (SL)**.

## 2. Chế độ "Chi tiết 1 chi nhánh"

Chọn **chi nhánh** và **kỳ** (kỳ chọn ở tab XNT được giữ sang đây).

### Thẻ đếm

Bình thường · Lệch nhẹ · Lệch nhiều · Chưa có DL (số nguyên liệu mỗi trạng thái).

### Biểu đồ "Tỷ lệ sử dụng theo nguyên liệu"

- Thanh lệch hai phía quanh mốc **100%**: trái = **dùng ít hơn định mức**, phải = **dùng nhiều hơn định mức**.
- Dải xanh = vùng bình thường theo ngưỡng.
- Thang tự co tối đa ±100%; thanh vượt thang vẽ "gãy" ("Vượt thang hiển thị").
- Ba chế độ top 20: **Lệch nhiều nhất** (mặc định) · **Dùng vượt nhiều nhất** · **Dùng thiếu nhiều nhất**; nút **Xem tất cả**.
- Rê chuột: Lý thuyết (quy đổi) · Thực sử dụng · Chênh lệch · Tỷ lệ.

### Bảng chi tiết

| Cột | Nghĩa |
|---|---|
| Nhóm hàng · Mặt hàng | Dòng gộp nhãn có chú thích "Gộp nhãn thay thế: …" |
| **Pha chế (bán)** · **Pha chế (NV uống)** | Tổng định lượng công thức (đơn vị gốc). **Bấm ⇒ danh sách hoá đơn** |
| **Lượng quy đổi (lý thuyết)** | Lý thuyết theo ĐVT kiểm kê |
| **Thực sử dụng** | Từ XNT |
| **Tỷ lệ** · **Trạng thái** | % và màu |
| **Lệch (SL)** | Chỉ với nguyên liệu "lệch theo số lượng": Lý thuyết − Thực SD |

Ô tìm nguyên liệu. Thông báo "Chưa cấu hình công thức pha chế cho kỳ này, hoặc chưa có dữ liệu bán hàng tương ứng" khi kỳ không có Lý thuyết nào.

### Danh sách hoá đơn (bấm ô Pha chế)

Cửa sổ "Chi tiết hoá đơn — <nguyên liệu>": Mã đơn · Ngày · **Nguồn đơn** (kênh: tại chỗ, Grab, ShopeeFood…, "ĐƠN NỘI BỘ", "LY TEST (NỘI BỘ)") · Mã món · Tên món · Định lượng / đơn vị · **Đóng góp**. Tìm theo mã đơn, nguồn đơn.

> ⚠️ Với nguyên liệu theo mức ngọt hoặc món "-LK" phối, tổng danh sách có thể không bằng ô vừa bấm (lỗi đã biết MEA-10). Cột Đóng góp chưa quy về ĐVT kiểm kê.

## 3. Kỳ đã chốt

Kỳ đã chốt hiện **số đóng băng** lúc chốt (kể cả ngưỡng lúc chốt). Sửa công thức / quy đổi sau đó không đổi số kỳ này. Riêng cờ "Áp dụng so sánh" và "lệch theo số lượng" vẫn đọc theo giá trị **hiện tại** của nguyên liệu.

## 4. Ngưỡng cảnh báo (nút ⚙)

"Cấu hình ngưỡng cảnh báo vượt định mức": ô **Biên độ (%)**. Chú thích hiện ngay: "Đỏ khi tỷ lệ sử dụng ≥ 100+x% hoặc < 100−x%; vàng khi trên 100%". Áp cho **cả chuỗi**, mọi kỳ chưa chốt, ở bảng XNT và So sánh.
