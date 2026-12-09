# Công thức tổng quát và ví dụ tính tay

Mọi phép tính dưới đây làm **riêng cho từng nguyên liệu, từng chi nhánh, từng kỳ**.

## 1. Ba công thức

```
(1) LÝ THUYẾT  = Σ [ số ly bán của món × định lượng kế toán của nguyên liệu trong món ]
                 rồi đổi ra ĐVT kiểm kê

(2) THỰC SD    = Tồn đầu + Nhập − Tồn cuối − Huỷ           (tất cả theo ĐVT kiểm kê)

(3) TỶ LỆ      = THỰC SD ÷ LÝ THUYẾT
```

- **Lý thuyết** do hệ thống tính lại mỗi lần mở bảng (kỳ chưa chốt). Chi tiết: [03-tinh-ly-thuyet.md](03-tinh-ly-thuyet.md).
- **Thực SD** được tính lại mỗi khi một trong bốn số Tồn đầu / Nhập / Tồn cuối / Huỷ thay đổi. Chi tiết: [04-tinh-thuc-su-dung.md](04-tinh-thuc-su-dung.md).
- Hai vế phải cùng đơn vị (ĐVT kiểm kê), nên mới cần **quy đổi**: [06-quy-doi-don-vi.md](06-quy-doi-don-vi.md).

## 2. Quy tắc tô màu

Ngưỡng (biên độ) mặc định **5%**, kế toán đổi được ở nút **Ngưỡng cảnh báo** (áp chung cho cả chuỗi). Với ngưỡng 5%:

```
   dùng THIẾU                     dùng VỪA          dùng DƯ
◄──────────────┬──────────────────────────┬──────────┬──────────────►
     🔴 đỏ     95%        🟢 xanh       100%  🟡 vàng 105%   🔴 đỏ
```

| Tỷ lệ | Trạng thái | Màu | Ý nghĩa |
|---|---|---|---|
| dưới 95% | Lệch nhiều | 🔴 | Dùng **ít** hơn công thức đáng kể: pha thiếu, đếm tồn dư, công thức khai cao, thiếu file nhập… |
| 95% → 100% | Bình thường | 🟢 | Trong giới hạn cho phép |
| trên 100% và dưới 105% | Lệch nhẹ | 🟡 | Dùng hơi dư, còn trong vùng đệm |
| từ 105% trở lên | Lệch nhiều | 🔴 | Dùng **nhiều** hơn công thức đáng kể: pha dư, đổ, thất thoát, quên báo huỷ, công thức khai thấp… |
| không tính được | Chưa có DL | ⚪ | Lý thuyết = 0 (không món nào đã bán cần nguyên liệu này, hoặc chưa có công thức), hoặc thiếu tỷ lệ quy đổi |

> **Vì sao không đối xứng?** Phía "dùng dư" có vùng vàng làm đệm trước khi báo đỏ. Phía "dùng thiếu" báo đỏ ngay khi qua ngưỡng, vì dùng ít hơn công thức nhiều cũng bất thường (thường là đếm sai hoặc khai sai). Quyết định này có từ 21-08-2026.

**Ngoại lệ hiển thị:**
- Nguyên liệu tắt **"Áp dụng so sánh"** (ở tab Tham chiếu quy đổi) không hiện trong bảng So sánh. Dùng cho thứ không nên đo theo ly (ví dụ đồ dùng lại).
- Nguyên liệu đánh dấu **"lệch theo số lượng"** được hiện ở khu riêng với cột **Lệch (SL) = Lý thuyết − Thực SD** (số dương = dùng ít hơn lý thuyết) thay vì %.

## 3. Ví dụ tính tay từ đầu đến cuối

> Số liệu **minh hoạ**, không phải số thật.

**Nguyên liệu:** VẢI ĐÓNG HỘP 565GR

| Thông số | Giá trị | Dùng để |
|---|---|---|
| ĐVT kiểm kê | hộp | Đếm kho, bảng XNT |
| KL / bao bì | 565 g | Dự phòng khi 2 số dưới để trống |
| Tham chiếu lẻ | 565 g / hộp | Đổi phần hộp mở dở (cân gram) ra số hộp |
| Tỷ lệ quy đổi pha chế | 300 g / hộp | Đổi gram trong công thức ra số hộp (1 hộp chỉ có ~300 g cái vải, phần còn lại là nước ngâm) |

**Kỳ:** CN1, 31/10/2026 → 30/11/2026, khoảng ngày dữ liệu 01/11 → 30/11.

### Bước 1 — Lý thuyết

| Món | Loại | Số ly trong kỳ | Định lượng kế toán | Gram |
|---|---|---|---|---|
| Trà vải (ví dụ) | Bán | 600 | 40 g vải | 24.000 |
| Trà vải (ví dụ) | NV uống | 15 | 40 g vải | 600 |
| **Cộng** | | | | **24.600 g** |

Đổi ra hộp: 24.600 ÷ **300** (tỷ lệ quy đổi pha chế) = **82 hộp**.

### Bước 2 — Thực SD

| Cột | Cách có số | Giá trị |
|---|---|---|
| Tồn đầu | Chép từ tồn cuối kỳ 10: 10 hộp nguyên, 0 g lẻ | 10 |
| Nhập | File KiotViet: nhập 90 hộp, không trả hàng | 90 |
| Tồn cuối | SM đếm: 12 hộp nguyên + hộp mở dở cân được 282,5 g → 282,5 ÷ **565** (tham chiếu lẻ) = 0,5 | 12,5 |
| Huỷ | 1 phiếu huỷ "1 hộp, hư hỏng" | 1 |
| **Thực SD** | 10 + 90 − 12,5 − 1 | **86,5 hộp** |

### Bước 3 — Tỷ lệ

86,5 ÷ 82 = **105,5%** → 🔴 **Lệch nhiều** (≥ 105%).

### Bước 4 — Đọc kết quả

Cửa hàng đã dùng hơn công thức khoảng 4,5 hộp. Trước khi kết luận cửa hàng làm thất thoát, kế toán kiểm:
1. Các chi nhánh khác có cùng lệch ~5% không? Nếu **có**, nghi **tỷ lệ quy đổi 300 g** hoặc **định lượng 40 g** chưa đúng thực tế.
2. Bấm vào ô **Pha chế** để xem danh sách hoá đơn, có món nào dùng vải mà thiếu công thức không?
3. Số đếm tồn cuối và file KiotViet có đúng không? (xem lịch sử đồng kiểm)

Cách điều tra đầy đủ: [06-van-hanh/05-doc-ket-qua-va-dieu-tra-lech.md](../06-van-hanh/05-doc-ket-qua-va-dieu-tra-lech.md).

## 4. Những điều dễ hiểu lầm

| Hiểu lầm | Thực tế |
|---|---|
| "Huỷ là một phần của dùng" | **Không.** Huỷ bị **trừ ra** khỏi Thực SD. Hàng huỷ có phiếu không làm tỷ lệ tăng |
| "Đồng kiểm chưa xong thì tỷ lệ bằng 0" | Ngược lại: tồn cuối chưa nhập = 0 ⇒ Thực SD = cả kho ⇒ tỷ lệ **rất cao, đỏ hàng loạt**. Kỳ chưa đếm thì đừng đọc tỷ lệ |
| "Sửa công thức hôm nay chỉ ảnh hưởng từ hôm nay" | Chỉ đúng khi chọn **Áp dụng từ ngày**. Để trống ngày = sửa bản đang dùng ⇒ **mọi kỳ chưa chốt** tính lại. Xem [07-phien-ban-theo-ngay.md](07-phien-ban-theo-ngay.md) |
| "Món nào bán cũng được tính" | Món **chưa có công thức** đóng góp 0 vào Lý thuyết. Trang có cảnh báo "Món đã bán chưa có công thức" |
| "Thiếu quy đổi thì hệ thống báo lỗi" | **Không báo.** Nếu nguyên liệu không có cả tỷ lệ quy đổi pha chế lẫn KL / bao bì (và ĐVT không phải kg) mà công thức lại ghi theo gram, nguyên liệu đó hiện ⚪ "Chưa có DL" một cách âm thầm (lỗi đã biết, xem [07-xu-ly-su-co/02](../07-xu-ly-su-co/02-han-che-va-loi-da-biet.md)) |
