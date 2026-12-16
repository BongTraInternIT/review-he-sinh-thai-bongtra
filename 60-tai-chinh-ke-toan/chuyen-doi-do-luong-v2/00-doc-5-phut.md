# 0. Đọc 5 phút: module này giải bài toán gì?

## Câu hỏi duy nhất

Mỗi tháng, ở mỗi cửa hàng, kế toán muốn biết:

> **"Cửa hàng đã dùng hết bao nhiêu nguyên liệu, và con số đó có khớp với số ly đã bán không?"**

Ví dụ: tháng 11, CN1 bán 600 ly trà vải, mỗi ly cần 40 g vải. Vậy **đáng lẽ** cửa hàng dùng hết 24.000 g vải. Nếu thực tế kho hụt đi nhiều hơn thế, phần chênh lệch đi đâu? Có thể do pha dư tay, làm đổ, hàng hỏng mà không báo, đếm kho sai, hoặc thất thoát.

Module **Chuyển đổi đo lường** tính chênh lệch đó cho **từng nguyên liệu × từng chi nhánh × từng tháng**, rồi tô màu để kế toán biết chỗ nào cần điều tra.

> **Về cái tên.** Tên lấy từ file Excel cũ của kế toán ("ĐO LƯỜNG MM_YYYY.xlsx"). Bản chất module là **kiểm soát hao hụt nguyên liệu**. Chữ "chuyển đổi" xuất hiện vì phải **đổi đơn vị**: công thức ghi gram, còn kho đếm theo hộp. Issue MEA-27 đề xuất đổi tên, nhưng chưa làm.

## Ba công thức

```
(1) LÝ THUYẾT  = số ly bán × lượng nguyên liệu mỗi ly      → đổi ra đơn vị kho
(2) THỰC SD    = Tồn đầu + Nhập − Tồn cuối − Huỷ             (đơn vị kho)
(3) TỶ LỆ      = THỰC SD ÷ LÝ THUYẾT
```

- **Lý thuyết** là lượng *đáng lẽ* phải dùng. Hệ thống tự tính từ dữ liệu bán hàng và công thức.
- **Thực SD** (thực sử dụng) là lượng *thật sự* đã biến khỏi kho, không tính phần đã báo huỷ.
- **Tỷ lệ** gần 100% là tốt.

Hãy hình dung kho như một cái xô nước:

```
   Tồn đầu ──►┌──────────┐◄── Nhập (mua thêm)
              │   KHO    │
              │          │──► Huỷ (đổ bỏ, có phiếu)
              │          │──► Thực SD (dùng để pha chế)
              └──────────┘
                  ▲
             Tồn cuối (đếm còn lại)

   Thực SD = cái gì vào − cái gì còn − cái gì đổ bỏ có khai báo
```

## Màu sắc

Ngưỡng mặc định là **5%**:

```
   dùng THIẾU                    dùng VỪA          dùng DƯ
◄──────────────┬──────────────────────────┬──────────┬──────────────►
     🔴 đỏ     95%        🟢 xanh       100%  🟡 vàng 105%   🔴 đỏ
```

Phía "dùng dư" có vùng vàng làm đệm. Phía "dùng thiếu" quá 5% thì đỏ luôn, vì dùng *ít hơn* công thức nhiều cũng bất thường (thường do đếm sai hoặc công thức khai sai). Không tính được tỷ lệ thì hiện ⚪ "Chưa có DL".

## Bốn nguồn dữ liệu và ai đưa vào

| Con số | Nguồn | Ai | Khi nào |
|---|---|---|---|
| Số ly bán | Hoá đơn máy bán hàng **FABI/IPOS**, import vào Finance | Kế toán / tự động (n8n) | Hằng ngày |
| Nhập | File "Báo cáo xuất nhập tồn" của **KiotViet** (phần mềm mua hàng) | Kế toán | Cuối kỳ |
| Tồn cuối | **SM đếm kho** (đồng kiểm) trên app | Cửa hàng trưởng | Ngày cuối kỳ |
| Huỷ | **Phiếu huỷ** trên app/web | Thu ngân, SM | Hằng ngày |

Thêm hai thứ kế toán khai một lần: **công thức** từng món và **cách quy đổi** từng nguyên liệu.

> **Rác vào, rác ra.** Tỷ lệ chỉ đúng khi cả bốn nguồn đúng. Khi một nguyên liệu lệch **cùng chiều ở mọi chi nhánh**, thủ phạm thường là công thức hoặc quy đổi, không phải cửa hàng.

## Hai hệ thống phải nhớ

```
  App Office (SM, thu ngân)      Web Office (kế toán, SM, quản lý)
             │                                │
             └──────────────┬─────────────────┘
                            ▼
           BongTraOffice-Website  backend  =  "CỔNG GÁC"
           kiểm: bạn là ai, quyền gì, hôm nay có ca thu ngân không
                            │
                            ▼
           BongTraOffice-Finance  backend  =  "BỘ NÃO"
           lưu mọi dữ liệu đo lường, tính mọi con số
```

Phần lớn code nghiệp vụ nằm ở **Finance**. Giao diện web và app nằm ở repo **Website**.

## Ba điều dễ hiểu nhầm nhất

1. **Huỷ không phải là "dùng".** Hàng huỷ có phiếu bị *trừ ra* khỏi Thực SD. Báo huỷ khống sẽ kéo tỷ lệ về gần 100% và che hao hụt.
2. **Chưa đếm kho thì tỷ lệ cao vọt, không phải bằng 0.** Ô tồn cuối chưa nhập có giá trị 0, nên Thực SD bằng cả kho, dẫn tới đỏ hàng loạt.
3. **Sửa công thức có thể làm đổi số các tháng cũ.** Mọi kỳ chưa chốt đều tính lại ngay, trừ khi bạn chọn "Áp dụng từ ngày".

---

### Tự kiểm tra

1. Tồn đầu 10, nhập 90, tồn cuối 12,5, huỷ 1. Thực SD bằng bao nhiêu?
2. Tỷ lệ 96% có màu gì? Còn 104%?
3. Dữ liệu và phép tính nằm ở repo nào?

<details><summary>Đáp án</summary>

1. 10 + 90 − 12,5 − 1 = **86,5**.
2. 96% → 🟢 (nằm trong 95–100%). 104% → 🟡 (trên 100%, dưới 105%).
3. `BongTraOffice-Finance`. Repo Website chỉ có giao diện và cổng gác.

</details>

Đọc tiếp: [01 — Một tháng của hộp vải](01-mot-thang-cua-hop-vai.md)
