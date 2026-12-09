# App: màn "Kiểm kê hàng" và thẻ nhắc việc

App **Office** trên điện thoại là nơi cửa hàng làm 2 việc đo lường: **báo huỷ hàng** và **đồng kiểm kho**.

## 1. Hai lối vào

| Lối vào | Đường đi | Khi nào hiện |
|---|---|---|
| **Thẻ nhắc việc ở Lịch** | Tab **Lịch** → chọn **hôm nay** → thẻ "Ghi nhận huỷ hàng hôm nay" / "Đồng kiểm kho" | Chỉ khi chọn ngày hôm nay và bạn có việc tương ứng |
| **Màn Kiểm kê hàng** | **Trang chủ** → **Xem thêm** (dịch vụ) → **Kiểm kê hàng** | Khi bạn có ít nhất một chi nhánh liên quan (xem mục 3) |

## 2. Màn "Kiểm kê hàng"

```
┌ Kiểm kê hàng                         [CN1 ▼] ┐   ← đổi chi nhánh ở nút phải
│ Báo huỷ hàng · đồng kiểm kho                  │
├ VIỆC HÔM NAY ─────────────────────────────────┤
│ 🗑 Báo huỷ hàng                     [Báo huỷ] │
│    Hôm nay đã báo 2 phiếu                     │
│ 📦 Đồng kiểm kho                   [Đồng kiểm]│
│    Kỳ 31/10 - 30/11 · Chưa xác nhận hoàn tất  │
├ LỊCH SỬ ──────────────────────────────────────┤
│ Lịch sử phiếu huỷ  (Phiếu của chi nhánh /     │
│                     Phiếu bạn đã báo)       > │
│ Lịch sử kỳ kiểm kê (chỉ SM)                   │
│   Kỳ 30/09 - 31/10   Đã chốt · chỉ xem        │
│   Kỳ 31/10 - 30/11   Đang mở                  │
└───────────────────────────────────────────────┘
```

| Phần | Nội dung |
|---|---|
| **Chọn chi nhánh** | Nút bên phải tiêu đề; tên CN hiện dưới tiêu đề. Mỗi CN có nhãn "Báo huỷ" / "Đồng kiểm" theo quyền |
| **Báo huỷ hàng** | Số phiếu đã báo hôm nay + nút **Báo huỷ** (chỉ khi được báo huỷ hôm nay) |
| **Đồng kiểm kho** | Kỳ đang mở + trạng thái: "Chưa xác nhận hoàn tất" hoặc "Đã xác nhận · chờ kế toán chốt". Nút **Đồng kiểm**. "Chưa có kỳ kiểm kê đang mở" nếu chưa có |
| **Lịch sử phiếu huỷ** | Mở màn lịch sử (SM / quản lý: phiếu của cả chi nhánh; người khác: phiếu mình lập) |
| **Lịch sử kỳ kiểm kê** | Chỉ SM: mọi kỳ, trạng thái **Đang mở** / **Đã xác nhận** / **Đã chốt** (chốt rồi chỉ xem). "Kế toán chưa tạo kỳ kiểm kê cho chi nhánh này" nếu chưa có |

Không có chi nhánh nào ⇒ "Chưa có chi nhánh phụ trách — Bạn cần được phân ca thu ngân hôm nay hoặc quản lý ca của chi nhánh."

## 3. Ai thấy ô "Kiểm kê hàng" và thấy chi nhánh nào

Ô hiện khi tài khoản có **ít nhất một** chi nhánh thuộc các nhóm sau:

| Nhóm | Điều kiện | Được làm |
|---|---|---|
| Báo huỷ hôm nay | Quyền **báo huỷ** + (ca **thu ngân hôm nay** ở CN đó **hoặc** là SM của CN) | Báo huỷ, xem lịch sử |
| Đồng kiểm | Quyền **đồng kiểm** + là SM của CN | Đồng kiểm, xác nhận, ảnh, sửa phiếu huỷ, xem mọi phiếu CN |
| Thu ngân gần đây | Quyền báo huỷ + có ca thu ngân ở CN trong **60 ngày** qua | **Chỉ xem** phiếu mình đã lập |
| Quản lý xem | Có quyền xem đo lường (`finance_measurement.*`) hoặc admin, CN trong phạm vi Tài chính | Xem mọi phiếu huỷ của CN |

Chi nhánh văn phòng và chi nhánh khoá không bao giờ hiện. Chi tiết quyền: [05-phan-quyen](../05-phan-quyen/01-vai-tro-va-quyen.md).

## 4. Màn "Lịch sử phiếu huỷ"

- Thanh ngày ("Hôm nay · thứ, ngày") + biểu tượng lịch để chọn ngày; công tắc **Theo ngày** / **Cả tháng**.
- Phiếu nhóm theo ngày; chạm để mở: các dòng, lý do, ảnh, tiền huỷ (nếu được xem), "Sửa bởi … ·".
- **Sửa phiếu** (SM / quản lý đo lường): mở lại màn báo huỷ ở chế độ sửa. Phiếu có dòng chưa liên kết danh mục ⇒ "Chưa sửa được trên app", phải sửa trên web.

Hướng dẫn chi tiết từng việc:
- [02-bao-huy-hang.md](02-bao-huy-hang.md)
- [03-dong-kiem-kho.md](03-dong-kiem-kho.md)
