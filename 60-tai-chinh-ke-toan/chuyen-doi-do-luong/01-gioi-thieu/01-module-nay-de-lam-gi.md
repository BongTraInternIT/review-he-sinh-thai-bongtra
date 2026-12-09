# Module này để làm gì?

## 1. Bối cảnh: Bông Trà bán gì, hao hụt nằm ở đâu

Bông Trà là chuỗi trà sữa / trà trái cây. Mỗi cửa hàng (gọi là **chi nhánh**, mã `CN1`…`CN5`) pha chế đồ uống từ nguyên liệu: trà khô, sữa, đường, syrup, trái cây ngâm, trân châu, ly, nắp, ống hút…

Mỗi món có **công thức** (Bông Trà gọi là **định lượng**). Ví dụ một ly trà sữa cần khoảng 20 g đường, 40 ml sữa, 1 ly, 1 nắp. Nếu cửa hàng làm đúng công thức thì:

> lượng nguyên liệu biến mất khỏi kho ≈ số ly bán × định lượng mỗi ly

Thực tế luôn có chênh lệch: pha dư tay, làm đổ, hàng hỏng, đếm kho sai, nhân viên lấy dùng, mất cắp… Module **Chuyển đổi đo lường** đo chênh lệch đó cho **từng nguyên liệu × từng chi nhánh × từng tháng**.

## 2. Trước đây làm bằng Excel

Kế toán từng làm bằng file Excel tên **"ĐO LƯỜNG MM_YYYY.xlsx"**, gồm các sheet:

| Sheet Excel cũ | Nay nằm ở đâu trong module |
|---|---|
| THAM CHIẾU QUY ĐỔI | Tab **Tham chiếu quy đổi** |
| ĐỊNH LƯỢNG BÁN | Tab **Định lượng bán** |
| ĐỊNH LƯỢNG NV UỐNG | Tab **Định lượng NV uống** |
| HUỶ / TÍNH HỦY | Tab **Hủy** + app "Báo huỷ hàng" |
| XNT | Tab **XNT** |
| TÍNH TỒN CUỐI (đồng kiểm) | Bảng XNT + app "Đồng kiểm kho" |
| SO SÁNH | Tab **So sánh** |

Tên "Chuyển đổi đo lường" lấy từ file Excel này. Tên hơi khó hiểu; bản chất là **kiểm soát hao hụt nguyên liệu**. Chữ "chuyển đổi" là vì phải **quy đổi đơn vị**: công thức ghi gram, còn kho đếm theo hộp / bịch / chai.

## 3. Ai dùng, dùng để làm gì

| Người | Việc chính | Ở đâu |
|---|---|---|
| **Kế toán / quản lý đo lường** | Khai báo nguyên liệu, công thức; nhập file KiotViet; kiểm tra số; chốt kỳ; điều tra dòng lệch | Web |
| **Cửa hàng trưởng (SM)** | Đếm kho cuối tháng (đồng kiểm); báo huỷ hàng; sửa phiếu huỷ của chi nhánh | App (chính), web |
| **Thu ngân trong ca** | Báo huỷ hàng trong ngày mình có ca | App (chính), web |
| **Quản lý / CEO** | Xem tổng quan: chi nhánh nào lệch nhiều, tiền hàng huỷ bao nhiêu | Web, tab Tổng quan |

## 4. Kết quả cuối cùng của mỗi tháng

Sau khi làm đủ các bước, mỗi chi nhánh có một **bảng So sánh** cho kỳ (tháng) đó:

| Nguyên liệu | Lý thuyết | Thực SD | Tỷ lệ | Màu |
|---|---|---|---|---|
| Đường (bịch 1kg) | 20,0 | 20,4 | 102% | 🟡 vàng |
| Trà olong (gói 500g) | 12,0 | 14,6 | 122% | 🔴 đỏ |
| Ly nhựa 500ml (cái) | 3.000 | 2.990 | 99,7% | 🟢 xanh |

*(Số minh hoạ.)*

Kế toán **chốt kỳ** → số được **đóng băng** (không đổi nữa dù sau này sửa công thức). Tab **Tổng quan** gom kết quả của tất cả chi nhánh: bao nhiêu nguyên liệu bình thường / lệch nhẹ / lệch nhiều, tỷ lệ tuân thủ, tiền hàng huỷ, giá trị tồn cuối.

## 5. Ba điều quan trọng nhất cần nhớ

1. **Rác vào, rác ra.** Tỷ lệ chỉ đúng khi cả 4 nguồn đúng: số ly bán, công thức, số đếm kho, phiếu huỷ. Khi **một nguyên liệu lệch cùng chiều ở mọi chi nhánh**, thường là **công thức hoặc quy đổi sai**, không phải cửa hàng gian lận. Xem [06-van-hanh/05](../06-van-hanh/05-doc-ket-qua-va-dieu-tra-lech.md).
2. **Huỷ hàng được trừ khỏi Thực SD.** Hàng hỏng có phiếu huỷ sẽ không bị tính là "dùng". Vì vậy phiếu huỷ phải trung thực; khai huỷ khống sẽ kéo tỷ lệ về gần 100% và che hao hụt.
3. **Chưa chốt kỳ thì số còn thay đổi.** Kỳ đang mở luôn tính lại theo công thức / quy đổi hiện tại. Chỉ kỳ đã chốt mới là số chính thức.

Đọc tiếp: [02-tu-dien-thuat-ngu.md](02-tu-dien-thuat-ngu.md).
