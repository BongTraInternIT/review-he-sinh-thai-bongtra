# 51 — Lộ trình khắc phục 30/60/90 ngày

> Ngày chốt dữ liệu: 08-12-2026 · Ước lượng tính bằng **ngày-người** (nn), cho một dev đã quen codebase. Thời gian xác minh trên prod và thời gian chờ duyệt chưa tính vào. Mã lỗi xem [30](30-so-dang-ky-loi.md).
> Năng lực hiện tại: khoảng 1–2 dev chính. Tổng 90 ngày ≈ **75–95 nn**, tức là chiếm phần lớn năng lực. Vì vậy cần CEO chọn nhóm nào làm trước ([52](52-cau-hoi-mo.md)).

## Giai đoạn 0 — Khẩn cấp (48 giờ, ~3 nn)

| # | Việc | Lỗi | Công | Ai làm |
|---|---|---|---|---|
| 0.1 | Upload `.htaccess` chặn `backups/`, `storage/logs`, `storage/framework`, `storage/app` (vẫn cho `storage/app/public`), `prompts/`, `database/`, `routes/` trên bongtra.vn; kiểm bằng `curl -I` | BUG-001, 002 | 0,5 | Hùng (FTP) |
| 0.2 | Xin hosting xuất access log `/backups/*` và `/storage/logs/*` từ 10-11; đánh giá dữ liệu đã lộ; xoá các file backup và log hiện có | BUG-001, 002 | 0,5 + chờ hosting | Hùng + người giữ cPanel |
| 0.3 | Đổi mật khẩu DB `bongtrav_website`, tài khoản portal FnB, `LOG_ACCESS_APIKEY` và các secret xuất hiện trong log | BUG-001, 011, 025 | 0,5 | Hùng |
| 0.4 | Kiểm `.env` prod: `OTP_FIXED_CODE` (Customer), `FILE_AUTH_ALLOW_EMPLOYEE_CODE` (Office); tắt nếu đang bật | BUG-009, 006, 053 | 0,25 | Hùng |
| 0.5 | Thêm `permission:` cho `GET /api/settings`, bỏ token Drive khỏi response; ngắt rồi nối lại Drive | BUG-007 | 0,5 | Hùng |
| 0.6 | **Tạm hoãn mở bán PreOrder đợt Giáng sinh** cho tới khi xong 1.1; khoá push `main` PreOrder | BUG-003…005, 018 | quyết định | CEO + Marketing |
| 0.7 | Push commit CH Play; đẩy BongTraBackend và `local-dev/` lên repo private | BUG-087, 060, 062 | 0,25 | Hùng |

## Giai đoạn 1 — 30 ngày: chặn lỗ hổng và mất tiền (~30 nn)

| # | Việc | Lỗi | Công |
|---|---|---|---|
| 1.1 | PreOrder: sửa tra cứu (bắt buộc mã đơn + SĐT), bỏ `?delete=1` công khai, không xoá đơn hay giao dịch khi tiền về trễ, lọc `transferType`, webhook fail-closed, khoá admin/cron/PIN | BUG-003…005, 016, 017, 019…022 | 4 |
| 1.2 | FnB: khôi phục phân quyền accountant và `EnsureBranchAccess`; throttle `/portal/login`; bỏ log `$request->all()`; chuyển backup ra ngoài docroot; rebase nhánh Wondertea lên `main` | BUG-010…013 | 2 |
| 1.3 | Office: tắt hẳn `?employee_code=` (sau khi xác nhận app cũ), giới hạn `?token=`, kiểm quyền bản ghi ở `/storage/*`, sửa AUD-SEC-001 (quyền sửa doanh thu), AUD-SEC-004 (mã đăng nhập Admin) | BUG-006, 008, 026, 034, 053, 077 | 4 |
| 1.4 | Finance: không nuốt lỗi chunk (tính `failed_rows`, batch `failed`); bắt buộc `exp` cho JWT; kiểm quyền chức năng tại Finance cho import/xoá/VAT/sửa đơn | BUG-045, 079, 033 | 3 |
| 1.5 | Xoay secret (#157): Gmail, DB Office/Finance/Competency, APP_KEY Merchant, PreOrder DB + SePay | BUG-030 | 1,5 |
| 1.6 | Backup: dọn/nâng Google Drive hoặc thêm đích S3/B2; backup 4 DB MariaDB ra ngoài host; ghi RPO/RTO | BUG-029, 015 | 2 |
| 1.7 | CI test gate tối thiểu cho Office, Finance, Union, Competency (phpunit unit + `tsc`), chạy trước deploy; thêm `concurrency`; sửa test đang đỏ | BUG-061, 076, 091, 128 | 4 |
| 1.8 | Competency: merge PR #7, kiểm log queue, sửa #4 (SSO 500) và `save-draft` | BUG-054…057 | 2 |
| 1.9 | Marketing: chỉ cho đổi URL nguồn trong allowlist; chuyển `artisan serve` sang php-fpm | BUG-058, 059 | 1,5 |
| 1.10 | Loyalty: chốt chính sách bill huỷ; Finance ghi `cancelled_bills`; Customer thu hồi điểm | BUG-049, 089, 046 | 3 |
| 1.11 | Gỡ file hội viên FABI khỏi repo + image (viết lại lịch sử, rebuild image) | BUG-052 | 1 |
| 1.12 | Uptime check ngoài (4 domain chính) + kênh cảnh báo | BUG-127 | 0,5 |

## Giai đoạn 2 — 60 ngày: đúng nghiệp vụ, đúng số liệu (~25 nn)

| # | Việc | Lỗi | Công |
|---|---|---|---|
| 2.1 | Đo lường: phân quyền chốt kỳ (chỉ kế toán), tồn đầu kỳ, quy đổi đơn vị, race đổi kỳ; đưa MỚI-1…6 vào #168 | BUG-028, 043, 044, 048, 085 | 5 |
| 2.2 | Phân ca: kiểm phạm vi chi nhánh cho SM, sửa đăng ký ca xoá/trùng ca | BUG-041, 042 | 3 |
| 2.3 | Office Loyalty: idempotency key ổn định khi timeout, trần điều chỉnh cộng dồn; FinanceClient không retry request ghi | BUG-035, 036, 037 | 2 |
| 2.4 | Lương: transaction + audit + khoá kỳ khi sửa dòng lương | BUG-038 | 2 |
| 2.5 | Finance: chính sách đơn sửa/huỷ (thay thế theo ngày + chi nhánh), chuẩn hoá nhãn nguồn, sửa cast ngày lùi 1 ngày, grab-fetcher tự bù ngày thiếu + cảnh báo | BUG-046, 047, 090, 088, 131 | 4 |
| 2.6 | Deploy an toàn: backup trước migrate, migrate trước khi chuyển traffic, bỏ mount code từ host ở prod | BUG-031, 032 | 3 |
| 2.7 | Rate-limit theo IP thật (trusted proxy) cho Office/Merchant login | BUG-027, 102 | 1 |
| 2.8 | OTP thật (SMS Brandname/ZNS) + captcha + trần chi phí/ngày | BUG-009, 110 | 3 (+ hợp đồng nhà cung cấp) |
| 2.9 | Landing Loyalty đọc cấu hình hạng từ API; đồng bộ chính sách | BUG-050, 105 | 1 |
| 2.10 | TuyenDung: thống nhất giới hạn CV, purge PII sau 30 ngày, thêm đồng ý xử lý dữ liệu | BUG-133, 123, 124 | 1,5 |

## Giai đoạn 3 — 90 ngày: nền móng bền vững (~25–35 nn)

| # | Việc | Lỗi | Công |
|---|---|---|---|
| 3.1 | Vệ tinh tự kiểm quyền (truyền actor + quyền trong HMAC như Union); chuẩn hoá path ở proxy | BUG-033, 083 | 5 |
| 3.2 | Thay JWT tự viết bằng chuẩn (RS256 + JWKS hoặc token có `aud`/`exp` bắt buộc) | BUG-079 | 4 |
| 3.3 | MFA cho Admin/HR/Kế toán; mật khẩu tối thiểu 10–12 ký tự | BUG-040, 084 | 3 |
| 3.4 | Mã hoá CCCD/MST/STK; mã hoá file backup | BUG-039 | 3 |
| 3.5 | Dời 4 site cPanel sang VPS Docker (docroot `public/`, CI có test, backup chung) hoặc ít nhất FTPS + đổi docroot | BUG-002, 014, 066 | 5–8 |
| 3.6 | Error tracking tập trung + gom log | BUG-127 | 2 |
| 3.7 | Staging thật (VPS nhỏ + dữ liệu ẩn danh) thay tunnel máy dev | BUG-130 | 3 |
| 3.8 | Pipeline phát hành mobile (EAS workflows), ký mã OTA | BUG-129 | 2 |
| 3.9 | Nâng Laravel 9 (FnB) hoặc thay website; cập nhật Laravel Union (CVE) | BUG-111 | 2–5 |
| 3.10 | Chốt K1 (Spring vs Laravel) bằng ADR; cập nhật tài liệu lệch thực tế | BUG-132, 147, 165 | 1 |

## Dòng thời gian

```mermaid
gantt
  title Lộ trình khắc phục (bắt đầu 09-12-2026)
  dateFormat  YYYY-MM-DD
  axisFormat  %d-%m
  section Khẩn cấp
  Chặn backup/log bongtra.vn, kiểm env prod, token Drive :crit, g0, 2026-12-09, 2d
  section 30 ngày
  PreOrder + FnB P0/P1            :crit, g11, 2026-12-10, 6d
  Office + Finance P0/P1          :g13, 2026-12-11, 7d
  Xoay secret + backup offsite    :g15, 2026-12-16, 4d
  CI test gate + Competency + MKT :g17, 2026-12-18, 8d
  Loyalty bill huỷ + PII repo     :g110, 2026-12-28, 4d
  section 60 ngày
  Đo lường + phân ca              :g21, 2027-01-08, 8d
  Loyalty Office + lương + Finance:g23, 2027-01-16, 8d
  Deploy an toàn + OTP thật       :g26, 2027-01-26, 6d
  section 90 ngày
  Kiểm quyền vệ tinh + JWT chuẩn  :g31, 2027-02-05, 9d
  MFA + mã hoá + cPanel → VPS     :g33, 2027-02-16, 12d
  Giám sát + staging + mobile CI  :g36, 2027-02-28, 7d
```
