# 02 — Bản đồ module Tài chính

## Mục lục

1. [Module nằm ở đâu trong hệ sinh thái](#1-module-nằm-ở-đâu-trong-hệ-sinh-thái)
2. [Các trang trên Office](#2-các-trang-trên-office)
3. [Ai dùng module](#3-ai-dùng-module)
4. [Dòng chảy dữ liệu tổng thể](#4-dòng-chảy-dữ-liệu-tổng-thể)
5. [Hai bảng dữ liệu cốt lõi](#5-hai-bảng-dữ-liệu-cốt-lõi)
6. [Module phụ thuộc và phục vụ ai](#6-module-phụ-thuộc-và-phục-vụ-ai)

---

## 1. Module nằm ở đâu trong hệ sinh thái

```mermaid
flowchart TB
  U[Người dùng web / mobile] --> W[Office Website<br/>BongTraOffice-Website<br/>React + Laravel]
  W -->|"/finance-api/* → FinanceProxyController<br/>kiểm quyền RBAC, cache Redis"| F[Finance service<br/>BongTraOffice-Finance<br/>Laravel 12 + Postgres + Redis]
  N8N[n8n: email D05 hằng sáng] -->|X-N8N-Key| F
  GF[grab-fetcher 08:15] -->|X-N8N-Key| F
  F -->|webhook: chi nhánh, SPLH đổi, nhóm món mới| W
  W -->|S2S HMAC: SPLH, backup, đơn nhân viên| F
  L[Loyalty Java backend] -->|loyalty key: hoá đơn, chi nhánh| F
```

- **Finance không có giao diện riêng.** Mọi màn hình nằm trong Office (`BongTraOffice-Website/frontend/src/pages/Finance/`). Trình duyệt gọi `/finance-api/...` của Office; Office kiểm quyền rồi chuyển tiếp sang Finance.
- Production: `https://bo-api-finance.bongtra.vn` (VPS-2, cổng nội bộ 8020), Postgres riêng (`bongtra_finance`, cổng 5443).
- Repo: `github.com/BongTraFnB/BongTraOffice-Finance`.

## 2. Các trang trên Office

Menu "Tài chính" chia 3 nhóm. Nhóm 3 (Chuyển đổi đo lường) nằm ngoài phạm vi bộ tài liệu này.

### Nhóm "Tài chính – Phân tích bán hàng"

| Trang | Route | Dùng để | Chương |
|---|---|---|---|
| Tổng quan doanh số | `/finance/sales-analysis` | Bức tranh doanh thu theo kỳ: NET, Gross, 8 thẻ KPI so kỳ trước, xếp hạng chi nhánh, bảng chi tiết doanh thu theo chi nhánh (có dòng Tiền thực về ngân hàng), kênh đối tác, ghi nhận doanh thu, điều chỉnh Grab, phí marketing Shopee, chi tiết đơn hàng, drilldown hoá đơn | 04, 07, 08 |
| Doanh thu lập lương | `/finance/payroll-revenue` | Doanh thu làm căn cứ xét thưởng cửa hàng, target tháng/năm, tỷ lệ upsell | 05 |
| Báo cáo bán hàng | `/finance/sales-report` | KPI đơn/Gross/Giảm giá/NET, AOV offline/online, combo, top món, số ly bán được, mục tiêu nhóm sản phẩm | 08 |
| Lưu lượng khách hàng | `/finance/customer-traffic` | Đơn/ly/doanh thu theo giờ × ngày × kênh, heatmap, giờ cao/thấp điểm, so sánh chi nhánh | 08 |
| Dữ liệu hoá đơn bán hàng | `/finance/sales-data` | Xem dòng dữ liệu thô (ẩn thông tin khách), tab Đối soát doanh thu theo PTTT, kiểm tra lượt tích điểm | 07, 08 |

### Nhóm "Tài chính – Quản lý dữ liệu"

| Trang | Route | Dùng để | Chương |
|---|---|---|---|
| Import dữ liệu | `/finance/import` | Tải file D05/Grab/Shopee/XanhSM, theo dõi batch, xác nhận nhóm món mới, chạy tiếp, xoá batch, xuất dữ liệu theo nguồn | 03 |
| Chương trình khuyến mãi | `/finance/programs` | Chương trình (mã cố định), Chiến dịch mã tự sinh, Kiểm tra chênh lệch | 06 |
| Cấu hình dữ liệu báo cáo | `/finance/config` | Kênh bán, PTTT, nhóm sản phẩm, map chi nhánh, cửa hàng trên app, thuế suất VAT, thứ tự chi nhánh, mục tiêu | 10 |
| Quản lý ưu đãi nội bộ | `/finance/internal-perks` | Chính sách nhân viên được uống/ăn, lịch sử đơn | 09 |

## 3. Ai dùng module

| Vai trò | Thường làm gì | Quyền tiêu biểu |
|---|---|---|
| Kế toán / Finance analyst | Import file, xác nhận nhóm món, đối soát, điều chỉnh, báo cáo tháng | `finance_analyst.*`, `finance.view_all` |
| Ban điều hành | Xem tổng quan, báo cáo, lưu lượng | xem các trang phân tích |
| Marketing / CRM | Khai báo chương trình, import mã chiến dịch | `finance_analyst.programs` |
| C&B | Xem bản **rút gọn** Doanh thu lập lương (TỔNG / TARGET / MỨC ĐẠT / KẾT LUẬN) | `finance_analyst.payroll_revenue` (không có `payroll_detail`) |
| Quản lý cửa hàng (SM) | Xem số của chi nhánh mình, báo cáo tiền nộp | phạm vi chi nhánh làm việc/quản lý |
| Thu ngân | Lập đơn nhân viên uống / ưu đãi nội bộ (qua Office) | gate ở Office (đang trong ca) |

Chi tiết RBAC ở chương 11.

## 4. Dòng chảy dữ liệu tổng thể

```mermaid
flowchart LR
  subgraph Nguồn
    D[D05 FABI<br/>tay hoặc n8n]
    G[File Grab<br/>tay hoặc grab-fetcher]
    S[File Shopee/XanhSM<br/>tuỳ chọn]
    E[Đơn nhân viên / ưu đãi nội bộ<br/>từ Office]
  end
  D & G & S --> B[import_batches]
  B --> J[ProcessSalesFileJob<br/>parser → làm sạch → chống trùng]
  J --> SI[(sales_items<br/>TIỀN)]
  E --> SI
  J --> DS[(dish_sales<br/>SỐ LY)]
  J --> LK[Nối đơn app ↔ FABI]
  SI --> R1[Tổng quan doanh số]
  SI --> R2[Doanh thu lập lương]
  SI --> R3[Báo cáo bán hàng / Lưu lượng]
  SI --> R4[Khuyến mãi / Kiểm tra voucher]
  SI --> R5[Đối soát theo PTTT]
  SI --> SP[SPLH ở Office]
  DS --> R3
  DS --> M[Đo lường - ngoài phạm vi]
  CFG[Cấu hình: kênh, PTTT, nhóm món,<br/>chi nhánh, VAT, chương trình] -.-> J
  ADJ[Điều chỉnh: ghi nhận doanh thu,<br/>điều chỉnh Grab, phí Shopee, sửa đơn] -.-> R1 & R2
```

## 5. Hai bảng dữ liệu cốt lõi

| | `sales_items` | `dish_sales` |
|---|---|---|
| Vai trò | **Bảng sự thật về tiền** | **Bảng sự thật về số lượng món** |
| Mỗi dòng | 1 món trong 1 hoá đơn (D05) hoặc 1 đơn/món từ file app | 1 món đã chuẩn hoá chi nhánh, độ ngọt |
| Dùng cho | Gross, Giảm giá, VAT, NET, hoa hồng, đơn nội bộ, khuyến mãi, đối soát | Số ly bán, Đo lường, upsell (một phần) |
| Tuyệt đối không | Đếm số ly khi có dòng copy app | Cộng tiền |

Các cột quan trọng của `sales_items`: `order_code`, `order_date`, `order_datetime`, `branch_code`, `channel`, `platform_channel` (grab/shopee/xanhsm hoặc rỗng = offline), `source_code`, `payment_method`, `product_code`, `quantity`, `gross_revenue`, `discount_value`, `vat`, `net_revenue`, `commission_fee`, `marketing_fee`, `support_fee` (vé xe), `shipping_fee`, `is_internal`, `is_dish_copy`, `linked_order_code`, `platform_order_ref`, `voucher_list`, `program_name`, `import_batch`, `order_source` (import / employee_drink_form / internal_perk), `customer_name`, `customer_phone` (thông tin cá nhân — không bao giờ trả ra API mới bằng `select *`).

## 6. Module phụ thuộc và phục vụ ai

| Hướng | Đối tác | Nội dung | Nếu hỏng |
|---|---|---|---|
| Finance cần | Office | Danh sách chi nhánh (`/api/webhook/finance/branches`, cache 1 giờ) | Không map được chi nhánh |
| Finance cần | n8n | Đưa D05 mỗi sáng | Thiếu doanh thu offline + Shopee + XanhSM hôm qua |
| Finance cần | grab-fetcher | Đưa file Grab mỗi sáng | Thiếu tiền Grab hôm qua |
| Finance phục vụ | Office SPLH | Doanh thu cho SPLH; webhook báo đổi (debounce 30 giây) | SPLH "Chờ dữ liệu"; Office có rebuild 45 ngày lúc 03:15 làm lưới an toàn |
| Finance phục vụ | Office eVoucher | Office hỏi Finance mã voucher nào đã dùng (mỗi 15 phút) | eVoucher nhân viên không chuyển "đã dùng" |
| Finance phục vụ | Office ưu đãi nội bộ | Ghi đơn nhân viên vào `sales_items` | Đơn nội bộ không lên báo cáo/Đo lường |
| Finance phục vụ | Loyalty (Java) | Hoá đơn, dòng món, chi nhánh, kênh (`/api/loyalty/*`) | Tích điểm thành viên lỗi |
| Finance phục vụ | Office backup | `pg_dump` qua `/api/system/backup` | Không có bản sao lưu |
