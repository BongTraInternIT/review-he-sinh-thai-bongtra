# 08 — Các trang báo cáo

> Mô tả từng trang: hiển thị gì, số lấy từ đâu, đọc thế nào cho đúng, bẫy hay gặp. Mọi trang dùng chung **bộ lọc** (kỳ: tuần / tháng / quý / năm / tuỳ chọn; chi nhánh — chọn nhiều để gộp; mặc định tháng hiện tại) qua `FinanceFilterContext`. Có widget AI "BongBot" ở góc.

## Mục lục

1. [Tổng quan doanh số](#1-tổng-quan-doanh-số-financesales-analysis)
2. [Báo cáo bán hàng](#2-báo-cáo-bán-hàng-financesales-report)
3. [Lưu lượng khách hàng](#3-lưu-lượng-khách-hàng-financecustomer-traffic)
4. [Dữ liệu hoá đơn bán hàng](#4-dữ-liệu-hoá-đơn-bán-hàng-financesales-data)
5. [AI Insight và trợ lý chat](#5-ai-insight-và-trợ-lý-chat)
6. [So kỳ trước, tăng trưởng](#6-so-kỳ-trước-tăng-trưởng)
7. [Tốc độ và cache](#7-tốc-độ-và-cache)

---

## 1. Tổng quan doanh số (`/finance/sales-analysis`)

Trang "nhà" của Finance.

| Khối | Nội dung | Nguồn code |
|---|---|---|
| Hero | Doanh thu NET và Gross của kỳ | `DashboardController::overview` → `SalesAnalyticsService::totals` |
| 8 thẻ KPI | Số đơn, Gross, Giảm giá, VAT, NET, hoa hồng app, đơn nội bộ, vé xe… có % so kỳ trước | `totals` + `FilterHelper::getGrowthComparisons` |
| Biểu đồ | Xu hướng theo ngày/tháng, so sánh chi nhánh | `trend`, `dailyTrend`, `branchDailyTrend` |
| Xếp hạng chi nhánh | Theo NET | `branchSummary` |
| **Chi tiết doanh thu theo chi nhánh** | Bảng các dòng: theo kênh, GIẢM GIÁ, VAT, HỖ TRỢ VÉ XE, ĐƠN NỘI BỘ, ĐIỀU CHỈNH DOANH THU, hoa hồng, quảng cáo, **TIỀN THỰC VỀ NGÂN HÀNG** (dòng cuối) | `BranchDetailBreakdownTable`, `PromotionController` |
| Ma trận nguồn đơn × khuyến mãi | Mỗi kênh: doanh thu gồm VAT, giảm giá theo từng chương trình | `PromotionController::index` |
| Kênh đối tác | Grab / Shopee / XanhSM: gross, giảm giá, hoa hồng, quảng cáo, tiền về | `platformReports`, `platformBranchBreakdown` |
| Thẻ ĐƠN NỘI BỘ | Gross + VAT nội bộ tách theo chương trình | |
| Drilldown hoá đơn | Bấm số → danh sách hoá đơn; xuất Excel (chạy nền, queue `exports`) | `invoiceDrilldown(Export)` |
| Nút thao tác | Ghi nhận doanh thu, Điều chỉnh Grab, Phí marketing Shopee, Chi tiết đơn hàng | chương 07 |
| Tỷ lệ upsell | Cũng hiện ở đây | chương 05 |

Đọc đúng: số "Tiền thực về ngân hàng" là ước tính theo quy tắc; số thật vẫn phải đối chiếu sao kê ngân hàng.

## 2. Báo cáo bán hàng (`/finance/sales-report`)

| Khối | Nội dung |
|---|---|
| Thẻ KPI | Đơn, Gross, Giảm giá, NET… so kỳ trước (`KpiCalculator`) — phải khớp Tổng quan |
| AOV | AOV offline vs online, theo nguồn × chi nhánh, loại outlier |
| Combo | Danh sách hoá đơn có combo (bung món con), xuất Excel |
| Top món | Podium, biểu đồ món, bảng món theo chi nhánh |
| **Thống kê số ly bán được** | Số ly theo nhóm, đếm theo **D05 cho mọi kênh** (`scopeChannelSourceForDishQuantity`) |
| Mục tiêu nhóm sản phẩm | Chỉ tiêu số lượng theo nhóm (chương 05 mục 6) |
| Loại trừ chương trình | Dropdown bỏ đơn của chương trình chọn (chỉ chương trình active, công khai, có mã) |

Bẫy: món bị **tắt** ở nhóm sản phẩm bị ẩn khỏi bảng sản phẩm, nhưng vẫn được cộng ở số ly/lưu lượng (đó là món thật đã ngừng bán).

## 3. Lưu lượng khách hàng (`/finance/customer-traffic`)

Mục đích: biết **giờ nào đông** để xếp ca, khuyến mãi giờ thấp điểm.

| Khối | Nội dung |
|---|---|
| Hàng thẻ | Đơn, ly nước, món ăn, NET, giờ cao/thấp điểm (tính trong 8–23h) |
| Biểu đồ theo giờ | Đơn theo giờ × kênh; hover hiện đơn/ly/món/NET theo nguồn |
| Heatmap ngày × giờ | Tô theo Số đơn / Ly nước / NET; bấm ô xem hoá đơn, xuất Excel |
| Heatmap theo ngày | Xem theo từng ngày |
| So sánh chi nhánh theo khung giờ | Preset Sáng / Trưa / Chiều / Tối / Cả ngày (06:00–23:59) |
| Bảng kênh | Tách Ly nước / Món ăn |
| **Cấu hình combo theo tháng** | Combo/set nào được tính, gồm bao nhiêu ly nước/món ăn (`traffic_combo_configs`, `traffic_combo_components`); copy từ tháng trước |

Quy tắc:
- Phân loại: nhóm MILK TEA, ICED TEA, FRUIT TEA, MACCHIATO, CỐT TRÀ = **Ly nước**; ĂN VẶT, BÁNH, TOPPING = **Món ăn**; còn lại (đường đá, quà tặng, KHÁC, combo chưa cấu hình…) không thuộc hai loại. Món theo mùa nhận diện tự động theo **tiền tố mã** (TS/TT/TTC/MAC/COT → ly nước; TP/ANVAT/BANH → món ăn).
- NET(Ly nước) + NET(Món ăn) = NET(Tất cả). Đơn app đã nối được chia theo dòng món FABI; phần không phân loại chia theo tỉ lệ NET (dự phòng: tỉ lệ số lượng).
- Combo bật: NET chia vào ly nước/món ăn theo tỉ trọng giá bán thành phần.
- ⚠️ NET ở trang này **nhỏ hơn** Tổng quan là bình thường: chỉ tính khung giờ đang lọc và chỉ sản phẩm thuộc ly nước/món ăn (set hoa, combo không cấu hình… bị loại).
- Dòng sàn không có chi nhánh → "Chưa gán chi nhánh".

## 4. Dữ liệu hoá đơn bán hàng (`/finance/sales-data`)

| Tab | Nội dung |
|---|---|
| Dữ liệu hoá đơn | Duyệt `sales_items` (ẩn tên/SĐT khách), lọc, mở chi tiết (xem nguồn tạo đơn: import / form nhân viên / ưu đãi nội bộ) |
| Đối soát doanh thu | Chương 07 mục 2 |
| **Kiểm tra lượt tích điểm** | Gom đơn theo **số điện thoại** khách ghi trên hoá đơn, cảnh báo SĐT có **nhiều hơn N đơn** trong khoảng thời gian chọn (kèm số chi nhánh, đơn đầu/cuối). Office đối chiếu SĐT với danh sách nhân viên → tách 2 bảng "Nhân viên — SĐT trùng nhân viên" và "Khách hàng". Mục đích: phát hiện tích điểm bất thường (VD nhân viên nhập SĐT của mình cho đơn khách vãng lai). Đây là **tín hiệu cần theo dõi, không phải kết luận sai phạm**. `SalesDataPointCheckService` |

⚠️ Tab tích điểm có hiển thị thông tin cá nhân khách → chỉ cấp cho người cần. Không chép dữ liệu này ra ngoài.

## 5. AI Insight và trợ lý chat

- `POST /ai/analyze` — nhận xét tự động về số liệu đang xem.
- `/ai/agent/*` — trợ lý hỏi đáp (BongBot), lưu phiên `agent_sessions`, có hành động thực thi (`execute-action`).
- Dùng Gemini (`GEMINI_API_KEY`, cấu hình `AGENT_*`), giới hạn tần suất `throttle:ai`.
- ⚠️ Câu trả lời AI chỉ là tham khảo; không dùng để chốt số. Lưu ý dữ liệu gửi ra dịch vụ bên ngoài.

## 6. So kỳ trước, tăng trưởng

`FilterHelper::getPreviousPeriodDates` / `calcGrowth`: tuần → tuần trước, tháng → tháng trước, quý → quý trước, năm → năm trước, tuỳ chọn → khoảng cùng độ dài liền trước. Kỳ trước = 0 và kỳ này > 0 → hiển thị +100%.

## 7. Tốc độ và cache

- Finance cache kết quả (TTL ~5 phút), lệnh `finance:warm-cache` mỗi 4 phút làm nóng dashboard tháng hiện tại toàn chuỗi.
- Office proxy cache Redis thêm một lớp (dashboard/report 5 phút, cấu hình 10 phút, chi nhánh 1 giờ), tự xoá khi có thao tác ghi qua proxy.
- Trình duyệt dùng `sessionStorage` (hiện dữ liệu cũ ngay rồi cập nhật).
- Hệ quả: vừa import xong mà chưa thấy số mới → đợi vài phút hoặc tải lại; nếu sau backfill bằng lệnh → `php artisan cache:clear` ở Finance.
