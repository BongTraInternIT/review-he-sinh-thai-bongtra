# 42 — DevOps và vận hành

> Ngày chốt dữ liệu: 08-12-2026 · Ký hiệu: **[GT]** hoặc “GIẢ THUYẾT” = chưa xác minh. Mã lỗi xem [30-so-dang-ky-loi.md](30-so-dang-ky-loi.md).

## 1. Kết luận

| Hạng mục | Điểm (1–5) | Tóm tắt |
|---|---|---|
| CI/CD | 2,5 | Deploy tự động ổn và có rollback image. Nhưng 10/12 repo không có test gate; cPanel deploy qua FTP; không bảo vệ được nhánh |
| Backup & DR | 2,5 | Backup 3 lần/ngày, và restore ra local được thử thường xuyên. Nhưng offsite đã đầy, MariaDB nằm ngoài luồng, chưa có RTO/RPO, chưa diễn tập restore trên VPS |
| Giám sát / log | 1,5 | Không có APM, uptime hay alert tập trung. Log rời từng container |
| Môi trường | 3 | `local-dev` làm rất kỹ (safety-check, scrub). Nhưng không có staging, nằm ngoài git và chứa dữ liệu thật |
| Phát hành mobile | 3 | EAS + OTA chạy được, Office đã lên CH Play. Nhưng phát hành làm tay, phụ thuộc tài khoản Expo cá nhân |

Nguồn: [99](99-phu-luc-bang-chung.md) và các file hệ thống.

## 2. Ma trận CI/CD

| Repo | Có CI? | Lint? | Test? | Deploy tự động? | Đích deploy | Ghi chú |
|---|---|---|---|---|---|---|
| BongTraOffice-Website | Có (`main.yml`) | Không | Không | Có, push `main` | GHCR → SSH VPS-1 | healthz gate trước migrate; rollback image; không concurrency |
| BongTraOffice-Finance | Có | Không | Không | Có | GHCR → SSH VPS-2 | migrate sau `up --wait` |
| BongTraOffice-Marketing | Có | Không | Không | Có | GHCR → SSH VPS-2 | chờ Docker health |
| BongTraOffice-Competency | Có | Không | Không | Có | GHCR → SSH VPS-1 | |
| BongTraOffice-Union | Có (+ `workflow_dispatch`) | Không (có `phpstan.neon`, `pint.json` nhưng không chạy) | Không | Có | GHCR → SSH VPS-1 → `scripts/deploy.sh` | migrate + seed bằng role owner |
| Loyalty Customer | Có (`ci.yml` PR + `main.yml`) | **Pint + Larastan + tsc** | **PHPUnit SQLite + PG16, kiểm rollback migration, Jest** | Có, sau job test | GHCR → SSH VPS-3 | concurrency `deploy-vps` |
| Loyalty Merchant | Có (`test.yml` PR + `main.yml`) | Không | **PHPUnit** (PR + trước deploy) | Có | GHCR → SSH VPS-2 | |
| Loyalty Website | Có | Không (có eslint config) | Không | Có (paths frontend) | GHCR → SSH (VPS **[GT]**) | concurrency |
| BongTraFnB | Có (`deploycPanel.yml`) | Không | Không | Có | **FTP thường** → cPanel (docroot = gốc Laravel) | không composer, vendor tay |
| BongTraPreOrder | Có | Không | Không | Có | FTP thường → cPanel | composer + npm build trong CI |
| BongTraPreOrder-Proposal | Có | Không | Không | Có | FTP thường → cPanel | |
| BongTraTuyenDung | Có | Không | Không | Có | FTP thường → cPanel | |
| BongTraBackend | Có trong repo (mvn verify, JaCoCo 70%, CodeQL, Trivy, dependency-review) | Có | Có | Không (chỉ push image) | — | **không có remote → chưa từng chạy** |
| Mobile Office / Customer / Merchant | Không | (Customer: tsc+Jest trong `ci.yml`) | — | Không (EAS tay) | App Store / Play / EAS Update | OTA `eas update --branch production` |

## 3. Môi trường

| Môi trường | Thành phần | Nơi chạy | Domain | Port / ghi chú |
|---|---|---|---|---|
| **Local** (macOS, Docker Desktop) | Office API + Web, Competency, Marketing, Finance, Union, Loyalty Customer/Merchant/Website, FnB, PreOrder, Proposal, TuyenDung, MariaDB, Mailpit | Máy dev | localhost | Office API 8000, Web 2016 · Competency 8010 · Finance 8020 · Marketing 8021 · Union 8090 · FnB 8001 · PreOrder 8002 · Proposal 8003 · TuyenDung 8004 · Customer 8050 · Mailpit 8025/1025 · DB: Office proxy 5441, Competency 5442, Finance 5443, Customer 5444, **Merchant 0.0.0.0:5445**, Marketing 5446, Union 5447, MariaDB 3307. Dữ liệu = bản sao prod (Postgres 08-12) |
| **Dev qua tunnel** | Vite + Office API của máy dev | Máy dev + Cloudflare Tunnel | `dev.bongtra.vn` → :2016, `dev-api.bongtra.vn` → :8000 (còn `dev2-api`, `dev-customer` được nhắc) | Không chạy lúc kiểm (08-12). Rủi ro OPS-05 |
| **Staging** | — | **Không có** | — | Nhánh `dev` không deploy |
| **Prod VPS-1** (IP trong `HUONG-DAN-TAI-DB-PROD.md`, 14.225.x.x) | Office frontend/backend/queue/queue-heavy/scheduler/Postgres/Redis/docker-socket-proxy, Competency, Union; thư mục backup tập trung `backend/backups/<ngày>/` | Docker + Nginx host + Let's Encrypt | `office.bongtra.vn`, `bo-api.bongtra.vn` | Port nội bộ 127.0.0.1: 3000, 8000, 8010; mạng `bongtra_shared_network` |
| **Prod VPS-2** (221.132.x.x theo `DEPLOY_VPS.md` Customer) | Finance (+ queue-exports/deletes, grab-fetcher), Marketing, Loyalty Merchant | Docker + Nginx | `bo-api-finance.bongtra.vn`, `bo-api-marketing.bongtra.vn`, `api-loyalty-merchant.bongtra.vn` | 127.0.0.1:8020, 8021, 5443, 5444/5445 |
| **Prod VPS-3** | Loyalty Customer | Docker + Nginx | `api-loyalty-customer.bongtra.vn` | 127.0.0.1:8050, 5444 |
| **Prod Loyalty Website** | Web hội viên | Docker (VPS **[GT]**) | `loyalty.bongtra.vn` | 127.0.0.1:8070 |
| **Prod cPanel** (host 103.200.x.x, LiteSpeed; cổng 21/3306/2083 mở theo ghi nhận 04-12) | FnB (docroot = gốc Laravel ⚠), PreOrder, Proposal, TuyenDung, MariaDB 4 DB | Hosting chia sẻ, deploy FTP | `bongtra.vn`, `preorder.bongtra.vn`, `proposal.bongtra.vn`, `careers.bongtra.vn` | Không SSH; chỉ FTP |
| **Mobile** | App Office (nhân viên), Loyalty Customer, Merchant | App Store / Google Play / EAS Update | gọi `bo-api…`, `api-loyalty-…` | channel development/preview/production |
| **Dịch vụ ngoài** | GHCR (image), Google Drive (backup offsite), Expo push, n8n (import d05), SePay, Gmail SMTP, Cloudflare | — | `cdn-media.bongtra.vn` | — |

## 4. Phát hành mobile (EAS / OTA)

| App | Kênh | Hiện trạng (08-12) | Lưu ý |
|---|---|---|---|
| Office (NV) | `production`, `playstore` → nhánh EAS `production` | Live trên CH Play từ 07-12 (1.0.15, build 25); bản APK sideload vẫn còn | Commit build CH Play chưa push (BUG-087). Tài khoản EAS khác với Loyalty. Có một keystore thừa trên EAS không được đặt làm mặc định |
| Loyalty Customer | `production` (runtime = appVersion) | 1.0.2 đã nộp Google duyệt 07-12 | Android chưa có `google-services.json` → không có push Android; OTA không ký mã |
| Loyalty Merchant | `production` | 1.0.4 đã nộp duyệt 07-12 | Nhánh `dev` đang lùi version/logo so với `main` (BUG-100) |

## 5. Chi tiết theo hệ thống

### Office Website · [chi tiết](10-he-thong/office-website.md)

- Deploy: push `main` → GHCR → SSH VPS → `git reset --hard` → compose up → healthz → `migrate --force`; rollback chỉ image, không rollback migration. Không có bước test/lint trong CI.
- Không staging tự động.
- Backup: DB 3 lần/ngày + storage lên Google Drive — Drive đầy (#158). `BACKUP_MODE` cho khôi phục thảm hoạ (token riêng, throttle 5/15 phút).
- Queue redis 2 worker (thường + heavy có watchdog), scheduler watchdog, 30 lịch chạy.
- Log: stack + RedactingFormatter, X-Request-Id; `LOG_LEVEL` mặc định `debug` nếu thiếu env.
- Mobile: EAS Update OTA qua script chặn `.env.local`; build production ra APK phát nội bộ, app tự tải APK; CH Play chưa gửi duyệt (#170).

### Finance · [chi tiết](10-he-thong/finance.md)

- CI: chỉ build + deploy khi push main (.github/workflows/main.yml); migrate --force sau up; rollback tag khi migrate lỗi. Không chạy test.
- 9 container (backend, database, redis, 3 queue, scheduler, grab-fetcher, socket-proxy). Postgres statement_timeout 60s.
- Scheduler: activity-logs prune, auto-open periods, warm-cache 4', export cleanup, prune failed imports (backend/routes/console.php). Không có job phát hiện thiếu dữ liệu ngày.
- Backup qua Website → Google Drive đang đầy (Website #158).
- grab-fetcher báo lỗi vào activity_logs module grab_fetcher + Telegram tuỳ chọn.

### Marketing · [chi tiết](10-he-thong/marketing.md)

- CI: push main → build GHCR → SSH → git reset --hard → compose up → migrate → .deployed-tag; rollback image, không rollback migration (.github/workflows/main.yml).
- `docker image prune -a`/`builder prune -a` trên VPS-2 dùng chung với Finance (P3).
- Tài nguyên sát: backend 0,15 CPU/192 MB, queue 80 MB, DB 160 MB; từng OOM (docker-compose.yml:11).
- Backup: Office kéo pg_dump + tar storage qua API. Log ra ./logs host. Không cảnh báo chủ động.
- Deploy gần nhất: 04-12-2026 success; 19-11 có 1 run failure (sau đó success).

### Competency · [chi tiết](10-he-thong/competency.md)

- CI: push main → build GHCR → SSH → git reset --hard → compose up → migrate --force → rollback image (không rollback migration).
- nginx + php-fpm (supervisord) — tốt hơn Marketing.
- Queue redis --tries=3, không có failed_jobs → mất dấu job lỗi.
- Không cảnh báo khi job sync lỗi; lỗi phát hiện tình cờ (issue #6, log từ 02-12).
- Mọi thay đổi `backend/**` (kể cả .env.example) build image mới và recreate container → xoá workaround tay.
- Deploy gần nhất 04-12-2026 09:04 success.

### Union (Công đoàn) · [chi tiết](10-he-thong/union.md)

- CI: push main → build GHCR → SSH VPS (thư mục dưới /root) → git reset --hard → deploy.sh (migrate+seed bằng owner, rollback image). Không test gate.
- Rollback không lùi migration (UNI-03). Prune Docker toàn host VPS dùng chung (UNI-09: `container prune`, `image prune -a`, `builder prune -a` với until=168h).
- Redis noeviction 96MB chung cache/queue/nonce (UNI-08, GIẢ THUYẾT dung lượng).
- Backup do Office kéo về (DB pg_dump gz + tar storage). Log json-file 10MB×3, LogRedactor. Không có alert/giám sát ngoài healthcheck.

### Loyalty Customer · [chi tiết](10-he-thong/loyalty-customer.md)

- Deploy: push `main` → GHCR → SSH → `git reset --hard` → `docker compose up --wait`, entrypoint `migrate --force` + seed; rollback chỉ image (`.github/workflows/main.yml:95-160`). Lần deploy gần nhất 03-12-2026 thành công.
- Không có backup DB trước migrate; không thấy lịch backup tự động trong repo (backup theo yêu cầu qua Office + `pg_dump` tay ở `DEPLOY_VPS.md:372`). Cron VPS: cần xác minh.
- Container: backend, database, redis, queue, queue-finance, scheduler, docker-socket-proxy. 24 lịch chạy (`backend/routes/console.php`).
- Giám sát: Office dashboard (stats, log đã che PII, restart container), webhook cảnh báo; chưa có error tracking (#281), cảnh báo VPS chủ động (#262).
- Mobile: EAS owner `bongtra-dev`, channel development/preview/production, runtime `appVersion`; app chưa lên store theo #249 (cập nhật 19-11).

### Loyalty Merchant · [chi tiết](10-he-thong/loyalty-merchant.md)

- CI `test.yml` (PR → PHPUnit) + `main.yml` (push main → test → build GHCR sha → SSH VPS `/root/var/www/BongTra/BongTraLoyalty-Merchant` → compose up --wait → migrate → rollback tag nếu lỗi).
- Tài nguyên: backend 0.5 CPU/320MB, Postgres 256MB max_connections 20, Redis 128MB noeviction+AOF, queue 80MB, scheduler 0.25 CPU.
- Backup: Office kéo pg_dump hằng đêm (xác nhận bản 04-12 trong Office #134).
- Giám sát: `/up`, `/api/health`, request-id, activity_logs, `service/system/logs|stats` cho Office, crash app `app-errors`.
- Mobile: EAS (development/preview/production), OTA `expo-updates`, runtimeVersion = appVersion.

### Loyalty Website · [chi tiết](10-he-thong/loyalty-website.md)

- GitHub Actions: push main (paths frontend/**) hoặc chạy tay → build GHCR với VITE_* từ GitHub Variables → SSH `/var/www/BongTra/BongTraLoyalty-Website` → compose up --wait → rollback tag cũ.
- Container nginx 0.15 CPU / 48MB, healthcheck `/healthz`, VPS chung Customer (loyalty.bongtra.vn).
- Không giám sát/analytics/log lỗi client.

### Backend Spring · [chi tiết](10-he-thong/backend-spring.md)

- Dockerfile multi-stage non-root, compose, CI build/push GHCR, observability stack local — **chưa deploy môi trường nào**, không manifest/server.
- Không remote → không CI thực thi, không backup ngoài máy.

### FnB (bongtra.vn) · [chi tiết](10-he-thong/fnb.md)

- CI: push `main` → npm build → FTP-Deploy toàn repo lên `/` (không test/lint).
- Cron cPanel: backup 4 DB 00:00–02:00 vào `backups/` cùng server (không offsite), rồi `data:clean` xoá dữ liệu cũ (`Kernel.php:27-35`).
- Không giám sát/alert; log 23 MB không xoay vòng (kiểm 04-12).

### PreOrder + Proposal · [chi tiết](10-he-thong/preorder.md)

- CI: push main → composer/npm build → FTP (không TLS) lên `/`; không migrate, không test, không config:cache.
- Sự cố 08-12: merge PR #2 → deploy 09:31 → force-push main → deploy 09:33 bản cũ. Prod đang là đợt 20/10.
- Cron cPanel gọi URL công khai /crons/execute-jobs.
- Docroot = public/ (HEAD /composer.json 404, /.env 403, /storage/logs/laravel.log 404).
- Không giám sát/cảnh báo; không có log tập trung.

### Tuyển dụng · [chi tiết](10-he-thong/tuyen-dung.md)

- CI push main → composer + Vite → FTP port 21 lên `/`; lần cuối 04-12 thành công (PR #4).
- Không migrate tự động, không config:cache; cron cPanel gọi /api/cron/queue.
- Không giám sát đơn pending lâu (Office ngừng kéo thì không ai biết).
- Domain prod tuyendung.bongtra.vn, cùng IP cPanel 103.200.23.120 với bongtra.vn/preorder, không qua Cloudflare proxy (IP thật → rate limit theo IP có nghĩa).

### Hạ tầng, CI/CD & tài liệu

| Hạng mục | Hiện trạng | Bằng chứng |
|---|---|---|
| CI/CD Office (5 repo) | GitHub Actions: paths-filter → build image → GHCR → SSH (appleboy) vào VPS → `docker compose pull/up` → chờ healthz → `migrate --force` → rollback image nếu lỗi. Không test gate. | `.github/workflows/main.yml` |
| CI/CD Loyalty | Customer: `ci.yml` cho PR (Pint, Larastan, PHPUnit SQLite + Postgres 16, kiểm rollback migration, build image, tsc, Jest) + `main.yml` deploy có job `test` chặn trước. Merchant: `test.yml` cho PR (PHPUnit) + deploy có `test`. Website Loyalty: deploy, không test. | `ci.yml:60-162`, `test.yml:27-33`, `main.yml:34-58` |
| CI/CD cPanel (4 repo) | FTP (không mã hoá), không test/migrate/health. | `deploycPanel.yml` |
| BongTraBackend | CI tốt nhất (mvn verify, JaCoCo ≥ 70%, dependency-review, Trivy, CodeQL, actions pin SHA) nhưng **không có remote → không chạy**. | `.github/workflows/ci.yml`, `pom.xml:33` |
| Lần chạy gần nhất | Mọi workflow deploy gần đây `success` (Website/Finance 08-12, Union 03-12, Customer 03-12, Merchant 04-12, FnB 03-12, PreOrder 08-12). | `gh run list` |
| Giám sát/APM/error tracking | **Không có** Sentry/Bugsnag/New Relic/Datadog/Prometheus/uptime ngoài ở 13 repo. Có: healthcheck Docker, `/healthz.php` Office, `/up` + `/api/health` Laravel, `SystemMonitorService` (trang admin Office đọc uptime/RAM), `LOYALTY_ALERT_WEBHOOK_URL` (Customer). Kênh Slack của Laravel có trong config mặc định, không biết có bật **[GT]**. | grep `sentry|uptime|prometheus…` = 0 file liên quan |
| Log | Laravel daily 14 ngày (Office, Finance, Marketing, Competency, PreOrder, Proposal, TuyenDung), Loyalty daily+stderr JSON 30 ngày, Union `stderr_json`; FnB 1 file. Không gom log tập trung. | `config/logging.php`, `.env.example` |
| Backup prod | Postgres: 3 lần/ngày qua Office, giữ 5 ngày, đẩy Drive (đang lỗi quota). MariaDB: xem DATA_INTEGRATION. | #158, `console.php` |
| Restore đã thử? | **Có, gián tiếp**: bộ dump prod 7 DB được nạp thành công vào local ngày 26-11, 02-12, 04-12, 08-12 (log `local-dev/logs/import-prod-*.log` 08-12 21:40–21:42, "Nothing to migrate"). Có UI restore trong Office (`BackupRestoreController`, `BACKUP_MODE`). **Chưa có** diễn tập restore trên VPS, chưa có RTO/RPO, chưa thử restore MariaDB từ backup FnB. | `local-dev/logs/`, `routes/console.php:17-18` |
| Backup local | `backup-all.sh` pg_dump -Fc 7 DB + MariaDB, sha256, chmod 700/600. | `local-dev/backup-all.sh` |
