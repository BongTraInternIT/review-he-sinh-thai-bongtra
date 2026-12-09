# 41 — Dữ liệu và tích hợp

> Ngày chốt dữ liệu: 08-12-2026 · Ký hiệu: **[GT]** hoặc “GIẢ THUYẾT” = chưa xác minh. Mã lỗi xem [30-so-dang-ky-loi.md](30-so-dang-ky-loi.md).

## 1. Bản đồ DB

| Hệ thống | DB | Nơi chạy | Backup |
|---|---|---|---|
| Office | PostgreSQL 16 `bongtra-office_database` + Redis 7 | VPS-1 (Docker) | Office tự backup 3 lần/ngày (01h05, 12h35, 18h35), giữ 5 ngày, đẩy lên Google Drive (**đang đầy**, BUG-029) |
| Finance | PostgreSQL 16 + Redis 7 | VPS-2 (chung với Marketing) | Office gọi S2S `system/backup` |
| Marketing | PostgreSQL 16 `bongtra_marketing` (19 bảng) + Redis 7 | VPS-2 | như trên |
| Competency | PostgreSQL 16 `bongtra_competency` (15 bảng) + Redis 7 | VPS-1 | như trên |
| Union | PostgreSQL 17 `bongtraoffice_union` + Redis 7 | VPS-1 | như trên |
| Loyalty Customer | PostgreSQL 16 + Redis | VPS Loyalty | như trên |
| Loyalty Merchant | PostgreSQL 16 riêng (không dùng chung với Customer) | VPS Loyalty | như trên |
| FnB | MySQL/MariaDB, 4 connection (`mysql`, `legacy`=DB PreOrder, `workshop`, `analyst`) | cPanel | Tự backup vào **thư mục công khai** (BUG-001) |
| PreOrder | MySQL `bongtrav_preorder` | cPanel | **Không có backup trong app** (BUG-015) |
| Proposal | MySQL riêng | cPanel | Không có (BUG-015) |
| TuyenDung | MySQL | cPanel | Không có (BUG-015) |
| Backend Spring | PostgreSQL 17 (34 bảng, Flyway V1–V15) | Chưa deploy | — |

## 2. Nguồn sự thật (source of truth)

| Dữ liệu | Nguồn sự thật | Bên dùng | Cơ chế đồng bộ | Rủi ro lệch |
|---|---|---|---|---|
| Nhân viên, tài khoản, quyền, ca làm | Office | Competency, Union, Merchant, Finance (chi nhánh) | Webhook + job sync 6h (Competency); S2S (Merchant đăng nhập qua Office) | **Cao**: job sync Competency hỏng (BUG-054/055), không deactivate NV đã nghỉ (BUG-114), SSO 500 khi tạo lại tài khoản (BUG-056) |
| Hoá đơn bán hàng (POS FABI/IPOS) | FABI — **không có API**. Finance giữ bản sạch | Loyalty Customer (tích điểm), Office (lương, đo lường) | Mail D05 → n8n → Finance; Customer kéo `/api/loyalty` từ Finance | **Cao**: batch lỗi bị nuốt (BUG-045); đơn sửa/huỷ không cập nhật (BUG-046, 047); `cancelled-bills` luôn rỗng → điểm không bị thu hồi (BUG-049, 089) |
| Doanh thu Grab | Grab Merchant (cổng web) | Finance | Playwright `grab-fetcher` 08:15, chỉ lấy "hôm qua" | Thiếu ngày không tự bù (BUG-131); phụ thuộc giao diện bên thứ ba |
| Điểm, hạng, voucher | Loyalty Customer | Merchant, Office, Loyalty Website | API S2S HMAC; Customer→Merchant bằng events | Events chưa thấy chạy trên prod (BUG-103); landing ghi cứng hạng cũ (BUG-050) |
| Menu FABI | FABI | Finance/Office/Merchant | Quy trình import tay (`Loyalty/NghiepVu/import-menu-fabi/QUY_TRINH.md`) | Lệch nếu quên import |
| Đơn pre-order | PreOrder | FnB portal (đọc thẳng DB qua `legacy`) | Kết nối DB trực tiếp | Không đẩy sang FABI → doanh thu preorder nằm ngoài Finance [GT] |
| Ứng viên | TuyenDung (tạm) → Office | HR | Office kéo mỗi 5 phút; tin tuyển dụng đẩy bằng webhook | CV > 8MB bị bỏ mà không báo (BUG-133); PII giữ vĩnh viễn (BUG-123) |
| Lead tư vấn | Proposal, FnB | Marketing | Marketing kéo 30 phút một lần | Đánh dấu synced ngay khi đọc (BUG-160) |
| Hội viên FABI cũ | File xlsx (import 01-11) | Loyalty Customer | Import một lần | File vẫn nằm trong git và image (BUG-052) |

## 3. Sơ đồ luồng dữ liệu chính

Xem [02-kien-truc-tong-the.md](02-kien-truc-tong-the.md) và [03-luong-nghiep-vu.md](03-luong-nghiep-vu.md).

## 4. Rủi ro dữ liệu lớn nhất

1. **Mất doanh thu âm thầm trong Finance** (BUG-045). Sai số đó kéo theo sai điểm Loyalty, sai lương theo doanh thu và sai đo lường.
2. **Bill huỷ/sửa không lan sang các hệ thống sau** (BUG-046, 047, 049). Hệ quả là khách giữ điểm của bill đã huỷ.
3. **Office là điểm lỗi đơn của backup.** VPS-1 hỏng là mất bản backup cục bộ của mọi dịch vụ, trong khi Drive đã đầy (BUG-029). 4 DB MariaDB không có backup an toàn (BUG-015, BUG-001).
4. **Danh sách nhân viên ở Competency lệch Office** (BUG-054).

## 5. Chi tiết theo hệ thống

### Office Website · [chi tiết](10-he-thong/office-website.md)

- Office là BFF cho Finance (`finance-api/*`, kiểm quyền theo path), Marketing, Competency (SSO + proxy), Loyalty (`loyalty-api/{service}/*`), Union (`union-api/*`, Union tự quyết quyền theo `X-Actor`).
- Vào: webhook careers/competency/finance, service/merchant, service/union — đều HMAC (`config/s2s.php`).
- Nguồn sự thật: nhân sự/chấm công/ca ở DB Office; doanh thu/đo lường ở Finance; Công đoàn ở Union; Office đẩy danh mục NV/chi nhánh cho Competency/Finance qua `webhook/competency/*`, `webhook/finance/branches`.
- Rủi ro lệch: tên máy chấm công WiseEye đổi tên chi nhánh phải thêm alias tay (`SyncOps::mapMachineToBranchId`, KNOWN_ISSUES); đo lường đổi công thức “tại chỗ” làm đổi số kỳ cũ vì chưa chốt kỳ (#168); Loyalty sync staff phones/branches theo lịch.
- Chuỗi #91: Office bước H xong prod 04-12; vệ tinh còn #134, #140, #141.

### Finance · [chi tiết](10-he-thong/finance.md)

- Nguồn sự thật doanh thu: file FABI D05 (n8n mail mỗi sáng) + Grab CSV (grab-fetcher Playwright) + Shopee/XanhSM upload tay. Không có API IPOS/Grab.
- Grab: phiên `grab-fetcher/data/session.json` (cookie+localStorage+IndexedDB), sống <1 ngày → bắt buộc GRAB_USERNAME/PASSWORD trong `grab-fetcher/.env`; OTP/captcha sẽ làm dừng tự động (fetch-grab.mjs:327).
- Chống trùng 2 tầng: SHA1 file (ImportController.php:32-35) + order_code khác batch cùng source (CleanDataService.php:354-388). DB local: 0 order_code trùng >1 batch cùng nguồn; 261 batch, 261 chữ ký file khác nhau.
- 4.285 dòng sales_items có import_batch không khớp import_batches (GIẢ THUYẾT legacy — cần xác minh).
- Lịch sử: đợt trùng dòng 18-08-2026 (backup 121.036 dòng) → logic chống trùng viết lại 07-09-2026 (commit 56bb304).
- Đẩy sang Website: SPLH (debounce 30s), backup; sang Loyalty: bills/lines (cancelled-bills rỗng). Nhận từ Office: danh sách chi nhánh (cache 1h, không cache rỗng).
- Thay đổi VAT chỉ áp cho ngày tương lai (`after:today`), không tính lại dữ liệu cũ (đúng thiết kế).

### Marketing · [chi tiết](10-he-thong/marketing.md)

- Office → Marketing: HMAC `s2s:office` (+ key cũ X-API-Key nếu mode legacy/dual). Prod mode: GIẢ THUYẾT hmac (release PR #4 01-12, .env.example PR #5/#6 04-12) — cần xác minh VPS.
- Marketing không gọi Office; không lưu nhân viên/employee_code — danh tính chỉ từ claim token (office_account_id, employee_id).
- Đối tác: bongtra.vn & PreOrder-Proposal push (X-Client-Key) + Marketing pull (X-Pull-Key) mỗi 5'/30'. Nguồn sự thật tin tư vấn = hệ đối tác; Marketing xoá cứng.
- Contact email: nguồn sự thật = Marketing; bị xoá cứng khi bounce/unsubscribe (rủi ro mất dữ liệu MKT-03).
- DB Postgres riêng 19 bảng, 16 migration; queue/cache database.

### Competency · [chi tiết](10-he-thong/competency.md)

- Nguồn sự thật nhân viên = Office. Competency giữ bản sao `employee_syncs` (khoá `office_employee_id`), cập nhật bằng: (a) webhook employee-sync realtime (đúng cột), (b) org-sync → full job, (c) job 6h (hỏng, CMP-01/02), (d) nút sync tay.
- Office trả employee_code, work_email, phòng ban, vị trí, manager_id, status (BongTraOffice-Website/backend/app/Http/Controllers/Webhook/CompetencyReceiveController.php:197-219). employee_code NOT NULL nhưng không unique; giá trị '' khi Office chưa có mã.
- Rủi ro lệch: NV mới chỉ vào được qua webhook; NV nghỉ chỉ inactive qua webhook; nếu webhook lỗi → danh sách sai → sinh phiếu sai người/thiếu người.
- `accounts` (người đăng nhập) tách khỏi `employee_syncs`; liên kết bằng office_account_id/office_employee_id/work_email đều unique → tạo lại tài khoản Office gây 500 (CMP-03).
- created_by/uploaded_by lưu office_account_id (không FK, không cập nhật khi account đổi).
- Competency → Office: assessment-completed (HMAC nếu có S2S_OUT_OFFICE_SECRET), GET employees/departments/job-roles/branches (cache 1h).
- Mode S2S prod: GIẢ THUYẾT hmac (release PR #5 01-12; .env.example PR #8/#9) — xác minh VPS.

### Union (Công đoàn) · [chi tiết](10-he-thong/union.md)

- Nguồn sự thật nhân sự = Office; Union lưu snapshot (tên, cửa hàng, khối, FT/PT, DOB, giới tính; SĐT/email chỉ BCH ghim), đồng bộ 02:30 hằng ngày qua HMAC `employees/lookup` (`Console/Commands/SyncMemberSnapshots.php`). Không tự gỡ cờ người nghỉ việc (chủ ý).
- Lệch dữ liệu: DB local (bản sao prod) 16 active + 1 inactive; 14/16 có DOB, 16/16 có giới tính → 2 người thiếu DOB phía Office. Gender map "Nam/Nữ/male/female" (`Enums/Gender.php`), giá trị khác → null.
- Quyền là tổ hợp: Office khẳng định `is_hr`, `can_flag_membership`, `can_appoint_chair`, `can_view_system_audit` trong X-Actor; Union tự tính BCH theo chức vụ. Đổi permission Office ảnh hưởng ngay Union.
- Thông báo Union → Office qua queue (tries 5, backoff). Office circuit breaker 5 lỗi/30 s, cooldown 15 s.
- Sổ thu chi append-only, tiền nguyên VND, khoá tháng/quý; chứng từ chi phải đủ trước chốt tháng.

### Loyalty Customer · [chi tiết](10-he-thong/loyalty-customer.md)

- Nguồn sự thật điểm/hạng/voucher: DB Customer (PostgreSQL 16). Merchant và Office chỉ gọi API nội bộ HMAC.
- Nguồn hoá đơn: FABI → file d05 → Finance → Customer kéo `pos_invoices` (`FinancePullService.php:30`), đối soát T+1 (`ClaimReconciler.php:52`). Không có API FABI/IPOS trực tiếp.
- Claim chỉ thành điểm khi khớp bill d05 (chi nhánh + ngày kinh doanh + 5 ký tự cuối / mã đầy đủ); 1 bill = 1 claim, khoá dòng bill (`ClaimReconciler.php:945`).
- Rủi ro lệch: bill huỷ không trừ điểm (LCU-02); chi nhánh chưa ánh xạ mã Office → bill unmapped (`prompts/KNOWN_ISSUES.md:169`, đã có báo cáo `UnmappedBranchReport`); đơn WEB ORDER mặc định không tích (`KNOWN_ISSUES.md:174`).
- Ra ngoài: Expo push, bongtra.vn (banner/cửa hàng), Merchant events, webhook cảnh báo; SMS/ZNS chưa nối. Marketing S2S đang làm (#294).
- Nhập khách cũ FABI (`LegacyFabiImporter`), có ngày chốt `LegacyFabiCutoff`.

### Loyalty Merchant · [chi tiết](10-he-thong/loyalty-merchant.md)

- Không dùng chung DB. Office = nguồn quyền/ca/nhân viên/chi nhánh; Customer = nguồn điểm/hạng/voucher/chương trình/đánh giá/thành viên (ADR-007, ADR-020, ADR-021). Merchant không lưu số dư điểm.
- Merchant gửi dữ kiện hoá đơn (mã bill FABI, ngày, chi nhánh); Customer khớp với `pos_invoices` kéo từ Finance (d05 do n8n nhập) rồi mới xác nhận điểm → điểm có độ trễ (hôm sau, giờ do Office cấu hình).
- Gửi lại idempotent khi Customer lỗi (`earn:resync` 5 phút, breaker `customer:down` 30s) → rủi ro lệch trạng thái claim giữa Merchant và Customer nếu `service/events` không về (LMC-04).
- Bảng `branches` Merchant đồng bộ từ Office qua `PUT service/branches/active`.
- Menu Merchant không liên quan menu FABI (DEBT).

### Loyalty Website · [chi tiết](10-he-thong/loyalty-website.md)

- Không DB. Nguồn sự thật duy nhất: Customer `/api/v1` (auth OTP/PIN, me, points, orders, vouchers, rewards, redeem có Idempotency-Key).
- Rủi ro lệch: nội dung tĩnh (hạng, tỉ lệ tích, quyền lợi, chính sách) không đồng bộ với cấu hình chương trình trên Office/Customer (ADR-020).
- Phụ thuộc CORS + throttle OTP + chi phí SMS OTP phía Customer.

### Backend Spring · [chi tiết](10-he-thong/backend-spring.md)

- Không kết nối hệ thống nào; không có DB prod. Hoá đơn IPOS chỉ qua import CSV (`invoice/ingest/`, `docs/loyalty/invoice-csv.md`); chưa nối Finance `/api/splh/invoices` hay n8n d05.
- Nguồn sự thật Loyalty hiện tại là DB Laravel (Customer/Merchant), không phải repo này → rủi ro hai thiết kế sổ điểm song song nếu tiếp tục Java mà không chốt.
- Không S2S HMAC (#91) — dùng mô hình JWKS khác chuẩn hệ sinh thái hiện tại.

### FnB (bongtra.vn) · [chi tiết](10-he-thong/fnb.md)

- 4 kết nối MySQL (`mysql`, `legacy`, `workshop`, `analyst`) — `config/database.php:46-104`.
- Office kéo liên hệ `GET /api/sync/contacts` — HMAC S2S chỉ có trên `main` (PR #8, #9); nhánh đang xem còn `pull.key` cũ.
- App Loyalty đọc `GET /api/v1/public/{home-banners,branches}` → FnB là nguồn banner/chi nhánh cho app; bảng `branches` riêng (thêm 1 cách gọi chi nhánh, xem E7 doc 14).
- PreOrder (`preorder.bongtra.vn`) ↔ FnB qua token + `log-preorder-connection`.
- Chatbot → webhook n8n (URL lưu DB `site_settings`); phân tích tự động → Gemini.
- Doanh thu Grab/Shopee/XanhSM/FABI vẫn import được ở FnB song song Finance → rủi ro lệch số.

### PreOrder + Proposal · [chi tiết](10-he-thong/preorder.md)

- DB `bongtrav_preorder` được PreOrder và BongTraFnB (connection `legacy`) cùng đọc/ghi trực tiếp; không có API hợp đồng — BongTraFnB/app/Http/Controllers/Admin/PreOrderController.php:21,300,375.
- FnB → PO qua X-Admin-Token: resend-paid, manual-recover (fail-closed, hash_equals) — PreOrder2010Controller.php:890,1001.
- Không đẩy đơn sang FABI/POS; cửa hàng tự lên đơn nguồn "PRE ORDER" → doanh thu preorder và POS có thể lệch/đếm trùng (GIẢ THUYẾT — cần đối chiếu Finance).
- Xoá cứng đơn + sepay_transactions → không đối soát được tiền vào không có đơn. Việc ngay: count `sepay_transactions` matched không có đơn paid.
- Proposal ↔ Marketing: push X-Client-Key + pull X-Marketing-Pull-Key (fail-closed); Marketing kéo traffic mỗi 30' (BongTraOffice-Marketing/backend/routes/console.php:16).
- Chưa có S2S HMAC (#91) cho FnB↔PO và Proposal↔Marketing.

### Tuyển dụng · [chi tiết](10-he-thong/tuyen-dung.md)

- Office đẩy tin/option (POST /api/webhook/sync-post, sync-options, full-sync), kéo đơn (pull-applications + mark-synced, CV base64) và lượt truy cập (pull-visits) — tất cả qua HMAC #91.
- TuyenDung đẩy lượt xem về Office (/api/webhook/careers/receive-view) qua job SyncViewToOffice.
- Nguồn sự thật ứng viên: Office; TuyenDung giữ bản sao vô thời hạn → hai nơi chứa PII.
- Rủi ro lệch: CV >8MB không về Office (TDG-01); option chi nhánh map theo label → entity_id (CareerApiController.php:183-192) — đổi tên chi nhánh ở Office mà chưa sync option thì branch_ids null.

### Hạ tầng, CI/CD & tài liệu

- **Nguồn backup prod duy nhất cho 7 DB Postgres** là Office (VPS-1): Office gọi S2S `POST /api/system/backup` của Finance, Marketing, Competency, Union, Loyalty Customer, Merchant rồi gom vào `backend/backups/<ngày>/service-*/`. Theo tên file: 3 lần/ngày **01h05, 12h35, 18h35** (`DB_BACKUP/prod-2026-12-08/`). Office là điểm lỗi đơn: VPS-1 hỏng thì mất cả bản backup local của mọi dịch vụ; chỉ còn Drive (đang đầy, #158). [CODE] `routes/console.php:134-147`, `HUONG-DAN-TAI-DB-PROD.md` bảng nguồn.
- **4 DB MariaDB trên cPanel** (FnB `bongtrav_website`, PreOrder, Proposal, TuyenDung) **không nằm trong luồng backup Office**. FnB tự backup vào thư mục công khai (SEC-01); PreOrder/Proposal/TuyenDung không có backup trong app → phụ thuộc backup của nhà cung cấp hosting **[GT]**. PreOrder chứa đơn + thanh toán SePay.
- Chạy local: DB là bản sao prod (Postgres từ 02/04/08-12, MariaDB qua export phpMyAdmin). `import-prod-all.sh` làm sạch: đổi mật khẩu, xoá token push/phiên/OTP, tắt Drive/email/URL nguồn; `safety-check.sh` chặn mail/push/webhook ra ngoài. [CODE] `local-dev/import-prod-all.sh:1-15`, `safety-check.sh`.
- Tích hợp liên service ở local được mô tả đủ 15 đường (`local-dev/README.md` mục 2.1) — nhưng là trạng thái **trước #91 HMAC** (header key tĩnh); prod đã chuyển HMAC từ 03-12 (theo #157). [DOC lỗi thời một phần]
