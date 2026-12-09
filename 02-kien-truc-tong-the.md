# 02 — Kiến trúc tổng thể

> Ngày chốt dữ liệu: 08-12-2026. Sơ đồ vẽ lại theo **code** của từng repo (xem mục 4 của các file [10-he-thong/](10-he-thong/)). Mũi tên nét đứt = tích hợp còn dở dang, hoặc chỉ có trên tài liệu.

## 1. Toàn cảnh

```mermaid
flowchart TB
  subgraph Users[Người dùng]
    NV[Nhân viên / SM<br/>web + app Office]
    BO[Back Office<br/>HR, Kế toán, CEO]
    TN[Thu ngân<br/>app Merchant]
    KH[Khách hàng<br/>app Loyalty, web]
    UV[Ứng viên]
    KV[Khách vãng lai / DN]
  end

  subgraph VPS1[VPS-1 Docker]
    OFF[Office API + BFF<br/>Laravel]
    OFFW[Office Web SPA]
    CMP[Competency]
    UNI[Union]
    ODB[(PG Office)]
    CDB[(PG Competency)]
    UDB[(PG Union)]
  end

  subgraph VPS2[VPS-2 Docker]
    FIN[Finance API]
    GF[grab-fetcher<br/>Playwright]
    MKT[Marketing]
    FDB[(PG Finance)]
    MDB[(PG Marketing)]
  end

  subgraph VPSL[VPS Loyalty Docker]
    LCU[Loyalty Customer API]
    LMC[Loyalty Merchant API]
    LWS[Loyalty Website SPA]
    LCDB[(PG Customer)]
    LMDB[(PG Merchant)]
  end

  subgraph CP[cPanel dùng chung]
    FNB[bongtra.vn<br/>FnB Laravel 9]
    PRE[preorder.bongtra.vn]
    PRO[proposal.bongtra.vn]
    TDG[tuyendung.bongtra.vn]
    MY[(4 DB MySQL)]
  end

  subgraph EXT[Bên ngoài]
    FABI[(POS FABI/IPOS<br/>không có API)]
    MAIL[Mail báo cáo D05]
    N8N[n8n]
    GRAB[Grab Merchant web]
    SEPAY[SePay]
    GDRIVE[Google Drive]
    EAS[EAS / Expo<br/>build, OTA, push]
    GEM[Google Gemini]
  end

  NV & BO --> OFFW --> OFF
  NV -->|app Office| OFF
  OFF --- ODB
  OFF -->|HMAC S2S + JWT SSO| FIN & MKT & CMP
  OFF -->|HMAC + X-Actor| UNI
  OFF -->|HMAC| LCU & LMC
  OFF -->|HMAC webhook / pull| TDG
  OFF -->|HMAC| FNB
  CMP --- CDB
  UNI --- UDB
  FIN --- FDB
  MKT --- MDB
  TN --> LMC
  LMC -->|HMAC: login, ca| OFF
  LMC -->|HMAC: claim, voucher| LCU
  LCU -.->|HMAC events #134| LMC
  KH --> LCU
  KH --> LWS --> LCU
  LCU -->|kéo hoá đơn| FIN
  LCU --- LCDB
  LMC --- LMDB
  FABI --> MAIL --> N8N -->|X-N8N-Key| FIN
  GRAB --> GF -->|X-N8N-Key| FIN
  FIN --> GEM
  MKT -->|pull lead/traffic| PRO & FNB
  KV --> FNB & PRE & PRO
  UV --> TDG
  PRE -->|log truy cập + secret| FNB
  FNB -->|DB legacy| MY
  PRE & PRO & TDG --- MY
  PRE <-->|QR, webhook| SEPAY
  OFF -->|backup 3 lần/ngày| GDRIVE
  EAS -.-> NV & TN & KH
```

## 2. Lớp gateway (BFF) của Office

Office là **cổng duy nhất** để người dùng nội bộ vào Finance, Marketing, Competency và Union. Các dịch vụ con **không có UI riêng**: UI nằm trong `BongTraOffice-Website/frontend/src/pages/*`.

```mermaid
sequenceDiagram
  participant U as Web/App Office
  participant O as Office BFF
  participant S as Dịch vụ con (Finance/Marketing/Competency)
  U->>O: Bearer Sanctum (+ X-API-KEY public)
  O->>O: Kiểm permission + page permission (PATH_PERMISSIONS)
  O->>S: JWT SSO (HS256, secret dùng chung) + HMAC S2S + X-Office-Gate
  S->>S: Kiểm chữ ký, lọc chi nhánh — KHÔNG kiểm quyền chức năng
  S-->>O: JSON
  O-->>U: JSON
```

**Điểm yếu kiến trúc** (chi tiết ở [40](40-bao-mat.md)):

- Dịch vụ con tin hoàn toàn vào gateway. Hễ gateway sót một path là dịch vụ con mở theo (BUG-033, BUG-083).
- JWT SSO tự viết: không bắt buộc `exp`, không `aud`, một secret dùng cho cả hai chiều (BUG-079).
- `X-Office-Gate` là một giá trị tĩnh (BUG-079).
- Retry cả các request ghi (BUG-035).

Union là ngoại lệ tốt. Nó tự kiểm quyền nhờ `X-Actor` nằm trong chữ ký HMAC, và nên được dùng làm hình mẫu.

## 3. S2S HMAC (#91)

| Chiều | Cơ chế | Trạng thái prod |
|---|---|---|
| Office ↔ Finance, Marketing, Competency, Union | HMAC-SHA256 (timestamp + nonce + body), nonce lưu Redis | `hmac` từ 03-12 |
| Office ↔ Merchant, Customer | như trên | `hmac` |
| Merchant → Customer, Customer → Merchant (events) | như trên | `hmac`; chiều Customer→Merchant **chưa thấy request thật** (#134) |
| Office ↔ TuyenDung, FnB (cPanel) | như trên; `.env` sửa tay qua FTP | `hmac`; mặc định trong code vẫn là `legacy` nếu thiếu cấu hình (BUG-166) |
| n8n / grab-fetcher → Finance | `X-N8N-Key` tĩnh | Không thuộc #91 (BUG-096) |
| Query `?api_key=`, `?token=`, `?employee_code=` | Giữ lại có chủ đích, chờ 7 ngày log | Còn mở (#140; BUG-006, 026, 138) |

```mermaid
sequenceDiagram
  participant A as Bên gọi
  participant B as Bên nhận
  A->>A: sig = HMAC(secret_kid, method|path|ts|nonce|sha256(body)[|actor])
  A->>B: X-Service-Id, X-Key-Id, X-Timestamp, X-Nonce, X-Signature
  B->>B: lệch giờ ≤ N giây? nonce chưa dùng (Redis SETNX)? hash_equals?
  alt hợp lệ
    B-->>A: 2xx
  else sai / thiếu
    B-->>A: 401 (không quay lại legacy key)
  end
```

## 4. Luồng dữ liệu doanh thu (không có API POS)

```mermaid
flowchart LR
  POS[(FABI/IPOS tại quầy)] -->|cuối ngày| MAIL[Mail Báo cáo bán hàng D05]
  MAIL --> N8N[n8n] -->|POST /automation/imports/d05| FIN[Finance]
  GRAB[merchant.grab.com] -->|08:15 Playwright| GF[grab-fetcher] -->|/automation/imports/grabfood| FIN
  UP[Kế toán upload Excel: Shopee, XanhSM, bù ngày] --> OFF[Office BFF] --> FIN
  FIN -->|ProcessSalesFileJob → CleanDataService| SI[(sales_items)]
  SI -->|/api/loyalty: hoá đơn d05| LCU[Loyalty Customer: đối soát claim → cộng điểm]
  SI -->|doanh thu theo NV/CN| PAY[Office: lương, KPI]
  SI -->|bán ra| MEA[Đo lường: định mức NVL]
  SI -.->|cancelled-bills: luôn rỗng| LCU
```

Các điểm có thể lệch dữ liệu: BUG-045 (chunk lỗi bị nuốt), BUG-046/047 (đơn sửa/huỷ), BUG-049/089 (huỷ không lan sang Loyalty), BUG-131 (Grab thiếu ngày), BUG-090 (nhãn nguồn khác nhau gây nhân đôi).

## 5. Phát hành mobile (EAS / OTA)

```mermaid
flowchart LR
  DEV[Máy dev<br/>eas build / update] -->|build| EAS[EAS Build]
  EAS -->|AAB/IPA| STORE[Google Play / App Store]
  EAS -->|APK sideload| NVAPK[NV Office tải APK]
  DEV -->|eas update --branch production| OTA[EAS Update]
  OTA -->|channel production / playstore| APPS[App Office, Customer, Merchant]
```

- Không có pipeline: mọi bản build và OTA đều chạy tay từ máy dev (BUG-129).
- `runtimeVersion` = appVersion, nên đổi version là phải build store mới.
- Office và Loyalty dùng **2 tài khoản Expo khác nhau**.
- OTA không ký mã.

## 6. Nhận định kiến trúc

| Điểm tốt | Điểm cần sửa |
|---|---|
| Mỗi dịch vụ có DB riêng, không dùng chung bảng (trừ FnB đọc DB PreOrder) | Gateway là lớp kiểm quyền duy nhất cho Finance/Marketing/Competency |
| S2S HMAC đồng bộ, chuẩn, fail-closed | 4 site cPanel nằm ngoài chuẩn Docker/CI/backup |
| Loyalty tách Customer (sổ điểm) và Merchant (quầy) rõ ràng, có ADR | Office là điểm lỗi đơn: SSO, backup, gateway, quyền đều qua nó |
| Union là mẫu tốt: actor ký trong HMAC, append-only, role DB tách | Không có hàng đợi/event bus chung; đồng bộ bằng pull định kỳ + webhook rời rạc |
| | Hai hướng kiến trúc song song cho Loyalty: Laravel đang chạy prod và Spring Boot prototype, chưa có quyết định chính thức (BUG-132) |
