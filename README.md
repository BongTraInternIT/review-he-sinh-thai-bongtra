# Review toàn diện hệ sinh thái Bông Trà — 08-12-2026

> **Ngày chốt dữ liệu:** 08-12-2026 (code: working tree + `origin/*` sau `git fetch` tối 08-12; GitHub: tối 08-12).
> **Phương pháp:** chỉ đọc. Không sửa code, không commit hay push vào các repo được review, không chạy migration, không ghi dữ liệu lên prod. Với prod, chỉ gửi request `HEAD`/`GET` để đọc mã trạng thái. Với DB local (bản sao prod), chỉ chạy `COUNT`/schema. Báo cáo không chứa giá trị secret hay dữ liệu dòng.

## Cách đọc

| Bạn là | Đọc |
|---|---|
| **CEO / tech lead (10 phút)** | [00-tom-tat-dieu-hanh.md](00-tom-tat-dieu-hanh.md) → [52-cau-hoi-mo.md](52-cau-hoi-mo.md) (mục A) |
| **Dev mới** | [01](01-ban-do-he-sinh-thai.md) → [02](02-kien-truc-tong-the.md) → [03](03-luong-nghiep-vu.md) → file hệ thống mình phụ trách trong [10-he-thong/](10-he-thong/) |
| **Team lập backlog** | [30-so-dang-ky-loi.md](30-so-dang-ky-loi.md) → [51-lo-trinh-khac-phuc.md](51-lo-trinh-khac-phuc.md) → [50-rui-ro.md](50-rui-ro.md) |

## Mục lục

| File | Nội dung |
|---|---|
| [00-tom-tat-dieu-hanh.md](00-tom-tat-dieu-hanh.md) | Sức khỏe từng hệ thống, top 10 rủi ro, top 10 việc cần làm |
| [01-ban-do-he-sinh-thai.md](01-ban-do-he-sinh-thai.md) | Danh sách hệ thống/repo: mục đích, stack, owner, trạng thái, domain, DB |
| [02-kien-truc-tong-the.md](02-kien-truc-tong-the.md) | Sơ đồ Mermaid: dịch vụ, DB, luồng dữ liệu, S2S HMAC, n8n, FABI, Grab, EAS/OTA |
| [03-luong-nghiep-vu.md](03-luong-nghiep-vu.md) | Luồng end-to-end: bán hàng → finance, loyalty, union, tuyển dụng, preorder, menu FABI, đo lường |
| [10-he-thong/](10-he-thong/) | 12 file, mỗi hệ thống một file, cùng khung 12 mục: [office-website](10-he-thong/office-website.md) · [finance](10-he-thong/finance.md) · [marketing](10-he-thong/marketing.md) · [competency](10-he-thong/competency.md) · [union](10-he-thong/union.md) · [loyalty-customer](10-he-thong/loyalty-customer.md) · [loyalty-merchant](10-he-thong/loyalty-merchant.md) · [loyalty-website](10-he-thong/loyalty-website.md) · [backend-spring](10-he-thong/backend-spring.md) · [fnb](10-he-thong/fnb.md) · [preorder](10-he-thong/preorder.md) · [tuyen-dung](10-he-thong/tuyen-dung.md) |
| [20-ma-tran-tinh-nang.md](20-ma-tran-tinh-nang.md) | Tính năng × hệ thống × trạng thái × người dùng × bằng chứng |
| [30-so-dang-ky-loi.md](30-so-dang-ky-loi.md) | 166 lỗi BUG-001…166 với mức, bằng chứng, issue, trạng thái, ID gốc |
| [31-phat-sinh-va-no-ky-thuat.md](31-phat-sinh-va-no-ky-thuat.md) | Việc ngoài kế hoạch, hotfix/revert, worktree thừa, code trùng lặp, tài liệu lệch |
| [32-doi-chieu-review-cu.md](32-doi-chieu-review-cu.md) | Trạng thái từng phát hiện của 9 nguồn review cũ |
| [40-bao-mat.md](40-bao-mat.md) | Auth, RBAC, HMAC S2S, CORS, lộ file/log/docroot, secret, upload, OWASP Top 10 |
| [41-du-lieu-va-tich-hop.md](41-du-lieu-va-tich-hop.md) | DB từng hệ thống, nguồn sự thật, đồng bộ, rủi ro lệch dữ liệu |
| [42-devops-van-hanh.md](42-devops-van-hanh.md) | CI/CD, VPS, cPanel, backup, EAS/OTA, môi trường, giám sát |
| [43-chat-luong-code-va-test.md](43-chat-luong-code-va-test.md) | LOC, test, lint, CI, nhất quán giữa các repo |
| [44-su-co-lo-backup-bongtra-vn.md](44-su-co-lo-backup-bongtra-vn.md) | Ghi nhận sự cố lộ backup DB và log bongtra.vn: dòng thời gian, nguyên nhân, tính cố ý, việc cần làm |
| [60-tai-chinh-ke-toan/](60-tai-chinh-ke-toan/) | Rà soát chuyên sâu tài chính – kế toán (mỗi chủ đề một file) |
| [60-tai-chinh-ke-toan/chuong-trinh-khuyen-mai/](60-tai-chinh-ke-toan/chuong-trinh-khuyen-mai/) | Bổ sung 09-12: review ba tab Chương trình khuyến mãi, quyền cấu hình, audit log và checklist vận hành |
| [60-tai-chinh-ke-toan/cam-nang-tiep-quan/](60-tai-chinh-ke-toan/cam-nang-tiep-quan/) | Bổ sung 15-12: cẩm nang tiếp quản module Tài chính – Kế toán cho người mới (14 chương, trừ Chuyển đổi đo lường): kiến thức nền F&B, quy tắc tính tiền, import, lập lương, khuyến mãi, đối soát, kỹ thuật, checklist, sự cố, lộ trình học |
| [50-rui-ro.md](50-rui-ro.md) | 22 rủi ro: xác suất × ảnh hưởng, người chịu trách nhiệm đề xuất |
| [51-lo-trinh-khac-phuc.md](51-lo-trinh-khac-phuc.md) | Lộ trình khẩn cấp / 30 / 60 / 90 ngày, ước lượng công |
| [52-cau-hoi-mo.md](52-cau-hoi-mo.md) | Các điểm cần CEO/tech lead quyết định |
| [53-lo-hong-kien-thuc-16-12-2026.md](53-lo-hong-kien-thuc-16-12-2026.md) | Bổ sung 16-12: những mảng người tiếp quản còn chưa nắm (tổng hợp từ lịch sử làm việc 24/11–16/12), kèm Phần F chi tiết Tài chính – Kế toán và lộ trình học |
| [99-phu-luc-bang-chung.md](99-phu-luc-bang-chung.md) | Kiểm kê repo, số liệu GitHub/LOC, tài liệu, lệnh và file đã đọc |

## Phạm vi

- **Office platform:** BongTraOffice-Website (backend, frontend, mobile; kèm `-playstore`, `-union-bff`), -Finance (backend, grab-fetcher), -Marketing, -Competency (kèm `-wtsync`), -Union.
- **Khách hàng / bán hàng:** Loyalty (Customer, Merchant, Website, NghiepVu), BongTraBackend (Spring Boot), BongTraFnB, BongTraPreOrder (+ Proposal), BongTraTuyenDung.
- **Hạ tầng & tài liệu:** `local-dev/`, `docker-db/`, `SETUP_VPS.md`, `GOLDEN_RULES.md`, `DEV_ZONE/` (chỉ cấu trúc), `docs/`, `docs-bongtra/`, các file `.md` ở gốc.
- **Review cũ được đối chiếu:** `review-office-platform-11-11-2026/`, `review-loyalty-bongtra/`, `review-preorder-28-11-2026/`, `review-do-luong-12-11-2026/`, `docs-bongtra/danh-gia-office-25-11-2026/`, `Loyalty/danh-gia-he-thong-15-11-2026/`, `docs/technical-audit/`, `danh-gia-quan-ly-phan-ca-27-11-2026.md`, `lich-su-phat-trien-office-bongtra-29-11-2026.md`.
- **Bỏ qua:** `node_modules`, `vendor`, `target`, `logs`, build output, `_worktree-backup-*`. Nội dung `DB_BACKUP/`, `DEV_ZONE/*.xlsx|csv`, `BaoCaoBanHang/` không được mở; chỉ liệt kê tên và kích thước.

## Thang mức độ

| Mức | Định nghĩa |
|---|---|
| **P0 Nghiêm trọng** | Mất/lộ dữ liệu, mất tiền, sập prod, lỗ hổng bảo mật khai thác được |
| **P1 Cao** | Sai nghiệp vụ, sai số liệu tài chính, chặn người dùng |
| **P2 Trung bình** | Lỗi có workaround, nợ kỹ thuật ảnh hưởng tốc độ phát triển |
| **P3 Thấp** | Hình thức, cải tiến |

## Quy ước

- **Bằng chứng** ghi dạng `repo/đường-dẫn:dòng` (tính từ thư mục `BongTra/`), số issue/PR GitHub (`#n` của repo tương ứng), hoặc lệnh đã chạy. Phát hiện chưa có bằng chứng trực tiếp được ghi **“GIẢ THUYẾT — cần xác minh”** hoặc **[GT]**.
- Phân biệt **thực tế trong code** · **tài liệu mô tả** · **kế hoạch chưa làm** (mục 3 của mỗi file hệ thống; [20](20-ma-tran-tinh-nang.md)).
- Ký hiệu nhánh: nếu working tree đang lùi so với `origin/main`, phát hiện quan trọng đã được kiểm lại trên `origin/main` và ghi rõ nhánh.
- Mã tạm trong từng file hệ thống (WEB-, FIN-, MKT-, CMP-, UNI-, LCU-, LMC-, LWS-, BSP-, FNB-, PRE-, TDG-, SEC-, OPS-) được ánh xạ sang mã chung **BUG-xxx** trong [30](30-so-dang-ky-loi.md) (cột “ID gốc”).

## Phần chưa review được

| Phần | Lý do |
|---|---|
| Cấu hình `.env` và trạng thái thật trên các VPS và cPanel | Quy tắc không SSH vào prod; dev không có quyền cPanel. Các lỗi phụ thuộc cấu hình prod được ghi “cần xác minh” (BUG-006, 009, 022, 053…) |
| Access log hosting của bongtra.vn | Không có quyền; cần lấy từ hosting (A1 trong [52](52-cau-hoi-mo.md)) |
| Nội dung dữ liệu (DB, Excel) | Theo quy tắc dữ liệu nhạy cảm: chỉ đếm, chỉ xem schema |
| Test cần DB thật (Office feature test, Union phpunit, Finance feature) | Không chạy để tránh chạm DB bản sao prod |
| Test Backend Spring | Thiếu plugin Maven ở chế độ offline; dùng báo cáo cũ ngày 21-10 |
| Bản iOS / App Store của các app | Không có quyền App Store Connect |
| n8n (luồng import D05) | Không có trong repo; chỉ thấy endpoint nhận |
| Số lead thực tế của Proposal | DB Marketing local từ chối kết nối |
