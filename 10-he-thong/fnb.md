# BongTraFnB (website bongtra.vn + portal nội bộ cũ)
> Repo `BongTraFnB/` (GitHub `BongTraFnB/BongTraFnB`) · nhánh đang xem `feat/preorder-the-wondertea-land` (HEAD `447ee6d`, 10-11-2026, **lùi 5 commit** so với `origin/main` `c4741b3`, 21 file dirty/untracked) · ngày chốt 08-12-2026. Các phát hiện quan trọng đã kiểm lại trên `origin/main`.

## 1. Tổng quan
| Mục | Nội dung |
|---|---|
| Mục đích | Website công ty bongtra.vn (giới thiệu, sản phẩm, cửa hàng, bài viết, tuyển dụng, liên hệ, sự kiện/minigame) + **portal nội bộ** `/portal` (marketing CMS, HR tuyển dụng, đánh giá CSAT, pre-order theo mùa, module "accountant" phân tích doanh thu cũ) + API public cho app Loyalty |
| Trạng thái | **Prod** — deploy tự động khi push `main` qua FTP lên cPanel (`.github/workflows/deploycPanel.yml`) |
| Người dùng | Khách vãng lai; nội bộ: CEO, Marketing, HR, kế toán, quản lý chi nhánh (role 1–7) |
| DB | MySQL, 4 connection: `mysql`, `legacy`, `workshop`, `analyst` (`config/database.php:46-104`); 28 migration |
| Hạ tầng | cPanel shared host; **docroot = thư mục gốc Laravel**, không phải `public/` (phát hiện 04-12-2026, ghi chú nội bộ dự án) |

## 2. Stack & cấu trúc code
Laravel **9.52.21** (`composer.lock`; README ghi sai "Laravel 10"), PHP ^8.0.2 (CI build PHP 8.2), Blade + Bootstrap 5 + jQuery, Vite.

| Thư mục | Ghi chú |
|---|---|
| `app/` | 26.043 LOC PHP |
| `app/Http/Controllers/Admin` | 31 controller (CMS, preorder, review import, account…) |
| `app/Http/Controllers/Analyst` | 18 controller, 4.983 LOC — phân tích doanh thu Grab/Shopee/XanhSM/FABI (chức năng trùng Finance) |
| `app/Http/Controllers/{Client,Portal,API,Event}` | Web công khai, login, API |
| `resources/views/pages/` | client, admin, marketing, hr, accountant, staff, event, it, portal |
| `prompts/` (tracked, 40+ file .md) | Tài liệu kiến trúc/ENV/DEPLOY — **được FTP lên docroot** |
| `public/assets` | 482 file tĩnh tracked |
| Tổng tracked | 1.016 file; 187 commit từ 23-06-2025 |

## 3. Danh sách tính năng
| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| Trang giới thiệu, sản phẩm, "Vị trà hoàn hảo" filter, cửa hàng | Đã có | Khách | `routes/web.php:78-101` |
| Tin tức / bài viết, chuyện của trà, hashtag, sitemap | Đã có | Khách, Marketing | `routes/web.php:99-122`, `PostController`, `TeaStoryController` |
| Tuyển dụng (danh sách, chi tiết, đếm click ứng tuyển) | Đã có (không nhận hồ sơ, chỉ đếm click/redirect) | Khách, HR | `routes/web.php:87,124-127`, `CareerController` (role 1,3,4) |
| Liên hệ (Turnstile + throttle 5/phút) → Office kéo qua `/api/sync/contacts` (HMAC trên main) | Đã có | Khách, Marketing | `routes/web.php:89-91`, `origin/main:app/Support/S2s/ServiceSignature.php` |
| Đăng ký nhận email ưu đãi, gửi bulk, huỷ đăng ký (signed URL) | Đã có | Khách, Marketing | `routes/web.php:104-110,238-244` |
| Pre-order theo mùa (set hoa trà 08-03, 20-10) | Đã có, **copy-paste mỗi mùa** | Marketing | `Admin/PreOrder0803Controller.php` (664), `PreOrder2010Controller.php` (1.063) |
| Pre-order Giáng sinh "The Wondertea Land" (10–17/12/2026) | **Dở dang — chưa commit**, campaign bắt đầu sau 2 ngày | Marketing | `?? app/Http/Controllers/Admin/PreOrderWonderteaLandController.php`, `git diff routes/web.php` (+10 route) |
| Đánh giá CSAT (import Grab/Shopee/Sheet, xếp hạng) | Đã có | QL chi nhánh, CEO | `routes/web.php:154-200`, `ReviewImport*Controller` |
| Module accountant (doanh số, xử lý dữ liệu, khuyến mãi, phân tích tự động Gemini) | Đã có nhưng **trùng Finance**, phân quyền bị vô hiệu (FNB-03) | Kế toán | `routes/web.php:293-330` |
| Chatbot (proxy tới webhook n8n) | Đã có | Khách | `routes/web.php:138`, `Admin/ChatbotController.php` |
| Minigame/game, trang sự kiện Tết | Đã có | Khách | `routes/web.php:113-116` |
| API public cho app Loyalty: home-banners, branches | Đã có | App Loyalty | `routes/api.php` (`/v1/public/*`, throttle 60/phút) |
| Nhận file FABI qua API key | Đã có | n8n/automation | `API/FABIUploadController.php` |
| Backup DB tự động hằng đêm + dọn dữ liệu cũ | Đã có | — | `app/Console/Kernel.php:22-35`, `Commands/DatabaseBackup.php` |

## 4. API & tích hợp
| Hướng | Endpoint / đích | Xác thực | Bằng chứng |
|---|---|---|---|
| Office → FnB | `GET /api/sync/contacts` | `pull.key` → HMAC (#91, chỉ trên `main`) | `routes/api.php`, PR #8/#9 |
| App Loyalty → FnB | `GET /api/v1/public/home-banners`, `/branches` | Không (public, throttle) | PR #2, `34d2a66` |
| PreOrder → FnB | `POST /api/log-preorder-connection` | `secret` trong body so với `env('LOG_ACCESS_APIKEY')` | `routes/api.php:37-56` |
| Automation → FnB | `POST /api/upload-fabi-report` | header `X-API-KEY` | `API/FABIUploadController.php:12-15` |
| FnB → PreOrder | `PREORDER_API_URL` + token | Bearer | `config/services.php:44-45` |
| FnB → n8n | webhook chatbot (lưu trong `site_settings`) | — | `ChatbotController.php:22` |
| FnB → Gemini | phân tích tự động | API key | `prompts/ENVIRONMENT.md:15` |

## 5. DB / schema chính
MySQL `mysql` (website/CMS: posts, careers, branches, contacts, reviews, email_promotions, site_settings, accounts/users, user_permissions…), `analyst` (dữ liệu doanh thu, import batches, partner financial), `workshop`, `legacy`. 28 migration (2025-12 → 2026-10-13); phần lớn schema có từ trước khi có migration (không đầy đủ). Không truy vấn dữ liệu.

## 6. Lỗi đã biết
| ID | Mô tả | Mức | Bằng chứng | Issue GH | Trạng thái |
|---|---|---|---|---|---|
| FNB-01 | Docroot = gốc Laravel; repo **không có** `.htaccess` ở gốc (chỉ `public/.htaccess`). Server có `.htaccess` gốc ngoài repo chặn `.env`, `composer.*`… nhưng **không chặn `storage/`** → `storage/logs/laravel.log` tải công khai | P0 | `git ls-files \| grep htaccess` → chỉ `public/.htaccess`; deploy `server-dir: /` (`deploycPanel.yml`); kiểm hộp đen 04-12 | Chưa thấy issue riêng trên repo FnB | Mở (cách sửa: `.htaccess` deny qua FTP) |
| FNB-02 | Backup DB ghi vào `base_path('backups')` = **trong docroot**, tên đoán được `<tên_db>_YYYY-MM-DD.sql.gz`, chạy mỗi đêm cho 4 DB. Nếu `.htaccess` gốc không chặn `/backups` → tải được toàn bộ DB | P0 — **GIẢ THUYẾT, cần xác minh** (chủ hệ thống kiểm `.htaccess` trên server qua FTP) | `app/Console/Commands/DatabaseBackup.php:34,51`; `app/Console/Kernel.php:22-25` | — | Cần xác minh |
| FNB-03 | Module accountant: bỏ middleware role, các `permission:` bị comment, `EnsureBranchAccess` comment luôn lệnh `deny` → **mọi tài khoản portal** xem/xoá dữ liệu doanh thu mọi chi nhánh (vd `DELETE /accountant/doanh-so-ban-hang/order`, order-correction) | P1 | `routes/web.php:295-310` (comment "Removed role:1,4,7"); `app/Http/Middleware/EnsureBranchAccess.php` (2 dòng `// return $this->deny`) | — | Mở |
| FNB-04 | `/api/log-preorder-connection` ghi `$request->all()` (kèm `secret`) vào `laravel.log` → kết hợp FNB-01, secret lộ công khai; dùng `env()` trong route (null khi `config:cache`) | P1 | `routes/api.php:38-40` (có trên `origin/main:routes/api.php:38`) | — | Mở |
| FNB-05 | `POST /portal/login` không throttle/khoá tài khoản → dò mật khẩu | P1 | `routes/web.php:131`; `Portal/LoginController.php:26` không có RateLimiter | — | Mở |
| FNB-06 | Campaign Wondertea Land (10/12) chưa commit, nhánh lùi 5 commit so với main (main có HMAC #91, fix liên hệ #10); `routes/web.php` sửa ở cả hai phía → nguy cơ conflict/trễ lịch | P1 | `git status`, `git rev-list --left-right --count HEAD...origin/main` = `0 5` | — | Mở |
| FNB-07 | Trùng tên route `preorder_complete` (`routes/web.php:245,252`) → form trang set hoa trà cũ post sang `PreOrder0803Controller` | P3 | `pre-order-set-hoa-tra.blade.php:434` | — | Mở (campaign cũ) |
| FNB-08 | `/chatbot-proxy`, `/track-click`, `/bai-viet/send_email`, `/tuyen-dung/*/apply-click` không throttle/turnstile → spam, đốt chi phí xử lý n8n, làm sai số click | P2 | `routes/web.php:87,104,126,138,141` | — | Mở |
| FNB-09 | Lịch sử git vẫn chứa `storage/logs/laravel.log` (9.150 dòng) dù PR #6 đã xoá khỏi cây | P2 | `git show --stat 1c24a00`; `git log --all -- storage/logs` (10 commit) | PR #6 | Một phần |

## 7. Phát sinh / workaround / nợ kỹ thuật
- TODO/FIXME: 1 (`app/Console/Commands/DataCleaner.php:39`) — ít, nhưng nợ chủ yếu nằm ở **code bị comment** (phân quyền accountant, deny trong middleware).
- Pre-order: mỗi mùa một controller/route/view mới (0803: 664 dòng, 2010: 1.063 dòng). WIP đang refactor đúng hướng (`PreOrderWonderteaLandController extends PreOrder2010Controller`, chỉ đổi hằng số) nhưng chưa commit.
- Module accountant (4.983 LOC) trùng chức năng Finance → hai nguồn sự thật doanh thu.
- `public/storage` là symlink tuyệt đối tới máy dev (`/Users/.../storage/app/public`) — chỉ local.
- 21 file dirty/untracked gồm nhiều `.DS_Store` chưa vào `.gitignore`.
- README sai phiên bản Laravel; file rỗng `php` ở gốc repo.
- PR #3, #5 đóng không merge; quy trình dev→main bằng PR đồng bộ thủ công (#4, #7, #9).

## 8. Bảo mật
| Hạng mục | Hiện trạng |
|---|---|
| `.env` tracked? | **Không** — `git log --all -- .env` rỗng, `.gitignore` có `.env`, `.env.backup`, `.env.production`. Không thấy secret hard-code (quét `git grep` mẫu khoá phổ biến) |
| `.htaccess` | Chỉ `public/.htaccess` (Laravel mặc định). Không có bảo vệ gốc trong repo → phụ thuộc file thủ công trên server (FNB-01) |
| Log trong git | Đã gỡ khỏi cây ở PR #6 (10-11), còn trong lịch sử (FNB-09); `.gitignore` có `/storage/logs` |
| Deploy | FTP **không mã hoá** (`protocol: ftp`, port 21) đẩy cả repo lên docroot: `prompts/*.md` (kiến trúc, tên biến môi trường), `README.md`, `routes/`, `database/` bị phục vụ dạng tĩnh nếu không chặn |
| Upload | Admin import có `mimes`; ảnh preorder `image|max:2048`; FABI API kiểm extension + API key, nhưng giữ **tên file gốc** do client gửi (`FABIUploadController.php:31-33`) |
| Laravel 9 | Hết hỗ trợ bảo mật từ 02-2024 |
| Phân quyền | Role-based theo `role_id` cứng; accountant/branch access bị vô hiệu (FNB-03) |
| Form public | Liên hệ/feedback có Turnstile + throttle (tốt); login/chatbot/email thì không |

## 9. Test & chất lượng code
- **0 test** (không có thư mục `tests/`). CI chỉ build asset + FTP, không lint, không test.
- Không có PHPStan/Pint config.

## 10. Deploy / vận hành
- Push `main` → GitHub Actions → `npm run build` → FTP-Deploy toàn repo (trừ `.git`, `node_modules`, `.env`, `vendor/**`, log, cache). `vendor/` **không deploy** → composer trên server quản lý tay.
- Cron cPanel chạy `schedule:run`; backup 4 DB 00:00–02:00, **lưu cùng server** (không offsite), sau đó `data:clean` xoá dữ liệu cũ khi đã có backup hôm nay (`Kernel.php:27-35`) → mất server = mất cả dữ liệu lẫn backup.
- Không giám sát/alert; log file 23 MB tăng dần (theo kiểm 04-12).

## 11. Đánh giá điểm 1–5
| Tiêu chí | Điểm | Ghi chú |
|---|---|---|
| Nghiệp vụ | 4 | Đủ cho website + marketing; preorder chạy được mỗi mùa |
| Kiến trúc | 2 | Website + portal + phân tích doanh thu dồn một app; trùng Finance |
| Bảo mật | 1 | Docroot sai, log công khai, backup trong docroot (giả thuyết), phân quyền bị comment, login không throttle |
| Chất lượng code | 2 | Copy-paste theo mùa, code bị comment |
| Test | 1 | 0 test |
| Vận hành | 2 | Có CI deploy nhưng FTP thường, backup cùng máy |
| **Tổng** | **2,0** | |

## 12. Đề xuất
| Ưu tiên | Việc | Công (ngày-người) |
|---|---|---|
| P0 ngay | Upload `.htaccess` deny cho `storage/{logs,framework,app}` (cho phép `storage/app/public`), `backups/`, `prompts/`, `database/`, `routes/`, `*.md`; xoá/rotate `laravel.log`; xác minh FNB-02 | 0,5 |
| P0 ngay | Rotate các secret có thể đã vào log (LOG_ACCESS_APIKEY, …); bỏ `Log::info($request->all())` | 0,5 |
| P1 | Chuyển backup ra ngoài docroot (`storage/app/backups` + deny) và copy offsite | 1 |
| P1 | Khôi phục phân quyền accountant (`permission:` + `deny` trong `EnsureBranchAccess`) hoặc tắt hẳn module (Finance đã thay) | 1 |
| P1 | Throttle `/portal/login` (5/phút + khoá) và các endpoint public còn lại | 0,5 |
| P1 | Rebase WIP Wondertea Land lên `main`, commit, PR trước 10/12 | 0,5 |
| P2 | Đổi docroot sang `public/` (cần cPanel) hoặc deploy chỉ `public/` qua FTPS; bỏ `prompts/` khỏi deploy | 1–2 |
| P2 | Gộp preorder thành 1 controller tham số hoá campaign; thêm test smoke tối thiểu | 3 |
| P3 | Nâng Laravel 9 → 11/12 | 5–8 |
