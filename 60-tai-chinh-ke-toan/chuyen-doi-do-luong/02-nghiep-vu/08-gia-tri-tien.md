# Giá trị tiền: đơn giá nhập, tiền huỷ, giá trị tồn cuối

Từ 10-11-2026, module tính thêm **tiền** để biết lệch / huỷ "đáng giá" bao nhiêu, không chỉ bao nhiêu hộp.

## 1. Đơn giá nhập lấy từ đâu

Khi import file KiotViet cho một kỳ, với mỗi nguyên liệu:

```
Đơn giá nhập (đồng / ĐVT kiểm kê) = (Giá trị nhập − Giá trị xuất) ÷ (SL nhập − SL xuất, đã quy ra ĐVT)
```

Chỉ tính khi cả tử và mẫu > 0. Giá **mới nhất** (theo kỳ bắt đầu muộn nhất, mọi chi nhánh) được ghi lên nguyên liệu, hiện ở tab Tham chiếu quy đổi dưới dạng tag "giá nhập gần nhất".

## 2. Đơn giá dùng cho một kỳ

Theo thứ tự ưu tiên:
1. Đơn giá import của **chính kỳ đó**.
2. Đơn giá của **kỳ gần nhất trước đó cùng chi nhánh** có giá.
3. Giá nhập gần nhất trên nguyên liệu (mọi chi nhánh).
4. Không có ⇒ tiền = trống ("Chưa có giá").

Kỳ đang mở muốn cập nhật giá ⇒ import lại file KiotViet.

## 3. Các con số tiền

| Con số | Công thức | Hiện ở |
|---|---|---|
| **Tiền huỷ** của dòng huỷ | Lượng huỷ (ĐVT) × đơn giá kỳ chứa ngày huỷ. BTP: bung ra rồi cộng; thiếu giá một thành phần ⇒ cả dòng "Chưa có giá" | Tab Hủy, app lịch sử phiếu |
| **Tiền hàng huỷ** của kỳ | Huỷ × đơn giá, cộng mọi nguyên liệu | Tổng quan, bảng tỷ lệ huỷ |
| **Giá trị tồn cuối** | Tồn cuối × đơn giá | XNT (cột GT tồn cuối), Tổng quan |
| **GT nhập** | Giá trị nhập − giá trị xuất trong file KiotViet | XNT |

Kỳ chốt lưu sẵn đơn giá, tiền huỷ, giá trị tồn cuối trong bản đóng băng.

## 4. Ai được xem

| Thông tin | Quản lý đo lường / admin | SM của chi nhánh | Người khác |
|---|---|---|---|
| Đơn giá nhập, GT nhập, giá trị tồn cuối | ✅ | ❌ | ❌ |
| Tiền huỷ | ✅ | ✅ (chi nhánh mình) | ❌ |

Giá bị **ẩn ngay từ Finance** (không chỉ ẩn trên giao diện), nên người không có quyền không lấy được qua API.

## 5. Gợi ý dùng tiền để ưu tiên

Lệch 5% của lót ly và lệch 5% của trà olong cùng màu đỏ, nhưng giá trị khác hẳn. Khi điều tra, ưu tiên dòng có **giá trị chênh lệch lớn** = |Thực SD − Lý thuyết| × đơn giá (hiện chưa có cột này; tự nhân khi cần).
