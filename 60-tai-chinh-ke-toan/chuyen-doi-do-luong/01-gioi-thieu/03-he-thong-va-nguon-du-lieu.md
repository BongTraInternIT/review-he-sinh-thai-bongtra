# Các hệ thống tham gia và nguồn của từng con số

## 1. Ba phần mềm của Bông Trà + hai phần mềm bên ngoài

```
 ┌──────────────────┐   ┌──────────────────┐
 │  App Office       │   │  Web Office       │
 │  (điện thoại)     │   │  (trình duyệt)    │
 │  SM, thu ngân     │   │  Kế toán, SM, QL  │
 └────────┬─────────┘   └────────┬─────────┘
          │                      │
          ▼                      ▼
 ┌─────────────────────────────────────────────┐
 │  Office backend  = "CỔNG GÁC"                │
 │  • Bạn là ai? Có quyền trang / tab không?    │
 │  • Có ca thu ngân hôm nay không? Là SM CN nào?│
 │  • Không tự tính số, chỉ kiểm rồi chuyển tiếp │
 └────────────────────┬────────────────────────┘
                      │ chuyển tiếp, có chữ ký bảo mật
                      ▼
 ┌─────────────────────────────────────────────┐
 │  Finance backend = "BỘ NÃO"                  │
 │  • Lưu: nguyên liệu, công thức, kỳ, XNT, huỷ │
 │  • Tính: Lý thuyết, Thực SD, Tỷ lệ, tiền     │
 │  • Kiểm lại phạm vi chi nhánh lần 2          │
 └───────▲───────────────────────▲─────────────┘
         │ file bán hàng           │ file Xuất nhập tồn
 ┌───────┴────────┐       ┌───────┴────────┐
 │ FABI / IPOS     │       │ KiotViet        │
 │ (máy bán hàng)  │       │ (kho, mua hàng) │
 └────────────────┘       └────────────────┘
```

- **Finance** (repo `BongTraOffice-Finance`) là nơi giữ dữ liệu và làm mọi phép tính.
- **Office** (repo `BongTraOffice-Website`) gồm web, app và backend. Backend Office chỉ làm **cổng gác**: kiểm quyền, kiểm chi nhánh, kiểm ca rồi mới chuyển yêu cầu sang Finance. Quyền được kiểm **2 lớp** (Office rồi Finance).
- **FABI / IPOS** và **KiotViet** là phần mềm bên ngoài. Module **không kết nối trực tiếp**; dữ liệu vào qua **file**.

## 2. Mỗi con số trong bảng lấy từ đâu

| Con số | Nguồn | Ai đưa vào | Khi nào | Chi tiết |
|---|---|---|---|---|
| **Số ly bán** | File bán hàng FABI/IPOS, import ở trang **Tài chính → Import** (có luồng n8n tự nhập file d05) | Kế toán / tự động | Hằng ngày | [03-tinh-ly-thuyet](../02-nghiep-vu/03-tinh-ly-thuyet.md) |
| **Công thức (định lượng)** | Khai báo tay ở tab Định lượng, hoặc nạp file ĐO LƯỜNG của kế toán rồi duyệt | Kế toán | Khi đổi menu | [03-tab-dinh-luong](../03-giao-dien-web/03-tab-dinh-luong.md) |
| **Tham chiếu lẻ, tỷ lệ quy đổi** | Tab Tham chiếu quy đổi, hoặc file ĐO LƯỜNG | Kế toán | Khi đổi nhãn / đo lại | [06-quy-doi-don-vi](../02-nghiep-vu/06-quy-doi-don-vi.md) |
| **Tồn đầu** | Tự chép từ **tồn cuối kỳ trước** lúc tạo kỳ | Hệ thống | Lúc tạo kỳ | [02-ky-kiem-ke](../02-nghiep-vu/02-ky-kiem-ke.md) |
| **Nhập** | File "Báo cáo xuất nhập tồn" của **KiotViet**: Nhập = SL nhập − SL xuất trả | Kế toán | Cuối kỳ | [04-tinh-thuc-su-dung](../02-nghiep-vu/04-tinh-thuc-su-dung.md) |
| **Tồn cuối** | **Đếm thực tế** (đồng kiểm) trên app hoặc web | SM | Ngày cuối kỳ | [03-dong-kiem-kho](../04-app-mobile/03-dong-kiem-kho.md) |
| **Huỷ** | Cộng các **phiếu huỷ** trong kỳ, tự quy đổi | Thu ngân / SM | Hằng ngày | [05-huy-hang](../02-nghiep-vu/05-huy-hang.md) |
| **Thực SD** | Tự tính: Tồn đầu + Nhập − Tồn cuối − Huỷ | Hệ thống | Mỗi lần có số mới | |
| **Lý thuyết** | Tự tính: số ly bán × công thức, quy đổi | Hệ thống | Mỗi lần mở bảng | |
| **Đơn giá nhập** | Cùng file KiotViet: giá trị nhập ÷ SL nhập | Hệ thống | Khi import KiotViet | [08-gia-tri-tien](../02-nghiep-vu/08-gia-tri-tien.md) |

## 3. Vì sao lấy số ly từ FABI/IPOS cho mọi kênh?

Bông Trà bán qua nhiều kênh: tại chỗ, mang về, hotline, web order, GrabFood, ShopeeFood, Xanh SM. File đối soát của Grab và Xanh SM **không có chi tiết món**; file ShopeeFood có món nhưng không có mã. Máy FABI/IPOS ở quầy thì **luôn bấm từng ly**, kể cả đơn app. Vì vậy, **số ly cho đo lường luôn lấy từ FABI/IPOS** (bảng `dish_sales` trong Finance). File của sàn chỉ được dùng tạm cho ngày chưa có file IPOS, và tự bị thay khi file IPOS của ngày đó được import.

> Phần **tiền** (doanh thu, chiết khấu) vẫn tính theo quy tắc riêng của module Báo cáo bán hàng, không liên quan tới đo lường.

## 4. Mã chi nhánh

Trong đo lường, chi nhánh luôn dùng **mã chuẩn `CN1`…`CN5`**. Dữ liệu bán hàng FABI dùng mã số riêng (ví dụ `68614`). Finance tự quy đổi khi tính, người dùng không cần làm gì. Chi nhánh văn phòng (back office) và chi nhánh bị khoá không xuất hiện trong đo lường.

## 5. Dữ liệu được lưu ở đâu

| Dữ liệu | Lưu ở |
|---|---|
| Nguyên liệu, công thức, kỳ, XNT, phiếu huỷ, lịch sử sửa, snapshot | DB **Finance** |
| Ảnh đồng kiểm, ảnh phiếu huỷ | DB + ổ file **Office** (gắn với id kỳ / id phiếu của Finance) |
| Quyền, ca làm, chi nhánh của nhân viên | DB **Office** |

Chi tiết kỹ thuật: [08-ky-thuat/02-api-va-du-lieu.md](../08-ky-thuat/02-api-va-du-lieu.md).
