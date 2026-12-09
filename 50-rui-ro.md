# 50 — Sổ rủi ro

> Ngày chốt dữ liệu: 08-12-2026 · Xác suất (XS) và Ảnh hưởng (AH) chấm thang 1–3 (1 Thấp · 2 Trung bình · 3 Cao). **Điểm = XS × AH** (cao nhất 9). Người chịu trách nhiệm là **đề xuất**; CEO/tech lead chốt ([52](52-cau-hoi-mo.md)).

## 1. Ma trận

| Điểm | Ý nghĩa | Hành động |
|---|---|---|
| 9 | Cực cao | Xử lý trong 48 giờ |
| 6 | Cao | Trong 30 ngày |
| 3–4 | Trung bình | Trong 60–90 ngày |
| 1–2 | Thấp | Theo dõi |

## 2. Sổ rủi ro

| ID | Rủi ro | XS | AH | Điểm | Lỗi liên quan | Biện pháp chính | Người chịu trách nhiệm (đề xuất) |
|---|---|---|---|---|---|---|---|
| R-01 | **Người ngoài đã/đang tải DB bongtra.vn** qua `/backups/*.sql.gz` (tên đoán được, đang trả 200) | 3 | 3 | **9** | BUG-001 | Chặn `/backups` ngay; chuyển backup ra ngoài docroot; xem access log; đổi mật khẩu/secret có trong DB; đánh giá nghĩa vụ báo cáo theo NĐ 13 | Hùng (kỹ thuật) + CEO (pháp lý) + người giữ cPanel |
| R-02 | Lộ secret/IP/SQL qua `laravel.log` công khai (từ 04-12, chưa vá) | 3 | 3 | **9** | BUG-002, 011, 025 | Upload `.htaccess` chặn `storage/` (giữ `storage/app/public`), xoá log, xoay secret liên quan | Hùng |
| R-03 | **Mở bán đợt Giáng sinh PreOrder khi 3 lỗi P0 chưa sửa**: lộ PII toàn bộ khách, mất đơn đã trả tiền | 3 | 3 | **9** | BUG-003…005, 016…024, 018 | Không mở bán khi chưa sửa PRE-01/02/03 + webhook; đóng băng `main` | Tech lead + Marketing (quyết định ngày bán) |
| R-04 | Chiếm tài khoản Loyalty bằng OTP cố định (nếu prod đang đặt biến) | 2 | 3 | 6 | BUG-009 | Kiểm `.env` prod ngay; chặn cứng ở production; chọn nhà cung cấp OTP | Hùng + CEO (ngân sách SMS) |
| R-05 | Lộ CV, hợp đồng, CSV đoàn viên qua `?employee_code=` (nếu cờ prod bật) | 2 | 3 | 6 | BUG-006, 053 | Đặt `FILE_AUTH_ALLOW_EMPLOYEE_CODE=false`, kiểm app cũ còn dùng | Hùng |
| R-06 | Token Drive lộ cho mọi NV → tải backup không mã hoá của mọi DB | 2 | 3 | 6 | BUG-007 | Thêm `permission:` cho `/api/settings`, cắt token khỏi response, ngắt/nối lại Drive | Hùng |
| R-07 | Số liệu doanh thu sai âm thầm → sai lương, sai điểm, sai đánh giá cửa hàng | 2 | 3 | 6 | BUG-045, 046, 047, 008, 043 | Sửa nuốt lỗi; job cảnh báo thiếu ngày; khoá quyền sửa; test cho parser | Hùng + Kế toán |
| R-08 | Mất dữ liệu khi VPS-1 hỏng (Drive đầy, MariaDB không backup an toàn) | 2 | 3 | 6 | BUG-029, 015, 031 | Dọn/nâng Drive hoặc thêm S3/B2; backup MariaDB ra ngoài; diễn tập restore | Tech lead |
| R-09 | Deploy hỏng prod do push `main` không test, không bảo vệ nhánh; migration lỗi không rollback được | 3 | 2 | 6 | BUG-061, 031, 032, 018 | CI test gate cho mọi repo; nâng GitHub Team hoặc giới hạn người push `main`; backup trước migrate | Tech lead |
| R-10 | Secret đã lộ vẫn còn hiệu lực (Gmail, DB, SePay, APP_KEY) | 2 | 3 | 6 | BUG-030 | Thực hiện #157 theo lịch cụ thể | Hùng |
| R-11 | **Bus factor ≈ 1**: một người nắm Loyalty, Union, #91, vận hành, phát hành mobile | 3 | 2 | 6 | BUG-060, 062 | Đưa `local-dev/` + runbook vào git; tài liệu bàn giao; người thứ hai review PR | CEO + Tech lead |
| R-12 | Đội tập trung việc mới (store, HMAC, Union) trong khi lỗi Critical cũ đứng yên 4 tuần | 3 | 2 | 6 | [32](32-doi-chieu-review-cu.md) | Dành cố định ~30% thời lượng cho backlog bảo mật; review lại mỗi 2 tuần | CEO + Tech lead |
| R-13 | Vi phạm NĐ 13/2023 (PII khách trong git/image, dump trên laptop, thiếu đồng ý/xuất dữ liệu) | 2 | 2 | 4 | BUG-052, 126, 124, 099, 039 | Xoá file hội viên khỏi repo + lịch sử; chính sách giữ dữ liệu dev; mã hoá trường nhạy cảm | CEO (pháp chế) + Hùng |
| R-14 | Danh sách NV ở Competency lệch Office → phiếu đánh giá thiếu/sai người | 3 | 2 | 6 | BUG-054…057 | Merge PR #7, kiểm log queue, sửa #4 | Người phụ trách Competency |
| R-15 | Lạm dụng điểm Loyalty (bill huỷ, chia nhỏ điều chỉnh, quét bill người khác) | 2 | 2 | 4 | BUG-049, 036, 037, 097 | Chốt chính sách huỷ/hoàn; trần điều chỉnh cộng dồn | CEO + Kế toán |
| R-16 | Không ai biết khi prod chết (không có giám sát) | 3 | 2 | 6 | BUG-127 | Uptime check ngoài + error tracking cho 4 hệ thống chính | Tech lead |
| R-17 | Grab đổi giao diện hoặc đòi OTP → dừng nhập dữ liệu Grab | 2 | 2 | 4 | BUG-131 | Cảnh báo thiếu ngày + bù ngày tự động | Hùng |
| R-18 | Hai hướng kiến trúc Loyalty (Laravel prod vs Spring prototype) → lãng phí, hai sổ điểm | 2 | 2 | 4 | BUG-060, 132 | Chốt K1 bằng ADR; đẩy BongTraBackend lên GitHub hoặc lưu trữ | CEO + Tech lead |
| R-19 | Mất commit chỉ có trên máy (CH Play build, BongTraBackend, local-dev) | 2 | 2 | 4 | BUG-087, 060, 062 | Push/backup ngay; bật Time Machine | Hùng |
| R-20 | Vận hành cPanel phụ thuộc FTP không mã hoá + người không có quyền cPanel | 2 | 2 | 4 | BUG-014, 063 | Chuyển FTPS; lấy lại quyền cPanel hoặc dời 4 site sang VPS Docker | CEO (tài khoản hosting) |
| R-21 | Store từ chối hoặc gỡ app (tài khoản review, quyền riêng tư) | 2 | 2 | 4 | — | Theo dõi duyệt Customer/Merchant; giữ tài khoản demo | Hùng |
| R-22 | Đánh giá cửa hàng sai do số liệu đo lường chưa tin cậy | 2 | 2 | 4 | BUG-028, 043, 044, 048 | Chưa dùng đo lường để thưởng/phạt cho tới khi đóng các MEA P1 | CEO + Kế toán |

## 3. Bản đồ nhiệt

```mermaid
quadrantChart
  title Rủi ro theo xác suất và ảnh hưởng
  x-axis Xác suất thấp --> Xác suất cao
  y-axis Ảnh hưởng thấp --> Ảnh hưởng cao
  quadrant-1 Xử lý ngay
  quadrant-2 Giảm ảnh hưởng
  quadrant-3 Theo dõi
  quadrant-4 Giảm xác suất
  R-01 backup DB công khai: [0.92, 0.95]
  R-02 log công khai: [0.88, 0.9]
  R-03 PreOrder P0: [0.85, 0.85]
  R-04 OTP cố định: [0.55, 0.88]
  R-05 employee_code: [0.5, 0.82]
  R-07 doanh thu sai: [0.5, 0.78]
  R-08 mất backup: [0.45, 0.92]
  R-09 deploy hỏng: [0.8, 0.6]
  R-11 bus factor: [0.85, 0.65]
  R-16 không giám sát: [0.8, 0.55]
  R-13 NĐ 13: [0.45, 0.6]
```

## 4. Rủi ro tổng hợp từ từng hệ thống

Mỗi file trong [10-he-thong/](10-he-thong/) có bảng rủi ro riêng. Sổ trên đã gộp và đánh số lại các rủi ro đó.
