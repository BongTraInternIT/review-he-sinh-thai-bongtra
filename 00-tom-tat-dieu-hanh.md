# 00 — Tóm tắt điều hành

> Review hệ sinh thái Bông Trà · Dữ liệu chốt ngày 08-12-2026 · Đọc trong 10 phút · Chi tiết: [README](README.md)

## Ba điều cần biết ngay

1. **Có hai lỗ hổng đang lộ dữ liệu ra Internet ngay lúc này**, cả hai trên website bongtra.vn. Bản sao lưu toàn bộ database website tải được công khai (BUG-001, kiểm tra ngày 08-12: file của 07-12 và 08-12 đều mở được). Nhật ký hệ thống chứa thông tin kết nối DB và secret cũng tải được (BUG-002, phát hiện 04-12, đến nay chưa vá). **Cần chặn trong hôm nay.** Sau đó xem log truy cập để biết đã có ai tải chưa.
2. **PreOrder chuẩn bị bán đợt Giáng sinh nhưng 3 lỗi nghiêm trọng vẫn còn nguyên.** Người lạ xem được thông tin mọi khách, xoá được đơn đã trả tiền, và khách chuyển tiền trễ thì mất cả đơn lẫn tiền (BUG-003…005). Review 28-11 đã nêu cả 21 lỗi; số đã sửa là 0. Ngoài ra, nhánh `main` bị ghi đè sáng 08-12 (BUG-018). **Đề xuất: chưa mở bán cho tới khi sửa xong (khoảng 4 ngày công).**
3. **Lỗi nghiêm trọng của các review trước gần như chưa được xử lý.** Trong 133 mục của các review Office/Loyalty 22-10 → 25-11, chỉ 4 mục đã sửa hẳn. Bốn tuần qua đội dồn sức cho việc mới, gồm bảo mật kết nối giữa các hệ thống (#91, làm tốt), đưa app lên store và Công đoàn. Trong khi đó backlog bảo mật đứng yên.

## Sức khỏe từng hệ thống

| Hệ thống | Vai trò | Trạng thái | Điểm /5 | Đèn | Vấn đề lớn nhất |
|---|---|---|---|---|---|
| Office Website | Quản trị nội bộ + cổng vào mọi hệ thống | Prod | 3,0 | 🟠 | Tải file riêng tư chỉ cần mã NV (BUG-006); token Drive lộ cho mọi NV (BUG-007); người chỉ được xem lại sửa được doanh thu (BUG-008) |
| Finance | Doanh thu đa kênh, đo lường | Prod | 3,0 | 🟠 | Lỗi nhập bị nuốt → mất doanh thu âm thầm (BUG-045); đơn sửa/huỷ không cập nhật (BUG-046) |
| Marketing | Tư vấn, email marketing | Prod | 3,0 | 🟡 | Đổi URL nguồn làm lộ key (BUG-058); một backup làm treo cả API (BUG-059) |
| Competency | Đánh giá năng lực | Prod | 2,75 | 🟠 | Đồng bộ nhân viên hỏng (BUG-054); sửa được phiếu đã nộp (BUG-057) |
| Union (Công đoàn) | Công đoàn | Prod | 3,9 | 🟢 | Tải tệp đoàn viên bằng mã NV (BUG-053) |
| Loyalty Customer | App + API khách hàng | Prod, app chờ duyệt | 3,7 | 🟡 | Mã OTP cố định (BUG-009); chưa có OTP thật; bill huỷ không thu hồi điểm (BUG-049) |
| Loyalty Merchant | App thu ngân | Prod, app chờ duyệt | 3,8 | 🟢 | Giới hạn đăng nhập theo IP chặn chung mọi cửa hàng (BUG-027/102) |
| Loyalty Website | Landing + tra cứu điểm | Prod | 3,2 | 🟡 | Landing ghi hạng/tỉ lệ tích sai thực tế (BUG-050) |
| Backend Spring | Prototype Loyalty bằng Java | Chưa deploy, không có remote | 3,5 | ⚪ | Chưa chốt hướng đi; code chỉ nằm trên 1 máy (BUG-060) |
| FnB (bongtra.vn) | Website công ty + portal | Prod | **2,0** | 🔴 | **Backup + log công khai** (BUG-001/002); tắt phân quyền doanh thu (BUG-010) |
| PreOrder | Đặt trước set quà | Prod | **1,8** | 🔴 | **3 lỗi P0** (BUG-003…005) |
| Tuyển dụng | Nhận CV | Prod | 3,2 | 🟡 | Mất CV lớn mà không báo (BUG-133); chưa có đồng ý xử lý dữ liệu cá nhân (BUG-124) |
| Hạ tầng & CI/CD | — | — | 2,5 | 🟠 | Push `main` = deploy, không test; backup offsite đầy (BUG-029); không có giám sát |

🔴 nguy hiểm · 🟠 cần xử lý sớm · 🟡 ổn, còn lỗi · 🟢 tốt · ⚪ chưa vận hành

**Số lỗi:** 166, gồm **9 P0** · **52 P1** · **73 P2** · **32 P3** ([sổ lỗi](30-so-dang-ky-loi.md)).

## Top 10 rủi ro

| # | Rủi ro | Mức | Chi tiết |
|---|---|---|---|
| 1 | DB website bongtra.vn đã/đang bị tải qua đường dẫn backup công khai | Cực cao | R-01, BUG-001 |
| 2 | Secret, IP, SQL lộ qua log công khai của bongtra.vn | Cực cao | R-02, BUG-002 |
| 3 | Bán PreOrder Giáng sinh với lỗi lộ PII và mất tiền khách | Cực cao | R-03, BUG-003…005 |
| 4 | Chiếm tài khoản Loyalty bằng OTP cố định (nếu prod đang bật) | Cao | R-04, BUG-009 |
| 5 | Lộ CV, hợp đồng, danh sách đoàn viên qua `?employee_code=` (nếu prod đang bật) | Cao | R-05, BUG-006/053 |
| 6 | Token Google Drive (nơi chứa backup mọi DB) lộ cho mọi nhân viên | Cao | R-06, BUG-007 |
| 7 | Số liệu doanh thu sai âm thầm, kéo theo sai lương, điểm và đánh giá cửa hàng | Cao | R-07, BUG-045/046/008 |
| 8 | Mất dữ liệu khi VPS-1 hỏng: Drive đầy, 4 DB MySQL không có backup an toàn | Cao | R-08, BUG-029/015 |
| 9 | Deploy hỏng prod: không test, không bảo vệ nhánh, migration không rollback được | Cao | R-09, BUG-061/031 |
| 10 | Phụ thuộc một người: Loyalty, Union, #91, vận hành, phát hành app | Cao | R-11 |

Toàn bộ 22 rủi ro: [50-rui-ro.md](50-rui-ro.md).

## Top 10 việc cần làm

| # | Việc | Khi nào | Công | Lỗi |
|---|---|---|---|---|
| 1 | Chặn `/backups`, `/storage/logs` trên bongtra.vn; lấy access log; xoá file; đổi mật khẩu/secret liên quan | **Hôm nay** | 1,5 nn | BUG-001, 002, 011 |
| 2 | Kiểm và tắt `OTP_FIXED_CODE`, `?employee_code=` trên prod; khoá `/api/settings` | 48 giờ | 0,75 nn | BUG-009, 006, 007 |
| 3 | Hoãn mở bán PreOrder; sửa 3 lỗi P0 + webhook + trang admin | Trước khi bán | 4 nn | BUG-003…005, 019…022 |
| 4 | FnB: khôi phục phân quyền doanh thu, chống dò mật khẩu, chuyển backup ra ngoài web | 2 tuần | 2 nn | BUG-010, 012 |
| 5 | Office/Finance: sửa quyền sửa doanh thu, nuốt lỗi nhập, mã đăng nhập Admin | 30 ngày | 5 nn | BUG-008, 045, 034 |
| 6 | Xoay toàn bộ secret đã lộ (#157) | 7 ngày | 1,5 nn | BUG-030 |
| 7 | Sửa backup offsite (Drive) + backup 4 DB MySQL; đặt RPO/RTO | 30 ngày | 2 nn | BUG-029, 015 |
| 8 | CI chạy test trước deploy cho Office/Finance/Union/Competency; nâng GitHub Team để bảo vệ `main` | 30 ngày | 4 nn | BUG-061 |
| 9 | Chốt chính sách bill huỷ và làm luồng thu hồi điểm | 30 ngày | 3 nn | BUG-049, 046 |
| 10 | Sửa đồng bộ nhân viên Competency (merge PR #7, sửa #4) | 30 ngày | 2 nn | BUG-054…056 |

Lộ trình 30/60/90 ngày: [51-lo-trinh-khac-phuc.md](51-lo-trinh-khac-phuc.md) (khoảng 75–95 ngày-người). Các quyết định cần CEO: [52-cau-hoi-mo.md](52-cau-hoi-mo.md), quan trọng nhất là A1–A5, B1, B4 và C1.

## Điểm sáng

- **Bảo mật kết nối giữa các hệ thống (S2S HMAC, #91)** làm chuẩn và đã chạy ở mọi chiều trên prod từ 03-12.
- **Union** và **Loyalty Customer/Merchant** có kiến trúc và chất lượng tốt nhất (3,7–3,9/5). Loyalty có CI chạy test trước deploy, nên là hình mẫu cho các repo khác.
- Ba app (Office, Loyalty Customer, Merchant) đã lên hoặc đang chờ duyệt trên Google Play. Office live từ 07-12.
- Bộ công cụ `local-dev` (nạp bản sao prod có làm sạch, chặn gửi mail/push ra ngoài) và hệ thống tài liệu tiếng Việt rất chi tiết.
