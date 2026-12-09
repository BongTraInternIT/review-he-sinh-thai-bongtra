# App: Đồng kiểm kho

**Ai làm:** SM của chi nhánh (quyền "Kiểm kê hàng › đồng kiểm" + quản lý ca của chi nhánh).
**Khi nào:** ngày kết thúc kỳ (thường là **ngày cuối tháng**, sau khi kỳ được tự mở lúc 23:30, hoặc sáng hôm sau trước khi mở bán — thống nhất giờ đếm với kế toán).
**Mục tiêu:** ghi **Tồn cuối** của từng mặt hàng trong danh sách cần đếm. App chỉ ghi được **Tồn cuối**; Tồn đầu / Nhập / Huỷ chỉ để xem.

## 1. Vào màn đồng kiểm

**Lịch → hôm nay → thẻ "Đồng kiểm kho"** (hiện khi chi nhánh có kỳ chưa chốt) hoặc **Kiểm kê hàng → Đồng kiểm**.

```
┌ Đồng kiểm kho · Kỳ 31/10 - 30/11       [🖨] [📷] [🕘] ┐
│ Đã đếm 48/62                                         │
│ [Nguyên liệu | Bán thành phẩm]   [Tất cả | Chưa đếm]  │
│ 🔍 Tìm mặt hàng, mã KiotViet…                        │
│ ─ TRÁI CÂY ĐÓNG HỘP ─                                │
│   VẢI ĐÓNG HỘP 565GR      hộp     12 + 282,5 g   ✓   │
│   NHÃN NGÂM FRESKO 565GR  hộp     —                  │
│ ...                                                  │
│ [      Xác nhận hoàn tất đồng kiểm      ]            │
└──────────────────────────────────────────────────────┘
  🖨 = phiếu kiểm kê   📷 = ảnh đồng kiểm   🕘 = lịch sử thay đổi
```

## 2. Đếm và nhập

1. Tab **Nguyên liệu**. Bật lọc **Chưa đếm** để không sót.
2. Chạm một mặt hàng ⇒ khung nhập hiện Tồn đầu, Nhập, Huỷ (chỉ xem) và:
   - **Tồn cuối — SL nguyên**: số đơn vị còn nguyên (dùng nút +/−).
   - **Tồn cuối — SL lẻ (gram cân được)**: cân phần đã mở dở, ghi gram.
   - App hiện **Tổng tồn cuối** = nguyên + lẻ quy đổi.
3. **Lưu số đồng kiểm** ⇒ Toast "Đã lưu <tên>". Mỗi lần lưu ghi lịch sử (ai, lúc nào, cũ → mới).
4. Tab **Bán thành phẩm**: nhập số BTP còn lại (trân châu đã nấu, trà sữa pha sẵn…). Các loại cốt pha trong ngày **không hiện** (không đếm tồn).

**Mẹo đếm:**
- Đếm đúng **ĐVT** hiện trên app (hộp, bịch, kg…). Đếm nhầm đơn vị là nguyên nhân hàng đầu của tỷ lệ sai.
- Hàng đã mở: cân **cả bao bì đang chứa** hay **chỉ ruột**? Theo quy ước kế toán cho từng mặt hàng (tham chiếu lẻ). Hỏi kế toán khi không chắc.
- Đếm cả **lót ly gốm** và vật tư có trong danh sách.

## 3. Ảnh và phiếu kiểm kê

- **📷 Ảnh đồng kiểm**: chụp phiếu đếm, kệ hàng làm bằng chứng, tối đa 10 ảnh / kỳ. Kỳ đã chốt chỉ xem, không xoá được ảnh.
- **🖨 Phiếu kiểm kê**: màn "PHIẾU KIỂM KÊ" trong app: dữ liệu kỳ, trạng thái (đã chốt / chưa chốt), "Đã đồng kiểm: x mặt hàng", bảng Đầu · Nhập · Huỷ · Cuối theo nhóm, và bán thành phẩm tồn. Dùng để in / đối chiếu giấy.
- **🕘 Lịch sử đồng kiểm**: mọi thay đổi số (tồn đầu / cuối nguyên, lẻ, BTP, nhập tay, xoá dòng), ai sửa, cũ → mới.

## 4. Xác nhận hoàn tất

Đếm xong, bấm **Xác nhận hoàn tất đồng kiểm**:
- Nếu còn mặt hàng chưa đếm, app **cảnh báo số mặt hàng chưa đếm** nhưng vẫn cho xác nhận. Hãy chắc chắn những mặt hàng đó thực sự không còn tồn (0) trước khi xác nhận.
- Sau khi xác nhận: thanh dưới hiện "Đã xác nhận hoàn tất · chờ kế toán chốt kỳ"; **số trên app bị khoá**.
- Cần sửa: bấm **Huỷ xác nhận** → sửa → xác nhận lại.
- Kế toán thấy nhãn "SM đã xác nhận đồng kiểm" + giờ trên web. Kế toán **vẫn sửa được** trên web.
- Kỳ đã chốt ⇒ không xác nhận / huỷ xác nhận được, màn chỉ xem; thẻ trên Lịch biến mất.

## 5. Lỗi thường gặp

| Tình huống | Xử lý |
|---|---|
| Không thấy thẻ Đồng kiểm | Chưa có kỳ đang mở (kỳ tự mở lúc 23:30 ngày cuối tháng; hoặc kế toán chưa tạo), hoặc bạn không phải SM của CN, hoặc thiếu quyền đồng kiểm |
| "Không tải được kỳ kiểm kê" | Kéo xuống để thử lại hoặc quay lại Lịch |
| Mặt hàng cần đếm không có trong danh sách | Kế toán đã bỏ tick, hoặc hàng đang "ngưng nhập" / "ngưng dùng". Báo kế toán |
| Muốn sửa sau khi xác nhận | **Huỷ xác nhận** trước (app báo "huỷ xác nhận trước khi sửa") |
| Đếm bù kỳ trước sau khi kỳ mới đã mở | Báo kế toán: **tồn đầu kỳ mới không tự cập nhật**, phải sửa tay trên web |
