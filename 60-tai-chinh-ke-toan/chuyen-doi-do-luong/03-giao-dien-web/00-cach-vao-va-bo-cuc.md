# Giao diện web: cách vào và bố cục chung

## 1. Cách vào

Đăng nhập **Office** (web) → menu **Tài chính** → **Chuyển đổi đo lường**. Đường dẫn: `/finance/measurement`.

Không thấy mục này ⇒ tài khoản chưa được cấp quyền tab nào của module (xem [05-phan-quyen](../05-phan-quyen/01-vai-tro-va-quyen.md)).

## 2. Bảy tab

Thứ tự tab đi theo thứ tự sheet trong file Excel ĐO LƯỜNG cũ:

| # | Tab | Dùng để | Người dùng chính | Hướng dẫn |
|---|---|---|---|---|
| 1 | **Tổng quan** | Nhìn nhanh mọi chi nhánh: bao nhiêu dòng lệch, tỷ lệ tuân thủ, tiền huỷ | Kế toán, quản lý | [01](01-tab-tong-quan.md) |
| 2 | **Tham chiếu quy đổi** | Danh mục nguyên liệu + 3 con số quy đổi; bán thành phẩm; nạp file kế toán | Kế toán | [02](02-tab-tham-chieu-quy-doi.md) |
| 3 | **Định lượng bán** | Công thức món bán cho khách | Kế toán | [03](03-tab-dinh-luong.md) |
| 4 | **Định lượng NV uống** | Công thức đơn nhân viên uống | Kế toán | [03](03-tab-dinh-luong.md) |
| 5 | **Hủy** | Danh sách phiếu huỷ, lập / sửa phiếu, lý do huỷ | Kế toán, SM, thu ngân | [04](04-tab-huy.md) |
| 6 | **XNT** | Bảng Xuất – Nhập – Tồn theo kỳ; tạo / chốt kỳ; nhập KiotViet; đồng kiểm trên web | Kế toán, SM | [05](05-tab-xnt.md) |
| 7 | **So sánh** | Lý thuyết vs Thực SD, tỷ lệ, màu, biểu đồ, danh sách hoá đơn | Kế toán, SM | [06](06-tab-so-sanh.md) |

Mỗi tab là một **quyền riêng**: bạn chỉ thấy tab mình được cấp. Trong một tab, nút sửa / nhập chỉ hiện khi bạn có quyền **thao tác** (không chỉ quyền xem) tab đó.

Địa chỉ trang nhớ tab đang mở (`?tab=inventory`, `?tab=compare`…), nên gửi link cho đồng nghiệp sẽ mở đúng tab.

## 3. Thành phần dùng chung nhiều tab

| Thành phần | Ở đâu | Làm gì |
|---|---|---|
| **Chọn chi nhánh** | Hủy, XNT, So sánh | Chọn CN. Chỉ hiện chi nhánh trong phạm vi của bạn |
| **Chọn kỳ kiểm kê** | XNT, So sánh | Danh sách kỳ của CN, mới nhất trước. 🔴 = kỳ tự mở chưa đồng kiểm; ✅ = SM đã xác nhận |
| **Chọn kỳ hiển thị cho từng chi nhánh** | Tổng quan, XNT/So sánh › Tổng hợp, Định lượng | Mặc định "Kỳ gần nhất" của mỗi CN; đổi riêng từng CN được |
| **Kỳ chọn ở XNT ⇄ So sánh** | | Chọn kỳ ở tab XNT rồi sang tab So sánh sẽ giữ kỳ đó, và ngược lại |
| **Ngưỡng cảnh báo** (nút ⚙) | Tổng quan, XNT, So sánh | Đặt biên độ % (mặc định 5) cho cả chuỗi. Chỉ quản lý đo lường / người thao tác tab So sánh thấy nút |
| **Nhập / Xuất** (menu) | Tham chiếu, Định lượng, XNT | Nạp file, xuất Excel |
| **Thanh cảnh báo vàng** | Tham chiếu, Định lượng | "n thay đổi chờ duyệt" từ file kế toán + "Món đã bán chưa có công thức" |
| **Công tắc "Hiện ngưng nhập hàng (n)"** | Tham chiếu, XNT | Hiện / ẩn mặt hàng đã ngưng nhập. Trình duyệt nhớ lựa chọn |
| **Danh sách hoá đơn** | Bấm ô Pha chế / SL bán | Xem từng hoá đơn tạo ra con số: mã đơn, ngày, nguồn đơn (kênh), mã món, định lượng, đóng góp |
| **Chuột phải → Sao chép / Báo cáo sai lệch** | Mọi bảng số | Báo cáo một ô số liệu sai cho người phụ trách; báo cáo giữ ngữ cảnh (kỳ, CN, chế độ xem) để người nhận bấm "Đến phần dữ liệu sai" |

## 4. Màu sắc thống nhất

| Màu | Nghĩa |
|---|---|
| 🟢 xanh lá | Bình thường |
| 🟡 vàng | Lệch nhẹ (dùng hơi dư) |
| 🔴 đỏ | Lệch nhiều (cả dư lẫn thiếu) / số âm / chưa đồng kiểm |
| ⚪ xám | Chưa có dữ liệu |
| Ô nền vàng trong form | Ô bạn vừa sửa, chưa lưu |
