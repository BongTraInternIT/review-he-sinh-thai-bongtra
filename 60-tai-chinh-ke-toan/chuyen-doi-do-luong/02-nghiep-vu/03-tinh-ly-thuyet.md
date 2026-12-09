# Tính Lý thuyết: từ số ly bán ra lượng nguyên liệu

Lý thuyết của một nguyên liệu trong một kỳ là **tổng của 3 phần, rồi quy đổi đơn vị**:

```
LÝ THUYẾT = (A) phần CỐ ĐỊNH của công thức × số ly
          + (B) phần THEO MỨC NGỌT × số lượt chọn từng mức ngọt
          + (C) LY TEST nội bộ (lượng khai sẵn)
          rồi (D) đổi gram → ĐVT kiểm kê
```

Mỗi phần được tính **theo từng ngày bán**, để chọn đúng **phiên bản công thức / tỷ lệ quy đổi** đang có hiệu lực ngày đó (xem [07-phien-ban-theo-ngay.md](07-phien-ban-theo-ngay.md)).

## 1. Nguồn số ly

- Lấy từ dữ liệu bán FABI/IPOS đã import ở Finance (bảng `dish_sales`), lọc theo chi nhánh và **khoảng ngày dữ liệu** của kỳ.
- Mỗi dòng bán có: mã món, ngày, số lượng, và cờ **công thức bán** hay **công thức NV uống**.
- Dòng ghi chú "ĐƯỜNG ĐÁ" (mức ngọt) được tách riêng, dùng cho phần (B).

> Nếu dữ liệu bán của một ngày **chưa được import**, Lý thuyết ngày đó = 0 ⇒ tỷ lệ cao giả. Kiểm tra trang Import trước khi đọc kết quả.

## 2. Công thức bán hay công thức NV uống?

Mỗi mã món có thể có **2 bộ công thức** riêng: **Định lượng bán** và **Định lượng NV uống**. Dòng bán dùng bộ nào theo quy tắc kế toán chốt ngày 13-10-2026:

```
Dòng bán thuộc chương trình loại "Nội bộ"?
 ├─ Không → dùng ĐỊNH LƯỢNG BÁN
 └─ Có    → mã món có đoạn "-LK" hoặc tên có "KHÁCH MANG LY"?   → ĐỊNH LƯỢNG NV UỐNG
            hoặc món là TOPPING (nhóm TOPPING / mã bắt đầu "TP")? → ĐỊNH LƯỢNG NV UỐNG
            còn lại                                                → ĐỊNH LƯỢNG BÁN
```

- Chương trình "Nội bộ" khai ở trang **Tài chính → Chương trình**. Thêm chương trình nội bộ mới chỉ cần chọn loại **Nội bộ**, không phải cấu hình gì thêm ở đo lường.
- Nếu món dùng công thức NV uống mà **chưa có** công thức NV uống, món đó đóng góp 0 (sẽ hiện trong cảnh báo "Món đã bán chưa có công thức").

## 3. (A) Phần cố định của công thức

Mỗi dòng công thức (`recipe_items`) gồm:

| Trường | Ý nghĩa | Ví dụ |
|---|---|---|
| Mã món, tên món, tên nhóm, độ ngọt | Món nào | TS01, Trà sữa…, MILK TEA |
| Nguyên liệu | Trỏ tới nguyên liệu trong Tham chiếu quy đổi | ĐƯỜNG CÁT |
| Tên trong công thức | Tên hiển thị tuỳ ý | "Đường" |
| **Định lượng công thức** + đơn vị | Lượng theo cách pha | 1 muỗng |
| **Định lượng kế toán** + đơn vị | Lượng **dùng để tính**. Trống ⇒ lấy bằng định lượng công thức | 20 gr |
| Áp dụng từ / đến ngày | Phiên bản | |

Tính: `số ly × định lượng kế toán`, cộng dồn theo nguyên liệu. Đơn vị quyết định cách cộng:
- **Đơn vị khối lượng** `mg`, `gr`, `g`, `gram`, `ml` → quy ra gram (1 ml ≈ 1 g; mg ÷ 1000) rồi để bước (D) đổi ra ĐVT kho.
- **Đơn vị khác** (`cái`, `viên`, `bịch`, `chai`…) → coi như **đã là ĐVT kiểm kê**, cộng thẳng.

> ⚠️ `kg` và `l` (lít) **không** nằm trong danh sách đơn vị khối lượng của bước này ⇒ bị cộng thẳng như ĐVT kiểm kê. "0,02 kg" sẽ thành 0,02 **hộp**. Tương tự "1 muỗng" thành **1 hộp**. Khi khai công thức, **chỉ dùng gr / ml / mg hoặc đúng ĐVT kiểm kê** của nguyên liệu. (Lỗi đã biết MEA-08.)

### Quy tắc mã "khách mang ly" của món phối

FABI ghi ly khách mang ly của món phối là ví dụ `SSN02-TTC01-LK`, trong khi kế toán khai công thức cho `SSN02-LK`. Nếu mã dạng `<A>-<B>-LK` **chưa có** công thức, hệ thống thử dùng công thức của `<A>-LK`.

## 4. (B) Phần theo mức ngọt

Với các món có tuỳ chọn độ ngọt, phần nguyên liệu thay đổi theo mức (đường, sữa đặc, syrup…) **không** nằm trong công thức chính mà khai ở bảng **Định lượng theo mức ngọt**:

| Mã món gốc | Mức | Nguyên liệu | Lượng |
|---|---|---|---|
| TS01 | -100N | ĐƯỜNG CÁT | 20 gr |
| TS01 | -70N | ĐƯỜNG CÁT | 14 gr |
| TS01 | -50N | ĐƯỜNG CÁT | 10 gr |
| TS01 | -0N | ĐƯỜNG CÁT | 0 gr |

*(Số minh hoạ.)*

**Đếm số lượt chọn từng mức:**
1. Mỗi dòng ghi chú "ĐƯỜNG ĐÁ" trên hoá đơn (mã kiểu `TS01-70N`) = 1 lượt chọn mức đó.
2. Ly **không có ghi chú** mức ngọt: tính **theo từng đơn**: số ly của món trong đơn − số ghi chú mức ngọt của món đó trong đơn = số ly "không ghi chú" ⇒ quy về **`-100N`** (ngọt bình thường), **nếu** món có khai mức -100N. Đây là cách kế toán lập báo cáo món (quyết định 08-10-2026).

Rồi: `số lượt × lượng của mức`, cộng vào nguyên liệu tương ứng.

Tab Định lượng bán có nút **"Món chưa xác định độ ngọt"** liệt kê các đơn thiếu ghi chú, để kế toán biết bao nhiêu ly được tính mặc định 100N.

## 5. (C) Ly test nội bộ

Ly pha thử được ghi ở trang **Ưu đãi nội bộ** (Office). Người lập khai thẳng nguyên liệu và lượng đã dùng; lượng kế toán được **chốt lúc tạo đơn** (không tính lại khi công thức đổi). Phần này cộng vào nhóm **NV uống** và hiện trong danh sách hoá đơn với nhãn "LY TEST (NỘI BỘ)". Ly test không nằm trong dữ liệu bán FABI.

## 6. (D) Đổi gram ra ĐVT kiểm kê

```
Lý thuyết (ĐVT) = tổng gram ÷ TỶ LỆ QUY ĐỔI PHA CHẾ (gram / ĐVT) của ngày bán
                + tổng phần đơn vị đếm (cộng thẳng)
```

Tỷ lệ quy đổi pha chế lấy theo thứ tự ưu tiên:
1. Phiên bản tỷ lệ quy đổi hiệu lực **ngày bán**.
2. Nếu trống: ĐVT là `kg` ⇒ 1000.
3. Nếu trống: **KL / bao bì**, rồi **KL thực dùng**.
4. Nếu vẫn không có ⇒ nguyên liệu bị đánh dấu "thiếu quy đổi" ⇒ **toàn bộ phần gram của cả kỳ bị bỏ**, tỷ lệ = ⚪ "Chưa có DL" (lỗi đã biết MEA-07).

Chi tiết 3 con số quy đổi: [06-quy-doi-don-vi.md](06-quy-doi-don-vi.md).

## 7. Kết quả trả ra cho mỗi nguyên liệu

| Cột trên bảng So sánh | Nghĩa |
|---|---|
| Pha chế (bán) | Tổng định lượng **công thức** của món bán (đơn vị gốc, chưa quy đổi) |
| Pha chế (NV uống) | Như trên, cho đơn NV uống + ly test |
| Lượng quy đổi (lý thuyết) | (A)+(B)+(C) sau bước (D), theo ĐVT kiểm kê. **Đây là số dùng để tính tỷ lệ** |

Bấm vào ô Pha chế ⇒ danh sách hoá đơn tạo ra con số (mã đơn, ngày, nguồn đơn/kênh, mã món, định lượng, đóng góp).

> ⚠️ Danh sách hoá đơn **có thể không cộng ra đúng** ô vừa bấm với nguyên liệu theo mức ngọt hoặc món "-LK" phối, vì danh sách chưa áp hai quy tắc ở mục 3 và 4 (lỗi đã biết MEA-10).

## 8. Món bị bỏ qua

- Dòng chương trình / combo (mã `COMBO-…`, nhóm "chương trình"), dòng đánh dấu đơn của sàn (`GRAB-ORDER`…): là dòng đánh dấu, ly thật đã có dòng riêng ⇒ không tính, không cảnh báo.
- Món kế toán bấm **"Không cần công thức"** ở cảnh báo ⇒ ẩn khỏi cảnh báo (vẫn đóng góp 0).
