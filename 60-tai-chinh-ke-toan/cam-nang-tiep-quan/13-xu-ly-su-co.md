# 13 — Xử lý sự cố

> Nguyên tắc: **dữ liệu nguồn trước, quy tắc có chủ đích sau, code cuối cùng.** Phần lớn "bug số liệu" thực ra là thiếu/trùng file, map thiếu, hoặc chênh lệch có chủ đích.

## Mục lục

1. [Trình tự chẩn đoán chung](#1-trình-tự-chẩn-đoán-chung)
2. [Sự cố import](#2-sự-cố-import)
3. [Sự cố số liệu](#3-sự-cố-số-liệu)
4. [Sự cố tích hợp](#4-sự-cố-tích-hợp)
5. [Sự cố hệ thống](#5-sự-cố-hệ-thống)
6. [Những việc tuyệt đối không làm](#6-những-việc-tuyệt-đối-không-làm)

---

## 1. Trình tự chẩn đoán chung

```mermaid
flowchart TD
  A[Báo số sai] --> B{Đúng kỳ, đúng chi nhánh, đúng trang?}
  B -->|Không| B1[Giải thích bộ lọc / định nghĩa trang]
  B -->|Có| C{Đủ batch D05 + Grab các ngày đó?}
  C -->|Thiếu| C1[Import bù]
  C -->|Đủ| D{skipped_rows lớn / batch trùng khoảng ngày?}
  D -->|Có| D1[Mục 2: batch trùng]
  D -->|Không| E{Có dòng Chưa gán chi nhánh?}
  E -->|Có| E1[Bổ sung map chi nhánh / cửa hàng app]
  E -->|Không| F{Thuộc chênh lệch có chủ đích? chương 04 mục 7}
  F -->|Có| F1[Giải thích, ghi nhận]
  F -->|Không| G{Cache?}
  G -->|Có thể| G1[Đợi 5 phút / cache:clear]
  G -->|Không| H[Tìm 1 hoá đơn cụ thể lệch → so dòng sales_items với file gốc → mới nghi parser / công thức]
```

## 2. Sự cố import

| Triệu chứng | Nguyên nhân thường gặp | Xử lý an toàn |
|---|---|---|
| "File này đã được import" | SHA1 trùng file cũ | Kiểm batch cũ; không cần import lại |
| Batch xong nhưng **0 dòng mới**, "Bỏ qua" ≈ tổng | Khoảng ngày đã có từ batch khác cùng nguồn | Bình thường nếu cố ý. **Đừng xoá batch đầu** trừ khi sẽ import lại |
| Xoá một batch xong thì mất dữ liệu | Batch còn lại bị skip toàn bộ lúc import (bẫy lớp 2) | Xoá batch rỗng, import lại file |
| Batch kẹt `processing` lâu | Worker chết / file rất lớn | Kiểm container `_queue`; batch lỗi dùng "chạy tiếp" trong 3 ngày |
| Batch kẹt `deleting` | Worker bị kill giữa chừng | Hệ thống nhận diện theo thời gian; xoá lại sau |
| `pending_groups` | Món mới | Xác nhận nhóm |
| Thiếu đơn XanhSM (khi dùng file) | Ngày kết thúc export là exclusive | Export lần sau bắt đầu từ ngày kết thúc lần trước |
| File XanhSM bị từ chối | Upload nhầm file Shopee | Chọn đúng file |
| Không có batch Grab sáng nay | grab-fetcher lỗi (phiên hết hạn, Grab đổi giao diện, popup mới) | Xem Activity Logs `grab_fetcher`, `data/debug/` (ảnh + HTML), chạy bù `--date`; hoặc upload tay |
| Không có batch D05 sáng nay | n8n lỗi / FABI không gửi mail | ❓ Hỏi người quản lý n8n; upload tay |
| Đơn Shopee/XanhSM từ file bị "Bỏ qua" | D05 đã sinh tiền cho đơn đó | Bình thường (chương 03 mục 7) |
| Xoá batch D05 thì mất tiền Shopee/XanhSM | Batch con bị xoá theo | Import lại D05 (và file app nếu từng bị bỏ qua) |
| Dòng mồ côi sau khi xoá batch giữa lúc import | | `sales:purge-orphan-rows` → `--commit` |

## 3. Sự cố số liệu

| Triệu chứng | Kiểm theo thứ tự |
|---|---|
| NET khác file kế toán | (1) so đúng cột: "Tổng tiền" FABI gồm VAT + ship; (2) XanhSM giá IPOS; (3) vé xe; (4) đơn Grab đặt lịch qua ranh giới kỳ; (5) làm tròn |
| Hai trang Finance ra NET khác nhau | Nếu là Lưu lượng khách → bình thường (khung giờ + chỉ ly/món). Nếu là 5 nơi ở chương 04 mục 6 → lỗi, kiểm truy vấn có dùng `scopeChannelSource` |
| Doanh thu tăng gấp đôi một kênh app | Truy vấn mới quên `scopeChannelSource` / `is_dish_copy`; hoặc batch trùng |
| Doanh thu tháng cũ đột nhiên đổi | Ai đó đổi cờ **Nội bộ** của chương trình (job đồng bộ đơn cũ), re-import, backfill. Xem `activity_logs` (30 ngày) |
| Đơn nội bộ nhảy vào doanh thu | Mã chưa được tick Nội bộ ở Chương trình; hoặc đơn form thiếu batch ảo |
| Số ly lệch giữa báo cáo | Món bị tắt; combo chưa cấu hình; `dish_sales` cần dựng lại (`measurement:rebuild-dish-sales`) |
| Doanh thu lập lương thấp bất thường | Nguồn bị bỏ tick; thiếu điều chỉnh Grab; dòng không gán chi nhánh; phí Shopee nhập trùng |
| Đối soát PTTT rơi sai cột | Map PTTT thiếu/sai |
| Tiền về ngân hàng lệch sao kê | Thiếu điều chỉnh Grab / quảng cáo / phí Shopee; thời điểm app chuyển tiền khác kỳ |
| Tỷ lệ upsell sai sau khi ra món mới | Tháng đã có công thức → món mới không được thêm |

## 4. Sự cố tích hợp

| Triệu chứng | Kiểm |
|---|---|
| SPLH "Chờ dữ liệu" | D05 ngày đó vào chưa; webhook `splh-revenue-changed` có lỗi trong log Finance; Office rebuild 03:15 |
| eVoucher nhân viên không chuyển "đã dùng" | D05 vào chưa; `evouchers:sync-usage` ở Office chạy không |
| Đơn ưu đãi nhân viên không lên báo cáo | Office gọi `employee-drink-orders` có lỗi; cache 5 phút |
| Không thấy chi nhánh mới | Cache 1 giờ danh sách chi nhánh; map chưa có |
| Loyalty báo thiếu hoá đơn | Key/giới hạn 60 req/phút; D05 ngày đó |
| 401/403 khi gọi qua Office | Quyền trang/`finance_paths`; SSO token; `finance.view_all` |

## 5. Sự cố hệ thống

| Triệu chứng | Kiểm |
|---|---|
| Dashboard chậm | warm-cache có chạy; VPS 2 core — truy vấn mới thiếu index (dùng cột `platform_channel` thay `ILIKE`) |
| Xuất Excel không xong | Container `_queue_exports` (RAM), file > 60 phút |
| Hết RAM queue | Giới hạn `--memory` trong compose |
| Lỗi CORS khi xoá batch | Thực chất là lỗi 500 bị che — xem log |

## 6. Những việc tuyệt đối không làm

1. Sửa/xoá trực tiếp `sales_items` bằng SQL trên production.
2. Chạy lệnh ghi (`--commit`) trên production khi chưa chạy thử và chưa được người phụ trách đồng ý.
3. Re-import hoặc backfill tháng **đã chốt lương**.
4. Đổi công thức NET/lập lương mà không có con số mục tiêu và xác nhận của kế toán.
5. Đổi cờ Nội bộ của chương trình đang có lịch sử mà không báo kế toán.
6. Xoá Program/Campaign đã phát sinh đơn.
7. Push thẳng vào `main` (tự deploy production).
8. In/chép dữ liệu dòng (doanh thu, SĐT khách) ra ngoài; chỉ chia sẻ số tổng hợp.
