# Huỷ hàng

## 1. Huỷ hàng là gì, vì sao quan trọng

**Huỷ hàng** = nguyên liệu hoặc bán thành phẩm bị **bỏ đi**, không dùng để bán: hết hạn, hư hỏng, pha chế sai, làm đổ… Cửa hàng ghi lại bằng **phiếu huỷ**.

Lượng huỷ được **trừ khỏi Thực SD**:

```
THỰC SD = Tồn đầu + Nhập − Tồn cuối − HUỶ
```

Hệ quả:
- Huỷ thật mà **không báo** ⇒ bị tính là "đã dùng" ⇒ tỷ lệ cao giả.
- Báo huỷ **khống** (nhiều hơn thực tế) ⇒ che được hao hụt ⇒ tỷ lệ về gần 100% dù thất thoát. Vì vậy phiếu huỷ cần được kế toán xem lại (tab Tổng quan có **Tỷ lệ huỷ** và **thống kê theo lý do** để phát hiện bất thường).

## 2. Một phiếu huỷ gồm gì

| Phần | Nội dung |
|---|---|
| Mã phiếu | Số 6 chữ số (ví dụ `000123`) |
| Chi nhánh | Mã CN |
| **Ngày huỷ** | Quyết định phiếu thuộc **kỳ nào** |
| Người huỷ | Lấy từ tài khoản đăng nhập, không gõ tay được |
| Diễn giải chung | Ghi chú cho cả phiếu, không bắt buộc |
| **Các dòng huỷ** | Mỗi dòng: hàng huỷ (nguyên liệu **hoặc** bán thành phẩm), loại hàng, ĐVT, **lượng huỷ**, **lý do**, ghi chú |
| Ảnh bằng chứng | Tối đa 10 ảnh, **không bắt buộc** |
| Lịch sử | Ai lập, ai sửa, sửa gì (từ 10-11-2026) |

## 3. Ai được lập phiếu, cho ngày nào

| Người | Điều kiện | Ngày huỷ được chọn |
|---|---|---|
| **Thu ngân** | Có quyền "Kiểm kê hàng › báo huỷ" **và** được phân **ca thu ngân** ở chi nhánh đó **đúng ngày huỷ** | App: luôn là **hôm nay**. Web: ngày nào mình có ca |
| **SM** | Có quyền báo huỷ **và** quyền quản lý ca của chi nhánh | App: hôm nay. Web: **ngày bất kỳ** |
| **Admin** | — | Bất kỳ |
| Người có quyền "cấu hình tài chính" (`finance_analyst.config`) | — | Bất kỳ, nhưng chỉ chi nhánh trong phạm vi Tài chính của mình |

> ⚠️ Trên web hiện **không chặn ngày tương lai** và **không chặn ngày thuộc kỳ đã chốt** khi lập mới. Phiếu lập vào ngày thuộc kỳ đã chốt sẽ **không được tính vào đâu cả** (lỗi đã biết MEA-02, MEA-03). Quy ước: chỉ lập phiếu cho ngày thực sự huỷ, trong kỳ đang mở.

## 4. Lý do huỷ

- Danh mục lý do do **quản lý đo lường** cấu hình (tab Hủy → nút **Lý do huỷ**): thêm, đổi tên, đổi thứ tự, ẩn / hiện, xoá. Đã có sẵn 11 lý do theo dữ liệu thật (ví dụ "Hết ngày/hết date", "Pha chế sai"…).
- Người lập chọn **chip** lý do, hoặc **Khác** (bắt buộc ghi rõ). Lý do "Khác" **không vào thống kê theo lý do**.
- Lý do bị ẩn / xoá: không còn để chọn, không tính vào thống kê; phiếu cũ vẫn giữ chữ.
- Chữ lý do được lưu dạng `"<lý do> (<ghi chú>)"`.

## 5. Quy đổi lượng huỷ về ĐVT kiểm kê

Hệ thống đổi từng dòng huỷ ra ĐVT kiểm kê **của nguyên liệu**, dùng tham chiếu lẻ hiệu lực **ngày huỷ**:

| Dòng huỷ ghi | Cách đổi | Ví dụ (vải hộp, tham chiếu lẻ 565) |
|---|---|---|
| Đơn vị khối lượng `mg`, `gr`, `g`, `gram`, `ml`, `kg`, `l`, `lít`, `lit` | Quy ra gram ÷ tham chiếu lẻ | 282,5 gr ⇒ 0,5 hộp |
| Đơn vị khác (`hộp`, `cái`, `bịch`…) | **Giữ nguyên** số, coi như ĐVT kiểm kê | 1 hộp ⇒ 1 hộp |
| **Bán thành phẩm** | **Bung** theo thành phần của BTP (xem [06-quy-doi-don-vi.md](06-quy-doi-don-vi.md)) | 1650 ml cốt trà ⇒ 0,1 kg trà khô |

> ⚠️ Đơn vị lạ (ví dụ "gam", "cái" cho BTP định nghĩa theo ml) hoặc nguyên liệu thiếu tham chiếu lẻ ⇒ số **bị cộng thẳng** không báo lỗi: 500 gr có thể thành 500 hộp (lỗi đã biết MEA-08). Chọn ĐVT từ danh sách, đừng gõ tay.

**Chỉ tính "lượng huỷ" (giảm).** Cột "điều chỉnh tăng" cũ đã bỏ từ 13-10-2026.

**Dòng "chưa liên kết":** dòng huỷ không trỏ tới nguyên liệu / BTP nào (thường từ dữ liệu Excel cũ) ⇒ **không tính vào XNT**, được đếm trong checklist chốt kỳ. Khi tạo nguyên liệu trùng tên, hệ thống tự liên kết lại các dòng này.

## 6. Sửa và xoá phiếu

| | Quy tắc |
|---|---|
| **Ai** | SM của chi nhánh (quyền đồng kiểm), quản lý đo lường trong phạm vi, admin. **Thu ngân không sửa / xoá được**, kể cả phiếu của mình |
| **Sửa được gì** | Các dòng và diễn giải. **Không** đổi được ngày, chi nhánh, người lập |
| **Khi nào bị chặn** | Kỳ chứa ngày huỷ **đã chốt** |
| **Lịch sử** | Mỗi lần lập / sửa lưu: người, giờ, nội dung trước → sau. Xem ở nút lịch sử (chế độ "Theo phiếu"). Phiếu lập trước 10-11-2026 không có bản "Lập phiếu" |
| **App** | Không sửa được phiếu có dòng chưa liên kết danh mục (phải sửa trên web) |
| **Xoá** | Xoá cả phiếu. ⚠️ Lịch sử sửa của phiếu **mất theo** (lỗi đã biết MỚI-4) |

## 7. Tiền hàng huỷ

Mỗi dòng huỷ được định giá: `lượng (ĐVT kiểm kê) × đơn giá nhập` của nguyên liệu. BTP bung ra từng nguyên liệu rồi cộng. Đơn giá lấy theo kỳ chứa ngày huỷ (xem [08-gia-tri-tien.md](08-gia-tri-tien.md)). Dòng thiếu giá hiện "Chưa có giá".

Ai thấy tiền huỷ: quản lý đo lường, admin, SM của chi nhánh.

## 8. Ảnh bằng chứng

- App: bấm nút máy ảnh cạnh "Xem phiếu" để chụp / chọn tối đa 10 ảnh; ảnh được gửi **sau** khi tạo phiếu. Gửi lỗi ⇒ banner "Thử lại".
- Web: xem ảnh ở chi tiết phiếu (tab Hủy).
- Ảnh lưu ở Office, gắn với id phiếu bên Finance.
