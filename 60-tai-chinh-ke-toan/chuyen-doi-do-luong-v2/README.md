# Chuyển đổi đo lường — Tài liệu v2 (cho dev tiếp quản)

- **Dành cho:** dev mới nhận module, chưa biết nghiệp vụ kho/pha chế của Bông Trà.
- **Kiểm với code:** `origin/main` ngày 16-12-2026 của `BongTraOffice-Finance` (`8649a3d`) và `BongTraOffice-Website` (`22c642d9`).
- **Bản HTML:** [index.html](index.html), cùng nội dung, đọc trên trình duyệt có mục lục bên trái.
- **Bản v1** (hướng dẫn bấm từng nút, viết cho người vận hành): [../chuyen-doi-do-luong/](../chuyen-doi-do-luong/README.md).

## v2 khác v1 thế nào?

| | v1 | v2 |
|---|---|---|
| Người đọc | Kế toán, SM, người vận hành | **Dev tiếp quản** |
| Cách sắp xếp | Theo tầng: nghiệp vụ / web / app | **Theo trình tự học**: hiểu bài toán → đi theo một ví dụ → đào sâu từng phần → code |
| Thuật ngữ | Từ điển đặt ở đầu | Giới thiệu **khi cần đến**; từ điển để cuối, kèm tên cột trong DB |
| Ví dụ | Rải rác | **Một ví dụ xuyên suốt**: hộp vải ở CN1, kỳ tháng 11 |
| Code | Gần như không có | Mỗi phần có ô **"Trong code"**, cộng thêm một chương bản đồ code |

v2 không thay v1. Khi cần biết một nút trên màn hình làm gì, mở v1.

## Đọc theo thứ tự này

| # | File | Đọc xong bạn trả lời được | Thời gian |
|---|---|---|---|
| 0 | [00-doc-5-phut.md](00-doc-5-phut.md) | Module này giải bài toán gì? | 5 phút |
| 1 | [01-mot-thang-cua-hop-vai.md](01-mot-thang-cua-hop-vai.md) | Trong một tháng, ai làm gì, số liệu đi vào đâu? | 20 phút |
| 2 | [02-quy-doi-don-vi.md](02-quy-doi-don-vi.md) | Vì sao một hộp vải có tới 3 con số quy đổi? | 15 phút |
| 3 | [03-tinh-ly-thuyet.md](03-tinh-ly-thuyet.md) | Từ hoá đơn bán ra "lượng đáng lẽ dùng" như thế nào? | 15 phút |
| 4 | [04-ky-xnt-huy-chot.md](04-ky-xnt-huy-chot.md) | Kỳ, bảng XNT, phiếu huỷ, chốt kỳ, phiên bản theo ngày chạy ra sao? | 20 phút |
| 5 | [05-kien-truc-va-ban-do-code.md](05-kien-truc-va-ban-do-code.md) | Một request đi qua những đâu? File nào làm gì? Bảng nào lưu gì? | 25 phút |
| 6 | [06-dieu-tra-mot-con-so.md](06-dieu-tra-mot-con-so.md) | Khi có người hỏi "sao dòng này đỏ?", tôi lần theo thế nào? | 15 phút |
| 7 | [07-bay-va-loi-da-biet.md](07-bay-va-loi-da-biet.md) | Chỗ nào dễ sai khi sửa code? Lỗi nào đang mở? | 15 phút |
| 8 | [08-tu-dien.md](08-tu-dien.md) | Từ tiếng Việt trên màn hình ↔ tên cột/biến trong code | tra cứu |

**Tổng khoảng 2 giờ.** Cuối mỗi file có 2–3 câu **tự kiểm tra**, đáp án nằm trong phần thu gọn.

## Bức tranh một trang

```
            CHUẨN BỊ (làm một lần, sửa khi đổi menu / đổi hàng)
            ┌──────────────────────────────────────────────────────┐
            │ Nguyên liệu + 3 con số quy đổi    (tab Tham chiếu)    │
            │ Công thức từng món + mức ngọt     (tab Định lượng)    │
            └───────────────────────────┬──────────────────────────┘
                                        │
  ┌─────────── VẾ 1: ĐÁNG LẼ DÙNG ──────┼──────────────────────────────┐
  │ Hoá đơn FABI/IPOS ─► dish_sales ─► × công thức ─► ÷ quy đổi ─► LÝ THUYẾT
  └─────────────────────────────────────────────────────────────────────┤
                                                                        ├─► TỶ LỆ = Thực SD ÷ Lý thuyết
  ┌─────────── VẾ 2: THỰC SỰ DÙNG ──────────────────────────────────────┤      🟢 / 🟡 / 🔴
  │ Tồn đầu (chép từ kỳ trước)                                          │
  │ + Nhập  (file KiotViet)                                             │
  │ − Tồn cuối (SM đếm kho)                       = THỰC SD ────────────┘
  │ − Huỷ   (phiếu huỷ trên app/web)                                    │
  └─────────────────────────────────────────────────────────────────────┘
                                        │
                              CHỐT KỲ ─► đóng băng số (snapshot)
```

## Ba câu nên thuộc trước khi mở code

1. **Mọi phép tính đều làm cho từng nguyên liệu, ở từng chi nhánh, trong từng kỳ.** Không có con số "toàn chuỗi" nào được lưu; tổng hợp đều cộng lúc hiển thị.
2. **Finance tính, Office gác cửa.** Toàn bộ dữ liệu và công thức tính nằm ở `BongTraOffice-Finance`. `BongTraOffice-Website` lo giao diện (web, app) và kiểm quyền / ca làm trước khi chuyển request sang Finance.
3. **Kỳ chưa chốt thì số "sống".** Lý thuyết được tính lại mỗi lần mở bảng, theo công thức và quy đổi hiện tại. Chỉ kỳ đã chốt mới đọc số đóng băng.

## Tài liệu liên quan

- Bản đánh giá chất lượng module (09-12): [../chuyen-doi-do-luong/09-danh-gia-xay-dung-va-chat-luong-09-12-2026.md](../chuyen-doi-do-luong/09-danh-gia-xay-dung-va-chat-luong-09-12-2026.md)
- Danh sách lỗi MEA-01…30: issue `BongTraFnB/BongTraOffice-Website#168` (còn mở, cập nhật 14-12)
- Ghi chép lịch sử của dev trước: `BongTraOffice-Website/prompts/FEATURES/measurement.md`. Lưu ý: các **changelog ở đầu file** là chính xác; các mục **Database / Calculation / API / Frontend ở cuối file đã cũ** (vẫn tả cách tính v1), đừng tin mấy mục đó.
- Chạy toàn hệ thống ở local: `local-dev/README.md`

## Dựng lại bản HTML

Sửa file `.md` rồi chạy:

```bash
node _build/build-html.mjs
```

Script đọc mọi file `NN-*.md` trong thư mục này và ghi đè `index.html`. Không cần cài thư viện nào.
