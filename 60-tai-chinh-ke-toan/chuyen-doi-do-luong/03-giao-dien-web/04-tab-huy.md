# Tab Hủy

**Để làm gì:** xem, lập, sửa, xoá phiếu huỷ hàng; quản lý danh mục lý do huỷ.
**Ai dùng:** kế toán (mọi CN trong phạm vi), SM (chi nhánh mình), thu ngân đang có ca (xem; lập phiếu cho chi nhánh có ca).
Nghiệp vụ phía sau: [05-huy-hang](../02-nghiep-vu/05-huy-hang.md).

## 1. Thanh công cụ

| Nút | Ai thấy | Làm gì |
|---|---|---|
| Chọn chi nhánh, Chọn tháng | Mọi người | Lọc phiếu theo CN và tháng (theo ngày huỷ) |
| **Lý do huỷ** | Quản lý đo lường | Mở danh mục lý do: thêm, đổi tên, lên / xuống, ẩn / hiện, xoá |
| **Xoá (n)** | Người thao tác tab, khi đã tick dòng | Xoá nhiều phiếu một lần. Cổng gác vẫn kiểm từng phiếu |
| **+ Ghi nhận huỷ** | Người thao tác tab, hoặc thu ngân có ca ở CN đang chọn | Mở trang lập phiếu |

## 2. Danh sách phiếu

- **Thẻ tóm tắt tháng**: số ngày có huỷ, số phiếu, số dòng, số dòng **chưa liên kết**. Bấm thẻ để lọc.
- **Chip lọc loại hàng**: Tất cả / Nguyên liệu / Bán thành phẩm / Thành phẩm / Hàng bán thẳng / Vật tư.
- Ô tìm: mã phiếu, người huỷ, tên hàng.
- Mỗi dòng gộp theo **người huỷ + ngày**: Ngày huỷ · Người huỷ · Mã phiếu · **Cơ cấu hàng huỷ** (bao nhiêu dòng mỗi loại) · **Lý do chính** · Số dòng (kèm số dòng chưa liên kết, "chưa tính vào XNT").
- **Mở tất cả / Thu gọn tất cả**.

### Mở một dòng (chi tiết)

Hai chế độ:
- **Gộp theo mặt hàng**: cộng dồn các dòng trùng tên + ĐVT + loại ("Cộng dồn từ n dòng huỷ").
- **Theo phiếu**: từng phiếu riêng, mỗi phiếu có:
  - Bảng: Loại hàng · Hàng huỷ · Lý do · diễn giải · SL huỷ · tiền huỷ (nếu được xem; "Chưa có giá" khi thiếu giá).
  - **Lịch sử lập / sửa** (ai lập, ai sửa, thêm / bỏ / đổi dòng nào).
  - **Sửa phiếu**, **Xoá phiếu này** (SM chi nhánh, quản lý đo lường).
- **Ảnh bằng chứng (n)** nếu có.

## 3. Lập phiếu huỷ (trang "Ghi nhận huỷ hàng")

```
┌ Thông tin phiếu huỷ ──────────────┐ ┌ Tổng quan hàng huỷ ─────────────┐
│ Chi nhánh  [CN1 ▼]                 │ │ n mặt hàng đã ghi nhận           │
│ Ngày huỷ   [09/12/2026]            │ │ Tên hàng · Lý do · SL huỷ  ✎ 🗑  │
│ Diễn giải thêm [............]      │ │ ...                              │
├ Chọn hàng huỷ ────────────────────┤ │                                  │
│ Hàng huỷ   [— Nguyên liệu/BTP — ▼] │ │                                  │
│ Loại hàng  [▼]   ĐVT [▼]           │ │                                  │
│ Lượng huỷ  [  ]                    │ │                                  │
│ Lý do      (chip) (chip) (Khác)    │ │                                  │
│ Ghi chú    [............]          │ │                                  │
│            [Thêm vào danh sách]    │ │       [Ghi nhận huỷ (n)]          │
└────────────────────────────────────┘ └──────────────────────────────────┘
```

Các bước:
1. Chọn **chi nhánh** và **ngày huỷ** (ngày thực sự huỷ; thu ngân chỉ chọn được ngày mình có ca).
2. Chọn **hàng huỷ**: nguyên liệu hoặc **bán thành phẩm** (hiện "(Bán thành phẩm · đơn vị)"). Hàng ngưng nhập có nhãn riêng.
3. Chọn **loại hàng**, **ĐVT** (chọn từ danh sách, đừng gõ đơn vị lạ), nhập **lượng huỷ** (> 0).
4. Chọn **lý do** (chip) hoặc **Khác** và ghi rõ.
5. **Thêm vào danh sách**. Lặp lại cho các mặt hàng khác. Sửa / xoá dòng ở khung bên phải.
6. Bấm **Ghi nhận huỷ (n)** ⇒ thông báo "Đã ghi nhận huỷ hàng — Mã phiếu …".

Lỗi thường gặp:
- "Không thể ghi nhận huỷ hàng — kiểm tra bạn có đang được phân ca thu ngân tại chi nhánh này vào ngày đã chọn không." ⇒ bạn không có ca thu ngân ngày đó và không phải SM của chi nhánh.
- "Lý do huỷ không còn trong danh mục" ⇒ lý do vừa bị ẩn, chọn lại.

## 4. Sửa phiếu

Bấm **Sửa phiếu** ⇒ cùng trang lập phiếu, tiêu đề "Sửa phiếu huỷ 000123", có dòng "Lập bởi … · sửa bởi … lúc …". Chỉ sửa được **các dòng và diễn giải**; chi nhánh, ngày, người lập bị khoá. Bấm **Lưu thay đổi (n)**.

Kỳ chứa ngày huỷ đã chốt ⇒ báo lỗi, không sửa / xoá được.

## 5. Danh mục lý do huỷ (nút Lý do huỷ)

- Danh sách hiện ở form lập phiếu (web + app) và ở thống kê theo lý do (Tổng quan).
- **Thêm**: gõ tên → Thêm. **Đổi tên**, **Lên / Xuống** (thứ tự hiện trên form), **Ẩn / Hiện**, **Xoá**.
- Lý do ẩn / xoá: không còn để chọn và không tính vào thống kê; phiếu cũ vẫn giữ chữ lý do.
