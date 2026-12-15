# 05 — Doanh thu lập lương, target và tỷ lệ upsell

> Trang `/finance/payroll-revenue`. Đây là con số **ảnh hưởng trực tiếp tới thu nhập nhân viên cửa hàng** (căn cứ xét thưởng đạt/chưa đạt chỉ tiêu). Sai một nguồn là sai thưởng cả chi nhánh — cẩn trọng gấp đôi.

## Mục lục

1. [Vì sao có một "doanh thu" riêng cho lập lương](#1-vì-sao-có-một-doanh-thu-riêng-cho-lập-lương)
2. [Công thức từng nguồn](#2-công-thức-từng-nguồn)
3. [Cấu hình nguồn đơn theo tháng](#3-cấu-hình-nguồn-đơn-theo-tháng)
4. [Target tháng, theo dõi năm, kết luận](#4-target-tháng-theo-dõi-năm-kết-luận)
5. [Tỷ lệ upsell](#5-tỷ-lệ-upsell)
6. [Mục tiêu nhóm sản phẩm](#6-mục-tiêu-nhóm-sản-phẩm)
7. [Ai xem được gì](#7-ai-xem-được-gì)
8. [Ví dụ một chi nhánh](#8-ví-dụ-một-chi-nhánh)
9. [Rủi ro và lưu ý khi chốt tháng](#9-rủi-ro-và-lưu-ý-khi-chốt-tháng)

---

## 1. Vì sao có một "doanh thu" riêng cho lập lương

NET (chương 04) là số quản trị chuẩn. Nhưng chính sách thưởng cửa hàng dùng một cách tính khác, đã chốt riêng với ban điều hành:

- Kênh tại quầy tính **trước VAT** chưa trừ (Gross − Giảm giá, tức gồm VAT).
- Kênh app tính **sau hoa hồng** (cửa hàng chỉ "được ghi công" phần app thực trả).
- Có thể chọn tính hoặc không tính từng nguồn, từng chi nhánh, từng tháng.
- Luôn cộng Điều chỉnh doanh thu và Hỗ trợ vé xe.

Code: `SalesAnalyticsService::payrollRevenueSummary()`, `App\Models\PayrollSourceConfig`.

## 2. Công thức từng nguồn

| Nguồn | Số tiền tính | Ghi chú |
|---|---|---|
| TẠI CHỖ, MANG VỀ | Σ (Gross − \|Giảm giá\|) | Chỉ dòng D05, không nội bộ |
| Kênh offline khác (HOTLINE, WEB ORDER, PRE ORDER…) | Σ (Gross − \|Giảm giá\|) **+ phí ship** | |
| GRAB | Σ (Gross − \|Giảm giá\| − Hoa hồng) + bồi thường huỷ + hoàn tiền kháng cáo − khấu trừ bồi thường khách | Từ file Grab + `grab_refunds` |
| SHOPEEFOOD | Σ (Gross − \|Giảm giá\| − Hoa hồng) − phí marketing Shopee nhập tay | |
| XANHSM | Σ (Gross − \|Giảm giá\| − Hoa hồng) | |
| NỘI BỘ · <tên chương trình> (GROSS) | **Gross** các dòng nội bộ khớp mã chương trình đó | Mặc định **không tính** |
| ĐƠN NỘI BỘ KHÁC | Gross dòng nội bộ không khớp mã nào | Mặc định không tính |
| NGUỒN KHÁC | Kênh đã tắt hoặc chưa cấu hình ở `/finance/config` | Giữ để TỔNG không hụt; chỉ hiện khi ≠ 0 |
| Điều chỉnh doanh thu | Σ `revenue_notes.revenue_adjustment` của chi nhánh trong kỳ | **Luôn tính** |
| Hỗ trợ vé xe | Như dòng HỖ TRỢ VÉ XE ở Tổng quan | **Luôn tính** |

```
TỔNG chi nhánh = Σ nguồn được tick + Điều chỉnh + Vé xe
```

Dòng có `branch_code` rỗng (map cửa hàng app sai) **bị bỏ** — kiểm map trước khi chốt (chương 03 mục 9).

## 3. Cấu hình nguồn đơn theo tháng

- Nút **"Cấu hình nguồn đơn"** mở ma trận chi nhánh × nguồn, tick chọn nguồn nào tính.
- Lưu vào bảng `payroll_source_configs (period_key = YYYY-MM, branch_code, source_key, enabled)`.
- **Tháng chưa lưu** = mặc định: mọi nguồn ✓, các nguồn nội bộ ☐.
- Danh sách nguồn là **động**: lấy các kênh đang bật ở `/finance/config → Kênh bán hàng`, gộp kênh trùng tên (WEB ORDER và WEB-ORDER là một). ⚠️ Đổi tên kênh ở cấu hình → khoá nguồn đổi → tháng đã lưu theo tên cũ sẽ quay về mặc định cho kênh đó.
- Nhóm "ĐƠN NỘI BỘ (GROSS)" có thể chọn/bỏ cả cụm; mỗi chương trình nội bộ (kể cả đã tắt, nhãn "(đã tắt)") là một dòng con.
- Bảng hiển thị **ẩn** nguồn không tính ("—" ở ô chi nhánh không tính; ẩn cả dòng nếu không chi nhánh nào tính).
- Theo dõi target năm tự áp cấu hình của từng tháng.

## 4. Target tháng, theo dõi năm, kết luận

- **Target tháng** từng chi nhánh: bảng `branch_targets` (`period_type = month`, `period_key = YYYY-MM`, `product_group` rỗng, `target_net`). Nhập bằng nút **"Cấu hình target"**, có thể nhập nhiều chi nhánh cùng lúc.
- **Mức đạt** = TỔNG ÷ Target × 100%. **Kết luận**: ≥ 100% → **ĐẠT**, còn lại **CHƯA ĐẠT**. Chưa có target → không kết luận.
- **Theo dõi target năm**: cộng từ cấu hình và số liệu từng tháng (không có target năm nhập riêng).
- Panel **AOV theo nguồn × chi nhánh** (chỉ bản đầy đủ).

## 5. Tỷ lệ upsell

```
Tỷ lệ upsell = SL "Món ăn kèm" ÷ SL "Món nước"     (theo chi nhánh, theo khoảng ngày bộ lọc)
```

| Bucket | Mặc định (khi chưa có công thức) |
|---|---|
| Món ăn kèm | Nhóm ĂN VẶT, BÁNH |
| Món nước | FRUIT TEA, MILK TEA, MACCHIATO, ICED TEA, NƯỚC TẶNG, NƯỚC - TOPPING TẶNG |

- **Thiết lập công thức** (`upsell_formulas`: kỳ, chi nhánh, bucket, danh sách mã món) ghi đè nhóm mặc định cho tháng đó. Khoảng ngày trải nhiều tháng → mỗi tháng dùng công thức của chính nó.
- ⚠️ Bẫy: tháng đã có công thức bucket "món nước" thì nhóm mặc định **không áp**; món mới (VD nước tặng NT01/NT02) phải được thêm tay vào công thức.
- Đếm ly theo D05 cho **mọi** kênh app (vì file Shopee gộp combo thành 1 dòng), loại đơn nội bộ.
- **Đặt target** upsell: lưu ở `branch_targets` với `product_group = 'UPSELL_RATE'`, theo tháng của ngày bắt đầu bộ lọc.

## 6. Mục tiêu nhóm sản phẩm

Trên Báo cáo bán hàng / Doanh thu lập lương có thể đặt chỉ tiêu **số lượng** theo nhóm sản phẩm cho từng chi nhánh (`branch_targets.product_group`, `target_qty`). Panel ẩn khi chưa cấu hình.

## 7. Ai xem được gì

| Đối tượng | Thấy | Không thấy |
|---|---|---|
| Có `finance_analyst.payroll_detail` (Finance/Ban điều hành) | Toàn bộ: nguồn, NET, target năm, AOV, nút cấu hình (nếu có quyền cấu hình) | |
| Chỉ có `finance_analyst.payroll_revenue` (C&B, HR) | **Bản rút gọn**: TỔNG / TARGET / MỨC ĐẠT / KẾT LUẬN + tỷ lệ upsell | Nguồn doanh thu (bị lọc **ở server** — không lộ qua devtools), target năm (403), tải file (403), nút báo sai lệch |
| `payroll_revenue.config` | Nút "Cấu hình nguồn đơn", "Cấu hình target" | |
| `payroll_revenue.upsell_config` | Nút "Thiết lập công thức", "Đặt target" upsell | |

Lọc ở `FinanceProxyController` (Office). Quyết định "HR + C&B không có `payroll_detail`" chốt 16-10-2026.

## 8. Ví dụ một chi nhánh

Tháng 11, chi nhánh CN3, target 600.000.000đ, cấu hình mặc định:

| Nguồn | Tiền |
|---|---:|
| TẠI CHỖ | 210.000.000 |
| MANG VỀ | 150.000.000 |
| HOTLINE (+ ship) | 12.000.000 |
| GRAB (sau hoa hồng, ± điều chỉnh) | 140.000.000 |
| SHOPEEFOOD (sau hoa hồng, − phí MKT) | 35.000.000 |
| XANHSM | 20.000.000 |
| Nội bộ FBNV100 (không tính) | — |
| Điều chỉnh doanh thu | −1.500.000 |
| Vé xe | 3.000.000 |
| **TỔNG** | **568.500.000** |
| Mức đạt | 94,75% → **CHƯA ĐẠT** |

## 9. Rủi ro và lưu ý khi chốt tháng

1. **Đủ dữ liệu**: D05 và Grab mọi ngày trong tháng đã vào; không batch lỗi/pending.
2. **Điều chỉnh Grab** (bồi thường/hoàn tiền) đã nhập đủ; **phí marketing Shopee** tháng đã nhập.
3. **Map chi nhánh** đầy đủ (không có dòng "Chưa gán chi nhánh").
4. **Cấu hình nguồn** tháng đã lưu theo quyết định của quản lý — ❓ ai duyệt cấu hình này phải hỏi người phụ trách.
5. Sau khi lương đã chốt, **không** chạy backfill/re-import ảnh hưởng tháng đó (tiền lệ: tháng 06/2026 bị khoá trong lệnh backfill).
6. Mọi thay đổi số liệu sau chốt nên đi qua **Ghi nhận doanh thu** có ghi chú + ảnh chứng từ, không sửa dữ liệu gốc.
