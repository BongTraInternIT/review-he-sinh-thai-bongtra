# BongTraBackend (Spring Boot — nền tảng IAM + lõi Loyalty bản Java)
> Repo `BongTraBackend/` (chỉ local, **không có remote**) · nhánh `dev` (HEAD `e99e71e`, 21-10-2026) · `main` = `faa0e16` (chỉ initial import) · ngày chốt 08-12-2026

## 1. Tổng quan
| Mục | Nội dung |
|---|---|
| Mục đích | Modular monolith: IAM/RBAC + JWT RS256/JWKS + audit (nền), sau đó 10 lát Loyalty L0–L9 (member OTP, sổ điểm, hoá đơn IPOS, claim, đối soát, hạng, đổi điểm, back-office, vận hành) |
| Trạng thái | **Thử nghiệm / prototype, chưa từng deploy**. Không có ở `local-dev/up.sh` ("trừ BongTraBackend", `local-dev/up.sh:2`), ADR-0008 vẫn "Proposed" (`BongTraBackend/docs/adr/0008-loyalty-trong-bongtrabackend.md:3`), "BongTraBackend chưa từng deploy" (cùng file, mục Hệ quả) |
| Thực tế prod | Loyalty đang chạy thật bằng **Laravel** (`Loyalty/BongTraLoyalty-Customer`, `-Merchant`) — xây 22-10 → 22-11 (`Loyalty/de-xuat-chuyen-loyalty-sang-java-22-11-2026.md:13-23`). Backend Java này **bị vượt qua bởi thực tế**, không ai gọi tới |
| Lịch sử | 21 commit, **toàn bộ trong 1 buổi chiều 21-10-2026** (13:46 → 16:05, 10 lát L0–L9 mỗi lát ~7–60 phút) — `git log --date=iso`. Không commit nào sau 21-10 |
| Người dùng dự kiến | Khách (SĐT+OTP), thu ngân/nhân viên qua token Office, back-office |
| DB | PostgreSQL 17, Flyway V1–V15, **schema riêng** (34 bảng), không trùng schema Loyalty Laravel đang chạy |

Mâu thuẫn tài liệu: `docs-bongtra/app-loyalty/11-cau-hoi-va-quyet-dinh.md:15` vẫn ghi K1 (Spring vs Laravel) = **"Mở"**, K12 (thử deploy 2 ngày) = "Mở" (dòng 26), trong khi thực tế đã chọn Laravel và chạy prod. Đề xuất 22-11 lại muốn viết lại Loyalty bằng Spring nhưng **dùng lại DB PostgreSQL hiện có** (`de-xuat-…:13`) → không dùng được schema/migration của repo này nguyên trạng.

## 2. Stack & cấu trúc code
Java 21, Spring Boot 4.1, Spring Security 7, Spring Modulith 2.1, Hibernate 7, Flyway, Testcontainers, ArchUnit, JaCoCo, Palantir format, CycloneDX (`BongTraBackend/README.md`).

| Module (`src/main/java/vn/bongtra/backend/`) | File | LOC |
|---|---|---|
| `loyalty/` (ledger, claim, reconciliation, redemption, tier, voucher, rules, anomaly, adjustment, admin, jobs) | 93 | 8.897 |
| `iam/` (auth, rbac, security, bootstrap) | 48 | 2.956 |
| `member/` (OTP, profile, consent, device, retention) | 30 | 2.099 |
| `invoice/` (snapshot IPOS, CSV ingest, coverage) | 20 | 1.187 |
| `shared/`, `audit/`, `notification/`, `branch/` | 60 | 1.766 |
| **Tổng main** | 251 | **16.921** |
| Test (`src/test`) | 37 file, 154 `@Test` | — |

76 endpoint (`@Get/Post/Put/Patch/DeleteMapping`), 15 migration (798 dòng SQL). Tài liệu: 10 ADR, `docs/architecture.md`, `security.md`, `design-review.md`, `plans/loyalty-core.md`.

## 3. Danh sách tính năng
| Tính năng | Trạng thái | Người dùng | Bằng chứng |
|---|---|---|---|
| IAM: login, refresh xoay vòng, JWKS, RBAC deny-by-default, lockout 5 lần/15' | Đã có (code+test), chưa deploy | Admin | `iam/`, `application.yml:112-113`, `AuthFlowIT`, `RbacIT` |
| Đăng nhập khách SĐT + OTP, phiên, xoá tài khoản | Dở dang — OTP chỉ **ghi log** (`LogOtpSender`), chưa có SMS/ZNS | Khách | `member/otp/LogOtpSender.java:14-15` |
| Sổ điểm append-only, lot, phân bổ, luật theo phiên bản | Đã có (code+test) | Hệ thống | `V8__loyalty_ledger.sql`, `loyalty/ledger/` |
| Snapshot hoá đơn IPOS qua **import CSV** | Đã có; tích hợp Finance/n8n **chưa** | Back-office | `invoice/ingest/`, `docs/loyalty/invoice-csv.md` |
| Quét bill → điểm chờ, đối soát với IPOS | Đã có (code+test) | Khách/Hệ thống | `ClaimIT`, `ReconciliationIT` |
| Hạng tháng + grace, hết hạn điểm, voucher sinh nhật | Đã có | Khách | `V12`, `loyalty/tier/`, `LoyaltyJobsIT` |
| Dùng điểm/voucher tại quầy | Đã có; token Office RS256 **Office chưa phát hành** | Thu ngân | `RedemptionIT`, `scripts/dev-staff-token.sh` (khoá giả lập local) |
| Back-office: hỗ trợ, dispute, điều chỉnh, báo cáo | Đã có (API, không UI) | Back-office | `BackOfficeIT` |
| Thông báo inbox / push | Dở dang — push chỉ log | Khách | `notification/inbox/LogPushNotifier.java:12` |
| Danh mục chi nhánh | Tạm — cấu hình tĩnh chờ Office | — | `application.yml:120` |
| Đặt hàng / thanh toán | Chỉ trên tài liệu (đề xuất 22-11) | — | `Loyalty/de-xuat-…md` |

## 4. API & tích hợp
- **Nhận vào:** API khách `/api/v1/...` (token `member_`), API nhân viên (token Office RS256 qua JWKS — 3 họ token, ADR-0010), admin IAM.
- **Gọi ra:** không có — mọi cổng (Office, Finance, IPOS, SMS/ZNS, Expo push) là adapter giả lập (ADR-0008 "adapter giả lập cho tới giai đoạn tích hợp").
- **Office:** `grep jwks` trong `BongTraOffice-Website/backend/{app,config}` = 0 kết quả → Office chưa phát token RS256/JWKS; S2S hiện tại của hệ sinh thái là HMAC (#91), không tương thích trực tiếp.
- Không n8n, không webhook, không S2S HMAC.

## 5. DB / schema chính
34 bảng: `iam_*` (6), `member_*` (5), `loyalty_*` (17: account, ledger_entry, point_lot, lot_allocation, bill_claim, claim_dispute, recon_run, redemption, member_voucher, adjustment_request, program_version, tier_period, monthly_spend, anomaly…), `invoice_*` (4), `audit_event`, `notification_message`, `event_publication` (outbox Modulith). Nguyên tắc: sổ điểm chỉ thêm, số dư = tổng giao dịch, `@Version`. Schema **khác hoàn toàn** DB Loyalty Laravel prod → nếu theo đề xuất 22-11 phải viết lại tầng persistence/migration.

## 6. Lỗi đã biết
| ID | Mô tả | Mức | Bằng chứng | Issue GH | Trạng thái |
|---|---|---|---|---|---|
| BSP-01 | Repo **không có remote**, chỉ 1 máy; backup duy nhất là bundle 28-11 trên **cùng máy** | P1 | `git remote -v` rỗng; `Loyalty/backups/repos-20261128-143910/SHA256SUMS` (BongTraBackend/repo.bundle) | Không có (không có repo GH) | Mở |
| BSP-02 | OTP/push mặc định adapter "log" (`matchIfMissing=true`), `application-prod.yml` không ghi đè → nếu deploy prod sẽ ghi mã OTP ra log và không gửi SMS | P2 (tiềm ẩn) | `member/otp/LogOtpSender.java:14`, `notification/inbox/LogPushNotifier.java:12`, `application-prod.yml` | — | Mở |
| BSP-03 | Job định kỳ (`@Scheduled`) không có khoá phân tán (không ShedLock) → chạy 2 instance sẽ trùng hết hạn điểm/đối soát | P3 (tiềm ẩn) | `loyalty/jobs/LoyaltyJobs.java`, `ReconciliationService.java`; `grep -i shedlock` = 0 | — | Mở |
| BSP-04 | Tài liệu quyết định K1/K12 vẫn "Mở" dù Loyalty đã chạy Laravel → người đọc hiểu sai trạng thái | P2 | `docs-bongtra/app-loyalty/11-cau-hoi-va-quyet-dinh.md:15,26` | — | Mở |
| BSP-05 | Stash `backup-20261128-143910` trên nhánh đã xoá `feat/loyalty-l10-finish` (Makefile, OpenApiConfig, application-local.yml) chưa áp dụng | P3 | `git stash list`, `git reflog` | — | Mở |

## 7. Phát sinh / nợ kỹ thuật
- TODO/FIXME: **0** trong `src/`.
- `main` chỉ có initial import; mọi việc nằm ở `dev` (merge `--no-ff` từng lát) → không có quy trình PR/review thật dù có `.github/pull_request_template.md`, `CODEOWNERS`.
- Nhánh `feat/loyalty-l10-finish` (được nhắc trong `Loyalty/danh-gia-he-thong-15-11-2026/11-cac-repo-ve-tinh.md:83`) đã không còn; chỉ còn stash.
- `scripts/` untracked (`git status`).
- Toàn bộ 10 lát làm trong ~2 giờ 20 phút → nghiệp vụ chưa qua review người thứ hai (ADR-0008 tự nêu rủi ro "chỉ một người viết Java").

## 8. Bảo mật
| Điểm | Đánh giá |
|---|---|
| Thiết kế | Tốt nhất hệ sinh thái: RS256+JWKS, refresh xoay vòng, RBAC deny-by-default, lỗi RFC 9457, audit, actuator cổng riêng, swagger tắt ở prod (`application-prod.yml:12-16`), Docker non-root (`Dockerfile`: `USER app:app`), CodeQL + dependabot + action pin SHA (`.github/workflows/ci.yml`) |
| Secret | `.gitignore` chặn `.env`, `*.pem`, `secrets/`; `secrets/office-dev-private.pem` chỉ là khoá dev local, **không tracked** (`git ls-files secrets` rỗng). Pepper trong `application-local.yml:31,35` là giá trị local ghi rõ "not-a-secret" |
| Rủi ro | BSP-02 (OTP ra log nếu deploy thiếu cấu hình); CI/CodeQL **chưa từng chạy** vì không có GitHub remote |

## 9. Test & chất lượng code
- 37 file test (154 `@Test`): unit, ArchUnit, Modulith verify, 20 IT Testcontainers (Postgres thật).
- Báo cáo có sẵn trong `target/` (21-10-2026 16:04): surefire **59 test / 0 lỗi**, failsafe **124 test / 0 lỗi**; JaCoCo merged **89% instruction, 69% branch** (`target/site/jacoco/index.html`).
- Lần chạy lại 08-12: `mvn -o -q test` **không chạy được** — thiếu plugin `maven-enforcer` 3.6.3 trong `~/.m2` (offline) → **chưa chạy lại**; số liệu trên là từ báo cáo cũ.
- Lint: Spotless/Palantir trong `make verify`.

## 10. Deploy / vận hành
- Có `Dockerfile` multi-stage, `compose.yaml`, CI build image `ghcr.io/<owner>/bongtra-backend` — **chưa có môi trường nào** (không manifest, không server, không secret thật). Observability (Prometheus/OTel/Loki) chỉ có stack local `make observability-up`.
- Không backup DB (không có DB prod).

## 11. Đánh giá điểm 1–5
| Tiêu chí | Điểm | Ghi chú |
|---|---|---|
| Nghiệp vụ | 3 | Lõi Loyalty đầy đủ trên giấy + test, nhưng không khớp hệ đang chạy, tích hợp toàn giả lập |
| Kiến trúc | 5 | Modular monolith có kiểm tra ranh giới, outbox, ADR |
| Bảo mật | 4 | Thiết kế tốt; chưa kiểm chứng trên môi trường thật |
| Chất lượng code | 4 | Chuẩn, format tự động, 0 TODO; chưa qua review người thứ hai |
| Test | 4 | 183 test pass (báo cáo 21-10), coverage 89%; không chạy lại được offline |
| Vận hành | 1 | Không remote, chưa deploy, không CI thực thi |
| **Tổng** | **3,5** | Tài sản kỹ thuật tốt nhưng "nằm im" |

## 12. Đề xuất
| Ưu tiên | Việc | Công (ngày-người) |
|---|---|---|
| 1 | Đẩy repo lên GitHub org BongTraFnB (private), bật CI → xử lý BSP-01 | 0,5 |
| 2 | CEO/tech lead chốt số phận: (a) dùng làm nền cho đề xuất viết lại Loyalty bằng Java 22-11 / IdP tương lai, hoặc (b) đóng băng + ghi ADR lý do. Cập nhật K1/K12 trong doc 11 cho khớp thực tế | 0,5 (họp + cập nhật doc) |
| 3 | Nếu chọn (a): spike K12 — deploy staging IAM 2 ngày; đánh giá chi phí chuyển persistence sang schema DB Loyalty Laravel hiện có | 2–3 |
| 4 | Nếu chọn (a): đổi `matchIfMissing` của OTP/push sang fail-fast ở prod; thêm ShedLock | 1 |
