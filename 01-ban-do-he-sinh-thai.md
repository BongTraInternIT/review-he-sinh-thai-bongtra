# 01 — Bản đồ hệ sinh thái

> Ngày chốt dữ liệu: 08-12-2026 · Số liệu repo/commit: [99 §1](99-phu-luc-bang-chung.md#1-kiểm-kê-repo) · Điểm: mục 11 của từng file trong [10-he-thong/](10-he-thong/).

## 1. Danh sách hệ thống

| # | Hệ thống | Repo | Mục đích | Stack | Owner đề xuất* | Trạng thái | Domain | DB | Điểm /5 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | [Office Website](10-he-thong/office-website.md) | BongTraOffice-Website (backend + frontend + mobile) | Quản trị nội bộ: nhân sự, chấm công/phân ca, đơn từ, lương, tài liệu, tuyển dụng… **BFF/gateway** cho mọi dịch vụ con; quản trị Loyalty | Laravel (PHP), React + TS (Vite), Expo (React Native) | Tech lead (Kiệt) / Hùng | **Prod**, phát triển rất tích cực | `office.bongtra.vn`, API `bo-api.bongtra.vn` | PostgreSQL 16 + Redis | 3,0 |
| 2 | [Finance](10-he-thong/finance.md) | BongTraOffice-Finance (backend + grab-fetcher) | Kho doanh thu đa kênh (FABI D05, Grab, Shopee, XanhSM), báo cáo, đối soát, đo lường, agent phân tích | Laravel, Node/Playwright | Hùng | **Prod** | API `bo-api-finance.bongtra.vn` | PostgreSQL 16 + Redis | 3,0 |
| 3 | [Marketing](10-he-thong/marketing.md) | BongTraOffice-Marketing | Hộp thư tư vấn, traffic, email marketing | Laravel (Modules) | Chưa rõ | **Prod** | nội bộ (qua Office) | PostgreSQL 16 | 3,0 |
| 4 | [Competency](10-he-thong/competency.md) | BongTraOffice-Competency (+ worktree `-wtsync`) | Đánh giá năng lực NV (UI nằm trong Office) | Laravel | Chưa rõ | **Prod** (job sync NV hỏng) | nội bộ | PostgreSQL 16 | 2,75 |
| 5 | [Union](10-he-thong/union.md) | BongTraOffice-Union | Công đoàn: đoàn viên, BCH, bản tin, thu chi, phản hồi | Laravel 13 | Hùng | **Prod** từ 28-11 | không mở cổng ngoài | PostgreSQL 17 | 3,9 |
| 6 | [Loyalty Customer](10-he-thong/loyalty-customer.md) | Loyalty/BongTraLoyalty-Customer (API + app) | Thành viên khách hàng: OTP, điểm, hạng, voucher, đổi quà; nguồn sự thật điểm | Laravel, Expo | Hùng | API **prod**; app chờ Google duyệt | `api-loyalty-customer.bongtra.vn` | PostgreSQL 16 + Redis | 3,7 |
| 7 | [Loyalty Merchant](10-he-thong/loyalty-merchant.md) | Loyalty/BongTraLoyalty-Merchant | App thu ngân: nhận diện khách, tích điểm, áp voucher | Laravel, Expo | Hùng | **Prod**; app chờ duyệt | API Merchant | PostgreSQL 16 riêng | 3,8 |
| 8 | [Loyalty Website](10-he-thong/loyalty-website.md) | Loyalty/BongTraLoyalty-Website | Landing + tra cứu điểm cho khách (không phải trang quản trị) | React + TS (Vite), nginx | Chưa rõ | **Prod**, đứng yên từ 09-11 | `loyalty.bongtra.vn` | Không (gọi Customer API) | 3,2 |
| 9 | [Backend Spring](10-he-thong/backend-spring.md) | BongTraBackend (**không có remote**) | Prototype IAM + Loyalty bằng Java | Spring Boot 4, Java | Chưa có | **Thử nghiệm, chưa deploy**; bị thực tế vượt qua | — | PostgreSQL 17 (34 bảng) | 3,5 (vận hành 1) |
| 10 | [FnB](10-he-thong/fnb.md) | BongTraFnB | Website công ty + `/portal` nội bộ (CMS, CSAT, pre-order, accountant cũ) | Laravel 9 (EOL) | Chưa rõ (chỉ có FTP) | **Prod** — đang lộ log + backup | `bongtra.vn` | MySQL (4 connection) | 2,0 |
| 11 | [PreOrder](10-he-thong/preorder.md) | BongTraPreOrder | Đặt trước set quà theo mùa + thanh toán SePay | Laravel | Chưa rõ | **Prod** (bản đợt 20/10); đợt Giáng sinh đang làm | `preorder.bongtra.vn` | MySQL | 1,8 |
| 11b | [PreOrder-Proposal](10-he-thong/preorder.md) | BongTraPreOrder-Proposal | Landing B2B "Quà 20/10 cho doanh nghiệp" | Laravel | Marketing | Prod, **nội dung hết hạn** | `proposal.bongtra.vn` | MySQL | 3,2 |
| 12 | [Tuyển dụng](10-he-thong/tuyen-dung.md) | BongTraTuyenDung | Site tuyển dụng công khai, nhận CV | Laravel | HR + IT | **Prod** | `tuyendung.bongtra.vn` (tài liệu ghi sai `careers.`) | MySQL | 3,2 |

\* Cột "Owner đề xuất" là đề xuất của review, dựa trên lịch sử commit và [vai trò dự án](#3-con-người-và-sở-hữu). Owner chính thức do CEO/tech lead chốt ([52](52-cau-hoi-mo.md)).

## 2. Thư mục khác trong `BongTra/`

| Thư mục | Là gì | Đánh giá |
|---|---|---|
| `local-dev/` | Bộ script chạy toàn bộ hệ sinh thái ở local, nạp DB bản sao prod, runbook #91 | Rất kỹ nhưng **ngoài git** (BUG-062) |
| `docker-db/` | Compose DB dùng chung cho dev cũ | Lỗi thời một phần |
| `DB_BACKUP/` | Dump prod 7 DB Postgres + file bảng công | **Dữ liệu nhạy cảm trên laptop** (BUG-126) |
| `DEV_ZONE/`, `BaoCaoBanHang/` | Excel/CSV nghiệp vụ: doanh thu, đo lường, voucher, tracking | Dữ liệu nhạy cảm, không quản lý phiên bản |
| `Loyalty/NghiepVu/` | Kiến thức FABI, quy trình import menu, rà soát Merchant | Tài liệu nghiệp vụ tốt |
| `Loyalty/backups/` | 3,3 GB bundle repo + dump + env | Dữ liệu nhạy cảm |
| `docs/`, `docs-bongtra/`, file `.md` ở gốc | Tài liệu nghiệp vụ, audit kỹ thuật, đề xuất | Nhiều bản, có bản lỗi thời ([99 §4](99-phu-luc-bang-chung.md#4-tài-liệu-đã-kiểm-kê)) |
| `review-*`, `docs-bongtra/danh-gia-*` | Các review cũ | Đối chiếu ở [32](32-doi-chieu-review-cu.md) |
| `_worktree-backup-2026-12-01/` | Patch #91 đã merge | Có thể lưu trữ rồi xoá |
| `BongTraOffice-Website-union-bff/` | Thư mục rỗng | Xoá |

## 3. Con người và sở hữu

- **CEO**: đặt luật nghiệp vụ, duyệt ưu tiên.
- **Tech lead (Kiệt)**: duyệt kiến trúc.
- **Hùng**: người triển khai chính của Loyalty, Union, #91 và đa số việc vận hành.
- Commit tập trung vào rất ít tài khoản. Ví dụ 94% commit của Loyalty Customer đến từ 1 người ([32](32-doi-chieu-review-cu.md), F-004). **Bus factor ≈ 1** ở hầu hết hệ thống. Đây là một rủi ro chính ([50](50-rui-ro.md)).
- Repo GitHub nằm ở org `BongTraFnB`, gói Free. Một phần issue Loyalty lại nằm ở `BongTraInternIT/BongTraLoyalty`.

## 4. Hạ tầng (tóm tắt, chi tiết ở [42](42-devops-van-hanh.md))

| Nơi chạy | Hệ thống |
|---|---|
| VPS-1 (Docker) | Office, Competency, Union (+ điều phối backup cho mọi DB Postgres) |
| VPS-2 (Docker, 2 vCPU/4 GB) | Finance (+ grab-fetcher), Marketing |
| VPS Loyalty (Docker) | Loyalty Customer, Merchant, Website |
| cPanel dùng chung (LiteSpeed, cùng 1 IP) | FnB, PreOrder, Proposal, TuyenDung + 4 DB MySQL |
| Dịch vụ ngoài | GHCR, Google Drive (backup), EAS/Expo (build, OTA, push), n8n (import D05), SePay, Gmail SMTP, Cloudflare (tunnel dev, Turnstile), Google Gemini (agent Finance) |
