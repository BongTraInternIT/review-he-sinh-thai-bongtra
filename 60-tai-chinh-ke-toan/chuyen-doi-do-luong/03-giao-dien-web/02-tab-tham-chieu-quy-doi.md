# Tab Tham chiếu quy đổi

**Để làm gì:** danh mục mọi nguyên liệu và bán thành phẩm, cùng các con số quy đổi. Đây là **nền móng**: sai ở đây thì mọi tỷ lệ đều sai.
**Ai dùng:** kế toán / quản lý đo lường. Mọi tab đo lường đều đọc được danh sách nguyên liệu; chỉ người có quyền thao tác tab này mới sửa.

Đầu tab có công tắc **Nguyên liệu | Bán thành phẩm**.

---

## A. Chế độ "Nguyên liệu"

### Thanh công cụ

| Nút | Làm gì |
|---|---|
| Ô tìm | Tìm theo tên nguyên liệu, nhóm hàng, mã món, mã KiotViet |
| Công tắc **Hiện ngưng nhập hàng (n)** | Hiện / ẩn mặt hàng ngưng nhập |
| **Nhập → File Đo lường kế toán** | Nạp "ĐO LƯỜNG MM_YYYY.xlsx" ⇒ tạo danh sách thay đổi chờ duyệt (công thức, tỷ lệ quy đổi). Xem [07-phien-ban-theo-ngay](../02-nghiep-vu/07-phien-ban-theo-ngay.md#duyệt-file-đo-lường-kế-toán-hoạt-động-thế-nào) |
| **Nhập → Nhập Excel nguyên liệu** | Nạp lại file đã xuất từ tab này |
| **Nhập → Đồng bộ từ Cấu hình** | Tạo nguyên liệu cho hàng bán thẳng (bánh, ăn vặt, quà tặng…) từ trang Tài chính › Cấu hình |
| **Xuất → Xuất Excel** | Tải danh sách nguyên liệu |
| **+ Thêm nguyên liệu** | Mở form thêm |

### Bảng nguyên liệu

Nhóm theo **Nhóm hàng** (có số mặt hàng mỗi nhóm). Các cột:

| Cột | Nghĩa |
|---|---|
| Tên hàng hoá | Kèm tag: mã KiotViet, mã món ở Cấu hình (hàng bán thẳng), nhóm hàng thay thế, giá nhập gần nhất (chỉ quản lý đo lường), dấu "có tỷ lệ quy đổi mới chờ duyệt" |
| KL / Bao bì (gr) | |
| KL thực dùng (gr) | |
| Định lượng pha chế | Mô tả tham khảo |
| Tham chiếu lẻ · Tỷ lệ QĐ | Hai con số quy đổi đang dùng |
| ĐVT | Đơn vị kiểm kê |
| **Áp dụng so sánh** | Bấm để bật / tắt. Tắt ⇒ ẩn khỏi bảng So sánh |
| **Ngưng nhập hàng** | Bấm để bật / tắt. Bật ⇒ ẩn khỏi đồng kiểm, ẩn mặc định ở XNT |
| Sửa / Xoá | |

> ⚠️ **Xoá nguyên liệu** sẽ xoá luôn các dòng công thức dùng nguyên liệu đó. Nếu chỉ không dùng nữa, nên bật **Ngưng nhập hàng** thay vì xoá.

### Form thêm / sửa nguyên liệu

| Phần | Ô | Ghi chú |
|---|---|---|
| **Thông tin hàng** | Tên hàng hoá (bắt buộc) | Đặt giống tên trên KiotViet để tự khớp, ví dụ "NHÃN NGÂM FRESKO 565GR" |
| | Nhóm hàng (bắt buộc) | Chọn có sẵn hoặc "＋ Tạo nhóm mới…" |
| | Mã hàng hoá KiotViet | Nhiều mã cách nhau dấu phẩy. Mã đã thuộc nguyên liệu khác ⇒ báo lỗi |
| | Nhóm hàng thay thế | Ví dụ "NHÃN NGÂM". Các nhãn cùng nhóm gộp 1 dòng ở So sánh |
| | Đơn vị kiểm kê (bắt buộc) | |
| | Cách kiểm kê | Đếm nguyên / Cân lẻ |
| **Quy đổi** | KL / bao bì (gr), KL thực dùng (gr) | |
| | **Tham chiếu lẻ (gr / ĐVT)** | Trống = KL / bao bì |
| | **Tỷ lệ quy đổi pha chế (gr / ĐVT)** | Trống = KL / bao bì |
| | **Áp dụng từ ngày** | Chỉ áp cho 2 ô trên. Trống = sửa giá trị đang dùng (tính lại cả kỳ đang mở) |
| **Định lượng pha chế** | Định lượng pha chế, định lượng quy đổi (gr), số phần / ĐVT, ĐL Kiot (gr) | Tham khảo, theo file kế toán |

Ý nghĩa các con số: [06-quy-doi-don-vi](../02-nghiep-vu/06-quy-doi-don-vi.md).

---

## B. Chế độ "Bán thành phẩm"

### Bảng

| Cột | Nghĩa |
|---|---|
| Bán thành phẩm | Tên |
| ĐVT | Đơn vị huỷ / đếm |
| Quy đổi cho 1 đơn vị | Mỗi nguyên liệu thành phần: bao nhiêu ĐVT kiểm kê cho 1 đơn vị BTP |
| Trạng thái | Đang dùng / Ngưng dùng (ẩn khỏi Huỷ hàng và Đồng kiểm). Bấm để đổi |
| **Đếm tồn** | Có đếm / Không đếm khi đồng kiểm. Bấm để đổi. Các loại "CỐT …" mặc định **không đếm** (pha trong ngày rồi bỏ) |
| Sửa / Xoá | Xoá = ẩn khỏi danh sách chọn; phiếu cũ và số đã đếm vẫn giữ quy đổi |

### Form thêm / sửa BTP

1. **Tên** (ví dụ "CỐT TRÀ LÀI MOLI"), **đơn vị huỷ / đếm** (ml, gr, cái…).
2. **Tên khác**: cách nhau dấu phẩy, để khớp tên khi nhập file huỷ.
3. **Ghi chú**: ví dụ "100 gr trà nấu ra 1650 ml cốt".
4. Công tắc **Có đếm tồn khi đồng kiểm**.
5. **Thành phần quy đổi**: mỗi dòng chọn nguyên liệu, nhập **lượng** + đơn vị (gr / ml / kg / mg / ĐVT kiểm kê) và **số đơn vị BTP làm ra**. Hệ thống hiện ngay quy đổi cho 1 đơn vị. Nguyên liệu chưa có KL / tham chiếu lẻ thì phải nhập theo ĐVT kiểm kê.

Lỗi thường gặp trong form: "Cần ít nhất 1 nguyên liệu thành phần", "Mỗi nguyên liệu chỉ khai báo 1 dòng", "Có thành phần chưa tính được quy đổi".

Lưu BTP ⇒ tồn BTP và huỷ của **các kỳ đang mở** được tính lại.

---

## C. Thanh cảnh báo vàng (đầu tab)

| Cảnh báo | Làm gì |
|---|---|
| **"n thay đổi chờ duyệt" → Xem & duyệt** | Mở cửa sổ duyệt thay đổi từ file kế toán: 3 nhóm *Món mới / Công thức thay đổi / Tỷ lệ quy đổi*. Tick dòng, chọn **Áp dụng từ ngày**, bấm áp dụng; hoặc **Bỏ qua** |
| **"Món đã bán chưa có công thức: …"** | Mỗi món là một tag. Bấm tag ⇒ **Cập nhật công thức** (mở form thêm nguyên liệu cho món đó). Hoặc bấm **"Không cần công thức (dòng chương trình…)"** ⇒ ẩn món khỏi cảnh báo |

Cảnh báo "món chưa có công thức" xét các món bán trong **mọi kỳ đang mở**, nên danh sách dài dần nếu không chốt kỳ.
