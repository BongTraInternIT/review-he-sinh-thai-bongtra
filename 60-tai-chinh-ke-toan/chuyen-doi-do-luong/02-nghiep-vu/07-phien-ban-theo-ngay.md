# Phiên bản theo ngày ("Áp dụng từ ngày")

## 1. Vấn đề cần giải quyết

Ngày 15/11, Bông Trà giảm đường trong trà sữa từ 20 g xuống 18 g. Nếu kế toán sửa công thức thành 18 g, thì số ly bán **trước** 15/11 cũng bị tính theo 18 g ⇒ Lý thuyết tháng 10, đầu tháng 11 sai.

Giải pháp: **mỗi công thức và mỗi tỷ lệ quy đổi có nhiều phiên bản**, mỗi bản có **ngày bắt đầu** và **ngày kết thúc**. Khi tính, hệ thống chọn bản đang hiệu lực **đúng ngày bán / ngày huỷ / ngày đếm**.

```
TS01 – Đường:   [ từ đầu ─── 20 g ─── 14/11 ][ 15/11 ─── 18 g ─── nay ]
                 ly bán ngày 10/11 → 20 g       ly bán ngày 20/11 → 18 g
```

## 2. Thứ gì có phiên bản

| Thứ | Có phiên bản theo ngày |
|---|---|
| Công thức (định lượng bán, NV uống) của một món | ✅ Cả món là một phiên bản (mọi dòng nguyên liệu + định lượng theo mức ngọt) |
| Định lượng theo mức ngọt | ✅ Cùng phiên bản với món |
| Tỷ lệ quy đổi pha chế, tham chiếu lẻ | ✅ Theo từng nguyên liệu |
| KL / bao bì, tên, nhóm, ĐVT… | ❌ Sửa là áp ngay cho mọi tính toán của kỳ đang mở |
| Thành phần bán thành phẩm | ❌ |
| Ngưỡng cảnh báo | ❌ (kỳ đã chốt lưu ngưỡng lúc chốt) |

## 3. Hai cách sửa

Mọi form sửa công thức / quy đổi đều có ô **"Áp dụng từ ngày"**:

| Cách | Khi nào dùng | Điều gì xảy ra |
|---|---|---|
| **Để trống ngày** | Sửa lỗi nhập liệu (số sai từ đầu) | Ghi đè **phiên bản đang dùng**. Mọi kỳ **chưa chốt** dùng bản này đều tính lại |
| **Chọn ngày X** | Thay đổi thật sự từ một ngày (đổi công thức, đổi nhãn hàng, đo lại khối lượng) | Hệ thống **tách**: bản cũ kết thúc ngày X−1, bản mới bắt đầu ngày X. Dữ liệu trước X vẫn dùng bản cũ |

**Chặn:** ngày X **không được** rơi vào hoặc trước ngày kết thúc của **kỳ đã chốt muộn nhất** (của bất kỳ chi nhánh nào). Thông báo: "Ngày áp dụng phải sau ngày dd/mm/yyyy (kỳ đã chốt)."

> ⚠️ Khi **để trống ngày**, hệ thống **không** kiểm kỳ đã chốt. Kỳ đã chốt vẫn an toàn (đọc số đóng băng), nhưng mọi kỳ **chưa chốt** (kể cả tháng cũ chưa chốt) đều đổi số. Hiện chưa kỳ nào được chốt thường xuyên, nên mỗi lần sửa "tại chỗ" làm thay đổi số của tất cả các tháng.

## 4. Xem lịch sử phiên bản

- Công thức: mở món (bấm "Xem / sửa nhóm") → phần lịch sử liệt kê từng bản "dd/mm/yyyy → dd/mm/yyyy" hoặc "Từ đầu → nay". Bảng có biểu tượng "n phiên bản công thức" cạnh món có nhiều bản.
- Danh sách công thức mặc định hiện **bản mới nhất**.

## 5. Ba đường thay đổi công thức và khác biệt

| Đường | Có phiên bản? | Có xem trước? | Ghi chú |
|---|---|---|---|
| Sửa trên giao diện (thêm / sửa / xoá thành phần, sửa bảng mức ngọt) | ✅ Theo ô "Áp dụng từ ngày" | — | Đường chuẩn |
| **Nạp file Đo lường kế toán** (ĐO LƯỜNG MM_YYYY.xlsx) → duyệt | ✅ Bắt buộc chọn ngày áp dụng khi duyệt | ✅ Danh sách thay đổi: món mới / công thức đổi / quy đổi đổi | Khuyên dùng khi kế toán làm trên Excel |
| **Nhập Excel công thức** ("Ghi thẳng, không qua duyệt") | ❌ Ghi đè theo món + nguyên liệu, bỏ qua phiên bản và kiểm kỳ chốt | ❌ | ⚠️ Tránh dùng (lỗi đã biết MEA-15) |

### Duyệt file Đo lường kế toán hoạt động thế nào

1. Tải file lên (tab Tham chiếu quy đổi hoặc Định lượng → **Nhập → File Đo lường kế toán**).
2. Hệ thống đọc các sheet ĐỊNH LƯỢNG BÁN, ĐỊNH LƯỢNG NV UỐNG, TÍNH TỒN CUỐI, TỔNG HỢP ĐL PHA CHẾ, XNT (đọc **giá trị đã tính sẵn** trong Excel). Ngày đầu kỳ lấy từ sheet XNT.
3. So với công thức / quy đổi đang hiệu lực **ngày đầu kỳ đó**, lập **bộ thay đổi chờ duyệt** gồm 3 loại: **Món mới**, **Công thức thay đổi**, **Tỷ lệ quy đổi / tham chiếu lẻ**.
4. Trang hiện thanh vàng "n thay đổi chờ duyệt → **Xem & duyệt**". Món / nguyên liệu có thay đổi chờ duyệt có biểu tượng nhắc.
5. Trong cửa sổ duyệt: tick từng dòng (hoặc tất cả), chọn **Áp dụng từ ngày**, bấm áp dụng; hoặc **Bỏ qua**.
6. Áp dụng = thay toàn bộ phiên bản của món từ ngày đó bằng công thức trong file; bản cũ được giữ làm phiên bản trước, không bị xoá.

> ⚠️ Nạp file mới khi bộ cũ còn chờ ⇒ bộ cũ bị đánh dấu "đã thay thế" nhưng vẫn áp được nếu ai đó còn mở. Luôn duyệt bộ mới nhất (lỗi đã biết MEA-20).
