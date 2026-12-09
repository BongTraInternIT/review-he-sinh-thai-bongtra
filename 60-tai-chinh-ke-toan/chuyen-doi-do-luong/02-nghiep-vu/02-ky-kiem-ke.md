# Kỳ kiểm kê: vòng đời từ lúc mở tới lúc chốt

## 1. Kỳ là gì

**Kỳ kiểm kê** là khoảng thời gian giữa 2 lần đếm kho của **một chi nhánh**. Mỗi chi nhánh có chuỗi kỳ riêng, nối đuôi nhau:

```
CN1:  [ 30/09 ─── Kỳ 10 ─── 31/10 ][ 31/10 ─── Kỳ 11 ─── 30/11 ][ 30/11 ─── Kỳ 12 ─── 31/12 ]
             ngày đếm ▲                    ngày đếm ▲                    ngày đếm ▲
```

- **Ngày bắt đầu** = ngày đếm kho của kỳ trước.
- **Ngày kết thúc** = ngày đếm kho của kỳ này.
- Hai kỳ liền nhau **chạm nhau đúng 1 ngày** (31/10 vừa là ngày kết thúc kỳ 10, vừa là ngày bắt đầu kỳ 11). Đây là thiết kế, không phải lỗi.

Thông tin của một kỳ: chi nhánh, tên (tự đặt theo ngày, ví dụ "Kỳ 31/10/2026 - 30/11/2026"), ngày bắt đầu / kết thúc, trạng thái (đang mở / đã chốt), danh sách mặt hàng cần đếm, ghi chú.

## 2. Khoảng ngày dữ liệu: ngày nào thuộc kỳ nào

Ngày 31/10 thuộc kỳ nào? Theo cách kế toán làm Excel: **ngày đếm kho thuộc kỳ kết thúc ở ngày đó**. Vì vậy:

> **Khoảng ngày dữ liệu** của kỳ = từ **ngày sau** ngày bắt đầu → tới **hết** ngày kết thúc.

| Kỳ | Ngày bắt đầu → kết thúc | Khoảng ngày dữ liệu (bán, huỷ, nhập) |
|---|---|---|
| Kỳ 10 | 30/09 → 31/10 | 01/10 → 31/10 |
| Kỳ 11 | 31/10 → 30/11 | 01/11 → 30/11 |

Nếu kỳ **không chạm** kỳ trước (có khoảng trống, hoặc là kỳ đầu tiên) thì dữ liệu tính **từ chính ngày bắt đầu**. Khoảng ngày dữ liệu luôn hiện ở đầu bảng XNT.

Khoảng ngày này áp cho: số ly bán (Lý thuyết), phiếu huỷ (theo **ngày huỷ**), và là khoảng nên xuất file KiotViet.

## 3. Vòng đời một kỳ

```
 ① TẠO KỲ ──► ② TRONG KỲ ──► ③ ĐẾM KHO ──► ④ XÁC NHẬN ──► ⑤ KẾ TOÁN KIỂM ──► ⑥ CHỐT ──► (⑦ MỞ LẠI nếu cần)
 tự động      huỷ hàng        SM đếm         SM bấm          nhập KiotViet,      đóng băng
 23:30 cuối   hằng ngày       tồn cuối       "hoàn tất"      xem So sánh          số liệu
 tháng hoặc
 kế toán tạo
```

### ① Tạo kỳ

**Cách 1 — Tự động.** Lúc **23:30 ngày cuối mỗi tháng** (giờ Việt Nam), hệ thống tự mở kỳ mới cho **mỗi chi nhánh đã từng có ít nhất 1 kỳ**:
- Ngày bắt đầu = ngày kết thúc của kỳ gần nhất.
- Ngày kết thúc = **hôm nay** (ngày cuối tháng).
- Tên: "Kỳ dd/mm/yyyy - dd/mm/yyyy". Kỳ được đánh dấu **tự mở**.
- Bỏ qua chi nhánh chưa từng có kỳ, và bỏ qua nếu đã có kỳ nối tiếp.

> ⚠️ Kỳ của tháng 11 **chỉ xuất hiện lúc 23:30 ngày 30/11**, không có sẵn từ đầu tháng. Phiếu huỷ lập trong tháng vẫn được tính vào kỳ này (theo ngày huỷ) ngay khi kỳ được tạo.

Sidebar web có **badge** đếm số kỳ tự mở mà **chưa ai nhập số** (đếm cho các chi nhánh bạn được xem).

**Cách 2 — Kế toán tạo tay** ở tab XNT → **Thao tác kỳ kiểm kê → Tạo kỳ mới**: chọn ngày kiểm kê đầu kỳ (gợi ý sẵn = ngày cuối kỳ gần nhất), ngày kiểm kê cuối kỳ, tên (tự đặt), danh sách mặt hàng cần đồng kiểm. Dùng cho chi nhánh mới, hoặc khi ngày đếm thực tế khác ngày cuối tháng (thường chỉ cần **Sửa kỳ** tự mở để đổi ngày kết thúc).

### Việc hệ thống làm ngay khi tạo kỳ: kế thừa tồn đầu

Hệ thống tìm kỳ liền trước (cùng chi nhánh, kết thúc trước hoặc đúng ngày bắt đầu kỳ mới) rồi:
1. Chép **tồn cuối** của từng nguyên liệu (SL nguyên + SL lẻ + phần bán thành phẩm) sang **tồn đầu** kỳ mới.
2. Chép **số bán thành phẩm tồn cuối** sang tồn đầu.
3. Chép **danh sách mặt hàng bỏ đếm** nếu kỳ mới chưa có.
4. Đặt Nhập = 0, Tồn cuối = 0 cho các dòng mới.
5. Tính lại cột Huỷ từ các phiếu huỷ đã có trong khoảng ngày dữ liệu.

> ⚠️ **Chỉ chép MỘT LẦN, lúc tạo kỳ.** Nếu sau đó tồn cuối kỳ trước được sửa (ví dụ SM đếm bù), **tồn đầu kỳ sau không tự cập nhật**. Phải sửa tay tồn đầu kỳ sau ở bảng XNT. Đây là lỗi đã biết (MỚI-1). Hệ quả thường gặp: kỳ trước chưa đếm (tồn cuối = 0) ⇒ kỳ sau tồn đầu = 0 ⇒ Thực SD âm.

### ② Trong kỳ

- Thu ngân / SM báo huỷ hàng mỗi ngày. Cột Huỷ của kỳ tự cập nhật.
- Dữ liệu bán được import hằng ngày ở Finance.

### ③ Đếm kho (đồng kiểm)

Ngày kết thúc kỳ, SM đếm tồn cuối từng mặt hàng trong danh sách cần đếm (app hoặc web). Chi tiết: [04-app-mobile/03-dong-kiem-kho.md](../04-app-mobile/03-dong-kiem-kho.md).

**Mặt hàng cần đồng kiểm:** kế toán tick khi tạo / sửa kỳ. Mặt hàng bị bỏ tick, mặt hàng **ngưng dùng** và mặt hàng **ngưng nhập hàng** không hiện trên màn đồng kiểm, phiếu in và không tính vào "đã đếm x/y". **Bảng XNT trên web vẫn hiện đủ** (riêng hàng ngưng nhập mặc định ẩn, bật lại bằng công tắc "Hiện ngưng nhập hàng").

### ④ Xác nhận hoàn tất đồng kiểm

SM bấm **"Xác nhận hoàn tất đồng kiểm"** trên app. Hệ thống ghi giờ + tên người xác nhận. Tác dụng:
- Trên **app**: khoá sửa số đếm (muốn sửa phải **Huỷ xác nhận**).
- Trên **web**: chỉ hiện nhãn "SM đã xác nhận đồng kiểm" và dấu ✅ ở ô chọn kỳ. **Web vẫn sửa được** (có chủ ý, để kế toán chỉnh).
- Là tín hiệu cho kế toán: "đã đếm xong, có thể kiểm và chốt".

### ⑤ Kế toán kiểm tra

Nhập file KiotViet (cột Nhập), xem bảng XNT (ô Thực SD đỏ = số âm), xem tab So sánh. Chi tiết: [06-van-hanh/02](../06-van-hanh/02-quy-trinh-ke-toan-tung-buoc.md).

### ⑥ Chốt kỳ

Bấm **Chốt kỳ** ở tab XNT. Hệ thống hiện **checklist** 4 mục:

| Mục kiểm | Ý nghĩa |
|---|---|
| Thay đổi công thức / quy đổi chờ duyệt | Còn thay đổi từ file kế toán chưa duyệt |
| Món đã bán chưa có công thức | Món bán trong kỳ chưa khai định lượng |
| Dòng huỷ chưa liên kết nguyên liệu | Dòng huỷ không trỏ tới nguyên liệu / BTP nào, nên chưa vào cột Huỷ |
| Nguyên liệu có Thực SD âm | Thường là đếm sai, thiếu nhập |

Checklist **chỉ để tham khảo**: vẫn có nút **"Vẫn chốt kỳ"**. Khi chốt:
- Toàn bộ bảng So sánh của kỳ (Lý thuyết, Thực SD, Tồn, Huỷ, Tỷ lệ, trạng thái, đơn giá, tiền huỷ, giá trị tồn, ngưỡng lúc chốt) được **lưu đóng băng**.
- Từ đây bảng So sánh / Tổng quan đọc số đóng băng, **không tính lại** khi công thức / quy đổi đổi.
- Bảng XNT bị **khoá**: không sửa ô, không import.
- Phiếu huỷ có ngày thuộc kỳ này **không sửa / xoá được** nữa.
- Không chọn được "Áp dụng từ ngày" rơi vào kỳ đã chốt khi sửa công thức / quy đổi.
- Ghi tên người chốt và giờ chốt.

### ⑦ Mở lại kỳ

Bấm **Mở lại kỳ** → số đóng băng **bị xoá**, kỳ quay về tính trực tiếp theo dữ liệu hiện tại. Không lưu lại bản đóng băng cũ, không bắt nhập lý do.

### Sửa / xoá kỳ

- **Sửa kỳ**: đổi tên, ngày, ghi chú, danh sách mặt hàng cần đếm (danh sách này bị khoá khi kỳ đã chốt). Đổi ngày sẽ đổi khoảng dữ liệu của cả kỳ **liền sau**, hệ thống tự tính lại Huỷ của cả hai.
- **Xoá kỳ**: xoá vĩnh viễn kỳ và **toàn bộ** dòng XNT + số đóng băng của nó. Lịch sử đồng kiểm vẫn còn. Không hoàn tác được.

> ⚠️ Hiện SM (có quyền quản lý ca của chi nhánh) **cũng thấy và bấm được** Chốt / Mở lại / Sửa / Xoá kỳ của chi nhánh mình. Về nguyên tắc kiểm soát, người bị đo không nên tự chốt kết quả của mình. Đây là lỗi đã biết **MEA-01** — xem [07-xu-ly-su-co/02](../07-xu-ly-su-co/02-han-che-va-loi-da-biet.md). Quy ước vận hành đề xuất: **chỉ kế toán chốt / mở lại / xoá kỳ**.

## 4. "Kỳ mới nhất" trên các bảng tổng hợp

Tab Tổng quan, XNT › Xem tổng hợp, So sánh › Tổng hợp mặc định lấy **kỳ mới nhất đã có dòng XNT** của mỗi chi nhánh. Vì kỳ tự mở có dòng ngay (do chép tồn đầu), **từ 23:30 ngày cuối tháng các bảng tổng hợp chuyển sang kỳ vừa mở, chưa đếm** ⇒ gần như mọi dòng đỏ. Muốn xem kỳ trước, bấm **Chọn kỳ hiển thị cho từng chi nhánh**.
