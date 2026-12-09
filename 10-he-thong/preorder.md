# PreOrder (preorder.bongtra.vn) + PreOrder-Proposal (proposal.bongtra.vn)

> Repo `BongTraPreOrder` · nhánh đang xem `feat/preorder-the-wondertea-land` (HEAD `e555488` = `origin/main`, 15 file view sửa chưa commit + 5 mục untracked) · đối chiếu `origin/dev` `56a3950`, `origin/staging` `11b7853` · ngày chốt 08-12-2026
> Repo `BongTraPreOrder-Proposal` · nhánh `main` `a9d4dcc` (24-09-2026) · không có thay đổi chưa commit (trừ `.DS_Store`)
> Nền: báo cáo cũ `review-preorder-28-11-2026/BAO_CAO.md` (mã PO-xx). Báo cáo này xác minh lại trạng thái các lỗi đó trên code 08-12 và bổ sung phát hiện mới.

## 1. Tổng quan

| Mục | BongTraPreOrder | BongTraPreOrder-Proposal |
|---|---|---|
| Mục đích | Site đặt trước set quà theo mùa (SET Hoa Trà 20/10, 8/3, đợt mới "The Wondertea Land" Giáng sinh 25-12-2026) | Landing page B2B "Quà 20/10 cho doanh nghiệp" + form "Nhận tư vấn báo giá" |
| Người dùng | Khách lẻ, khách doanh nghiệp; nhân viên (trang đặt nội bộ có PIN); Back Office qua BongTraFnB | Khách doanh nghiệp; Marketing (nhận lead) |
| Trạng thái | **Prod đang chạy** bản `e555488` (tiêu đề trang live vẫn là đợt 20/10 "Bloom in your own time" — kiểm bằng `curl https://preorder.bongtra.vn/` 08-12). Đợt Giáng sinh đang làm dở | **Prod còn sống nhưng nội dung đã hết hạn**: `https://proposal.bongtra.vn/` vẫn hiện "Quà 20/10 Cho Doanh Nghiệp"; commit cuối 24-09-2026 |
| Host | cPanel, LiteSpeed, IP chung với bongtra.vn (`dig`), docroot = `public/` (HEAD `/composer.json` → 404) | cPanel, cùng IP |
| DB | MySQL `bongtrav_preorder` (FnB đọc qua connection `legacy`) | MySQL riêng (`quote_requests`, `page_visits`) |

**Kết luận Proposal:** vẫn đang được dùng ở mức tích hợp (Marketing kéo traffic mỗi 30 phút — `BongTraOffice-Marketing/backend/routes/console.php:16`; nguồn lead `preorder_proposal` nhãn "Landing page Pre-order 20/10" — `.../Consultation/Enums/ConsultationSource.php:7,13`), nhưng **nội dung là chiến dịch đã kết thúc**. Cần CEO/Marketing quyết: đóng (redirect + tắt pull trên Marketing) hoặc tái dùng cho đợt Tết/B2B. Số lead thực tế theo tháng: chưa xác minh (không truy cập được DB Marketing local bằng thông tin trong `.env`).

## 2. Stack & cấu trúc code

| | PreOrder | Proposal |
|---|---|---|
| Stack | Laravel 12, PHP 8.2, Blade + Vite + JS thuần, SePay QR | Laravel 12, Blade, Turnstile |
| Quy mô | 158 file / 16.4k LOC (php 141, js 17); 53 commit | 75 file / 4.2k LOC; 12 commit |
| Test | **0** (không có thư mục `tests/`) | 15 test, **1 fail** (`QuoteSubmissionTest` lệch nội dung view) — đã chạy `php artisan test` (sqlite :memory:) |

| Thư mục/File PreOrder | Ghi chú |
|---|---|
| `app/Http/Controllers/CheckoutController.php` (1.630 dòng) | Tạo đơn, tính KM/ship, geocode, mã đơn, SePay, webhook, huỷ, resend, manual-recover |
| `app/Http/Controllers/MBBank_CheckoutController.php` (973) | Code chết, không route nào dùng |
| `ConfigController.php` (648) | API cấu hình đợt bán cho FnB admin |
| `CartController.php` (431) | Giỏ hàng + tính tổng (bản sao logic giá thứ 2) |
| `app/Services/*` | `OrderConfigService`, `OrderPaymentService`, `StockService`, `DistanceApi` |
| `app/Jobs/PurgeExpiredOrders.php`, `Console/Commands/PurgeExpiredOrders.php` | Hết hạn + xoá cứng đơn |
| `public/distance/*.php` | Script PHP chạy thẳng trong webroot (proxy geocode/OSRM) |
| `database/migrations` | 22 file, **thiếu migration gốc** cho `orders/carts/users/sessions` |

## 3. Danh sách tính năng

| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| Landing + form đặt (nhận tại cửa hàng/giao) | Đã có | Khách | `routes/web.php:20,38` |
| Giỏ hàng server-side, mã tạm BTxxxxxx | Đã có | Khách | `routes/web.php:52-57`, commit `f2b231d` |
| Tính KM theo mốc, phí ship theo km | Đã có (3 bản logic lệch nhau — PO-11) | Khách | `CheckoutController.php:721-958`, `CartController.php` |
| Giữ kho (`lockForUpdate`), hoàn kho idempotent | Đã có, làm tốt | Hệ thống | `app/Services/StockService.php`, BAO_CAO §5 |
| Thanh toán QR SePay + webhook xác nhận | Đã có (lỗi P0/P1 bên dưới) | Khách | `routes/api.php:8`, `CheckoutController.php:574-666` |
| Mail xác nhận đã thanh toán | Đã có | Khách | `app/Mail/OrderPaidMail.php` |
| Tra cứu đơn bằng email/SĐT | Đã có (**lộ toàn bộ đơn** — PO-01) | Khách | `SearchController.php:31-38` |
| Đặt nội bộ có PIN (thêm bánh, đặt khi hết hàng) | Đã có | Nhân viên | `routes/web.php:43-46` |
| Giữ đơn (is_held) / gửi lại mail / xác nhận tay | Đã có, gọi từ FnB admin | Back Office | `BongTraFnB/app/Http/Controllers/Admin/PreOrder2010Controller.php:890,1001` |
| Cron hết hạn/xoá đơn | Đã có, gọi qua URL công khai | Hệ thống | `routes/web.php:71-73` |
| Ghi lượt truy cập sang bongtra.vn | Đã có | Marketing | `Client/ClientController.php:20-27` |
| Đẩy đơn sang FABI/POS | **Không có** — cửa hàng tự lên đơn nguồn "PRE ORDER" trên POS | — | BAO_CAO §2; grep không thấy client FABI |
| Đợt Giáng sinh "The Wondertea Land" | Dở dang: theme ở `origin/dev`, copy ở working tree chưa commit, prod chưa có | Khách | `git diff --stat`, mục 10 |
| Proposal: form báo giá B2B → Marketing (push + pull), thống kê traffic | Đã có, nội dung hết hạn | Marketing | `BongTraPreOrder-Proposal/routes/api.php`, `app/Services/MarketingClient.php` |

## 4. API & tích hợp

```mermaid
flowchart LR
  K[Khách] -->|/order, /cart/*, POST /orders| PO[PreOrder]
  PO -->|QR qr.sepay.vn| K
  SP[SePay] -->|POST /api/sepay/webhook token| PO
  PO -->|POST bongtra.vn/api/log-preorder-connection secret trong body, TLS tắt verify| FNB[BongTraFnB]
  FNB -->|DB connection legacy đọc/ghi orders| DB[(bongtrav_preorder)]
  FNB -->|X-Admin-Token: resend-paid, manual-recover, /api/config| PO
  PO --> OSM[nominatim + OSRM]
  CRON[cron cPanel] -->|GET /crons/execute-jobs không auth| PO
  PR[Proposal] -->|POST /api/inbound/consultations X-Client-Key| MK[Marketing]
  MK -->|GET /api/traffic-stats, /api/quote-requests X-Marketing-Pull-Key| PR
```

| Hướng | Endpoint | Xác thực | Nhận xét |
|---|---|---|---|
| SePay → PO | `POST /api/sepay/webhook` | token header/query, fail-open khi thiếu cấu hình, so `!==` | PO-09 |
| FnB → PO | `/api/config` (GET/POST), `/api/config/upload-image`, `/orders/{code}/resend-paid`, `/sepay/manual-recover/{code}` | `X-Admin-Token`; `isAdminRequest()` dùng `env()` và **thiếu token thì cho qua** | PO-06; resend/manual-recover đã fail-closed |
| PO → FnB | `POST https://bongtra.vn/api/log-preorder-connection` | `secret` trong body, `Http::withoutVerifying()`, timeout 5s, gọi đồng bộ mỗi lần mở trang chủ | PRE-24, PRE-25 |
| FnB ↔ DB PO | `DB::connection('legacy')` | DB trực tiếp | Hai hệ thống cùng ghi một DB, không có hợp đồng API |
| Proposal ↔ Marketing | push `X-Client-Key`, pull `X-Marketing-Pull-Key` (fail-closed, `hash_equals`) | Tốt | Pull `/api/quote-requests` đánh dấu synced ngay khi đọc (PRE-30) |
| S2S HMAC (#91) | — | **Chưa áp dụng** cho PreOrder/Proposal | Chỉ Office↔TuyenDung đã có HMAC |

## 5. DB / schema chính

- Bảng: `orders` (mã `<CH><4 số id>X<số tiền>`), `carts`, `users` (form tạm, xoá sau thanh toán), `user_delete_logs`, `stocks`, `order_settings` (cấu hình theo `campaign`), `sepay_transactions`, `api_services`, `connections`, `personal_access_tokens`, `cache`.
- 22 migration nhưng **không có migration tạo `orders`, `carts`, `users`, `sessions`** → không dựng được DB sạch (PO-16). `users.tax_number INT` làm mất số 0 đầu MST.
- Xoá cứng đơn + giao dịch: lệnh artisan xoá cả `sepay_transactions` (`app/Console/Commands/PurgeExpiredOrders.php:37-38`).
- Proposal: migration đầy đủ (`quote_requests` có `marketing_synced_at`, `marketing_sync_attempts`).

## 6. Lỗi đã biết

Trạng thái xác minh 08-12: server code **không đổi** từ `e555488` (`git diff --stat main origin/dev -- app routes config database` rỗng) ⇒ toàn bộ PO-xx vẫn **Mở**. Repo không có issue GitHub nào (`gh issue list` rỗng); có file ghi chép untracked `BUGS-don-da-thanh-toan-bi-xoa.md` (01-12, "chưa sửa").

| ID | Mô tả | Mức | Bằng chứng | Issue GH | Trạng thái |
|---|---|---|---|---|---|
| PRE-01 (PO-01) | Tra cứu `query=a` → `phone LIKE '%%'` trả **toàn bộ đơn** kèm PII | P0 | `app/Http/Controllers/SearchController.php:31-38` | — | Mở |
| PRE-02 (PO-02) | `POST /orders/cancel/{code}?delete=1` xoá cả đơn **đã thanh toán**, không kiểm chủ đơn, không ghi log | P0 | `CheckoutController.php:537-571`; JS luôn gửi `delete=1` (theo `BUGS-don-da-thanh-toan-bi-xoa.md`) | — | Mở |
| PRE-03 (PO-03) | Tiền về sau `expires_at` bị bỏ qua; cron xoá đơn, lệnh artisan xoá cả giao dịch | P0 | `CheckoutController.php:651-654`; `Console/Commands/PurgeExpiredOrders.php:37-38` | — | Mở |
| PRE-04 (PO-04) | Không lọc `transferType`, tiền chuyển ra có mã đơn cũng ghi paid | P1 | `CheckoutController.php:605-657` (không có kiểm `transferType`) | — | Mở |
| PRE-05 (PO-05) | `POST /order/check-email` trả hồ sơ khách cho phiên lạ | P1 | `app/Http/Controllers/UserController.php:14-29` | — | Mở |
| PRE-06 (PO-06) | Khoá admin fail-open: `env()` + thiếu token `return true`; nhận token qua query | P1 | `ConfigController.php:638-647` | — | Mở |
| PRE-07 (PO-07) | `/admin/orders/resend-paid-mails` và `/crons/execute-jobs` không auth | P1 | `routes/web.php:71-79`; `ResendPaidMailController.php:16-25` | — | Mở |
| PRE-08 (PO-08) | PIN nội bộ không throttle | P1 | `InternalAccessController.php:21-36`, `routes/web.php:44` | — | Mở |
| PRE-09 (PO-09) | Webhook SePay fail-open, so `!==`, token qua query, log 4 ký tự cuối token | P1 | `CheckoutController.php:577-596` | — | Mở |
| PRE-10 (PO-10) | Giỏ >10 phút bị xoá lúc thanh toán (theo `created_at`) | P2 | `CheckoutController.php:1165-1167` | — | Mở |
| PRE-11 (PO-11) | 3 bản tính KM/ship cho 3 kết quả | P2 | `CartController.php`, `CheckoutController.php:721-958`, JS | — | Mở |
| PRE-12 (PO-12) | Không kiểm ngày/khung giờ nhận, hết đợt vẫn đặt được | P2 | BAO_CAO PO-12 | — | Mở |
| PRE-13 (PO-13) | Tên món tuỳ ý vào `items_text` | P3 | BAO_CAO PO-13 | — | Mở |
| PRE-14 (PO-14) | Khách tự gửi toạ độ cửa hàng → tự hạ phí ship | P2 | `LocationController.php` `distance`, BAO_CAO PO-14 | — | Mở |
| PRE-15 (PO-15) | Mã đơn trùng sau 10.000 id; lỗi 500 trả nguyên `getMessage()` (lộ SQL) | P2 | `CheckoutController.php:478,1121` | — | Mở |
| PRE-16 (PO-16) | Không có migration gốc; `tax_number INT` | P2 | `database/migrations/` (22 file) | — | Mở |
| PRE-17 (PO-17) | Chuyển thiếu tiền: đơn pending rồi bị xoá, không báo ai | P2 | `CheckoutController.php:652-653` | — | Mở |
| PRE-18 (PO-18) | `public/distance/api.php` = proxy geocode/OSRM mở, **xác nhận prod trả 200** | P3→P2 | `curl -I https://preorder.bongtra.vn/distance/api.php` → 200 | — | Mở |
| PRE-19 (PO-19) | Log email khách mọi bước; `user_delete_logs` giữ PII; email cá nhân ghi cứng trong code | P3 | `ResendPaidMailController.php:22` | — | Mở |
| PRE-20 (PO-20) | Code chết `MBBank_CheckoutController` 973 dòng, `StockService::commit()` rỗng | P3 | `app/Http/Controllers/MBBank_CheckoutController.php` | — | Mở |
| PRE-21 (mới) | `main` bị **force-push** 09:33 08-12 từ `4b40a84` (merge PR #2 dev→main) về `e555488`; CI deploy chạy 2 lần trong 2 phút → prod quay lại bản cũ; `dev` và `main` phân kỳ (dev thiếu `e555488`, main thiếu 3 commit Giáng sinh) | P1 | `gh api repos/BongTraFnB/BongTraPreOrder/activity` (force_push 4b40a84→e555488); `gh run list` (2 run 09:31, 09:33); `git log main..origin/dev` | PR #2 | Mở |
| PRE-22 (mới) | Không có branch protection trên `main` (push trực tiếp/force-push được, deploy tự động ra prod) | P1 | `gh api .../branches/main/protection` → 404 | — | GIẢ THUYẾT (404 có thể do thiếu quyền) |
| PRE-23 (mới) | Đợt Giáng sinh làm trên working tree: 15 view sửa chưa commit, ảnh/`public/uploads/` untracked, `.env.bak-20261201091237` **không bị .gitignore** (rủi ro commit lộ secret) | P2 | `git status --short`; `git check-ignore` → not ignored | — | Mở |
| PRE-24 (mới) | PO gửi `secret` (LOG_ACCESS_APIKEY) trong body sang FnB; FnB `Log::info(..., $request->all())` ghi secret vào `laravel.log` — file log bongtra.vn từng bị lộ công khai (04-12) | P1 | `BongTraPreOrder/app/Http/Controllers/Client/ClientController.php:20-27`; `BongTraFnB/routes/api.php:36-41` (cả `origin/main`) | — | Mở |
| PRE-25 (mới) | Gọi đồng bộ sang bongtra.vn mỗi lần vào trang chủ, `withoutVerifying()` (tắt TLS), timeout 5s → bongtra.vn chậm/sập kéo trang bán chậm 5s | P2 | `ClientController.php:20-22` | — | Mở |
| PRE-26 (mới) | FnB ghi cứng `path='THE-WONDERTEA-LAND-25-12-2026'` (working tree) / `'SETHOATRA-20-10-2026'` (`origin/main`), bỏ qua `path` PO gửi → số truy cập theo đợt sai khi đổi đợt | P3 | `BongTraFnB/routes/api.php:53` | — | Mở |
| PRE-27 (mới) | `.env` từng commit trong lịch sử (commit `74e58ce`, gỡ ở `28b78f9`): chứa khoá DB_PASSWORD, MAIL_PASSWORD, SEPAY_WEBHOOK_TOKEN, LEGACY_DB_PASSWORD (giá trị ***) | P1 | `git log --all -- .env` | — | Mở (cần xác nhận đã xoay vòng) |
| PRE-28 (mới) | `public/error_log` đang được track trong git | P3 | `git ls-files public/error_log` | — | Mở |
| PRE-29 (mới, Proposal) | Test `QuoteSubmissionTest::quote page shows packages and sweetalert for flash` fail | P3 | `php artisan test` trong `BongTraPreOrder-Proposal` → 1 failed/14 passed | — | Mở |
| PRE-30 (mới, Proposal) | `GET /api/quote-requests` đánh dấu `marketing_synced_at` ngay khi trả về; nếu phía Marketing lỗi giữa chừng thì lead bị coi là đã đồng bộ | P3 | `BongTraPreOrder-Proposal/app/Http/Controllers/Api/QuoteRequestSyncController.php` | — | Mở |
| PRE-31 (mới, Proposal) | Trang prod vẫn chạy chiến dịch 20/10 đã kết thúc | P3 | `curl https://proposal.bongtra.vn/` title "Quà 20/10 Cho Doanh Nghiệp" | — | Mở |

## 7. Phát sinh / workaround / nợ kỹ thuật

- TODO/FIXME: PreOrder 4; Proposal 0.
- 17 lời gọi `env()` trực tiếp trong `app/` → hỏng khi `config:cache` (nguồn của PO-06, PRE-24).
- Logic giá chép 3 nơi; controller 1.630 dòng; code chết ~1.000 dòng.
- Mỗi đợt bán = sửa code/view + seed migration riêng (`2026_09_22_000000_seed_sethoatra_20_10_2026_campaign.php`), FnB có controller riêng theo đợt (`PreOrder2010Controller`, `PreOrder0803Controller`) → mỗi mùa nhân bản code.
- Nhánh: `luukiet` (2025-09, cũ), `feat/christmas-event-ui`, `staging`, `dev`, `main` phân kỳ; local `dev` sau `origin/dev` 3 commit.
- Hai PR duy nhất (#1, #2) không mô tả, merge cùng phút; PR #2 sau đó bị force-push bỏ.
- README lưu UTF-16, chỉ có 3 dòng lịch sử đợt; tài liệu thật nằm ở `docs/01-TONG-QUAN.md` (untracked, 16 dòng) và `BUGS-...md` (untracked).

## 8. Bảo mật

| Mục | Đánh giá |
|---|---|
| Xác thực admin | Không có lớp auth; một token dùng chung `ADMIN_API_TOKEN`, 3 kiểu kiểm khác nhau (fail-open ở ConfigController, fail-closed ở resend/manual-recover) |
| PII khách | Lộ qua tra cứu (P0) và check-email (P1); log email; giữ PII ở `user_delete_logs` |
| Thanh toán | Webhook fail-open, không lọc chiều tiền, xoá cả đơn đã trả tiền |
| Secret | `.env` trong lịch sử git; secret gửi trong body + bị ghi log phía FnB; `.env.bak` untracked không ignore |
| Upload ảnh (admin) | `image|mimes|max:2048`, đổi tên ngẫu nhiên, lưu `public/uploads/products` — chấp nhận được, nhưng gate admin fail-open |
| Bề mặt mở | `/distance/api.php` (200), `/crons/execute-jobs`, `/admin/orders/resend-paid-mails` |
| Proposal | Tốt: Turnstile + throttle theo IP, pull key fail-closed `hash_equals`, validate đầy đủ |

## 9. Test & chất lượng code

- PreOrder: 0 test, không lint/CI test; CI chỉ build + FTP. Không dựng được DB từ migration.
- Proposal: 15 test (Feature: Quote, TrackPageVisit, TrafficStats), 1 fail do view đổi.

## 10. Deploy / vận hành

- Cả hai: GitHub Actions `deploycPanel.yml`, push `main` → `composer install` + `npm run build` → **FTP thường (port 21, không TLS)** lên `/`. Không chạy migrate, không `config:cache`.
- Cron: cPanel gọi `GET /crons/execute-jobs` (URL công khai).
- Không giám sát; lỗi chỉ trong `storage/logs`.
- Sự cố 08-12: PR #2 merge → deploy 09:31 → force-push → deploy 09:33 về bản cũ. Prod hiện là đợt 20/10; đợt 25/12 chưa lên.

## 11. Đánh giá điểm 1–5

| Tiêu chí | PreOrder | Proposal |
|---|---|---|
| Nghiệp vụ | 3 (luồng chính chạy, kho tốt; mất đơn đã trả tiền) | 3 (đủ dùng, nội dung hết hạn) |
| Kiến trúc | 2 | 3 |
| Bảo mật | 1 | 4 |
| Chất lượng code | 2 | 4 |
| Test | 1 | 3 |
| Vận hành | 2 | 2 |
| **Tổng (TB)** | **1.8** | **3.2** |

## 12. Đề xuất

| Ưu tiên | Việc | Công (ngày-người) |
|---|---|---|
| 1 — trước khi mở bán 25/12 | Sửa PRE-01, 02, 03 (tra cứu, huỷ/xoá, tiền trễ + cron không xoá đơn có giao dịch matched) | 0.5–1 |
| 1 | Đối soát `sepay_transactions` matched nhưng không có đơn paid các đợt cũ (chỉ count trước, xử lý tay) | 0.5 |
| 1 | Chốt quy trình nhánh: khôi phục/ghi lại lý do force-push PR #2, bật branch protection `main`, commit công việc Giáng sinh, thêm `.env.bak*` vào `.gitignore` | 0.5 |
| 2 | PRE-04…09, 24: lọc `transferType=in`, auth fail-closed qua `config()`, khoá cron/resend, throttle PIN, xoay vòng `ADMIN_API_TOKEN`, `SEPAY_WEBHOOK_TOKEN`, `LOG_ACCESS_APIKEY` + mật khẩu từng nằm trong `.env` lịch sử; FnB bỏ log `$request->all()` | 1–1.5 |
| 3 | Một service tính giá dùng chung (PRE-11), migration gốc + vài test checkout/webhook, đổi deploy sang FTPS/SSH | 3–4 |
| 4 | Gộp cấu hình đợt vào dữ liệu (bỏ controller/seed theo đợt), chuẩn hoá S2S HMAC như #91 cho FnB↔PO | 3–5 |
| Proposal | Quyết định đóng hoặc tái dùng; nếu đóng: redirect, tắt `traffic:pull` + nguồn lead trên Marketing; sửa test fail | 0.5 |
