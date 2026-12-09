# Tính Thực SD: bảng Xuất – Nhập – Tồn (XNT)

```
THỰC SD = TỒN ĐẦU + NHẬP − TỒN CUỐI − HUỶ        (theo ĐVT kiểm kê)
```

Mỗi nguyên liệu trong mỗi kỳ có **một dòng XNT**. Thực SD được hệ thống tự tính lại mỗi khi dòng đó được lưu; **không ai nhập tay Thực SD**.

## 1. Tồn đầu và Tồn cuối: SL nguyên + SL lẻ + bán thành phẩm

Khi đếm kho, người đếm ghi 2 số cho mỗi mặt hàng:

| Ô | Ghi gì | Ví dụ (vải hộp 565 g) |
|---|---|---|
| **SL nguyên** | Số đơn vị chưa mở | 12 |
| **SL lẻ (gr)** | Cân phần đã mở dở, ghi gram | 282,5 |

Hệ thống tính:

```
Tồn (ĐVT) = SL nguyên + SL lẻ (gr) ÷ THAM CHIẾU LẺ + phần bán thành phẩm quy về nguyên liệu này
          = 12 + 282,5 ÷ 565 + 0 = 12,5 hộp
```

- **Tham chiếu lẻ** lấy theo phiên bản hiệu lực **ngày đếm**: tồn đầu dùng ngày bắt đầu kỳ, tồn cuối dùng ngày kết thúc kỳ. Trống ⇒ KL / bao bì (ĐVT kg ⇒ 1000).
- **Phần bán thành phẩm (BTP):** nếu còn tồn trân châu đã nấu, trà sữa pha sẵn…, SM nhập ở bảng "Bán thành phẩm tồn". Hệ thống bung BTP về nguyên liệu gốc và cộng vào tồn (bảng XNT hiện "+x BTP" dưới ô SL lẻ). Chi tiết BTP: [06-quy-doi-don-vi.md](06-quy-doi-don-vi.md#3-bán-thành-phẩm-btp).
- Ô **Tổng** trên bảng XNT = kết quả cộng ở trên.

**Tồn đầu** được chép tự động từ tồn cuối kỳ trước lúc tạo kỳ (xem [02-ky-kiem-ke.md](02-ky-kiem-ke.md)). Sửa tay được ở bảng XNT khi cần.

> ⚠️ Ô chưa đếm hiển thị **0**, giống như "đếm được 0". Hệ thống không phân biệt hai trường hợp này. Kiểm tiến độ "đã đếm x/y" trên app hoặc lịch sử đồng kiểm để biết thật sự đã đếm chưa.

## 2. Nhập: từ file KiotViet

Kế toán xuất file **"Báo cáo xuất nhập tồn"** từ KiotViet cho **đúng khoảng ngày dữ liệu của kỳ** và **đúng chi nhánh**, rồi ở tab XNT bấm **Nhập → Nhập từ KiotViet**.

### Hệ thống xử lý từng dòng của file như sau

```
Dòng KiotViet (mã hàng, tên hàng, SL nhập, SL xuất, giá trị nhập, giá trị xuất)
  │
  ├─ Mã đã được đánh dấu "Bỏ qua (không đo lường)"?  → bỏ qua
  ├─ Mã đã liên kết với nguyên liệu?                  → dùng nguyên liệu đó
  ├─ Chưa: tên KiotViet (bỏ đơn vị/quy cách ở cuối) trùng tên nguyên liệu?
  │        → dùng, và TỰ GHI NHỚ mã này cho lần sau
  ├─ Mã bắt đầu DC / NYP / VPP / DP (dụng cụ, nhu yếu phẩm, văn phòng phẩm, đồng phục) → bỏ qua
  └─ Không khớp → đưa vào danh sách "Mã KiotViet chưa liên kết"
```

### Số được ghi

| | Công thức |
|---|---|
| **Nhập** | SL nhập − SL xuất (trả hàng / chuyển kho), quy ra ĐVT kiểm kê (từ 10-11-2026) |
| **Giá trị nhập** | Giá trị nhập − giá trị xuất |
| **Đơn giá nhập** | Giá trị nhập ÷ Nhập (chỉ khi cả hai > 0) |

**Quy đổi quy cách:** KiotViet có thể nhập theo quy cách khác ĐVT kiểm kê (ví dụ KiotViet "túi 500GR", kho đếm theo "kg"). Nếu tên KiotViet chứa quy cách (500GR, 1KG, 800ML…) mà quy cách đó **không có trong tên nguyên liệu** và khác khối lượng 1 ĐVT, hệ thống đổi: `SL × khối lượng quy cách ÷ khối lượng 1 ĐVT`, và ghi cảnh báo "quy đổi …". Nếu không quy đổi được, dòng đó **không ghi**, hệ thống báo "nhập tay ở cột Nhập".

**Quy tắc ghi:**
- Nhập lại file ⇒ **ghi đè** cột Nhập của các nguyên liệu **có trong file mới**. Nguyên liệu không có trong file mới **giữ số cũ**.
- Nhiều mã KiotViet trỏ về cùng nguyên liệu ⇒ **cộng dồn**.
- File của chi nhánh khác ⇒ **vẫn ghi**, chỉ kèm câu cảnh báo trong thông báo. Hãy đọc kỹ thông báo sau khi import.
- File không đúng khoảng ngày ⇒ **không bị kiểm tra**. Người import tự chịu trách nhiệm chọn đúng ngày.
- Bánh và hàng bán thẳng cũng lấy số Nhập theo KiotViet.

### Mã chưa liên kết

Sau khi import, nếu còn mã chưa khớp, cửa sổ **"Mã KiotViet chưa liên kết nguyên liệu"** hiện ra:
- Chọn nguyên liệu cho từng mã (một nguyên liệu nhận được nhiều mã) → **Lưu & nhập lại file**.
- Mã không cần đo (bao bì quà tặng…) → **Bỏ qua** (hoặc **Bỏ qua tất cả**). Lựa chọn này áp cho **mọi chi nhánh, mọi kỳ sau**. Muốn liên kết lại, mở mục "mã đã bỏ qua".
- Đóng cửa sổ rồi mở lại bằng nút vàng **"Mã KiotViet chưa liên kết (n)"** trên thanh công cụ XNT.

Mã chưa liên kết **chưa được tính vào cột Nhập** ⇒ Thực SD thấp giả, tỷ lệ thấp giả.

## 3. Huỷ: từ phiếu huỷ

Cột **Xuất huỷ** = tổng các dòng phiếu huỷ có **ngày huỷ** trong khoảng ngày dữ liệu của kỳ, đã quy về ĐVT kiểm kê. **Không nhập tay** ở bảng XNT. Hệ thống tính lại mỗi khi phiếu huỷ được tạo / sửa / xoá, khi kỳ đổi ngày, hoặc khi tham chiếu lẻ đổi. Kỳ đã chốt không tính lại.

Chi tiết: [05-huy-hang.md](05-huy-hang.md).

## 4. Các cách nhập số vào bảng XNT

| Cách | Ai | Ghi được | Ghi chú |
|---|---|---|---|
| Sửa từng ô trên bảng XNT (web) | Kế toán, SM của chi nhánh | Tồn đầu (nguyên, lẻ), Nhập, Tồn cuối (nguyên, lẻ) | Mỗi lần lưu ghi lịch sử |
| Bảng "Bán thành phẩm tồn" (web) | Kế toán, SM | Số BTP tồn đầu / tồn cuối | Nhập 0 = xoá |
| App "Đồng kiểm kho" | SM | **Chỉ Tồn cuối** (nguyên + lẻ) và BTP tồn cuối | Bị khoá khi đã xác nhận hoàn tất |
| Nhập từ KiotViet | Kế toán, SM | Chỉ cột Nhập + giá | Xem mục 2 |
| Nhập Excel kiểm kê | Kế toán, SM | Mọi cột theo mẫu "Xuất Excel" của tab | ⚠️ Cột nào **thiếu trong file sẽ bị ghi 0** (kể cả tồn đầu đã kế thừa). Chỉ dùng đúng file vừa xuất từ tab, điền rồi nạp lại |

**Mọi thao tác** trên đều bị chặn khi kỳ **đã chốt**.

## 5. Lịch sử thay đổi

Mỗi lần lưu một dòng XNT hoặc một ô BTP, hệ thống ghi: ai, lúc nào, nguồn (nhập tay / import Excel / import KiotViet / đồng kiểm BTP / xoá dòng), giá trị **trước → sau**. Xem ở nút **Lịch sử thay đổi** (web) hoặc biểu tượng lịch sử trên màn đồng kiểm (app). Lịch sử vẫn còn kể cả khi kỳ bị xoá.

## 6. Thực SD âm

Thực SD < 0 nghĩa là "kho tăng mà không có nguồn": tồn cuối lớn hơn tồn đầu + nhập − huỷ. Ô bị tô đỏ với chú thích "Số âm — kiểm tra lại số đếm tồn đầu/tồn cuối/hủy". Nguyên nhân hay gặp:
1. Tồn đầu = 0 do kỳ trước chưa đếm (xem MỚI-1 ở [02-ky-kiem-ke.md](02-ky-kiem-ke.md)).
2. Chưa import KiotViet, hoặc còn mã chưa liên kết.
3. Đếm nhầm đơn vị (đếm theo bịch trong khi ĐVT là kg…).
4. Phiếu huỷ khai sai số lượng / đơn vị.
