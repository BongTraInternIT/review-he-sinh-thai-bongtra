# 52 — Câu hỏi mở cần CEO / tech lead quyết định

> Ngày chốt dữ liệu: 08-12-2026. Câu hỏi đã gom từ mục "Đề xuất" và "OPEN_QUESTIONS" của từng hệ thống, bỏ trùng lặp, xếp theo mức khẩn. Cột "Đề xuất" là khuyến nghị của review, không phải quyết định.

## A. Cần quyết định trong tuần này

| # | Câu hỏi | Ai quyết | Đề xuất của review | Lỗi liên quan |
|---|---|---|---|---|
| A1 | Bản backup DB bongtra.vn đã công khai ít nhất từ khi lệnh backup chạy. Nếu access log cho thấy đã có người tải, có phải **thông báo sự cố dữ liệu cá nhân** theo NĐ 13/2023 không? Ai liên hệ hosting để lấy access log? | CEO | Có. Lấy log trước, rồi quyết định theo phạm vi dữ liệu | BUG-001 |
| A2 | **Có mở bán PreOrder đợt Giáng sinh trước khi sửa 3 lỗi P0 không?** Ai đã force-push `main` ngày 08-12 và với mục đích gì? Đợt này deploy theo nhánh nào? | CEO + Marketing + Tech lead | Không mở bán khi chưa sửa xong mục 1.1 ở [51](51-lo-trinh-khac-phuc.md) (~4 nn) | BUG-003…005, 018 |
| A3 | Ai đang giữ quyền cPanel (đổi docroot, xem log, đổi mật khẩu FTP/DB)? Dev hiện chỉ có FTP | CEO | Cấp quyền cPanel cho tech lead, hoặc chuyển 4 site sang VPS | BUG-001, 002, 014 |
| A4 | Ngày cụ thể để xoay secret (#157, đang hoãn) | Tech lead | Trong 7 ngày tới, làm theo cặp, có runbook | BUG-030 |
| A5 | Prod có đang đặt `OTP_FIXED_CODE` và `FILE_AUTH_ALLOW_EMPLOYEE_CODE=true` không? | Hùng kiểm, tech lead duyệt | Tắt cả hai | BUG-009, 006 |

## B. Chính sách nghiệp vụ

| # | Câu hỏi | Ai quyết | Đề xuất |
|---|---|---|---|
| B1 | **Bill huỷ/trả sau khi đã tích điểm**: có thu hồi điểm không? Có cho số dư âm không? Có trừ chi tiêu xét hạng không? Nguồn bill huỷ lấy từ đâu khi FABI không có API? | CEO + Kế toán | Thu hồi điểm, cho âm tạm thời; Finance phát hiện huỷ khi FABI xuất lại file |
| B2 | Khi FABI xuất lại file có đơn đã sửa/huỷ: giữ quy tắc "batch đầu thắng" hay thay thế theo ngày + chi nhánh? Ai duyệt? | Kế toán | Cho thay thế theo ngày + chi nhánh, có duyệt và audit |
| B3 | Giữ quy tắc "ai quét bill trước được điểm" khi pilot, hay chỉ cho tự quét khi có xác nhận tại quầy? | CEO | Chỉ cho tích qua quầy trong giai đoạn pilot |
| B4 | **Nhà cung cấp OTP** (SMS Brandname hay ZNS), ngân sách tin/ngày, ngày pilot 1 cửa hàng | CEO | Chọn trước khi mở app cho khách thật |
| B5 | Ai được chốt/mở lại kỳ đo lường: SM hay chỉ kế toán? Có dùng số liệu đo lường để thưởng/phạt khi chưa đóng các MEA P1 không? | CEO + Kế toán | Chỉ kế toán chốt; chưa dùng để thưởng/phạt |
| B6 | SM có được xem/sửa ca của chi nhánh khác không? | CEO + HR | Không, chỉ chi nhánh của mình |
| B7 | Phiếu đánh giá "manager" cho NV không có quản lý: giao HR hay bỏ? Có cần thông báo/nhắc deadline không, qua kênh nào? | HR | Giao HR; thông báo trong app Office |
| B8 | Office Admin có được gắn/gỡ đoàn viên và bổ nhiệm Chủ tịch qua API không (UI đang ẩn với Admin)? | Chủ tịch CĐ + HR | Không; chỉ HR/Chủ tịch |
| B9 | Thu ngân có cần thấy SĐT đầy đủ của khách không? Giữ SĐT trong `earn_requests` bao lâu? | CEO | Che một phần; giữ 12 tháng |
| B10 | Thời gian giữ dữ liệu ứng viên trên TuyenDung sau khi đã chuyển sang Office? Ai cung cấp nội dung đồng ý xử lý dữ liệu? | HR + pháp chế | 30 ngày rồi xoá CV và ẩn danh |
| B11 | Có đẩy đơn pre-order vào FABI/Finance để thống nhất doanh thu không? | Kế toán | Có, ít nhất bằng file import |
| B12 | Có chấp nhận gửi dữ liệu doanh thu ra Google Gemini (agent Finance) không? Cần điều khoản hoặc ẩn danh gì? | CEO | Chỉ gửi dữ liệu tổng hợp, không gửi dòng chi tiết |

## C. Kỹ thuật / tổ chức

| # | Câu hỏi | Ai quyết | Đề xuất |
|---|---|---|---|
| C1 | **Nâng GitHub lên Team** (~4 USD/người/tháng) để bật bảo vệ `main` và bắt buộc PR/CI? Nếu không nâng: ai được push `main`? | CEO | Nâng; trong lúc chờ, giới hạn 1–2 người push `main` |
| C2 | Chấp nhận CI chạy test bắt buộc trước khi deploy, đổi lại deploy chậm thêm vài phút? | Tech lead | Có |
| C3 | **K1: Loyalty tiếp tục Laravel hay chuyển Spring Boot?** BongTraBackend làm nền, đóng băng, hay đẩy lên GitHub? Ai review Java? | CEO + Tech lead | Giữ Laravel (đang chạy prod, có test và CI); ghi ADR; lưu BongTraBackend lên GitHub ở chế độ lưu trữ |
| C4 | RPO/RTO cho Office/Finance/Loyalty? Có thêm nơi lưu offsite thứ hai (S3/B2) và tách storage khỏi DB không? | CEO + Tech lead | RPO 8h, RTO 4h; thêm B2 |
| C5 | Có cho giữ dump prod và file kế toán trên laptop dev không? Nếu có: giữ bao lâu, ai được giữ, mã hoá thế nào? | CEO | Chỉ giữ dump ẩn danh; xoá dump thật sau 7 ngày |
| C6 | Có cần staging thật (VPS nhỏ + dữ liệu ẩn danh) thay cho tunnel trỏ vào máy dev? | Tech lead | Có, trong giai đoạn 90 ngày |
| C7 | Owner chính thức cho Marketing, Competency, Loyalty Website, FnB, PreOrder, TuyenDung? | CEO | Ghi vào [01](01-ban-do-he-sinh-thai.md) |
| C8 | Module accountant của FnB và module HR tuyển dụng cũ trong `/portal` còn ai dùng không? | CEO | Tắt nếu Finance/Office đã thay thế |
| C9 | PreOrder-Proposal: đóng hay tái dùng cho Tết/B2B? Nếu đóng thì tắt `traffic:pull` ở Marketing | Marketing | Đóng sau Tết, hoặc cập nhật nội dung |
| C10 | Có bỏ hẳn kênh tải APK của app Office sau khi đã lên CH Play không? | Tech lead | Có, sau 1 tháng chuyển tiếp |
| C11 | Merge hay đóng PR Union #15 và Competency #7? Ai review? | Tech lead | Merge sau khi review |
| C12 | Ai được tải dump DB Loyalty qua Office? Có cần 2 người duyệt và ghi log không? | CEO | Chỉ Admin, có log, có duyệt |
| C13 | Có cần quét virus tệp tải lên (ClamAV) trước khi mở rộng video/tài liệu không? | Tech lead | Có, khi mở upload cho nhiều người |
| C14 | Chuẩn hoá domain tuyển dụng: `careers.bongtra.vn` hay giữ `tuyendung.bongtra.vn`? | Marketing | Giữ `tuyendung`, sửa tài liệu |

## D. Đã có câu trả lời một phần (cần xác nhận lại)

- **K1 (Spring vs Laravel)**: trong thực tế đã chọn Laravel, nhưng `docs-bongtra/app-loyalty/11-cau-hoi-va-quyet-dinh.md` vẫn ghi "Mở" (BUG-132).
- **Tự quét bill**: đã quyết định ngày 28-10 là chấp nhận rủi ro. Cần xác nhận lại trước khi pilot (BUG-097).
- **`?api_key=` / `?token=`**: cố ý giữ lại để chờ 7 ngày log (#140). Cần đặt ngày tắt.
