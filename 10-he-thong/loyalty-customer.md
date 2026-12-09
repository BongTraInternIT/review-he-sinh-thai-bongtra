# Bông Trà Loyalty — Customer (backend API + app khách)

> Repo `Loyalty/BongTraLoyalty-Customer` (GitHub `BongTraFnB/BongTraLoyalty-Customer`) · nhánh đang xem `dev` (= `origin/dev`, 0 commit lệch `origin/main` về code; `main` chỉ thêm 1 merge commit) · commit `2c9ce57` (03-12-2026) · ngày chốt 08-12-2026

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| Mục đích | Hệ thống thành viên cho khách: đăng ký/đăng nhập bằng SĐT, sổ "Bông" (điểm), hạng, thẻ QR thành viên, đổi quà ra voucher FABI, tin tức/push, CSKH. Đồng thời là **nguồn sự thật** cho điểm/hạng/voucher mà Merchant (app thu ngân) và Office (quản trị) gọi qua API nội bộ |
| Người dùng | Khách hàng (app Expo iOS/Android); thu ngân (gián tiếp qua Merchant); nhân viên Office (gián tiếp qua Office) |
| Trạng thái | Backend **đang chạy production** tại `api-loyalty-customer.bongtra.vn` (deploy tự động khi push `main`; lần cuối 03-12-2026, `gh run list`). App: kênh OTA `production` đang dùng (PR #195), bản 1.0.2 (PR #187). Theo issue [BongTraInternIT/BongTraLoyalty#249](https://github.com/BongTraInternIT/BongTraLoyalty/issues/249) (cập nhật 19-11) app **chưa được duyệt lên store**; [#254](https://github.com/BongTraInternIT/BongTraLoyalty/issues/254) "pilot 1 cửa hàng" vẫn mở → đang ở giai đoạn trước pilot |
| DB | PostgreSQL 16 (container `bongtraloyalty-customer_database`, cổng host 5444) + Redis (cache, khoá OTP, nonce S2S, queue) |
| Tài liệu lệch thực tế | `[tệp hướng dẫn gốc repo]:4` và `prompts/PROJECT.md` §1, §6 vẫn ghi "dev/mock, chưa production", "chưa có eas.json" — đã cũ |

```mermaid
flowchart LR
  App[App khách Expo] -->|Sanctum token| C[Customer API /api/v1]
  M[Merchant] -->|HMAC S2S| C
  O[Office] -->|HMAC S2S + scope chi nhánh| C
  C -->|kéo d05 hoá đơn| F[Finance /api/loyalty]
  F -.->|FABI xuất file| FABI[(POS FABI)]
  C -->|sự kiện claim/review, HMAC| M
  C -->|push| Expo[Expo Push]
  C -->|OTP SMS/ZNS - chưa nối NCC| SMS[SMS/ZNS]
  C -->|banner, cửa hàng| W[bongtra.vn]
  App -->|WebView| IPOS[order.ipos.vn]
```

## 2. Stack & cấu trúc code

| Phần | Công nghệ | Số liệu |
|---|---|---|
| Backend | Laravel 12.70, PHP 8.3, Sanctum, Larastan level 8, Pint | `backend/app` 668 file / ~42,6k dòng; 77 controller, 109 service, 104 FormRequest, 48 model, 28 lệnh console, 8 job |
| Mobile | Expo SDK 58, RN 0.88, Expo Router, TanStack Query, expo-updates (runtime `appVersion`) | `mobile/src` ~24k dòng ts/tsx; 24 feature (`auth, earn, scan, vouchers, rewards, news, notifications, gift-points, referral, web-order, …`) |
| DB | 137 migration, 60 bảng | xem §5 |
| Kit làm việc | `prompts/*` (GOLDEN_RULES, DOMAIN, API_REFERENCE, DECISIONS/ADR, KNOWN_ISSUES), `[thư mục cấu hình công cụ dev]/skills/bt-*` | tài liệu dày, có quy trình spec → verify |
| Lịch sử | 518 commit từ 22-10-2026; 171 PR merged; tác giả chính `BongTraInternIT` (397), `BongTraIT` (100) | |

Thư mục chính: `backend/app/Services/{Earn,Point,Voucher,Finance,Membership,Office,Notification,News,…}`, `backend/app/Infrastructure/{Otp,Push,Merchant,Finance,Website,Alert}`, `backend/routes/api.php` (375 dòng), `backend/routes/console.php` (24 lịch chạy), `mobile/src/{app,features,services/api.ts}`.

## 3. Danh sách tính năng

| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| Đăng nhập SĐT + OTP (không có Zalo login) | Đã có code; **nhà cung cấp OTP thật chưa nối** | Khách | `backend/app/Services/Auth/OtpService.php`; driver `Infrastructure/Otp/{HttpSmsOtpSender,ZaloZnsOtpSender}.php`; issue #247 mở |
| Đăng nhập nhanh bằng PIN 6 số + sinh trắc | Đã có | Khách | `Services/Auth/PinService.php` (khoá tăng dần, sau 3 lần khoá bắt OTP); `mobile/src/features/pin/services/biometricService.ts` |
| Hồ sơ, ảnh đại diện, đổi SĐT (OTP 2 số) | Đã có | Khách | `routes/api.php:123-130` |
| Đồng ý điều khoản/marketing (NĐ 13) | Đã có | Khách | `routes/api.php:116-120`, middleware `customer.consented`; push KM lọc theo đồng ý `Services/News/NewsPublisher.php:139-150` |
| Xoá tài khoản (chờ xoá → ẩn danh hoá) | Đã có | Khách | `Services/Account/AccountDeletionService.php`; lịch `AnonymizeDeletedCustomers` `routes/console.php:24` |
| Xuất dữ liệu cá nhân / rút đồng ý xử lý | Chỉ trên tài liệu | Khách | issue BongTraLoyalty#232 mở; không có route export |
| Thẻ thành viên QR động (HMAC, có hạn) | Đã có | Khách, thu ngân | `Services/MemberCard/MemberCardTokenService.php:12-39` |
| Tích điểm tại quầy (Merchant gửi bill → claim pending) | Đã có | Thu ngân | `Services/Earn/EarnClaimService.php:40-117` |
| Khách tự quét QR/ OCR bill | Đã có | Khách | `Services/Earn/SelfScanClaimService.php`; `mobile/src/app/bill-scan.tsx` |
| Đối soát T+1 với hoá đơn d05 từ Finance → cộng điểm | Đã có | Hệ thống | `Services/Earn/ClaimReconciler.php:52-53`, `Services/Finance/FinancePullService.php:30` |
| Cờ gian lận (giới hạn ngày, SĐT nhân viên, tự tích, tốc độ thu ngân, đa chi nhánh, bill lớn) + Office duyệt | Đã có | Office | `Enums/EarnClaimFlag.php`, `Services/Earn/EarnClaimFlagger.php` |
| Thu hồi điểm khi bill huỷ/trả | **Dở dang** (chỉ hoàn voucher; điểm không thu hồi) | Hệ thống | `FinancePullService.php:99-110`; `PointTransactionType::Reversal` chỉ dùng cho tặng Bông (`PointLedger.php:444-447`); issue BongTraLoyalty#192 mở |
| Hạng thành viên: chu kỳ 12 tháng, giữ hạng, ân hạn, hạ hạng | Đã có | Khách | `Services/Membership/TierPeriodService.php` (lên lại sau hạ hạng tính chi tiêu sau kỳ bị hạ: dòng 281-289) |
| Đổi quà → voucher (kho mã FABI, idempotent) | Đã có | Khách | `Services/Catalog/RewardRedemptionService.php:35-135` |
| Voucher: phát theo hạng/khách mới/sinh nhật/giới thiệu, auto-grant, hết hạn, cảnh báo kho | Đã có | Office, khách | `Services/Voucher/*`, `Listeners/Grant*.php` |
| Merchant validate/redeem/revert voucher | Đã có | Thu ngân | `Services/Voucher/MerchantVoucherService.php:102-210` |
| Tặng Bông cho bạn (OTP + giới hạn) | Đã có | Khách | `Services/Gift/PointGiftService.php`, throttle `point-gift-*` |
| Giới thiệu bạn bè | Đã có | Khách | `Listeners/GrantReferralRewards.php` |
| Điểm hết hạn + nhắc | Đã có | Hệ thống | `ExpirePointsCommand`, `RemindExpiringPointsCommand` |
| Tin tức (duyệt 2 bước, lên lịch, chọn đối tượng) + push Expo + đọc receipt | Đã có | Office, khách | `routes/api.php:305-313`, `Jobs/PublishNewsJob.php`, `CheckPushReceiptsCommand` |
| Hộp thông báo trong app | Đã có | Khách | `routes/api.php:158-162` |
| Đánh giá cửa hàng, ticket CSKH, góp ý | Đã có | Khách, Merchant, Office | `routes/api.php:145,171-179` |
| Đặt món iPOS Web Order trong app | Dở dang (link cứng 1 chi nhánh) | Khách | `mobile/src/features/web-order/services/webOrderConfig.ts:1` (`pos_id=68614`), issue #251 |
| Phân nhóm khách, chiến dịch, báo cáo | Đã có (API cho Office) | Office | `routes/api.php:316-328` |
| Nhập khách cũ từ FABI | Đã có | Hệ thống | `Jobs/LegacyFabiImportJob.php`, `Services/Legacy/LegacyFabiImporter.php` |
| Giám sát VPS từ Office (stats, log đã che PII, restart container qua socket-proxy) + backup DB theo yêu cầu | Đã có | Office/IT | `OfficeSystemMonitorController.php`, `docker-compose.yml:9-28`, `OfficeSystemController.php:35-55` |
| Popup bắt buộc cập nhật app | Đã có | Khách | `app-versions` API, `mobile/src/features/app-update` |

## 4. API & tích hợp

| Hướng | Đối tác | Cơ chế | Bằng chứng |
|---|---|---|---|
| Vào | App khách | Sanctum token ability `customer`, TTL mặc định 90 ngày, refresh xoay token | `config/sanctum.php:53`, `Services/Auth/AuthService.php:70-97` |
| Vào | Merchant (`internal/merchant/*`, `internal/customer/lookup`) | HMAC-SHA256 theo request: origin + timestamp (±300s) + nonce chống replay (Redis) + hash body; hỗ trợ secret cũ khi xoay | `Http/Middleware/EnsureServiceToServiceSecret.php:43-69`, `Support/InternalRequestSignature.php` |
| Vào | Office (`internal/office/*`, ~120 route) | HMAC như trên + phạm vi chi nhánh `scope_branch_codes` do Office gửi | `routes/api.php:226-373`, `EnsureOfficeMemberInBranchScope.php:18` |
| Ra | Finance `/api/loyalty/*` (bill d05 gốc FABI, cancelled-bills) | Key `FINANCE_LOYALTY_KEY`, kéo theo con trỏ; lịch sáng + catch-up hàng giờ | `FinancePullService.php`, `routes/console.php:30-68` |
| Ra | Merchant `service/events` | HMAC nếu có `S2S_OUT_MERCHANT_SECRET`, nếu không thì key tĩnh cũ | `Infrastructure/Merchant/MerchantEventClient.php:39-64` |
| Ra | Expo Push | `ExpoPushClient`, đọc receipt định kỳ | `Infrastructure/Push/ExpoPushClient.php` |
| Ra | SMS Brandname / Zalo ZNS | Driver có, chưa nối nhà cung cấp | `prompts/KNOWN_ISSUES.md:54`, #247 |
| Ra | bongtra.vn | Đồng bộ banner/cửa hàng | `SyncHomeBannersCommand`, `SyncStoreWebsiteCommand` |
| Ra | Webhook cảnh báo | Ngân sách OTP, kho voucher, lỗi kéo Finance | `config/loyalty.php` `alerts` |

Nguồn hoá đơn tích điểm: **FABI → file d05 → Finance → Customer kéo về `pos_invoices`** (không có API IPOS/FABI trực tiếp). Đơn Web Order iPOS về d05 với nguồn `WEB ORDER`, mặc định không tích (`prompts/KNOWN_ISSUES.md:174`).

## 5. DB / schema chính

137 migration, 60 bảng (`Schema::create`). Nhóm chính:

| Nhóm | Bảng |
|---|---|
| Khách & phiên | `customers`, `customer_devices`, `personal_access_tokens`, `otp_challenges`, `customer_consents`, `customer_access_logs`, `staff_phone_hashes` |
| Sổ điểm | `point_transactions` (append-only ở tầng app, `idempotency_key` UNIQUE), `point_batches` (FIFO hết hạn), `point_gifts` |
| Tích điểm | `earn_claims`, `pos_invoices`, `invoice_coverages`, `finance_pull_runs`, `finance_sync_days`, `reconciliation_batches`, `earn_claim_reports(+messages)`, `earn_claim_flag_reviews` |
| Hạng | `tiers`, `tier_benefits`, `customer_tier_periods` |
| Voucher/quà | `vouchers`, `voucher_codes` (kho mã FABI), `customer_vouchers`, `voucher_redemptions`, `voucher_revert_requests`, `voucher_auto_grants`, `voucher_grant_batches`, `rewards`, `promotions` |
| Nội dung/CRM | `news`, `customer_notifications`, `expo_push_tickets`, `campaigns`, `campaign_members`, `customer_segments`, `legal_documents`, `app_versions` |
| Đơn hàng | `orders_translog`, `orders_translog_items` |
| Khác | `activity_logs`, `support_tickets(+messages)`, `store_reviews(+replies)`, `legacy_fabi_batches/rows`, `program_settings`, `stores` |

Quy tắc toàn vẹn: một bill chỉ gắn một claim (khoá dòng bill, `ClaimReconciler.php:945`); mọi thay đổi điểm qua `PointLedger` trong transaction + `lockForUpdate` khách. Không có trigger DB chặn UPDATE/DELETE trên `point_transactions` (append-only chỉ ở tầng app).

## 6. Lỗi đã biết

| ID | Mô tả | Mức | Bằng chứng | Issue GH | Trạng thái |
|---|---|---|---|---|---|
| LCU-01 | `OTP_FIXED_CODE` có giá trị là **mọi SĐT** đăng nhập được bằng một mã chung, kể cả `APP_ENV=production` (chỉ ghi log warning). Chưa có nhà cung cấp OTP thật nên nguy cơ đang bật trên prod là cao; không kiểm được `.env` prod (không SSH) | P0 nếu đang bật trên prod / P1 về code | `backend/app/Services/Auth/OtpService.php:28,148-166`; `config/loyalty.php:36-37`; commit `8f7c53d6` (10-11-2026); `prompts/DEPLOY_VPS.md:398-406`; `Loyalty/docs/production-audit/18-issue-register.md:8` | [BongTraLoyalty#247](https://github.com/BongTraInternIT/BongTraLoyalty/issues/247) | Mở — GIẢ THUYẾT về trạng thái prod, cần xác minh |
| LCU-02 | Bill huỷ/trả sau khi đã tích: chỉ hoàn voucher, **không thu hồi điểm và chi tiêu xét hạng**; Finance chưa ghi `cancelled_bills` | P1 | `backend/app/Services/Finance/FinancePullService.php:99-110`; `PointLedger.php:444-447` (Reversal chỉ cho tặng Bông); `RA_SOAT_TINH_NANG_LOYALTY.md` GAP-05 | [BongTraLoyalty#192](https://github.com/BongTraInternIT/BongTraLoyalty/issues/192) | Mở |
| LCU-03 | Khách tự quét bill: "ai ghi trước được" — người nhặt/chụp bill của khách khác tích được điểm | P2 (nghiệp vụ) | `ClaimReconciler.php:755` (R-12, user chốt 28-10) | — | Đã chấp nhận, cần CEO xác nhận lại trước pilot |
| LCU-04 | Đặt món Web Order dùng chung `pos_id` một chi nhánh | P2 | `mobile/src/features/web-order/services/webOrderConfig.ts:1` | [BongTraLoyalty#251](https://github.com/BongTraInternIT/BongTraLoyalty/issues/251) | Mở |
| LCU-05 | Test `MerchantReviewEventTest` hỏng khi chạy local vì đọc `S2S_OUT_MERCHANT_SECRET` từ `backend/.env` (phpunit.xml không ép rỗng); CI xanh | P3 | lệnh `php vendor/bin/phpunit` → 1 error; chạy lại với `S2S_OUT_MERCHANT_SECRET=` → OK | — | Mở |
| LCU-06 | Chưa có xuất dữ liệu cá nhân/rút đồng ý xử lý theo NĐ 13 | P2 | không có route trong `routes/api.php` | [BongTraLoyalty#232](https://github.com/BongTraInternIT/BongTraLoyalty/issues/232) | Mở |

Issue trong chính repo Customer: 13 (đều đã đóng, #144–#161). Việc theo dõi thực tế nằm ở `BongTraInternIT/BongTraLoyalty` (Project 3).

## 7. Phát sinh / workaround / nợ kỹ thuật

| Mục | Chi tiết | Bằng chứng |
|---|---|---|
| TODO/FIXME/HACK | **0** trong `backend/app,routes,config,database`, `mobile/src` | `grep -rnE "TODO\|FIXME\|HACK"` |
| Bản sao/worktree | `git worktree list` chỉ có 1 worktree. `Loyalty/customer-mobile` là **symlink** → `BongTraLoyalty-Customer/mobile` (không phải repo riêng). `Loyalty/BongTraLoyalty-Customer-wtsegment` **không phải git repo**: tàn dư worktree đã xoá (30-11), còn 1 file `OfficeSaveSegmentRequest.php` có đoạn code dở **sai cú pháp** (thiếu `;`) khác bản trong repo | `ls -la Loyalty/`; `diff` 2 file |
| Workaround OTP | Mã cố định cho mọi số + danh sách số test (`OtpTestPhones`) thay cho nhà cung cấp OTP | `OtpService.php:148`, `OtpTestPhones.php` |
| Lint chưa sạch | Larastan level 8: **146 lỗi** (139 ngoài migration); Pint: 11 file sai format; cả hai `continue-on-error` trong CI | `.github/workflows/ci.yml:61-67` |
| File lớn | `ClaimReconciler.php` 1.056 dòng, `OfficeVoucherService.php` 718, `VoucherAutoGrantService.php` 554, `PointLedger.php` 521 | `wc -l` |
| Tài liệu lệch | `[tệp hướng dẫn gốc repo]`, `PROJECT.md` ghi "chưa production"; `DEPLOY_VPS.md:370` ghi route backup chưa có trong khi đã có | như dẫn |
| Untracked | `[thư mục cấu hình công cụ dev]/skills/ui-ux-pro-max/`, `vercel-react-native-skills/`, `.DS_Store` trong working tree | `git status` |
| Hardcode | `pos_id=68614` Web Order | LCU-04 |

## 8. Bảo mật

| Hạng mục | Đánh giá | Bằng chứng |
|---|---|---|
| OTP | Hash HMAC(phone\|code, APP_KEY), TTL 120s, cooldown 60s, 5 lần sai → khoá 15 phút (Redis + bộ đếm DB), throttle theo SĐT và IP, ngân sách tin/ngày. **Điểm yếu: LCU-01** | `OtpService.php`, `AppServiceProvider.php:117-130`, `config/loyalty.php:29-39` |
| Số test | Fail-closed, tối đa 5 số, 30 ngày, chặn mã yếu, chặn số có trong dữ liệu FABI | `OtpTestPhones.php:15-97` |
| PIN | bcrypt, khoá tăng dần, sau 3 lần khoá bắt OTP, lockForUpdate | `PinService.php:44-99` |
| Liệt kê SĐT | `POST auth/check-phone` trả `registered/has_pin` không cần xác thực, chỉ throttle 120/phút/IP → dò được ai là hội viên | `OtpController.php:39-49` (P2) |
| Token | Sanctum, TTL 90 ngày, refresh xoá token cũ, logout xoá token, prune hằng ngày; app lưu token trong SecureStore | `AuthService.php`, `mobile/src/utils/secureStorage.ts:18` |
| S2S | HMAC + timestamp + nonce chống replay, so sánh `hash_equals`, log chặn có khử trùng; secret ≥ 32 ký tự | `EnsureServiceToServiceSecret.php` |
| RBAC admin | Customer không có user admin riêng; tin tưởng Office đã xác thực + phân quyền. Phạm vi chi nhánh chỉ áp khi Office **gửi** `scope_branch_codes` (opt-in) → nếu Office quên gửi thì thấy toàn chuỗi | `EnsureOfficeMemberInBranchScope.php:18-20` (P2, phụ thuộc Office) |
| Backup qua API | `POST internal/office/system/backup` trả nguyên dump DB (toàn bộ PII) cho Office | `OfficeSystemController.php:35-55` (rủi ro phụ thuộc quyền Office) |
| Docker từ Office | Qua socket-proxy chỉ mở GET container + POST restart, không mount docker.sock vào backend, throttle 6/phút, không tự restart chính nó | `docker-compose.yml:9-28`, `DockerMonitorService.php:13-19` (tốt) |
| Idempotency | Bắt buộc `Idempotency-Key` khi đổi quà, cấm `:` để không chiếm khoá hệ thống, kiểm chủ sở hữu khi replay; claim/redeem/gift/revert đều idempotent + khoá dòng | `RewardController.php:61-75`, `RewardRedemptionService.php:126-135` |
| Chống gian lận tích điểm | 7 loại cờ, claim có cờ không tự duyệt; chặn bill kênh không tích & quá giờ in; 1 bill = 1 claim; điểm chỉ cộng khi khớp d05 | `EarnClaimFlagger.php`, `ClaimSourceGuard.php`, `ClaimReconciler.php:945` |
| PDPA | Đồng ý có phiên bản, push KM theo đồng ý marketing, log truy cập hồ sơ (Office), ẩn danh khi xoá, log che PII (`RedactingFormatter`). Thiếu: xuất dữ liệu (#232). SĐT, ngày sinh lưu rõ trong DB | `Models/Customer.php:70-74,122` |
| Header | HSTS, security headers middleware | `SecurityHeaders.php:23` |
| Secret | Không thấy secret trong file được track (`git grep` mẫu token/khoá); `[thư mục cấu hình công cụ dev]/project.env` không chứa secret; remote không nhúng token | lệnh đã chạy |
| OTA | `expo-updates` không cấu hình code signing | `mobile/app.json:101-106` (P3) |

## 9. Test & chất lượng code

| Chỉ số | Giá trị | Lệnh |
|---|---|---|
| PHPUnit | **1.014 test, 7.716 assertion, 5 skipped, 1 error** (LCU-05, do env local), 38s, SQLite :memory: | `php vendor/bin/phpunit` (đã ép rỗng URL ngoài) |
| File test backend | 143 `*Test.php` (tổng 159 file trong tests gồm fixtures/concerns) | `find backend/tests` |
| Bảo vệ DB khi test | `TestCase::createApplication` dừng nếu DB không phải sqlite/`*test*` | `backend/tests/TestCase.php:20-31` |
| Mobile jest | 9 suite / 85 test pass | `npx jest --ci` |
| TypeScript | `tsc --noEmit` 0 lỗi | |
| Larastan L8 | 146 lỗi (không chặn CI) | `vendor/bin/phpstan analyse` |
| Pint | 11 file lệch | `vendor/bin/pint --test` |
| CI | `ci.yml` chạy trên PR vào dev/main: pint, larastan (chỉ báo), phpunit SQLite + PostgreSQL 16, rollback migration, build image; mobile tsc/jest | `.github/workflows/ci.yml` |
| Hạn chế | `Http::preventStrayRequests()` chỉ ở 3 test → test có thể gọi URL thật nếu `.env` local có giá trị | `grep preventStrayRequests` |

## 10. Deploy / vận hành

| Mục | Hiện trạng | Bằng chứng |
|---|---|---|
| Backend | Push `main` → build image GHCR → SSH VPS → `git reset --hard origin/main` → `docker compose up --wait`; entrypoint tự `migrate --force` + seed; lỗi thì rollback **image** theo `.deployed-tag` (không rollback DB) | `.github/workflows/main.yml:95-160` |
| Backup DB | Không có bước backup trước migrate trong pipeline; không thấy lịch backup tự động trong repo; có backup theo yêu cầu từ Office và hướng dẫn `pg_dump` tay | `DEPLOY_VPS.md:370-372`, `OfficeSystemController.php` — lịch cron trên VPS: GIẢ THUYẾT, cần xác minh |
| Worker | `queue`, `queue-finance`, `scheduler` riêng; 24 lịch chạy (kéo Finance, đối soát, hết hạn điểm/voucher, hạng, audit sổ điểm, receipt push…) | `routes/console.php` |
| Giám sát | Office dashboard (stats/log/docker), webhook cảnh báo; chưa có error tracking (#281) và cảnh báo VPS chủ động (#262) | issue mở |
| Mobile | EAS (owner `bongtra-dev`), channel development/preview/production, runtime `appVersion`, OTA `eas update --branch production` | `mobile/eas.json`, `app.json:101-106` |

## 11. Đánh giá điểm 1–5

| Tiêu chí | Điểm | Lý do ngắn |
|---|---|---|
| Nghiệp vụ | 4 | Phủ gần đủ vòng đời hội viên; thiếu thu hồi điểm bill huỷ, xuất dữ liệu cá nhân, Web Order theo chi nhánh |
| Kiến trúc | 4 | Service rõ ràng, ledger idempotent, S2S HMAC tốt; vài service quá lớn |
| Bảo mật | 3 | Nền tốt nhưng OTP cố định cho mọi số được phép trên prod và chưa có OTP thật; dò SĐT |
| Chất lượng code | 4 | 0 TODO, quy ước chặt; Larastan 146 lỗi, Pint chưa sạch |
| Test | 4 | >1.000 test backend chạy được, CI có PostgreSQL; mobile test mỏng |
| Vận hành | 3 | Deploy tự động có rollback image; thiếu backup trước migrate, error tracking, cảnh báo chủ động |
| **Tổng** | **3,7 / 5** | |

## 12. Đề xuất

| Ưu tiên | Việc | Công (ngày-người) |
|---|---|---|
| 1 | Kiểm `.env` prod, gỡ `OTP_FIXED_CODE`; trong code chặn mã cố định khi `APP_ENV=production` (fail-closed) | 0,5 |
| 2 | Chọn và nối nhà cung cấp SMS/ZNS (kèm refresh token ZNS), đặt `OTP_DAILY_LIMIT` | 3–5 (phụ thuộc hợp đồng) |
| 3 | Thu hồi điểm/chi tiêu khi bill huỷ (Finance ghi `cancelled_bills` + Reversal cho phép âm + idempotent theo bill) — chờ CEO/Kế toán chốt Q10 | 5–8 |
| 4 | Thêm `pg_dump` trước bước migrate trong `main.yml` + lịch backup hằng ngày có kiểm tra khôi phục | 1–2 |
| 5 | Giảm dò SĐT: gộp `check-phone` vào luồng OTP hoặc throttle theo thiết bị + captcha | 1 |
| 6 | Office bắt buộc gửi phạm vi chi nhánh (hoặc Customer mặc định từ chối khi thiếu cờ "toàn chuỗi" rõ ràng) | 1 |
| 7 | Xuất dữ liệu cá nhân (#232) | 2–3 |
| 8 | Dọn Larastan/Pint rồi bỏ `continue-on-error`; ép rỗng `S2S_OUT_*`, URL ngoài trong `phpunit.xml`, bật `preventStrayRequests` toàn cục | 2–3 |
| 9 | Xoá thư mục `BongTraLoyalty-Customer-wtsegment`; cập nhật `[tệp hướng dẫn gốc repo]`/`PROJECT.md`/`DEPLOY_VPS.md` | 0,5 |
| 10 | Web Order link theo chi nhánh (#251); bật code signing OTA; tách `ClaimReconciler` | 3–4 |
