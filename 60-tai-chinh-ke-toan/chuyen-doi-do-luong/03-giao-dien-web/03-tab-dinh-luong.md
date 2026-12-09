# Tab Định lượng bán và Định lượng NV uống

Hai tab giống hệt nhau về giao diện:
- **Định lượng bán**: công thức món bán cho khách (sheet ĐỊNH LƯỢNG BÁN). Món có mức ngọt hiện **1 dòng / mức**.
- **Định lượng NV uống**: công thức đơn nhân viên uống (sheet ĐỊNH LƯỢNG NV UỐNG). Khi nào đơn dùng công thức này: xem [03-tinh-ly-thuyet](../02-nghiep-vu/03-tinh-ly-thuyet.md#2-công-thức-bán-hay-công-thức-nv-uống).

**Ai dùng:** kế toán / quản lý đo lường.

## 1. Thanh công cụ

| Nút | Làm gì |
|---|---|
| ☐ **Hiển thị lượng bán** | Thêm cột **SL bán** và **Lượng SD** theo từng chi nhánh (kỳ chọn ở nút chọn kỳ cạnh bên). Lượng SD = SL bán × định lượng công thức |
| **Định lượng đường/đá** | Mở bảng **Định lượng theo mức ngọt** (xem mục 4) |
| **Chưa xác định** | Mở danh sách **đơn thiếu ghi chú độ ngọt** (xem mục 5) |
| **Nhập → File Đo lường kế toán** | Nạp ĐO LƯỜNG MM_YYYY.xlsx ⇒ công thức chờ duyệt (đường khuyên dùng) |
| **Nhập → Nhập Excel công thức** | "Ghi thẳng, không qua duyệt". ⚠️ Bỏ qua phiên bản; tránh dùng |
| **Xuất → Xuất Excel** | File "Công thức pha chế - THÁNG N.YYYY.xlsx", 2 sheet ĐỊNH LƯỢNG BÁN / NV UỐNG đúng mẫu Excel cũ |
| **+ Thêm thành phần** | Thêm một dòng nguyên liệu cho một món |
| Ô tìm, Mở tất cả / Đóng tất cả | Tìm theo mã món, tên món, nguyên liệu |

Phía trên có **thanh cảnh báo vàng** giống tab Tham chiếu quy đổi (thay đổi chờ duyệt, món chưa có công thức).

## 2. Bảng công thức

Mỗi món là một nhóm dòng, mở ra để xem thành phần. Cột theo đúng mẫu sheet Excel:

| Cột | Nghĩa |
|---|---|
| Tên nhóm | Nhóm món (MILK TEA, FRUIT TEA…) |
| Độ ngọt | Mức ngọt của dòng (nếu món có mức ngọt) |
| Mã món | Ví dụ `TS01-100N`, `TS01-70N`… với món có mức ngọt |
| Tên | Tên món. Biểu tượng "n phiên bản công thức" nếu món có nhiều phiên bản |
| Thành phần (khi mở) | Nguyên liệu · **Công thức pha chế** (định lượng công thức) · **Định lượng kế toán** |
| SL bán / Lượng SD (khi bật) | Theo chi nhánh. Bấm SL bán ⇒ danh sách hoá đơn |

**Món có mức ngọt:** mỗi mức là một dòng (`-100N`…`-0N`). Mở một dòng thấy **phần cố định** (chung mọi mức) **+ phần theo mức** của đúng mức đó. Sửa công thức luôn qua **món gốc** (bấm "Xem / sửa công thức món gốc").

## 3. Sửa công thức một món

Bấm **Xem / sửa nhóm** ở món ⇒ cửa sổ món:
- **Sửa thông tin món**: tên món, tên nhóm, độ ngọt.
- **Công thức đang dùng**: danh sách nguyên liệu (Công thức · Kế toán), nút **Sửa** / **Xóa** từng dòng, **Thêm nguyên liệu**.
- **Lịch sử phiên bản**: từng bản "dd/mm/yyyy → dd/mm/yyyy".
- Nếu file kế toán có công thức khác / mới cho món: dòng nhắc + nút **Xem & duyệt**.

### Form thêm / sửa thành phần

| Ô | Ghi chú |
|---|---|
| Món | Chọn từ danh sách món **đã bán** (lấy từ dữ liệu bán) |
| Loại định lượng | Bán / NV uống |
| Tên nhóm, Độ ngọt | |
| Nguyên liệu | Chọn từ Tham chiếu quy đổi (hiện mã KiotViet cạnh tên) |
| Tên trong công thức | Tuỳ chọn |
| **Định lượng — Công thức** | Số + đơn vị theo cách pha |
| **Định lượng — Kế toán (dùng để tính)** | Số + đơn vị. **Trống = theo công thức** |
| **Áp dụng từ ngày** | Trống = sửa công thức đang dùng. Chọn ngày = tách phiên bản mới từ ngày đó |

> **Quy tắc đơn vị an toàn:** ở ô Kế toán chỉ dùng **gr, ml, mg** hoặc **đúng ĐVT kiểm kê** của nguyên liệu (cái, bịch, chai…). Đừng dùng `kg`, `l`, `muỗng`, `ly`, `phần` (sẽ bị cộng thẳng như ĐVT kiểm kê). Xem [03-tinh-ly-thuyet](../02-nghiep-vu/03-tinh-ly-thuyet.md#3-a-phần-cố-định-của-công-thức).

## 4. Bảng "Định lượng theo mức ngọt" (nút Định lượng đường/đá)

Bảng tổng: mỗi hàng là (mã món gốc × nguyên liệu), mỗi cột là một mức ngọt, ô là lượng (gram…).

**Sửa số trực tiếp** (từ 09-12-2026, người có quyền thao tác tab):
1. Bấm **Sửa số**.
2. Sửa các ô cần đổi. Ô đã sửa có **nền vàng**, dưới ô hiện "Gốc: …" để so.
3. Ô **Áp dụng từ ngày (tuỳ chọn)**: trống = sửa công thức đang dùng; chọn ngày = số mới áp từ ngày đó.
4. Bấm **Lưu (n)**. Huỷ hoặc đóng khi còn ô chưa lưu ⇒ hỏi xác nhận bỏ.

Chỉ sửa ô **đã có**, không thêm / bớt mức ngọt ở đây (thêm mức qua file kế toán hoặc công thức món).

## 5. "Món chưa xác định độ ngọt" (nút Chưa xác định)

Liệt kê các đơn (mã đơn, ngày, kênh, mã món, tên món, SL bán, có ghi chú, chưa xác định) mà món có mức ngọt nhưng **hoá đơn không ghi chú mức ngọt**. Những ly này được **tính như ngọt bình thường (-100N)**. Lọc theo chi nhánh, tìm theo mã đơn / mã món.

Dùng để: biết bao nhiêu ly đang được "đoán" 100N. Nhiều quá ⇒ nhắc cửa hàng bấm ghi chú mức ngọt trên máy bán hàng.
