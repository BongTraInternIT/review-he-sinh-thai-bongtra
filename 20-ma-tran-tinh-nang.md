# 20 — Ma trận tính năng

> Ngày chốt dữ liệu: 08-12-2026 · Ký hiệu: **[GT]** hoặc “GIẢ THUYẾT” = chưa xác minh. Mã lỗi xem [30-so-dang-ky-loi.md](30-so-dang-ky-loi.md).

Trạng thái dùng thống nhất: **Đã có** (chạy trong code, có trên prod) · **Dở dang** (có code nhưng chưa xong, đang ẩn sau cờ hoặc chưa merge) · **Chỉ trên tài liệu** (đã mô tả hoặc lên kế hoạch, chưa có code).

## 1. Tổng quan theo năng lực nghiệp vụ

| Năng lực | Hệ thống chính | Hệ thống phụ / tích hợp | Trạng thái | Người dùng | Ghi chú / lỗi liên quan |
|---|---|---|---|---|---|
| Nhân sự, hồ sơ, hợp đồng | Office | Competency (sync NV), Union (cờ đoàn viên) | Đã có | HR, NV | BUG-006, BUG-039 |
| Chấm công, phân ca, đăng ký ca | Office (web + mobile) | — | Đã có (phân ca còn 20/26 lỗi) | SM, NV | BUG-041, BUG-042 |
| Lương / doanh thu lập lương | Office | Finance (doanh thu) | Đã có | C&B | BUG-038 |
| Đơn từ, phê duyệt, họp, thông báo, ticket, khảo sát, CSAT | Office | — | Đã có | NV, BO | BUG-077 |
| Tuyển dụng (đăng tin, nhận CV) | Office (HR) | TuyenDung (site công khai), FnB (`/portal` cũ) | Đã có | HR, ứng viên | BUG-133, BUG-123/124 |
| Đánh giá năng lực | Competency (UI trong Office) | Office (SSO, gateway) | Đã có; job sync NV hỏng | NV, quản lý, HR | BUG-054…057 |
| Công đoàn | Union (UI web + mobile Office) | Office BFF | Đã có (prod 28-11) | Đoàn viên, BCH, HR | BUG-053 |
| Doanh thu đa kênh (FABI D05, Grab, Shopee, XanhSM) | Finance | n8n, grab-fetcher, Office BFF | Đã có | Kế toán, Marketing | BUG-045, BUG-046, BUG-131 |
| Đo lường (định mức NVL, kiểm kê, huỷ hàng) | Finance + Office | — | Dở dang (30 MEA mở, chưa chốt kỳ nào) | SM, kế toán | BUG-028, BUG-043, BUG-044, BUG-048 |
| Agent chat phân tích tài chính | Finance | Google Gemini API | Đã có | Kế toán | BUG-092 |
| Marketing: hộp thư tư vấn, traffic, email marketing | Marketing | Office, PreOrder-Proposal, FnB | Đã có | Marketing | BUG-058, BUG-118…122 |
| Loyalty khách: đăng ký OTP, điểm "Bông", hạng, voucher, đổi quà, tin tức, push | Loyalty Customer (app + API) | Finance (d05), Merchant, Office | Đã có (API prod; app đang chờ duyệt Google Play) | Khách | BUG-009, BUG-049 |
| Tích điểm tại quầy, áp voucher | Loyalty Merchant (app thu ngân) | Customer, Office (đăng nhập) | Đã có; Đơn hàng/Thực đơn **Dở dang** (cờ tắt) | Thu ngân, SM | BUG-027, BUG-102 |
| Web tra cứu điểm + landing Loyalty | Loyalty Website | Customer API | Đã có (nội dung landing lệch thực tế) | Khách | BUG-050 |
| Quản trị Loyalty (điều chỉnh điểm, chương trình, dump) | Office | Customer, Merchant | Đã có | BO, CSKH | BUG-036, BUG-037 |
| Loyalty trên nền Java (IAM/JWKS, sổ điểm…) | Backend Spring | — | **Chỉ trên tài liệu / prototype**, chưa deploy | — | BUG-060, BUG-132 |
| OTP thật (SMS/ZNS) | Loyalty Customer | — | **Chỉ trên tài liệu** (đang dùng mã cố định hoặc log) | Khách | BUG-009 |
| Website công ty, CMS, minigame | FnB (bongtra.vn) | Marketing (lead) | Đã có | Khách, Marketing | BUG-001, BUG-002 |
| Pre-order set quà theo mùa + thanh toán SePay | PreOrder | FnB (portal đọc DB `legacy`) | Đã có (đợt 20/10); đợt Giáng sinh **Dở dang** | Khách, NV | BUG-003…005, BUG-018 |
| Landing B2B nhận báo giá | PreOrder-Proposal | Marketing (kéo lead) | Đã có, nội dung hết hạn | DN, Marketing | BUG-160, BUG-161 |
| Sao lưu và khôi phục mọi DB | Office (điều phối) | 6 dịch vụ Postgres, Google Drive | Đã có; Drive đầy, MariaDB nằm ngoài luồng | IT | BUG-029, BUG-015 |
| Menu FABI → hệ thống | Quy trình `Loyalty/NghiepVu/import-menu-fabi` | Finance/Office/Merchant | Đã có (chạy tay theo quy trình) | IT, Marketing | — |
| App Office trên CH Play | Office mobile | EAS | Đã có (live 07-12); commit build CH Play chưa push | NV | BUG-087 |

## 2. Chi tiết theo từng hệ thống (trích từ review hệ thống)

### Office Website · [chi tiết](10-he-thong/office-website.md)

| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| Auth mật khẩu/PIN/mã 1 lần, phiên, đổi MK bắt buộc | Đã có | Tất cả | `AuthController.php` |
| RBAC permission + page + phạm vi chi nhánh | Đã có | Admin | `CheckPermission.php`, `config/page_permissions.php` |
| Hồ sơ NS, thăng chức, thử việc, đào tạo | Đã có | HR/SM | `EmployeeController.php` |
| Chấm công WiseEye, bảng công, xuất PDF/Excel/ZIP | Đã có | HR/SM/NV | `Services/Attendance/*` |
| Phân ca, đăng ký ca, SPLH | Đã có | SM/NV | `ShiftController.php`, `SplhController.php` |
| Nghỉ phép, ngày lễ | Đã có | NV/HR | `LeaveService.php` |
| Đơn từ/phê duyệt nhiều bước | Đã có | Tất cả | `ApprovalRequestController.php` |
| Ưu đãi nội bộ NV, e-voucher | Đã có (đang sửa #84) | NV/thu ngân | `InternalPerkOrderService.php` |
| Tuyển dụng | Đã có | HR | `CandidateController.php` |
| Tài liệu, hướng dẫn | Đã có | Tất cả | `DocumentController.php`, `Guides/*` |
| Ticket, họp, khảo sát, thông báo | Đã có | Tất cả | controllers tương ứng |
| Sự kiện Marketing | Đã có | MKT/NV | `MarketingEventService.php` |
| CSAT | Đã có | CEO/MKT | `CsatController.php` |
| Đo lường (BFF Finance + mobile huỷ/đồng kiểm) | Đã có, chưa tin cậy | Kế toán/SM | #168 |
| Loyalty admin | Đã có | Loyalty | `routes/api.php:384-414` |
| Công đoàn (proxy) | Đã có | BCH/đoàn viên | `UnionProxyController.php` |
| Competency SSO/proxy | Đã có; nhắc hạn chưa làm | HR | #145 |
| Backup Drive + DR mode | Đã có; Drive đầy | IT | #158 |
| App lên CH Play | Dở dang | NV | #170, worktree playstore |

### Finance · [chi tiết](10-he-thong/finance.md)

| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| Import D05 (tay + n8n) | Đã có | Kế toán/n8n | ImportController.php:20-74 |
| Import Grab (tay + grab-fetcher 08:15) | Đã có | Kế toán/hệ thống | grab-fetcher/src/fetch-grab.mjs |
| Import Shopee/XanhSM + gộp đơn app trong D05 | Đã có | Kế toán | D05AppOrderService.php |
| Dashboard/báo cáo bán hàng/KPI/upsell/combo | Đã có | Kế toán/BGĐ | DashboardController, SalesReportController |
| Doanh thu lập lương | Đã có | C&B | routes/api.php dashboard/payroll-revenue* |
| Traffic/heatmap | Đã có | Marketing | CustomerTrafficController |
| Khuyến mãi/campaign/voucher audit | Đã có | Marketing | PromotionController, CampaignController |
| Đối soát doanh thu | Đã có | Kế toán | RevenueReconciliationController |
| Order corrections, đơn nhân viên uống | Đã có | Kế toán/ca trưởng | OrderCorrectionController, EmployeeDrinkOrderService |
| VAT theo ngày hiệu lực | Đã có | Kế toán | VatRateController (PR #15) |
| Đo lường (kiểm kê, huỷ hàng, đồng kiểm, so sánh) | Đã có, còn 30 mục review | QLCH/Kế toán | routes measurement/*; #168 |
| API Loyalty bills/lines | Đã có | Loyalty | LoyaltyApiController (PR #2,#14,#25) |
| API Loyalty cancelled-bills | Dở dang | Loyalty | LoyaltyExportService.php:494 |
| SPLH feed + backup cho Website | Đã có | Website | SplhController, SystemBackupController |
| Agent chat + sửa cấu hình | Đã có | quyền finance.training | AgentController, FinanceAgentService |
| CI test trên PR | Chưa có | – | PR #13 closed |

### Marketing · [chi tiết](10-he-thong/marketing.md)

| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| SSO Office → token 8h | Đã có | NV marketing | AuthController.php |
| Hộp thư tư vấn (push/pull/đọc/xoá) | Đã có | Marketing | Modules/Consultation |
| Traffic thống kê | Đã có | Marketing | Modules/Traffic |
| Cấu hình nguồn | Đã có | Marketing | Modules/Sources |
| Email marketing (contact/template/campaign/test-send/asset) | Đã có | Marketing | Modules/EmailMarketing |
| Opt-in / unsubscribe | Đã có | Khách | UnsubscribeService.php |
| Giám sát hệ thống / log / activity log | Đã có | Admin | routes/api.php:23-29 |
| Backup qua API | Đã có | Hệ thống | SystemBackupController.php |

### Competency · [chi tiết](10-he-thong/competency.md)

| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| SSO Office → JWT | Đã có (lỗi #4) | Mọi NV | AuthController.php |
| Từ điển năng lực (nhóm/loại/năng lực/chỉ báo) | Đã có | HR | routes/api.php:63-75 |
| Template + mức kỳ vọng | Đã có | HR | routes/api.php:78-79,119 |
| Chu kỳ đánh giá (tạo/kích hoạt/sinh phiếu/phân công/đóng) | Đã có | HR | routes/api.php:82-90 |
| Tự kích hoạt chu kỳ 07:00 | Đã có (không thông báo) | Hệ thống | ActivateDueCycles.php |
| Nhắc deadline | Dở dang (chỉ comment) | — | routes/console.php |
| Làm phiếu self/manager, nháp, nộp, so sánh | Đã có | NV/QL | routes/api.php:93-102 |
| Công bố kết quả | Đã có | HR | AssessmentCycleController.php:214-235 |
| Báo cáo + export | Đã có | HR/view_all | ReportController.php |
| Kho tài liệu vị trí | Đã có | HR | PositionProfileController.php |
| Sync NV webhook/job/tay | Đã có; job hỏng | Hệ thống | §DATA_INTEGRATION |
| Giám sát hệ thống/log | Đã có | Admin | routes/api.php:52-55 |

### Union (Công đoàn) · [chi tiết](10-he-thong/union.md)

| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| Gắn/gỡ đoàn viên (toggle) | Đã có | HR, Chủ tịch (+Admin ở API) | routes/api.php membership; AbilityResolver.php |
| Đặt Chủ tịch từ Office | Đã có | HR/Admin có union.chair_appoint | routes/api.php chair |
| Chức vụ + bộ quyền + sắp xếp | Đã có | Chủ tịch/được giao | Position.php:68-76 |
| Bổ nhiệm BCH, nhiệm kỳ | Đã có | board.appoint | BoardAssignmentController |
| Danh sách đoàn viên + lọc + sắp theo chức vụ | Đã có (perf ở PR #15 chưa merge) | Đoàn viên | MemberDirectoryService.php |
| DOB/giới tính (phân quyền xem, lọc) | Đã có 03-12 | BCH | MemberListResource.php:26-47 |
| Xuất CSV | Đã có | member.export | MemberController.php:55 |
| Sửa ngày kết nạp | Đã có 01-12 | member.manage | routes/api.php joined-on |
| Sync snapshot hằng ngày | Đã có | Hệ thống | routes/console.php |
| Bản tin (ảnh/video/bình luận ảnh/cảm xúc/đối tượng) | Đã có | Đoàn viên | routes posts/comments |
| Tài liệu & thư mục | Đã có | document.* | DocumentController |
| Thu chi, duyệt chi, chốt tháng/quý, báo cáo | Đã có | Kế toán/Chủ tịch | FinanceService.php |
| Chứng từ (thu bắt buộc, chi bổ sung sau) | Đã có 01/03-12 | Kế toán | FinanceService.php:160-164,330-339 |
| Phản hồi | Đã có | Đoàn viên/BCH | routes feedback |
| Nhật ký append-only | Đã có | BCH, Office dashboard | AuditLogController |
| Backup qua Office | Đã có | Office | BackupExporter.php |
| Mobile Office Công đoàn | Đã có (OTA) | Nhân viên | Office mobile/screens/Union (51 file, origin/main) |
| Cache ứng dụng | Không có | — | grep Cache:: |
| Quét virus | Chỉ trên tài liệu | — | KNOWN_ISSUES |

### Loyalty Customer · [chi tiết](10-he-thong/loyalty-customer.md)

| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| Đăng nhập SĐT + OTP (không có Zalo login) | Đã có code, OTP thật chưa nối | Khách | `OtpService.php`, #247 |
| PIN + sinh trắc | Đã có | Khách | `PinService.php`, `biometricService.ts` |
| Đồng ý NĐ13, xoá tài khoản + ẩn danh | Đã có | Khách | `routes/api.php:107-120`, `AnonymizeDeletedCustomers` |
| Xuất dữ liệu cá nhân | Chỉ trên tài liệu | Khách | #232 |
| Thẻ QR động HMAC | Đã có | Khách/thu ngân | `MemberCardTokenService.php` |
| Tích tại quầy + khách tự quét + đối soát T+1 | Đã có | Thu ngân/khách | `EarnClaimService.php`, `SelfScanClaimService.php`, `ClaimReconciler.php` |
| Cờ gian lận + duyệt Office | Đã có | Office | `EarnClaimFlagger.php` |
| Thu hồi điểm bill huỷ | Dở dang | Hệ thống | LCU-02 |
| Hạng (chu kỳ, giữ hạng, ân hạn) | Đã có | Khách | `TierPeriodService.php` |
| Đổi quà → voucher FABI, kho mã | Đã có | Khách | `RewardRedemptionService.php` |
| Voucher tự động (hạng/khách mới/sinh nhật/giới thiệu) | Đã có | Khách | `VoucherAutoGrantService.php`, `Listeners/Grant*` |
| Merchant validate/redeem/revert voucher | Đã có | Thu ngân | `MerchantVoucherService.php` |
| Tặng Bông, giới thiệu bạn | Đã có | Khách | `PointGiftService.php`, `GrantReferralRewards.php` |
| Hết hạn điểm/voucher + nhắc | Đã có | Hệ thống | `routes/console.php` |
| Tin tức duyệt 2 bước + push Expo + receipt | Đã có | Office/khách | `PublishNewsJob.php`, `CheckPushReceiptsCommand` |
| Ticket CSKH, đánh giá cửa hàng, góp ý | Đã có | Khách/Merchant/Office | `routes/api.php:145,171-179,214-218` |
| Phân nhóm, chiến dịch | Đã có (API) | Office | `routes/api.php:316-328` |
| Web Order iPOS | Dở dang | Khách | LCU-04 |
| Giám sát VPS, backup theo yêu cầu | Đã có | Office/IT | `OfficeSystemMonitorController.php` |
| Popup cập nhật app, OTA | Đã có | Khách | `features/app-update`, `eas.json` |

### Loyalty Merchant · [chi tiết](10-he-thong/loyalty-merchant.md)

| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| Đăng nhập SSO Office (mật khẩu/PIN/QR), PIN, đổi MK | Đã có | Nhân viên | `routes/api.php:35-39,77-79` |
| RBAC merchant.* từ Office | Đã có | Nhân viên | `EnsureOfficePermission.php`, PR #42 |
| Kiểm ca thu ngân | Đã có | Thu ngân | `EnsureCashierShift.php` |
| Tích điểm theo bill (SĐT/QR, OCR bill FABI, chi nhánh khác, chặn nguồn không tích) | Đã có | Thu ngân | `EarnRequestService.php`, PR #44, #55, #57 |
| Báo sự cố tích điểm + chat CSKH + ảnh | Đã có | Thu ngân/CHT | `routes/api.php:119-126` |
| Áp/hoàn voucher, tổng voucher theo ca | Đã có | Thu ngân | PR #7, #8 |
| Thành viên, sổ điểm, voucher ví (qua Customer) | Đã có | Thu ngân/CHT | `StoreDataGateway.php` |
| Chương trình + in A4, đánh giá + trả lời | Đã có | Nhân viên/CHT | `ProgramController`, `ReviewController` |
| Trạng thái quán, giờ mở cửa | Đã có | CHT | `Services/Branch/*` |
| Dashboard, doanh thu, leaderboard, bất thường, audit, compensation, lịch ca | Đã có | CHT | `routes/api.php:84-104` |
| Push + hộp thư thông báo | Đã có | Nhân viên | `Services/Notification/*` |
| Quản lý phiên bản app / popup cập nhật | Đã có | Tất cả | PR #63 |
| Đơn hàng | Dở dang (seed, cờ tắt) | — | `OrderService.php` |
| Thực đơn / bật tắt món | Dở dang (seed, cờ tắt, không nối FABI) | — | `MenuSeeder.php` |
| Đặt món iPOS Web Order | Đã gỡ | — | CONTEXT_MAP §6b |

### Loyalty Website · [chi tiết](10-he-thong/loyalty-website.md)

| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| Landing giới thiệu chương trình | Đã có (nội dung sai — LWS-01) | Công chúng | `LandingPage/services/landingService.ts` |
| Chính sách VI/EN | Đã có (tĩnh) | Công chúng | `Policy/services/*` |
| Đăng nhập OTP/PIN, consent, hồ sơ, PIN | Đã có | Khách | `Member/Login/services/authService.ts` |
| Dashboard thành viên (điểm, lịch sử, đơn, voucher, QR) | Đã có | Khách | `Member/Dashboard/services/memberService.ts` |
| Đổi quà bằng điểm | Đã có | Khách | `memberService.ts:33-34` |
| Dashboard quản trị Loyalty | Chỉ trên tài liệu | — | [tệp hướng dẫn gốc repo]:3 |
| Python | Không phải tính năng — tool skill thiết kế vendor | — | `prompts/skills/ui-ux-pro-max/scripts` |

### Backend Spring · [chi tiết](10-he-thong/backend-spring.md)

| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| IAM/RBAC/JWKS/refresh/audit | Đã có, chưa deploy | Admin | `iam/`, `AuthFlowIT`, `RbacIT` |
| Đăng nhập khách SĐT+OTP | Dở dang (OTP chỉ log) | Khách | `member/otp/LogOtpSender.java` |
| Sổ điểm append-only, lot, luật phiên bản | Đã có | Hệ thống | `V8__loyalty_ledger.sql` |
| Import hoá đơn IPOS CSV, coverage | Đã có | Back-office | `invoice/` |
| Quét bill → điểm chờ, đối soát | Đã có | Khách | `ClaimIT`, `ReconciliationIT` |
| Hạng tháng, hết hạn điểm, voucher sinh nhật | Đã có | Khách | `LoyaltyJobsIT` |
| Dùng điểm tại quầy | Đã có (token Office giả lập) | Thu ngân | `RedemptionIT` |
| Back-office API | Đã có (không UI) | Back-office | `BackOfficeIT` |
| Push/inbox | Dở dang (push log) | Khách | `LogPushNotifier.java` |
| Đặt hàng/thanh toán | Chỉ trên tài liệu | — | `Loyalty/de-xuat-…22-11-2026.md` |

### FnB (bongtra.vn) · [chi tiết](10-he-thong/fnb.md)

| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| Trang giới thiệu/sản phẩm/cửa hàng/filter | Đã có | Khách | `routes/web.php:78-101` |
| Tin tức, chuyện của trà, sitemap | Đã có | Khách, Marketing | `PostController`, `SitemapController` |
| Tuyển dụng (hiển thị + đếm click) | Đã có | Khách, HR | `CareerController`, `routes/web.php:87,124-127` |
| Liên hệ → Office | Đã có | Khách, Marketing | `routes/web.php:89-90`, PR #8/#10 |
| Email ưu đãi + unsubscribe | Đã có | Marketing | `routes/web.php:104-110,238-244` |
| Pre-order 08-03, 20-10 | Đã có | Marketing | `PreOrder0803Controller`, `PreOrder2010Controller` |
| Pre-order Wondertea Land 10–17/12 | Dở dang (chưa commit) | Marketing | `PreOrderWonderteaLandController.php` untracked |
| CSAT reviews (import Grab/Shopee/Sheet) | Đã có | QL chi nhánh | `ReviewImport*Controller` |
| Accountant/phân tích doanh thu | Đã có, trùng Finance | Kế toán | `Analyst/` |
| Chatbot n8n | Đã có | Khách | `ChatbotController.php` |
| Minigame, sự kiện Tết | Đã có | Khách | `routes/web.php:113-116` |
| API public cho app Loyalty | Đã có | App Loyalty | `routes/api.php`, PR #2 |
| Backup DB tự động | Đã có (sai vị trí) | — | `DatabaseBackup.php` |

### PreOrder + Proposal · [chi tiết](10-he-thong/preorder.md)

| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| Đặt set theo mùa, nhận/giao | Đã có | Khách | routes/web.php:20-61 |
| QR SePay + webhook | Đã có (lỗi P0/P1) | Khách | routes/api.php:8 |
| Mail xác nhận | Đã có | Khách | app/Mail/OrderPaidMail.php |
| Giữ kho lockForUpdate | Đã có (tốt) | Hệ thống | app/Services/StockService.php |
| Tra cứu đơn | Đã có (lộ PII) | Khách | SearchController.php |
| Đặt nội bộ PIN | Đã có | Nhân viên | routes/web.php:43-46 |
| Giữ đơn / gửi lại mail / xác nhận tay từ FnB | Đã có | Back Office | BongTraFnB PreOrder2010Controller |
| Đẩy đơn sang FABI | Không có | — | grep |
| Đợt "The Wondertea Land" 25/12 | Dở dang (theme ở origin/dev, copy chưa commit, prod chưa có) | Khách | git status, gh activity |
| Proposal: form báo giá B2B → Marketing | Đã có, nội dung hết hạn | Marketing | BongTraPreOrder-Proposal/routes |

### Tuyển dụng · [chi tiết](10-he-thong/tuyen-dung.md)

| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| Danh sách/chi tiết tin | Đã có | Ứng viên | routes/api.php:17-18 |
| Nộp đơn + CV | Đã có | Ứng viên | CareerApiController.php:81-265 |
| Chống spam (Turnstile, throttle, khoá IP/device, dedup 24h) | Đã có | — | CareerApiController.php:86-216 |
| Lượt xem/lượt truy cập → Office | Đã có | HR | CareerApiController.php:42-60; TrackSiteVisit.php |
| Sync tin/option từ Office, tải ảnh | Đã có | HR | WebhookController.php |
| S2S HMAC | Đã có (prod hmac) | — | PR #1-#4 |
| Admin trên site | Không có (quản lý ở Office) | — | routes/web.php |
| Đồng ý dữ liệu cá nhân | Không có | Ứng viên | grep |
| Purge/retention | Không có | — | routes/console.php |

### Hạ tầng, CI/CD & tài liệu

| Tính năng hạ tầng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| Deploy tự động GHCR + SSH (8 repo Docker) | Đã có | Dev | `main.yml` |
| Deploy FTP cPanel (4 repo) | Đã có (không an toàn) | Dev | `deploycPanel.yml` |
| Backup tự động 7 DB Postgres + Drive | Đã có, Drive lỗi | IT | `console.php`, #158 |
| Trang quản lý/restore backup Office (`/backups`, `BACKUP_MODE`) | Đã có | Admin | `BackupController`, `BackupRestoreController` |
| S2S HMAC (#91) | Đã lên prod mọi chiều (03/04-12); bước H gỡ key cũ + docs còn mở | — | #91, #134, #140, #141 mở |
| Môi trường local đủ 14 dịch vụ + safety-check + import prod có làm sạch | Đã có (ngoài git) | Dev | `local-dev/` |
| Staging | Chỉ trên tài liệu (tunnel máy dev) | — | OPS-05 |
| Giám sát/cảnh báo tập trung | Không có | — | DEVOPS |
| Pipeline phát hành mobile | Không có (làm tay) | — | OPS-07 |
