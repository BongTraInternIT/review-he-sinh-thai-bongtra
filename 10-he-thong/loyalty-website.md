# BongTraLoyalty-Website (web công khai Loyalty — loyalty.bongtra.vn)
> Repo `BongTraFnB/BongTraLoyalty-Website` · nhánh `dev` @ `2e82e08` (11-11-2026) · `origin/main` @ `f990c93` (chỉ hơn dev 3 merge commit, **không khác nội dung** — `git diff origin/dev origin/main` rỗng) · ngày chốt 08-12-2026

## 1. Tổng quan
| Mục | Nội dung |
|---|---|
| Mục đích **thực tế trong code** | SPA công khai cho **khách hàng thành viên**: trang giới thiệu chương trình (landing), trang chính sách (điều khoản, quyền riêng tư… VI/EN), **tra cứu điểm**: đăng nhập OTP/PIN rồi xem hạng, lịch sử điểm, đơn, voucher, đổi quà, mã QR thành viên |
| Mô tả **trong tài liệu** | `[tệp hướng dẫn gốc repo]:3` và `prompts/ARCHITECTURE.md:4,14` gọi là "web dashboard **quản trị** Loyalty cho khối vận hành/văn phòng" → **lệch thực tế** (không có màn quản trị nào; quản trị Loyalty nằm ở Office) |
| Người dùng | Khách hàng (công chúng) |
| Trạng thái | **Production** tại `loyalty.bongtra.vn` (VPS chung với Customer, cổng 127.0.0.1:8070) — `prompts/DEPLOY_VPS.md` §0. Không phát triển thêm từ 09-11-2026 (commit code cuối `ce88663`) |
| DB | Không có. Website là client thuần gọi **Customer API** `/api/v1` (`frontend/src/pages/Member/services/customerClient.ts:10-33`) |
| Python | **Không phải một phần của sản phẩm**: 4 script + 7 test Python thuộc bộ công cụ thiết kế được vendor vào `prompts/skills/ui-ux-pro-max/` (kèm 3 file `__pycache__/*.pyc` bị commit) |

```mermaid
flowchart LR
  U[Khách - trình duyệt] --> W[nginx SPA loyalty.bongtra.vn]
  W -. bundle JS .-> U
  U -- X-API-Key public + Bearer thành viên --> C[Customer API /api/v1]
```

## 2. Stack & cấu trúc code
| Thư mục | Nội dung | Quy mô |
|---|---|---|
| `frontend/src/pages/LandingPage` | Landing, nội dung **ghi cứng** trong `services/landingService.ts` | 9 component |
| `frontend/src/pages/Policy` | Chính sách VI/EN, ghi cứng `UPDATED_AT = "03/11/2026"` | `services/policyService.ts`, `policyContentEn.ts` |
| `frontend/src/pages/Member/{Login,Dashboard}` | Đăng nhập OTP/PIN, đồng ý điều khoản, hoàn thiện hồ sơ, đặt PIN; dashboard thành viên 5 tab | 19 component, 8 hook |
| `frontend/src/pages/_template` | Khung module trống | |
| Hạ tầng | `frontend/Dockerfile` (node 22 build → nginx 1.27), `frontend/nginx.conf`, `docker-compose.yml`, `.github/workflows/main.yml` | |
| `prompts/` | Tài liệu agent + skill thiết kế (78 file) | |
| Tổng | React 18.3 + TS 5.7 + Vite 6 + Tailwind 3, React Router 7, axios | `src`: 115 file, ~6,7k LOC; 244 file tracked; 8 commit, 5 PR |

## 3. Danh sách tính năng
| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| Landing giới thiệu quyền lợi, hạng, cách tích điểm | Đã có (nội dung tĩnh, **sai so với cấu hình thật** — LWS-01) | Công chúng | `src/pages/LandingPage/services/landingService.ts` |
| Trang chính sách VI/EN | Đã có (tĩnh) | Công chúng | `src/routes/*.tsx` `chinh-sach/:slug`, `Policy/services/*` |
| Đăng nhập OTP / PIN qua Customer | Đã có | Khách | `Member/Login/services/authService.ts` |
| Đồng ý điều khoản, hoàn thiện hồ sơ, đặt PIN | Đã có | Khách | `authService.ts` `/me/consents`, `/me/profile`, `/me/pin/setup` |
| Dashboard: hạng/điểm, lịch sử điểm, đơn hàng, voucher, mã QR | Đã có | Khách | `Member/Dashboard/services/memberService.ts:20-31` |
| Đổi quà bằng điểm (có Idempotency-Key) | Đã có | Khách | `memberService.ts:33-34`, `hooks/useRewardRedeem.ts` |
| Giới hạn gửi OTP phía trình duyệt | Đã có (chỉ lớp UI) | Khách | `Login/hooks/useOtpQuota.ts`, `prompts/GOLDEN_RULES.md:162` |
| Dashboard quản trị Loyalty | **Chỉ trên tài liệu** (không có code) | — | `[tệp hướng dẫn gốc repo]:3`, `prompts/ARCHITECTURE.md` |

## 4. API & tích hợp
- **Gọi ra duy nhất**: Customer `/api/v1` — `auth/pin-login`, `auth/otp/request|verify`, `auth/logout`, `me`, `me/consents`, `me/profile(-setup)`, `me/pin/setup`, `home`, `points/transactions`, `me/orders`, `me/vouchers(+counts)`, `rewards`, `rewards/{id}/redeem`.
- Header: `X-API-Key` = `VITE_CUSTOMER_API_KEY` (đóng vào bundle, **công khai** theo thiết kế — `GOLDEN_RULES.md:21` 1.9) + `Authorization: Bearer` token thành viên lưu `sessionStorage` (`src/utils/memberSession.ts`).
- Không S2S/HMAC, không n8n, không webhook. Biến `.env.example` còn `VITE_MERCHANT_API_URL`, `VITE_FINANCE_API_URL`, `VITE_API_BASE_URL`, `DEV_PROXY_TARGET` **không được code dùng** (`grep import.meta.env src` chỉ ra 2 biến Customer).
- Phụ thuộc Customer: CORS cho `loyalty.bongtra.vn`, throttle OTP (`otp-request`, `OTP_DAILY_LIMIT`) là chốt chặn thật.

## 5. DB / schema chính
Không có DB, không migration. Dữ liệu client: `sessionStorage.bt_member_session` (token + hạn), `localStorage.bt_otp_quota`, `localStorage.theme`.

## 6. Lỗi đã biết
| ID tạm | Mô tả | Mức | Bằng chứng | Issue GH | Trạng thái |
|---|---|---|---|---|---|
| LWS-01 | Landing công khai ghi cứng hạng **Member/Silver/Gold/Diamond** với ngưỡng 0/3.000/5.000/10.000 điểm, trong khi hạng thật là 4 hạng Mầm/Chồi/Lá/Bông Xinh (`silver/gold/platinum/diamond`) cấu hình ở Office/Customer; ghi "Tích điểm trên mọi hoá đơn" trong khi Merchant chặn nguồn bill không được tích (#300) và "1.000đ = 1 điểm" không đọc từ cấu hình | P1 | `frontend/src/pages/LandingPage/services/landingService.ts:9,56-100`; `Loyalty/NghiepVu/ra-soat-merchant-12-11-2026/BAO_CAO.md` §1 (tên hạng thật); Merchant PR #57 | — | Mở |
| LWS-02 | Trang chính sách ghi cứng trong code, ngày cập nhật cố định 03/11/2026; phiên bản văn bản khách "đồng ý" lấy từ API Customer → nguy cơ nội dung hiển thị ≠ phiên bản đã đồng ý | P2 | `Policy/services/policyService.ts:4`; `authService.ts` `acceptConsents(documents{type,version})` | — | GIẢ THUYẾT — cần đối chiếu Customer |
| LWS-03 | `npx eslint src` **crash** (`TypeError: Cannot read properties of undefined (reading 'recommended')` ở `eslint.config.js:15`) — lint không chạy được | P3 | Lệnh đã chạy 08-12-2026 | — | Mở |
| LWS-04 | Tài liệu mô tả sai bản chất hệ thống (dashboard quản trị) | P3 | `[tệp hướng dẫn gốc repo]:3`, `prompts/ARCHITECTURE.md:4,14` | — | Mở |

## 7. Phát sinh / workaround / nợ kỹ thuật
- TODO/FIXME: 0.
- **Dependency thừa từ template admin**: `apexcharts`, `react-apexcharts`, `react-data-table-component`, `flatpickr`, `react-flatpickr`, `date-fns`, `@heroicons/react`, `xlsx`, `sweetalert2`, `react-dropzone`, `react-helmet-async` — 0 import trong `src` (grep). CSS `.apexcharts-*` thừa ở `src/index.css:163-171`. `npm audit --omit=dev`: 1 lỗ hổng **high** (nhiều khả năng `xlsx` 0.18.5, không được bundle vì không import).
- `package.json` `homepage: https://bongtra.vn` sai domain; `README.md` gốc encode UTF-16 (hiện ký tự rác).
- `__pycache__/*.pyc` commit trong `prompts/skills/...`.
- Nội dung nghiệp vụ (quyền lợi, hạng, chính sách) ghi cứng thay vì đọc từ Customer (Customer đã có `tiers`, `rewards`, consent versions).
- Nhánh: `dev` = `main` về nội dung; không nhánh thừa.

## 8. Bảo mật
| Điểm | Đánh giá | Bằng chứng |
|---|---|---|
| Secret trong bundle | Chỉ `VITE_CUSTOMER_API_KEY` (key định danh client, công khai theo thiết kế). Không có secret server-side. `.env` không bị track | `customerClient.ts:11`, `.gitignore:15` |
| Token thành viên | `sessionStorage` (mất khi đóng tab), xoá khi 401 | `utils/memberSession.ts` |
| XSS | Không dùng `dangerouslySetInnerHTML`; link từ API qua `safeUrl()` chỉ cho http/https/đường dẫn nội bộ | `utils/format.ts:23-31` |
| Header HTTP | Có `nosniff`, `X-Frame-Options SAMEORIGIN`, `Referrer-Policy`; **không có CSP, HSTS, Permissions-Policy** (HSTS có thể ở proxy host — chưa kiểm) | `frontend/nginx.conf` |
| Chống spam OTP | Giới hạn trình duyệt chỉ là UI; chốt chặn ở Customer | `GOLDEN_RULES.md:162` |
| Deploy | SSH `root` vào VPS Customer từ Actions (`VPS_USER=root`) | `prompts/DEPLOY_VPS.md` §3 |

## 9. Test & chất lượng code
| Chỉ số | Giá trị |
|---|---|
| Unit/e2e test frontend | **0** |
| `tsc --noEmit -p tsconfig.app.json` | 0 lỗi (chạy 08-12-2026) |
| ESLint | Cấu hình có nhưng crash (LWS-03) |
| CI | Chỉ deploy; **không** chạy lint/tsc trên PR (build `tsc -b && vite build` trong Dockerfile là chốt duy nhất) |
| Test Python | 7 file test thuộc skill thiết kế, không liên quan sản phẩm |

## 10. Deploy / vận hành
- Push `main` (paths `frontend/**`, compose, workflow) hoặc chạy tay → build image GHCR với build-arg `VITE_CUSTOMER_API_URL/KEY` từ GitHub Variables (Dockerfile dừng nếu thiếu) → SSH `/var/www/BongTra/BongTraLoyalty-Website` → `compose pull/up --wait` → rollback tag cũ nếu lỗi (`.github/workflows/main.yml`).
- Container nginx 0.15 CPU / 48 MB, healthcheck `/healthz`. SPA fallback `try_files … /index.html`; `/assets` cache 1 năm.
- Đổi key/URL Customer bắt buộc build lại bundle.

## 11. Đánh giá điểm 1–5
| Tiêu chí | Điểm | Lý do |
|---|---|---|
| Nghiệp vụ | 3 | Luồng tra cứu/đổi quà đủ; nội dung công khai sai hạng/quy tắc (LWS-01) |
| Kiến trúc | 4 | SPA mỏng, một client API, không giữ dữ liệu; phù hợp quy mô |
| Bảo mật | 4 | Không secret, token sessionStorage, safeUrl; thiếu CSP |
| Chất lượng code | 3 | tsc sạch, cấu trúc module rõ; ESLint hỏng, nhiều dependency thừa, tài liệu sai |
| Test | 1 | Không có test, CI không kiểm |
| Vận hành | 4 | CI/CD + rollback + healthcheck |
| **Tổng** | **3,2 / 5** | |

## 12. Đề xuất
| Ưu tiên | Việc | Công (ngày-người) |
|---|---|---|
| 1 | Sửa landing: lấy hạng/ngưỡng/quyền lợi từ Customer `tiers` (hoặc tối thiểu sửa tay đúng tên hạng + bỏ "mọi hoá đơn") — cần Marketing duyệt nội dung | 0,5–1,5 |
| 2 | Đối chiếu nội dung chính sách với phiên bản consent ở Customer; cân nhắc lấy văn bản từ API | 1 |
| 3 | Sửa ESLint, thêm job CI `lint + tsc` cho PR | 0,5 |
| 4 | Gỡ dependency thừa (đặc biệt `xlsx`), dọn `.env.example`, `.pyc`, `homepage` | 0,25 |
| 5 | Viết lại `[tệp hướng dẫn gốc repo]`/`ARCHITECTURE.md` cho đúng vai trò "web thành viên công khai" | 0,25 |
| 6 | Thêm CSP/HSTS (nginx container hoặc proxy host) | 0,25 |
| 7 | Vài test e2e (Playwright) cho đăng nhập OTP/PIN + đổi quà trên môi trường dev | 1–2 |
