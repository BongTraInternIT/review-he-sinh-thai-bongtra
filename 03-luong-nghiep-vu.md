# 03 — Luồng nghiệp vụ chính

> Ngày chốt dữ liệu: 08-12-2026. Mỗi luồng ghi rõ phần nào **đang chạy trong code**, phần nào **chỉ có trên tài liệu**, và các lỗi đang chặn luồng.

## 1. Bán hàng → Finance → lương / đo lường

```mermaid
sequenceDiagram
  autonumber
  participant Q as Quầy (FABI)
  participant M as Mail D05
  participant N as n8n
  participant F as Finance
  participant O as Office
  participant K as Kế toán
  Q->>M: Cuối ngày FABI gửi “Báo cáo bán hàng”
  M->>N: n8n đọc mail mỗi sáng
  N->>F: POST /automation/imports/d05 (X-N8N-Key)
  F->>F: ProcessSalesFileJob → CleanDataService (VAT, giảm giá, combo, nội bộ, chống trùng order_code)
  Note over F: Chunk lỗi chỉ ghi log, batch vẫn “completed” (BUG-045)
  K->>O: Xem dashboard, đối soát, sửa đơn
  O->>F: BFF finance-api/* (JWT SSO)
  O->>F: Lấy doanh thu theo CN/NV để lập lương, KPI
```

| Bước | Thực tế code | Lỗi / rủi ro |
|---|---|---|
| Nhập D05 tự động | Đã có (n8n từ 06-10) | Thiếu ngày không có cảnh báo |
| Grab | Đã có (Playwright 08:15, chỉ lấy "hôm qua") | BUG-131, BUG-096 |
| Shopee, XanhSM | Upload tay | — |
| Đơn sửa/huỷ sau khi đã nhập | Bị bỏ qua lặng lẽ ("batch đầu thắng") | BUG-046 |
| Quyền sửa doanh thu | Người chỉ có quyền xem cũng sửa được | BUG-008 |
| Lương từ doanh thu | Đã có; sửa dòng lương không audit | BUG-038 |

## 2. Loyalty: tích điểm, voucher, hạng

```mermaid
sequenceDiagram
  autonumber
  participant KH as Khách (app)
  participant TN as Thu ngân (Merchant)
  participant MB as Merchant API
  participant C as Customer API
  participant F as Finance
  KH->>C: Đăng ký SĐT + OTP (OTP thật chưa có, BUG-009)
  KH->>TN: Đưa QR thành viên
  TN->>MB: Gửi yêu cầu tích điểm (mã hoá đơn FABI)
  MB->>C: HMAC internal/merchant/claim
  C->>C: Ghi claim “chờ đối soát”
  C->>F: Kéo hoá đơn d05 (/api/loyalty)
  C->>C: ClaimReconciler khớp bill → cộng điểm (PointLedger), xét hạng
  C-->>MB: events trạng thái claim (#134 chưa thấy chạy thật)
  KH->>C: Đổi điểm lấy voucher → mã voucher FABI
  TN->>MB: Áp voucher tại quầy
  Note over C,F: Bill huỷ sau khi tích: không thu hồi điểm (BUG-049) · cancelled-bills luôn rỗng (BUG-089)
```

| Bước | Thực tế | Lỗi / quyết định chờ |
|---|---|---|
| Đăng ký/đăng nhập | OTP mã cố định hoặc log, chưa có nhà cung cấp SMS/ZNS | BUG-009, BUG-110 |
| Khách tự quét bill | Có; ai quét trước được điểm | BUG-097 (cần CEO xác nhận lại) |
| Điều chỉnh điểm tay (Office) | Có; dưới 500 điểm tự áp dụng | BUG-036, BUG-037 |
| Landing hạng/tỉ lệ tích | Ghi cứng nội dung cũ | BUG-050 |
| Quyền riêng tư (NĐ 13) | Có màn đồng ý; thiếu xuất dữ liệu/rút đồng ý, chưa kiểm tuổi | BUG-099, BUG-109 |
| Web Order | Link cứng 1 `pos_id` cho mọi chi nhánh | BUG-098 |

## 3. Công đoàn (Union)

```mermaid
sequenceDiagram
  autonumber
  participant HR as HR / Chủ tịch (Office)
  participant O as Office BFF
  participant U as Union
  participant NV as Đoàn viên (app Office)
  HR->>O: Gắn cờ đoàn viên, bổ nhiệm BCH
  O->>U: HMAC + X-Actor + Idempotency-Key
  U->>U: AbilityResolver + Policy, ghi audit append-only
  NV->>O: Xem bản tin, tài liệu, thu chi, gửi phản hồi
  O->>U: HMAC + X-Actor
  NV->>O: Tải tệp qua ?ft= (token ký HMAC) hoặc ?employee_code= (BUG-053)
```

Luồng đã chạy đầy đủ trên prod từ 28-11, mobile cập nhật qua OTA 03-12. Hai điểm còn mở:

- Route tệp vẫn nhận `?employee_code=` (BUG-053).
- Office Admin có quyền ở API mà UI ẩn đi (BUG-148, cần quyết định).

## 4. Tuyển dụng

```mermaid
sequenceDiagram
  autonumber
  participant HR as HR (Office)
  participant O as Office
  participant T as TuyenDung (cPanel)
  participant UV as Ứng viên
  HR->>O: Tạo tin tuyển dụng
  O->>T: Webhook HMAC đẩy tin + option
  UV->>T: Nộp đơn + CV (≤10MB, Turnstile, throttle)
  O->>T: Mỗi 5 phút kéo đơn mới (HMAC)
  T-->>O: Đơn + CV (chỉ gửi CV ≤8MB, BUG-133)
  O->>T: mark-synced
  Note over T: PII + CV giữ vĩnh viễn trên cPanel (BUG-123) · không có đồng ý xử lý dữ liệu (BUG-124)
```

FnB `/portal` vẫn còn module HR tuyển dụng cũ. Cần xác định có còn ai dùng không ([52](52-cau-hoi-mo.md)).

## 5. Pre-order theo mùa

```mermaid
sequenceDiagram
  autonumber
  participant KH as Khách
  participant P as PreOrder
  participant S as SePay
  participant F as FnB portal
  KH->>P: Chọn set, giỏ hàng (giỏ >10 phút bị xoá, BUG-067)
  P->>P: Tính KM + ship (3 bản logic khác nhau, BUG-068)
  P->>KH: QR chuyển khoản (hết hạn sau N phút)
  KH->>S: Chuyển khoản
  S->>P: Webhook (fail-open nếu env rỗng, BUG-022 · không lọc chiều tiền, BUG-016)
  P->>P: Đánh dấu paid · tiền về trễ → cron xoá đơn + giao dịch (BUG-005)
  F->>P: Đọc DB trực tiếp (connection legacy) để quản lý đơn
  Note over P: Tra cứu đơn query=a lộ toàn bộ khách (BUG-003) · ?delete=1 xoá đơn đã trả (BUG-004)
```

- **Đơn preorder không vào FABI/Finance**, nên doanh thu preorder nằm ngoài báo cáo doanh thu [GT].
- Đợt Giáng sinh "The Wondertea Land" dự kiến mở bán từ 10-12, nhận hàng 25-12. **Cả 21 lỗi của review 28-11 vẫn chưa sửa** (BUG-003…005, 016…024). Ngày 08-12 `main` đã bị force-push (BUG-018).

## 6. Menu FABI

```mermaid
flowchart LR
  FABI[(FABI: món, BST, topping)] -->|export| X[File Excel]
  X -->|tools/local.sh theo QUY_TRINH.md| IMP[Script import]
  IMP --> FIN[Finance: món/combo]
  IMP --> MER[Merchant: thực đơn — tính năng đang ẩn]
  IMP --> OFF[Office: đo lường định mức]
```

Chạy tay theo `Loyalty/NghiepVu/import-menu-fabi/QUY_TRINH.md`; lần chạy prod gần nhất là 03-12. Kiến thức nền nằm ở `Loyalty/NghiepVu/fabi-he-thong/KIEN_THUC_FABI.md`. Chưa có kiểm tra tự động độ lệch menu giữa FABI và các hệ thống.

## 7. Đo lường (định mức NVL)

| Bước | Trạng thái |
|---|---|
| Khai báo công thức, quy đổi đơn vị | Đã có; thiếu quy đổi thì nguyên liệu biến mất khỏi cảnh báo (BUG-048) |
| SM nhập kiểm kê cuối kỳ | Đã có; đổi kỳ nhanh thì ghi vào sai kỳ (BUG-044) |
| Chốt kỳ | **Chưa chốt kỳ nào**; SM tự chốt/mở/xoá kỳ của chính mình (BUG-028) |
| Báo cáo lệch định mức để đánh giá cửa hàng | **Chưa dùng được**: tồn đầu = 0, Tổng quan đỏ toàn bộ (BUG-043); 30 mục MEA mở (#168) |
