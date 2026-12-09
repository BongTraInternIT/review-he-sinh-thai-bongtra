# Tab Tổng quan

**Để làm gì:** nhìn một trang biết chi nhánh nào đang lệch nhiều, huỷ nhiều, giá trị tồn bao nhiêu.
**Ai dùng:** kế toán, quản lý, CEO.
**Chỉ xem**, không sửa dữ liệu ở đây (trừ cấu hình "Tỷ lệ SD trung bình" và ngưỡng).

## 1. Bố cục từ trên xuống

```
┌ Tổng quan đo lường · <tên kỳ>                       [⚙ Ngưỡng cảnh báo] ┐
│ "Mỗi chi nhánh hiển thị kỳ kiểm kê gần nhất…"   [Chọn kỳ cho từng CN]  │
├──────────────┬──────────────┬──────────────┬──────────────┬─────────────┤
│ Chi nhánh có │ Bình thường  │ Lệch nhẹ     │ Lệch nhiều   │ Tỷ lệ tuân  │
│ kỳ           │ (🟢 tổng)    │ (🟡 tổng)    │ (🔴 tổng)    │ thủ chung   │
├──────────────┴──────────────┴──────────────┴──────────────┴─────────────┤
│ Tỷ lệ sử dụng trung bình (theo CN + toàn chuỗi)                         │
├─────────────────────────────────────────────────────────────────────────┤
│ Bảng chi nhánh: mỗi CN một cột                                          │
├─────────────────────────────────────────────────────────────────────────┤
│ Tỷ lệ huỷ hàng theo nguyên liệu (top 20)                                │
├─────────────────────────────────────────────────────────────────────────┤
│ Thống kê huỷ theo lý do                                                 │
└─────────────────────────────────────────────────────────────────────────┘
```

## 2. Các thẻ số

| Thẻ | Cách tính |
|---|---|
| Chi nhánh có kỳ | Số CN đã có ít nhất một kỳ |
| Bình thường / Lệch nhẹ / Lệch nhiều | Đếm số (nguyên liệu × chi nhánh) ở từng trạng thái, cộng mọi CN |
| **Tỷ lệ tuân thủ chung** | 🟢 ÷ (🟢 + 🟡 + 🔴). Không tính dòng ⚪. Màu thẻ: ≥ 90% xanh, ≥ 75% vàng, dưới 75% đỏ |

## 3. Bảng chi nhánh

Mỗi cột là một chi nhánh (kỳ đang chọn). Các dòng:

| Dòng | Nghĩa |
|---|---|
| Nguyên liệu theo dõi | Số nguyên liệu có màu (🟢+🟡+🔴) |
| Bình thường / Lệch nhẹ / Lệch nhiều / Chưa có dữ liệu | Đếm theo trạng thái |
| Tỷ lệ tuân thủ | 🟢 ÷ theo dõi, có thanh màu |
| Lệch nhiều nhất | 3 nguyên liệu lệch xa 100% nhất |
| Tiền hàng huỷ | Cộng tiền huỷ (người được xem tiền huỷ) |
| Giá trị tồn cuối | Cộng tồn cuối × đơn giá (chỉ quản lý đo lường) |

Bấm **"Xem chi tiết →"** dưới dòng "Lệch nhiều nhất" ⇒ chuyển sang tab **So sánh** đúng chi nhánh và kỳ đó.

## 4. Tỷ lệ sử dụng trung bình

Trung bình cộng **tỷ lệ** của một nhóm nguyên liệu kế toán chọn (ví dụ các nguyên liệu chủ lực). Nguyên liệu chưa có tỷ lệ bị bỏ qua. Toàn chuỗi = trung bình các chi nhánh.

- **Cấu hình** (chỉ quản lý đo lường): bấm biểu tượng cấu hình → tick nguyên liệu / nhóm gộp nhãn → **Lưu**. Cấu hình lưu **theo kỳ**; kỳ chưa cấu hình tự dùng danh sách của kỳ gần nhất trước đó cùng chi nhánh.
- Cũng hiện ở tab So sánh.

## 5. Tỷ lệ huỷ hàng theo nguyên liệu

`Tỷ lệ huỷ = Huỷ ÷ (Tồn đầu + Nhập)` cho mỗi nguyên liệu × chi nhánh, sắp từ cao xuống thấp. Mặc định top 20, bấm **Xem tất cả** để xem hết. Có cột tiền huỷ nếu bạn được xem tiền.

Dùng để phát hiện: chi nhánh huỷ một nguyên liệu nhiều bất thường so với chi nhánh khác.

## 6. Thống kê huỷ theo lý do

Với mỗi lý do trong danh mục (đang hiện): số dòng huỷ và % trên tổng dòng có lý do danh mục. Dòng "Khác" / không lý do đếm riêng.

## 7. Lưu ý khi đọc

- **Kỳ mặc định là kỳ mới nhất đã có dòng XNT.** Từ 23:30 ngày cuối tháng, đó là kỳ vừa tự mở, **chưa đếm** ⇒ hầu hết dòng đỏ. Muốn xem tháng vừa xong (đã đếm), bấm **Chọn kỳ cho từng CN** và chọn kỳ trước.
- Kỳ chưa chốt ⇒ số còn thay đổi theo công thức / quy đổi.
- Nguyên liệu lệch **giống nhau ở mọi chi nhánh** thường là lỗi chuẩn đo, không phải lỗi cửa hàng.
