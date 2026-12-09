# Tab XNT (Xuất – Nhập – Tồn)

**Để làm gì:** quản lý kỳ kiểm kê và bảng kho của từng chi nhánh: tạo / sửa / chốt kỳ, nhập file KiotViet, nhập tồn cuối (đồng kiểm trên web), in phiếu kiểm kê.
**Ai dùng:** kế toán; SM (chi nhánh mình); thu ngân có ca hôm nay (chỉ xem).
Nghiệp vụ phía sau: [02-ky-kiem-ke](../02-nghiep-vu/02-ky-kiem-ke.md), [04-tinh-thuc-su-dung](../02-nghiep-vu/04-tinh-thuc-su-dung.md).

Đầu tab có công tắc chế độ: **Nhập liệu (1 chi nhánh)** | **Xem tổng hợp (tất cả CN)**, và nút ⚙ **Ngưỡng cảnh báo**.

---

## A. Chế độ "Nhập liệu (1 chi nhánh)"

### 1. Thanh công cụ

```
[Chi nhánh ▼] [Kỳ kiểm kê ▼]  [Thao tác kỳ kiểm kê ▼]  [⚠ n mã KiotViet chưa liên kết]
[Lịch sử thay đổi] [Ảnh đồng kiểm] [In phiếu kiểm kê]  [Nhập/Xuất ▼]  [Chốt kỳ | Mở lại kỳ]
```

| Nút | Làm gì |
|---|---|
| **Chọn kỳ** | 🔴 "(chưa đồng kiểm)" = kỳ tự mở chưa ai nhập; ✅ "(SM đã xác nhận)" |
| **Thao tác kỳ kiểm kê** | **Tạo kỳ mới** · **Sửa kỳ** · **Xoá kỳ** |
| ⚠ **Mã KiotViet chưa liên kết (n)** | Mở lại cửa sổ liên kết mã (chỉ khi còn mã chưa liên kết, kỳ chưa chốt) |
| **Lịch sử thay đổi** | Mọi lần sửa số của kỳ: ai, lúc nào, nguồn, trước → sau |
| **Ảnh đồng kiểm** | Ảnh SM chụp trên app (phiếu đếm, kệ hàng) |
| **In phiếu kiểm kê** | Mở PDF: nhóm hàng → mặt hàng · ĐVT · Tồn đầu · Nhập · Huỷ · Tồn cuối + BTP tồn |
| **Nhập → Nhập từ KiotViet** | File "Báo cáo xuất nhập tồn" → cột Nhập + giá |
| **Nhập → Nhập Excel kiểm kê** | Nạp lại file đã "Xuất Excel" của tab này. ⚠️ Cột thiếu bị ghi 0 |
| **Xuất → Xuất Excel** | File mẫu XNT của kỳ (mọi nguyên liệu đang dùng) |
| **Chốt kỳ** / **Mở lại kỳ** | Xem mục 5 |

Nút nhập / sửa / chốt **ẩn** khi bạn chỉ có quyền xem, hoặc kỳ đã chốt.

Dưới thanh công cụ: tên kỳ, khoảng ngày dữ liệu, nhãn **"SM đã xác nhận đồng kiểm"** (rê chuột: ai, lúc nào) hoặc **"Chốt bởi …"**.

### 2. Tạo / sửa kỳ

Form **Tạo kỳ kiểm kê** / **Sửa kỳ kiểm kê**:

| Ô | Ghi chú |
|---|---|
| Ngày kiểm kê đầu kỳ | "Dữ liệu tính từ ngày hôm sau". Gợi ý sẵn = ngày cuối kỳ gần nhất |
| Ngày kiểm kê cuối kỳ | Phải sau ngày đầu |
| Tên kỳ | Tự đặt theo ngày ("Kỳ dd/mm/yyyy - dd/mm/yyyy"), sửa được |
| **Mặt hàng cần đồng kiểm** | Danh sách tick theo nhóm, có "đã đếm", Chọn tất cả / Bỏ chọn tất cả, ô tìm. Mặc định tick hết; kỳ mới lấy danh sách bỏ tick của kỳ trước. Khoá khi kỳ đã chốt |

Kỳ tự mở cuối tháng: thường chỉ cần **Sửa kỳ** để đổi ngày cuối kỳ nếu ngày đếm thực tế khác.

### 3. Bảng XNT (chế độ con "Bảng XNT")

Cột cố định khi kéo ngang: NHÓM HÀNG · MẶT HÀNG · ĐVT (dưới ĐVT có "Tham chiếu lẻ: 1 hộp = 565 gr").

| Nhóm cột | Ô | Nhập được? |
|---|---|---|
| **TỒN ĐẦU** | SL Nguyên · SL Lẻ (gr) · Tổng | ✅ nguyên, lẻ |
| **NHẬP** | | ✅ (thường từ KiotViet) |
| **XUẤT THỰC SD** | Tự tính. **Đỏ khi âm** | ❌ |
| **XUẤT HỦY** | Từ tab Hủy | ❌ |
| **TỒN CUỐI** | SL Nguyên · SL Lẻ (gr) · Tổng ("+x BTP" nếu có bán thành phẩm) | ✅ nguyên, lẻ |
| **ĐỊNH MỨC LT** | Lý thuyết | ❌ |
| **TỶ LỆ SD** | Tỷ lệ % có màu | ❌ |
| **GIÁ TRỊ** (chỉ quản lý đo lường) | Đơn giá nhập · GT nhập · GT tồn cuối (tổng ở tiêu đề) | ❌ |

**Cách nhập một ô:** bấm ô → gõ số → Enter / bấm ra ngoài ⇒ lưu ngay, Thực SD tính lại ngay.

> ⚠️ Cột Tỷ lệ có thể **trễ tới 30 giây** sau khi sửa ô (do bộ nhớ đệm). Đừng nhập lại; chờ rồi tải lại.
> ⚠️ Đổi kỳ thì **chờ bảng tải xong** rồi mới sửa ô (đổi nhanh có thể ghi nhầm kỳ — lỗi đã biết MEA-24).

Công tắc **Hiện ngưng nhập hàng** và ô tìm nguyên liệu ở trên bảng.

### 4. Bán thành phẩm tồn (chế độ con "Bán thành phẩm tồn")

Bảng: BÁN THÀNH PHẨM · ĐVT · **TỒN ĐẦU** (số lượng, quy đổi) · **TỒN CUỐI** (số lượng, quy đổi). Nhập số BTP còn lại (trân châu đã nấu, trà sữa pha sẵn…); hệ thống bung về nguyên liệu và cộng vào tồn ở bảng XNT. Nhập 0 = xoá. Chỉ hiện BTP **có đếm tồn** hoặc đã có số ở kỳ này.

### 5. Chốt kỳ và mở lại

**Chốt kỳ** ⇒ cửa sổ "Chốt kỳ …" với **checklist**:
- Thay đổi công thức / quy đổi chờ duyệt (n)
- Món đã bán chưa có công thức (n, kèm mã)
- Dòng huỷ chưa liên kết nguyên liệu (n)
- Nguyên liệu có Thực SD âm (n, kèm tên)

Tất cả = 0 ⇒ nút **Chốt kỳ**. Còn mục > 0 ⇒ nút **Vẫn chốt kỳ** (vẫn chốt được). "Sau khi chốt, số So sánh của kỳ được đóng băng."

**Mở lại kỳ** ⇒ xác nhận "Số liệu đã đóng băng sẽ bị xóa và tính lại theo dữ liệu hiện tại."

**Xoá kỳ** ⇒ xác nhận "Toàn bộ dữ liệu kiểm kê (XNT) của kỳ này sẽ bị xóa vĩnh viễn theo. Hành động này không thể hoàn tác."

> Quy ước đề xuất: **chỉ kế toán** chốt / mở lại / xoá kỳ, dù SM hiện vẫn thấy nút (lỗi đã biết MEA-01).

---

## B. Chế độ "Xem tổng hợp (tất cả CN)"

Một bảng, mỗi chi nhánh một nhóm cột, mỗi hàng một nguyên liệu (nhóm nhãn thay thế gộp thành "… (gộp nhãn)"). Hai kiểu xem:
- **Bảng XNT**: Tồn đầu · Nhập · Xuất TSD · Xuất hủy · Tồn cuối mỗi CN.
- **Bảng So sánh**: Pha chế · Thực SD · Tỷ lệ (hoặc Lệch (SL)) mỗi CN.

Mặc định mỗi CN lấy **kỳ gần nhất có dữ liệu**; bấm **Chọn kỳ hiển thị cho từng chi nhánh** để đổi. Chỉ xem, không sửa ở chế độ này. Bấm ô Pha chế ⇒ danh sách hoá đơn.
