# 12 — Lịch vận hành và checklist

> ⚠️ Code không quy định người làm và hạn chót. Lịch dưới đây suy ra từ chức năng hệ thống và lịch tự động; cần chốt với Kế toán trưởng / quản lý trực tiếp rồi ghi tên người phụ trách vào cột cuối.

## 1. Hằng ngày (buổi sáng, sau 08:30)

| # | Việc | Ở đâu | Dấu hiệu bất thường | Người |
|---|---|---|---|---|
| 1 | D05 hôm qua đã vào (n8n) | `/finance/import` | Không có batch D05 mới; batch `failed` | ❓ |
| 2 | Grab hôm qua đã vào (grab-fetcher 08:15) | `/finance/import`; Activity Logs module `grab_fetcher` | Log lỗi đăng nhập/tải file | ❓ |
| 3 | Không batch `pending_groups` | `/finance/import` | Có món mới chưa xếp nhóm | ❓ |
| 4 | Cột "Bỏ qua" bình thường | `/finance/import` | Bỏ qua gần bằng tổng dòng → nghi trùng file | ❓ |
| 5 | Doanh thu hôm qua theo chi nhánh × kênh không có ô 0 bất thường | `/finance/sales-analysis` | Chi nhánh/kênh = 0 trong khi cửa hàng mở | ❓ |
| 6 | SPLH hôm qua không "Chờ dữ liệu" | Office SPLH | Webhook lỗi / thiếu D05 | ❓ |

## 2. Hằng tuần

| # | Việc |
|---|---|
| 1 | Đối soát tiền theo PTTT các ngày trong tuần, đánh dấu đúng/sai, ghi lý do |
| 2 | Xử lý hàng đợi **Báo cáo sai lệch** (resolve / dismiss) |
| 3 | Nối tay các đơn Grab/XanhSM chưa liên kết (nếu cần cho báo cáo món) |
| 4 | Kiểm tab **Kiểm tra lượt tích điểm** với ngưỡng thống nhất |
| 5 | Xem mã khuyến mãi lạ bị gom vào "CHƯƠNG TRÌNH KHUYẾN MÃI" |

## 3. Hằng tháng (chốt tháng)

| # | Việc | Chương |
|---|---|---|
| 1 | Đủ D05 + Grab cho mọi ngày; không batch lỗi/pending; không dòng "Chưa gán chi nhánh" | 03 |
| 2 | Nhập điều chỉnh Grab theo sao kê; nhập phí marketing Shopee | 07 |
| 3 | Đối chiếu tổng tháng với BCBH/pivot kế toán; ghi các chênh lệch có chủ đích | 04 |
| 4 | Kiểm tra chênh lệch voucher; chạy `promotions:unconfigured`; bổ sung luật | 06 |
| 5 | Lưu **cấu hình nguồn đơn** lập lương của tháng theo quyết định quản lý | 05 |
| 6 | Kiểm target tháng đã nhập; công thức upsell tháng (nếu khác mặc định) | 05 |
| 7 | Bàn giao số Doanh thu lập lương cho C&B; ghi mốc chốt | 05 |
| 8 | Sau mốc chốt: không re-import/backfill tháng đó; điều chỉnh qua Ghi nhận doanh thu có chứng từ | 07 |
| 9 | Nhập target tháng sau | 05 |
| 10 | Kiểm `vat_rates` nếu có thay đổi chính sách thuế từ tháng sau | 10 |

## 4. Theo sự kiện

| Sự kiện | Checklist |
|---|---|
| **Mở chi nhánh mới** | Office tạo chi nhánh → Finance map D05 (`branch_name_mappings`) → map cửa hàng Grab/Shopee/XanhSM → thứ tự hiển thị → target → kiểm ngày đầu có doanh thu |
| **Ra chương trình khuyến mãi** | Phê duyệt → Program (mã cố định) hoặc Campaign + import đủ mã → khai luật → nếu là nội bộ: tick Nội bộ **trước** ngày chạy |
| **Ra menu / món mới** | Import danh mục hoặc duyệt pending groups → combo ở Lưu lượng khách → công thức upsell nếu tháng đã có công thức |
| **Đổi thuế suất VAT** | Thêm dòng `vat_rates` trước ngày hiệu lực, ghi căn cứ |
| **Đổi PTTT mới (ví điện tử mới)** | Map PTTT |
| **Grab đổi giao diện / mật khẩu** | Kiểm grab-fetcher, cập nhật `.env`/phiên đăng nhập (README grab-fetcher) |
| **FABI đổi mẫu export** | Thử import một file trên local trước; xem parser |
| **Sửa công thức tính tiền** | Chương 14 mục 4 |
