# Từ điển thuật ngữ

Sắp theo nhóm. Gặp từ lạ ở các file khác thì quay lại đây.

## A. Kho và kiểm kê

| Thuật ngữ | Nghĩa dễ hiểu | Ví dụ |
|---|---|---|
| **Nguyên liệu** (mặt hàng, hàng hoá) | Thứ cửa hàng mua về và dùng hết: trà, sữa, đường, ly, nắp, trái cây ngâm… | "NHÃN NGÂM FRESKO 565GR" |
| **Nhóm hàng** | Nhóm để xếp nguyên liệu trên bảng | "TRÁI CÂY ĐÓNG HỘP", "BAO BÌ" |
| **ĐVT kiểm kê** (đơn vị kiểm kê, `inventory_unit`) | Đơn vị dùng khi **đếm kho** và trên bảng XNT | hộp, bịch, chai, gói, kg, cái |
| **XNT** | **X**uất – **N**hập – **T**ồn: bảng theo dõi kho của một kỳ | Tab XNT |
| **Tồn đầu** | Lượng có trong kho lúc bắt đầu kỳ (= tồn cuối kỳ trước) | 10 hộp |
| **Nhập** | Lượng mua thêm trong kỳ, lấy từ phần mềm kho **KiotViet** | 90 hộp |
| **Tồn cuối** | Lượng **đếm thực tế** cuối kỳ | 12,5 hộp |
| **Xuất huỷ** (Huỷ) | Lượng bỏ đi có phiếu huỷ (hỏng, hết hạn, pha sai…) | 1 hộp |
| **Xuất thực SD** (**Thực SD**, Xuất TSD) | Lượng **thực sự dùng để pha chế** = Tồn đầu + Nhập − Tồn cuối − Huỷ | 86,5 hộp |
| **SL nguyên** | Số đơn vị **còn nguyên** (chưa mở) khi đếm | 12 hộp |
| **SL lẻ (gr)** | Phần **đã mở dở**, cân bằng gram | 282,5 g |
| **Đồng kiểm** | Việc SM (có thể cùng người khác) **đếm kho cuối kỳ** và ghi tồn cuối | Ngày 30/11 |
| **Xác nhận hoàn tất đồng kiểm** | SM bấm trên app để báo "đã đếm xong". Chỉ khoá sửa **trên app** | |
| **Phiếu kiểm kê** | Bản in danh sách mặt hàng để đếm (PDF trên web, màn hình trên app) | |
| **KiotViet** | Phần mềm quản lý kho / mua hàng. Báo cáo "Xuất nhập tồn" của nó cung cấp cột **Nhập** | |
| **Mã KiotViet** | Mã hàng trong KiotViet. Một nguyên liệu có thể có nhiều mã | `QT25` = ĐẾ LÓT LY |

## B. Kỳ

| Thuật ngữ | Nghĩa |
|---|---|
| **Kỳ kiểm kê** (kỳ) | Khoảng thời gian giữa 2 lần đếm kho, làm **riêng cho từng chi nhánh**. Thường là 1 tháng: từ ngày đếm kỳ trước tới ngày đếm kỳ này. Ví dụ "Kỳ 31/10/2026 - 30/11/2026" |
| **Ngày bắt đầu / kết thúc kỳ** | Ngày đếm kho kỳ trước / ngày đếm kho kỳ này |
| **Khoảng ngày dữ liệu** | Những ngày có bán / huỷ / nhập được tính vào kỳ. Bắt đầu **sau** ngày đếm kỳ trước 1 ngày. Kỳ 31/10 → 30/11 lấy dữ liệu **01/11 → 30/11** |
| **Kỳ tự mở** | Kỳ hệ thống tự tạo lúc 23:30 ngày cuối tháng |
| **Chốt kỳ** | Kế toán đóng kỳ; mọi con số của bảng So sánh được **đóng băng** (lưu "snapshot") |
| **Mở lại kỳ** | Huỷ chốt; xoá số đóng băng, tính lại theo dữ liệu hiện tại |
| **Snapshot** | Bản chụp số liệu lúc chốt kỳ |

## C. Bán hàng và công thức

| Thuật ngữ | Nghĩa | Ví dụ |
|---|---|---|
| **FABI / IPOS** | Phần mềm bán hàng (máy POS) tại quầy. File bán hàng của nó (file "d05") là nguồn **số ly bán** chuẩn cho mọi kênh, kể cả Grab / ShopeeFood | |
| **Mã món** (`product_code`) | Mã của món trên FABI | `TS01`, `TTC03`, `SSN02` |
| **Định lượng** / **công thức** | Danh sách nguyên liệu và lượng cho **1 đơn vị món** (1 ly) | TS01: 20 g đường, 1 ly, 1 nắp… |
| **Định lượng công thức** | Lượng ghi theo cách pha chế (có thể là "5 trái", "1 muỗng") | 5 trái vải |
| **Định lượng kế toán** | Lượng **dùng để tính toán**, quy ra gram / ml / cái. Trống thì lấy bằng định lượng công thức | 40 g vải |
| **Định lượng bán** | Công thức cho món **bán cho khách** | Tab Định lượng bán |
| **Định lượng NV uống** | Công thức riêng cho **ly nhân viên uống** (đơn nội bộ) | Tab Định lượng NV uống |
| **Mức ngọt** | Lựa chọn độ ngọt của khách. Hậu tố mã: `-100N`, `-70N`, `-50N`, `-30N`, `-0N` | `TS01-70N` = TS01 ngọt 70% |
| **Định lượng theo mức ngọt** | Phần nguyên liệu **thay đổi theo mức ngọt** (đường, sữa đặc, syrup…), khai báo riêng mỗi mức | TS01-100N: 20 g đường; -50N: 10 g |
| **Ghi chú "ĐƯỜNG ĐÁ"** | Dòng ghi chú trên hoá đơn FABI cho biết khách chọn mức ngọt nào. **Ly không có ghi chú được tính là 100N** (ngọt bình thường) | |
| **`-LK` / "KHÁCH MANG LY"** | Mã món có `-LK` là ly khách / nhân viên **mang ly riêng**. Có quy tắc đổi mã riêng (xem [03-tinh-ly-thuyet](../02-nghiep-vu/03-tinh-ly-thuyet.md)) | `SSN02-LK` |
| **Đơn nội bộ** | Đơn thuộc chương trình loại **Nội bộ** (nhân viên uống, test…) ở trang Chương trình của Finance | |
| **Ly test** | Ly pha thử ghi ở trang **Ưu đãi nội bộ**; người lập khai trực tiếp nguyên liệu đã dùng | Mã `LY-TEST` |
| **Món chưa có công thức** | Món đã bán nhưng chưa khai báo định lượng → không đóng góp vào Lý thuyết | Cảnh báo vàng trên tab |

## D. Quy đổi

| Thuật ngữ | Nghĩa | Ví dụ |
|---|---|---|
| **KL / bao bì (gr)** (`package_weight_g`) | Khối lượng ghi trên bao bì của **1 ĐVT kiểm kê** | Hộp vải 565 g |
| **KL thực dùng (gr)** | Khối lượng phần dùng được (bỏ nước, bỏ vỏ…). Chỉ để tham khảo / dự phòng | 300 g cái vải |
| **Tham chiếu lẻ (gr / ĐVT)** | Bao nhiêu **gram cân được** thì bằng 1 ĐVT. Dùng để đổi **SL lẻ** khi đếm kho và hàng **huỷ ghi theo gram** ra số ĐVT. Trống = lấy KL / bao bì | 565 |
| **Tỷ lệ quy đổi pha chế (gr / ĐVT)** | Bao nhiêu **gram định lượng kế toán** thì bằng 1 ĐVT. Dùng để đổi **lượng pha chế lý thuyết** ra số ĐVT. Trống = lấy KL / bao bì | 300 |
| **Bán thành phẩm (BTP)** | Thứ cửa hàng tự làm từ nguyên liệu: cốt trà, trân châu đã nấu, trà sữa pha sẵn, macchiato… Khi huỷ hoặc đếm BTP, hệ thống **bung ngược** về nguyên liệu gốc | 1650 ml cốt trà = 100 g trà khô |
| **Nhóm hàng thay thế / nhãn thay thế** (`substitute_group`) | Nhiều nhãn hàng dùng thay nhau cho cùng một thứ. Bảng So sánh **gộp thành 1 dòng** | NHÃN NGÂM: FRESKO / NIF / YIFON |
| **Áp dụng từ ngày** | Ngày bắt đầu hiệu lực của công thức hoặc tỷ lệ quy đổi mới. Số bán trước ngày đó vẫn tính theo bản cũ | |
| **Phiên bản** | Một "đời" của công thức / quy đổi, có ngày bắt đầu và kết thúc | |

## E. Kết quả

| Thuật ngữ | Nghĩa |
|---|---|
| **Pha chế (bán)** / **Pha chế (NV uống)** | Tổng lượng định lượng (chưa quy đổi) của món bán / đơn nhân viên trong kỳ |
| **Lý thuyết** (Lượng quy đổi lý thuyết, **Định mức LT**) | Lượng nguyên liệu đáng lẽ phải dùng, đã quy ra **ĐVT kiểm kê** |
| **Tỷ lệ (SD)** | Thực SD ÷ Lý thuyết, ghi bằng % |
| **Ngưỡng / biên độ** | Mặc định **5%**, kế toán chỉnh được. Quyết định màu |
| 🟢 **Bình thường** | Tỷ lệ từ 95% tới 100% |
| 🟡 **Lệch nhẹ** | Tỷ lệ trên 100% và dưới 105% |
| 🔴 **Lệch nhiều** | Tỷ lệ từ 105% trở lên **hoặc** dưới 95% |
| ⚪ **Chưa có DL** | Không tính được tỷ lệ (Lý thuyết = 0, hoặc thiếu quy đổi) |
| **Lệch (SL)** | Với vài nguyên liệu được đánh dấu "lệch theo số lượng": hiện **Lý thuyết − Thực SD** thay vì % |
| **Tỷ lệ tuân thủ** | Số nguyên liệu 🟢 ÷ số nguyên liệu có màu (🟢+🟡+🔴) |
| **Tỷ lệ huỷ** | Huỷ ÷ (Tồn đầu + Nhập) |
| **Tỷ lệ SD trung bình** | Trung bình cộng tỷ lệ của một nhóm nguyên liệu kế toán chọn |
| **Đơn giá nhập** | (Giá trị nhập − giá trị xuất trả) ÷ (SL nhập − SL xuất trả), lấy từ file KiotViet |

## F. Người và quyền

| Thuật ngữ | Nghĩa |
|---|---|
| **SM** (Store Manager, cửa hàng trưởng) | Người có quyền quản lý ca (`shift.manage`) của chi nhánh |
| **Thu ngân trong ca** | Nhân viên được phân ca **vai trò thu ngân** đúng ngày đó |
| **Quản lý đo lường** | Tài khoản có quyền `finance_measurement.manage` (thường là kế toán) |
| **Cổng gác (gate)** | Phần backend của Office kiểm quyền trước khi chuyển yêu cầu sang Finance |
