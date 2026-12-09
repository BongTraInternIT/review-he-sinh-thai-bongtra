# BongTraLoyalty-Merchant (app quầy cửa hàng)
> Repo `BongTraFnB/BongTraLoyalty-Merchant` · working tree nhánh `main` @ `e0e7ef9` (04-12-2026) · `origin/dev` @ `5dbbc5d` · ngày chốt 08-12-2026
> `origin/main` có 6 commit chưa có ở `origin/dev` (5 merge + `2db4be6` logo/version 1.0.4 commit thẳng vào main qua PR #61).

## 1. Tổng quan
| Mục | Nội dung |
|---|---|
| Mục đích | App cho **thu ngân / cửa hàng trưởng** tại quầy: nhận diện khách (SĐT/QR), gửi yêu cầu tích điểm theo mã hoá đơn FABI, áp/hoàn voucher, báo sự cố tích điểm, xem thành viên/chương trình/đánh giá, trạng thái quán & giờ mở cửa, thông báo |
| Người dùng | Nhân viên quầy đăng nhập bằng **tài khoản Office** (mật khẩu / PIN / QR token) |
| Trạng thái | **Production**: backend deploy tự động khi push `main` (CI có từ 06-11-2026, PR #16). Mobile phát hành qua EAS (bundle `com.bongtrafnb.loyaltymerchant`, version 1.0.4 trên main). Đơn hàng & Thực đơn **ẩn sau cờ tính năng** (mặc định tắt) |
| DB | PostgreSQL 16 riêng (`bongtraloyalty-merchant_database`, cổng host 127.0.0.1:5445). **Không dùng chung DB** với Customer/Office (ADR-001). Merchant **không lưu số dư điểm** — sổ điểm ở Customer (ADR-007) |
| Nguồn sự thật | Quyền & ca: Office · Điểm/hạng/voucher/chương trình/đánh giá: Customer · Bill thật (d05): Finance → Customer (`pos_invoices`) |

```mermaid
flowchart LR
  APP[Mobile Merchant Expo] -- X-API-KEY + Bearer Sanctum + X-Branch-Id --> MB[Merchant API Laravel]
  MB -- HMAC service/merchant/* : login, me, ca --> OF[Office]
  MB -- HMAC internal/merchant/* : claim, voucher, members, tiers, programs, reviews --> CU[Customer]
  OF -- HMAC service/* : backup, devices, revoke, app-versions, features, logs --> MB
  CU -- HMAC service/events : claim status, voucher revert, report msg, review --> MB
  FIN[Finance d05 bill n8n] --> CU
  MB -- Expo push --> APP
```

## 2. Stack & cấu trúc code
| Thành phần | Công nghệ | Quy mô (git ls-files) |
|---|---|---|
| `backend/app` | Laravel 12, PHP 8.4 (image) / ^8.2, Sanctum, Redis (phpredis), nginx+php-fpm (supervisord) | 202 file, ~11.4k LOC |
| `backend/routes/api.php` | ~109 khai báo route (app, service S2S, public) | 1 file |
| `backend/database` | 29 migration, 9 seeder | |
| `backend/tests` | PHPUnit 11.5, sqlite `:memory:` | 43 file, ~5.3k LOC, **261 test** |
| `mobile/src` + `mobile/modules` | Expo SDK 58, RN 0.88, React 19.3, Expo Router, TanStack Query, native module OCR `bill-text-reader` (Vision/ML Kit) | 293 file TS/TSX, ~16.6k LOC |
| `prompts/` | Bộ tài liệu agent/dự án (ARCHITECTURE, DECISIONS 24 ADR, KNOWN_ISSUES, FEATURES, TASKS) | ~1.3k dòng md chính |
| Hạ tầng | `docker-compose.yml` (backend, postgres, redis, queue, scheduler), `.github/workflows/{main,test}.yml` | |

Tác giả commit: BongTraInternIT 102, BongTraIT 33, BongTraFnB 27 (162 commit).

## 3. Danh sách tính năng
| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| Đăng nhập SSO Office (mật khẩu/PIN/QR token), đổi mật khẩu, đặt PIN | Đã có | Nhân viên | `backend/routes/api.php:35-39,77-79`, `app/Services/Auth/AuthService.php` |
| Phân quyền theo quyền `merchant.*` cấp ở Office (#263) | Đã có | Nhân viên | `app/Http/Middleware/EnsureOfficePermission.php`, `app/Models/User.php:61-92` |
| Kiểm ca thu ngân trước khi tích điểm/áp voucher | Đã có | Thu ngân | `app/Http/Middleware/EnsureCashierShift.php`, `routes/api.php:114,131` |
| Tích điểm theo mã hoá đơn (SĐT hoặc QR thành viên, idempotent, gửi lại khi Customer lỗi, `earn:resync` 5 phút) | Đã có | Thu ngân | `app/Services/Earn/EarnRequestService.php:33-154`, `routes/console.php:6` |
| Tích bill chi nhánh khác (#285), chặn bill nguồn không được tích lúc quét (#300) | Đã có | Thu ngân | PR #55, #57 |
| Quét chữ trên bill FABI (OCR on-device) điền mã + ngày | Đã có | Thu ngân | `mobile/modules/bill-text-reader`, `mobile/src/features/Earn/billOcr/template.ts` |
| Báo sự cố tích điểm + hội thoại CSKH + ảnh | Đã có | Thu ngân/CHT | `routes/api.php:119-126`, `Services/Earn/EarnReportService.php` |
| Áp voucher tại quầy / yêu cầu hoàn / tổng voucher theo ca (#177–#179) | Đã có | Thu ngân | `routes/api.php:131-142`, `Services/Voucher/*` |
| Thành viên (tra cứu, hồ sơ, sổ điểm, voucher ví) — dữ liệu từ Customer | Đã có | Thu ngân/CHT | `routes/api.php:91-97,105-106`, `Services/Customer/StoreDataGateway.php` |
| Chương trình ưu đãi + in tờ A4 | Đã có | Nhân viên | `Api/Program/ProgramController.php` (StoreDataGateway), `features/Programs/services/programPrint.ts` |
| Đánh giá khách + trả lời | Đã có | CHT | `Api/Review/ReviewController.php` |
| Trạng thái quán, giờ hoạt động, ngày đặc biệt | Đã có | CHT | `Services/Branch/*`, `routes/api.php:156-158` |
| Dashboard / doanh thu tuần-tháng / bảng xếp hạng NV / cảnh báo bất thường / audit log | Đã có | CHT | `routes/api.php:84-104` |
| Yêu cầu bù (compensation) + lịch ca chi nhánh | Đã có (proxy Office) | CHT | `routes/api.php:98-101` |
| Thông báo trong app + Expo push | Đã có | Nhân viên | `Services/Notification/*`, `Jobs/SendPushNotifications.php` |
| Popup cập nhật app / quản lý phiên bản từ Office | Đã có | Tất cả | `Api/App/AppVersionController.php`, PR #63 |
| Endpoint cho Office: backup pg_dump, system stats/logs, thiết bị, thu hồi phiên, cờ tính năng | Đã có | Office | `routes/api.php:42-67` |
| **Đơn hàng** | Dở dang — dữ liệu bảng seed local, sau cờ `feature:orders` (mặc định tắt) | — | `Services/Order/OrderService.php` (Order::query), `config/loyalty.php:59-61` |
| **Thực đơn / bật-tắt món** | Dở dang — bảng `menu_items` chỉ được nạp bởi `MenuSeeder`, **không nối với menu FABI** (FABI → Finance/Office, xem NghiepVu/import-menu-fabi/QUY_TRINH.md §1) | — | `database/seeders/MenuSeeder.php:31`, `Services/Menu/MenuService.php` |
| Đặt món iPOS Web Order | Đã gỡ 29-10-2026 | — | `prompts/CONTEXT_MAP.md` §6b |

## 4. API & tích hợp
| Hướng | Cơ chế | Ghi chú / bằng chứng |
|---|---|---|
| App → Merchant | `X-API-KEY` (key app, xoay vòng nhiều key) + Sanctum Bearer (hạn 14 ngày) + `X-Branch-Id` | `Middleware/EnsureAppKey.php`, `AuthService.php:90`. Key app nằm trong bundle mobile (`EXPO_PUBLIC_API_KEY`) → chỉ là lớp lọc, không phải bí mật |
| Merchant → Office | HMAC, nhóm `service/merchant/*` (login, pin, me, ca `my-drink-order-eligibility`, compensation, branch-shifts); breaker `office:down` 30s | `Services/Office/OfficeClient.php:25`, `config/s2s.php`. Prod `hmac` từ 03-12 (Office #134) |
| Merchant → Customer | HTTP `internal/merchant/*` (claim, voucher validate/redeem/revert, members, tiers, programs, reviews, revenue S14); timeout 2/4/3s, breaker `customer:down` 30s; driver `fake` bị chặn ở production (#234) | `Services/Customer/{HttpLoyaltyGateway,HttpStoreDataGateway,CustomerHttpClient}.php`, `AppServiceProvider.php:82` |
| Office → Merchant | `s2s:office` (HMAC/legacy theo `S2S_MODE_OFFICE`, nonce chống replay) | `Middleware/VerifyServiceSignature.php`, `Support/S2s/ServiceSignatureVerifier.php` |
| Customer → Merchant | `POST service/events` (`s2s:office,customer`) | Office #134 còn mở: chưa thấy request thật `service/events` 200 trên prod |
| FABI | Không có API. Merchant chỉ dùng **mẫu in bill FABI** cho OCR và định dạng mã hoá đơn (`EDT_<mã>_1`); đối soát bill thật làm ở Customer với dữ liệu Finance d05 | `Requests/Earn/StoreEarnRequestRequest.php:42`, `mobile/src/features/Earn/billOcr/template.ts:1` |
| Expo Push | `EXPO_PUSH_URL`, `EXPO_ACCESS_TOKEN` | `Services/Notification/ExpoPushSender.php` |

## 5. DB / schema chính
- 29 migration; bảng chính: `users` (cache tài khoản Office: quyền, chi nhánh, `is_admin`), `branches` (+`branch_status_logs`, `branch_operating_hours`, `branch_special_days`), `earn_requests` (idempotency_key, phone, bill, trạng thái đồng bộ), `earn_reports` (+messages, photos), `merchant_voucher_redemptions`, `activity_logs` (prune 12/24 tháng), `device_tokens`, `user_notifications`, `app_versions`, `app_settings`.
- Bảng chỉ dùng cho chế độ fake/seed: `members`, `member_visits`, `orders`, `order_items`, `reviews`, `review_replies`, `programs`, `menu_categories`, `menu_items`, `branch_menu_items`.
- PII lưu ở Merchant: `earn_requests.phone` (SĐT khách đầy đủ, trả về app dưới dạng che `EarnRequestResource.php:25`). Chưa thấy chính sách xoá/ẩn danh định kỳ cho `earn_requests` (chỉ `activity_logs` có prune — `routes/console.php:9`).

## 6. Lỗi đã biết
| ID tạm | Mô tả | Mức | Bằng chứng | Issue GH | Trạng thái |
|---|---|---|---|---|---|
| LMC-01 | `dev` thiếu commit logo mới + version 1.0.4 (PR #61 merge thẳng vào `main`). Nhánh dev đang `1.0.3`; build/OTA cắt từ dev sẽ lùi version/logo, `runtimeVersion=appVersion` lệch kênh | P2 | `git show origin/dev:mobile/app.json` → 1.0.3; `origin/main` → 1.0.4; `git diff --stat origin/dev origin/main` (8 file) | PR #61 | Mở |
| LMC-02 | `phpunit.xml` không ghim `S2S_MODE_*`, `S2S_IN_*`, `S2S_OUT_*` → khi `backend/.env` local đặt hmac, **113/261 test lỗi** (gọi Office sai prefix `service/merchant/*`). CI xanh chỉ vì CI không có `.env` | P2 | Chạy `php vendor/bin/phpunit` → `Failures: 113, Errors: 2`; đặt rỗng 5 biến S2S → `OK (261 tests)`; `config/s2s.php:8-19` | — | Mở |
| LMC-03 | GIẢ THUYẾT — cần xác minh: Laravel không cấu hình trusted proxy, nginx container không `real_ip` → sau reverse proxy host, `$request->ip()` là IP gateway → limiter theo IP (`login` 20/phút, `login-token` 10/phút, `app-version` 60/phút, `app-errors` 20/phút) dùng **chung cho cả chuỗi**. Office #146 đang giả định Merchant đã chặn theo IP thật của quầy | P2 | `grep trustProxies` không có trong `bootstrap/`, `app/`; `backend/docker/*.conf` không có `real_ip`; `AppServiceProvider.php:65-71` | Office #146 (liên quan) | Cần kiểm trên VPS |
| LMC-04 | Customer → Merchant `service/events` dưới hmac chưa được xác nhận chạy thật trên prod | P2 | Office #134 comment 04-12 | Office #134 | Mở |
| LMC-05 | Redis prod cho phép mật khẩu rỗng (`${REDIS_PASSWORD:-}`), từng sập prod vì `REDIS_PASSWORD=null` (12-11) — đề xuất `:?` chưa làm | P3 | `docker-compose.yml:27,70`; `NghiepVu/ra-soat-merchant-12-11-2026/BAO_CAO.md` §3 mục A | — | Mở |
| LMC-06 | Đăng nhập PIN trên Merchant đăng xuất app Office mobile (Office cứng `device_name='mobile'`) | P2 | `prompts/KNOWN_ISSUES.md` "Đăng nhập PIN…" (open 26-10) | — | Chưa rõ (sau #91 có thể đã đổi luồng) |

## 7. Phát sinh / workaround / nợ kỹ thuật
- TODO/FIXME/HACK trong code: **0** (`grep -rnE "TODO|FIXME|HACK|XXX"` backend/app, routes, mobile/src).
- Code chỉ phục vụ fake/seed còn trong prod: `FakeLoyaltyGateway`, `FakeStoreDataGateway`, `OrderService`, `MenuService`, `ProgramService`, `ReviewService` + 10 bảng seed (mục 5). Tăng bề mặt bảo trì.
- Route trùng `vouchers/*` và `v1/vouchers/*` (`routes/api.php:132-141`) — giữ tương thích app cũ, chưa có kế hoạch gỡ.
- Tài liệu lệch code: `prompts/PROJECT.md:52` còn `OFFICE_LOYALTY_DRIVER` (đã gỡ theo Office #134); `PROJECT.md` §6 và `ARCHITECTURE.md` §2 ghi "Chưa có CI" / "Merchant chưa có API routes" trong khi CI chạy từ 06-11.
- `predis/predis` còn giữ chờ `.env` prod đổi `REDIS_CLIENT=phpredis` (`KNOWN_ISSUES.md` #245).
- Nhánh: local `dev`, `main`; remote thừa `chore/logo-moi-1.0.4`, `fix/app-update-nag` (đã merge). Thư mục `.idea/` chưa ignore (`git status`).
- Mobile chưa có ESLint config (`KNOWN_ISSUES.md` "Chưa có eslint config", không có `mobile/eslint.config.js`).

## 8. Bảo mật
| Điểm | Đánh giá | Bằng chứng |
|---|---|---|
| S2S | Tốt: HMAC (timestamp, nonce chống replay ghi sau khi chữ ký đúng, nhiều secret xoay vòng), allowlist origin theo route, legacy key ≥ 32 ký tự + `hash_equals` | `VerifyServiceSignature.php`, `ServiceSignatureVerifier.php` |
| RBAC | Quyền `merchant.*` từ Office, kiểm theo route; `branch.access` kiểm chi nhánh được giao; log `rbac.denied` | `routes/api.php`, `EnsureBranchAccess.php` |
| Lộ PII | SĐT che ở danh sách; **hồ sơ thành viên trả SĐT đầy đủ** (`MemberDetailResource.php:17`) cho quyền `merchant.earn` — cần xác nhận đúng NĐ 13/2023 | |
| GET `earn-requests`, `earn-history` | Không yêu cầu quyền `merchant.*` riêng (chỉ `branch.access`) — mọi nhân viên chi nhánh xem được lịch sử tích của chi nhánh (SĐT đã che) | `routes/api.php:111-117` |
| Backup | Office kéo `pg_dump` toàn DB qua `service/system/backup` — an toàn phụ thuộc hoàn toàn secret HMAC Office | `SystemController.php:27-43` |
| Secret | Không có `.env` nào được track (`git ls-files` chỉ `.env.example`). `APP_KEY` test trong workflow là key giả cho test | `.github/workflows/test.yml` |
| Production guard | Chặn `APP_DEBUG=true` và driver fake ở production | `AppServiceProvider.php:59,82` |
| Token | Sanctum hạn 14 ngày, Office thu hồi được (#235); `expo-secure-store` ở mobile | `AuthService.php:90`, `routes/api.php:66` |

## 9. Test & chất lượng code
| Chỉ số | Giá trị |
|---|---|
| PHPUnit | 261 test / 1411 assertion **OK** khi trung hoà biến S2S (19s); 113 fail với `.env` local hiện tại (LMC-02) |
| CI | `test.yml` chạy PHPUnit trên PR vào dev/main; `main.yml` chạy lại test trước build/deploy |
| Mobile | `npx tsc --noEmit` = 0 lỗi; không có test mobile; không có ESLint |
| Lint PHP | Pint 1.24 (chạy qua `run-checks.sh`, không chạy trong CI) |
| Quy trình | PR có review qua dev → main, 66 PR; issue tracking nằm ở repo Office (#91, #255, #263…) |

## 10. Deploy / vận hành
- CI/CD: push `main` → paths-filter backend → PHPUnit → build GHCR `sha-<commit>` → SSH VPS `/root/var/www/BongTra/BongTraLoyalty-Merchant` → `git reset --hard` → `compose pull/up --wait` → `migrate --force` → ghi `.deployed-tag`; lỗi thì rollback tag cũ (`.github/workflows/main.yml`). Migration lỗi rollback image nhưng **không rollback schema**.
- Entrypoint cũng `migrate --force` mỗi lần khởi động (chạy 2 lần mỗi deploy).
- Giới hạn tài nguyên chặt: backend 0.5 CPU/320 MB, Postgres 256 MB `max_connections=20`, queue 80 MB, Redis 128 MB `noeviction` + AOF.
- Backup: Office gọi `service/system/backup` hằng đêm (Office #134: bản 01h05 04-12 có DB LoyaltyMerchant).
- Giám sát: `/up`, `/api/health` (db, cache, queue), request-id, `activity_logs`, `system/logs` cho dashboard Office (#261), crash app `app-errors` (#279).
- Mobile: EAS (`eas.json` development/preview/production, submit Android track internal draft, iOS ascAppId).

## 11. Đánh giá điểm 1–5
| Tiêu chí | Điểm | Lý do |
|---|---|---|
| Nghiệp vụ | 4 | Luồng quầy chính đủ và chạy prod; Đơn hàng/Thực đơn còn seed, không nối FABI |
| Kiến trúc | 4 | Tách nguồn sự thật rõ (Office quyền, Customer điểm), gateway + breaker + fake driver; còn code fake dư |
| Bảo mật | 4 | HMAC + nonce, RBAC theo route, guard production; điểm cần kiểm: trusted proxy, SĐT đầy đủ ở hồ sơ |
| Chất lượng code | 4 | 0 TODO, tsc sạch, quy ước nhất quán; thiếu ESLint mobile |
| Test | 3 | 261 test backend tốt nhưng phụ thuộc `.env` local; mobile không có test |
| Vận hành | 4 | CI/CD có test + rollback, health, backup; dev lệch main, tài liệu lệch |
| **Tổng** | **3,8 / 5** | |

## 12. Đề xuất
| Ưu tiên | Việc | Công (ngày-người) |
|---|---|---|
| 1 | Đồng bộ `main` → `dev` (logo + 1.0.4) và quy định mọi PR vào dev trước | 0,25 |
| 2 | Ghim `S2S_*` rỗng/legacy trong `phpunit.xml` (`force="true"`) | 0,25 |
| 3 | Kiểm IP thực tế mà Merchant nhận trên VPS; nếu là gateway: cấu hình `trustProxies` + `real_ip` nginx; cập nhật Office #146 | 0,5–1 |
| 4 | Đóng Office #134: tạo 1 claim Counter thật, kiểm `service/events` 200 | 0,25 |
| 5 | Quyết định số phận Đơn hàng/Thực đơn: nối menu Finance/Office (nguồn FABI) hoặc gỡ code + bảng seed | 1–3 |
| 6 | Chính sách lưu/ẩn danh `earn_requests.phone`; xem lại SĐT đầy đủ ở hồ sơ thành viên | 1 |
| 7 | ESLint cho mobile, Pint trong CI, cập nhật PROJECT/ARCHITECTURE | 0,5 |
| 8 | `REDIS_PASSWORD:?` ở compose prod | 0,1 |
