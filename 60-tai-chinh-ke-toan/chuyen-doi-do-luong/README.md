# Chuyển đổi đo lường — Bộ tài liệu vận hành

> **Dành cho:** người mới, chưa biết gì về vận hành Bông Trà, cần đọc để hiểu và tự vận hành module.
> **Viết từ:** code `origin/main` ngày 09-12-2026 của `BongTraOffice-Website` (web, app, cổng gác) và `BongTraOffice-Finance` (nơi lưu và tính số), cộng với tài liệu nghiệp vụ trong repo và 2 bản review cũ (12-11 và 04-12).
> **Trang web:** Office → Tài chính → **Chuyển đổi đo lường** (đường dẫn `/finance/measurement`). **App:** Office app → Trang chủ → Xem thêm → **Kiểm kê hàng**.

> **Trạng thái (09-12-2026):** đã viết xong mục 01–04 (giới thiệu, nghiệp vụ, giao diện web, app mobile). Mục **05–08** (phân quyền, vận hành, xử lý sự cố, kỹ thuật) **chưa viết**, các link tới đó tạm thời chưa mở được.

## Module này trả lời câu hỏi gì? (đọc 30 giây)

Mỗi tháng, ở mỗi cửa hàng:

> **"Lượng nguyên liệu cửa hàng thật sự đã dùng có khớp với lượng *đáng lẽ* phải dùng theo số ly đã bán không?"**

```
ĐÁNG LẼ DÙNG (Lý thuyết) = Số ly bán × Công thức (định lượng) của từng ly
THỰC SỰ DÙNG (Thực SD)   = Tồn đầu + Nhập − Tồn cuối − Huỷ
TỶ LỆ                    = Thực SD ÷ Lý thuyết   → ~100% là tốt, lệch nhiều thì tô vàng/đỏ
```

Nếu tỷ lệ là 120%, cửa hàng đã dùng nhiều hơn công thức 20%: có thể do pha dư, làm đổ, thất thoát, hoặc do chính công thức/số đếm bị sai. Module giúp kế toán **tìm ra chỗ lệch** để điều tra.

## Đọc theo thứ tự nào?

| Bạn là | Đọc lần lượt | Thời gian |
|---|---|---|
| **Người mới hoàn toàn** | [01-gioi-thieu/](01-gioi-thieu/) → [02-nghiep-vu/01](02-nghiep-vu/01-cong-thuc-tong-quat.md) → [06-van-hanh/01](06-van-hanh/01-lich-van-hanh-hang-thang.md) | 45 phút |
| **Kế toán vận hành hằng tháng** | [06-van-hanh/02](06-van-hanh/02-quy-trinh-ke-toan-tung-buoc.md) → [03-giao-dien-web/](03-giao-dien-web/) → [06-van-hanh/05](06-van-hanh/05-doc-ket-qua-va-dieu-tra-lech.md) | 1 giờ |
| **Cửa hàng trưởng (SM) / thu ngân** | [04-app-mobile/](04-app-mobile/) → [06-van-hanh/03](06-van-hanh/03-viec-cua-cua-hang.md) | 20 phút |
| **Quản lý / CEO** | README này → [02-nghiep-vu/01](02-nghiep-vu/01-cong-thuc-tong-quat.md) → [07-xu-ly-su-co/02](07-xu-ly-su-co/02-han-che-va-loi-da-biet.md) | 20 phút |
| **Người cấp quyền (admin)** | [05-phan-quyen/](05-phan-quyen/) | 15 phút |
| **Dev / IT** | [08-ky-thuat/](08-ky-thuat/) → [02-nghiep-vu/](02-nghiep-vu/) | 1 giờ |

## Mục lục

### [01 — Giới thiệu](01-gioi-thieu/)
| File | Nội dung |
|---|---|
| [01-module-nay-de-lam-gi.md](01-gioi-thieu/01-module-nay-de-lam-gi.md) | Vì sao có module, ai dùng, kết quả cuối cùng là gì |
| [02-tu-dien-thuat-ngu.md](01-gioi-thieu/02-tu-dien-thuat-ngu.md) | Giải nghĩa mọi từ khó: XNT, ĐVT, SL lẻ, tham chiếu lẻ, BTP, -100N, -LK… |
| [03-he-thong-va-nguon-du-lieu.md](01-gioi-thieu/03-he-thong-va-nguon-du-lieu.md) | Các hệ thống tham gia, mỗi con số lấy từ đâu |

### [02 — Nghiệp vụ (business logic)](02-nghiep-vu/)
| File | Nội dung |
|---|---|
| [01-cong-thuc-tong-quat.md](02-nghiep-vu/01-cong-thuc-tong-quat.md) | Công thức Lý thuyết / Thực SD / Tỷ lệ, quy tắc tô màu, ví dụ tính tay từ đầu đến cuối |
| [02-ky-kiem-ke.md](02-nghiep-vu/02-ky-kiem-ke.md) | Kỳ là gì, khoảng ngày dữ liệu, tự mở kỳ, kế thừa tồn đầu, xác nhận đồng kiểm, chốt / mở lại |
| [03-tinh-ly-thuyet.md](02-nghiep-vu/03-tinh-ly-thuyet.md) | Từ số ly bán ra lượng nguyên liệu lý thuyết: công thức, mức ngọt, NV uống, ly test |
| [04-tinh-thuc-su-dung.md](02-nghiep-vu/04-tinh-thuc-su-dung.md) | Bảng XNT: tồn đầu, nhập KiotViet, tồn cuối đếm thực tế, huỷ |
| [05-huy-hang.md](02-nghiep-vu/05-huy-hang.md) | Phiếu huỷ: ai lập, quy đổi thế nào, sửa / xoá, lý do, tiền huỷ |
| [06-quy-doi-don-vi.md](02-nghiep-vu/06-quy-doi-don-vi.md) | 3 con số quy đổi của một nguyên liệu, bán thành phẩm, nhóm nhãn thay thế |
| [07-phien-ban-theo-ngay.md](02-nghiep-vu/07-phien-ban-theo-ngay.md) | "Áp dụng từ ngày": sửa công thức / quy đổi mà không làm sai số tháng cũ |
| [08-gia-tri-tien.md](02-nghiep-vu/08-gia-tri-tien.md) | Đơn giá nhập, tiền hàng huỷ, giá trị tồn cuối, ai được xem |

### [03 — Giao diện web](03-giao-dien-web/)
| File | Tab |
|---|---|
| [00-cach-vao-va-bo-cuc.md](03-giao-dien-web/00-cach-vao-va-bo-cuc.md) | Cách vào trang, 7 tab, các nút dùng chung |
| [01-tab-tong-quan.md](03-giao-dien-web/01-tab-tong-quan.md) | Tổng quan |
| [02-tab-tham-chieu-quy-doi.md](03-giao-dien-web/02-tab-tham-chieu-quy-doi.md) | Tham chiếu quy đổi (nguyên liệu + bán thành phẩm + nạp file kế toán) |
| [03-tab-dinh-luong.md](03-giao-dien-web/03-tab-dinh-luong.md) | Định lượng bán / Định lượng NV uống |
| [04-tab-huy.md](03-giao-dien-web/04-tab-huy.md) | Hủy |
| [05-tab-xnt.md](03-giao-dien-web/05-tab-xnt.md) | XNT (Xuất – Nhập – Tồn) |
| [06-tab-so-sanh.md](03-giao-dien-web/06-tab-so-sanh.md) | So sánh |

### [04 — App mobile](04-app-mobile/)
| File | Màn hình |
|---|---|
| [01-man-kiem-ke-hang.md](04-app-mobile/01-man-kiem-ke-hang.md) | Màn "Kiểm kê hàng" và thẻ nhắc việc ở Lịch |
| [02-bao-huy-hang.md](04-app-mobile/02-bao-huy-hang.md) | Báo huỷ hàng, lịch sử phiếu huỷ |
| [03-dong-kiem-kho.md](04-app-mobile/03-dong-kiem-kho.md) | Đồng kiểm kho, xác nhận hoàn tất, ảnh, phiếu kiểm kê |

### [05 — Phân quyền](05-phan-quyen/)
| File | Nội dung |
|---|---|
| [01-vai-tro-va-quyen.md](05-phan-quyen/01-vai-tro-va-quyen.md) | Ai thấy gì, làm được gì; bảng quyền đầy đủ; cách cấp quyền |

### [06 — Vận hành (quy trình chuẩn)](06-van-hanh/)
| File | Nội dung |
|---|---|
| [01-lich-van-hanh-hang-thang.md](06-van-hanh/01-lich-van-hanh-hang-thang.md) | Dòng thời gian 1 tháng, ai làm gì, khi nào |
| [02-quy-trinh-ke-toan-tung-buoc.md](06-van-hanh/02-quy-trinh-ke-toan-tung-buoc.md) | Checklist kế toán từng bước, từ tạo kỳ tới chốt kỳ |
| [03-viec-cua-cua-hang.md](06-van-hanh/03-viec-cua-cua-hang.md) | Việc hằng ngày và cuối tháng của SM / thu ngân |
| [04-khi-co-thay-doi-menu-nguyen-lieu.md](06-van-hanh/04-khi-co-thay-doi-menu-nguyen-lieu.md) | Món mới, đổi công thức, đổi nhãn hàng, nguyên liệu mới |
| [05-doc-ket-qua-va-dieu-tra-lech.md](06-van-hanh/05-doc-ket-qua-va-dieu-tra-lech.md) | Đọc bảng So sánh, cây quyết định khi gặp dòng đỏ |

### [07 — Xử lý sự cố](07-xu-ly-su-co/)
| File | Nội dung |
|---|---|
| [01-hoi-dap-va-loi-thuong-gap.md](07-xu-ly-su-co/01-hoi-dap-va-loi-thuong-gap.md) | Hỏi – đáp: "Vì sao số này lại…?" |
| [02-han-che-va-loi-da-biet.md](07-xu-ly-su-co/02-han-che-va-loi-da-biet.md) | Lỗi và giới hạn đã biết, cách tránh trong lúc chờ sửa |

### [08 — Kỹ thuật (cho IT)](08-ky-thuat/)
| File | Nội dung |
|---|---|
| [01-ban-do-code.md](08-ky-thuat/01-ban-do-code.md) | File nào làm gì ở 3 nơi (web, app, Finance) |
| [02-api-va-du-lieu.md](08-ky-thuat/02-api-va-du-lieu.md) | API, bảng dữ liệu, luồng request qua cổng gác |
| [03-lenh-va-tac-vu-tu-dong.md](08-ky-thuat/03-lenh-va-tac-vu-tu-dong.md) | Lệnh artisan, lịch chạy tự động, đối soát Excel |

## Sơ đồ một trang

```
                     ┌──────────────── CHUẨN BỊ (khi có thay đổi) ────────────────┐
                     │ Tham chiếu quy đổi: nguyên liệu, 3 con số quy đổi, BTP      │
                     │ Định lượng bán / NV uống: công thức từng món, mức ngọt      │
                     └───────────────────────────┬────────────────────────────────┘
                                                 │
 Bán hàng (FABI/IPOS, import ở Finance) ──► SỐ LY BÁN × CÔNG THỨC ──► LÝ THUYẾT ─┐
                                                                                 │
 Huỷ hàng (app/web, hằng ngày) ───────────► cột Huỷ ─┐                           ├─► TỶ LỆ ─► So sánh ─► Tổng quan
 Nhập hàng (file KiotViet, cuối kỳ) ──────► cột Nhập ├─► XNT ──► THỰC SD ────────┘      │
 Đếm kho (SM đồng kiểm, ngày cuối kỳ) ────► Tồn cuối ┘                                  ▼
 Tồn cuối kỳ trước ───────────────────────► Tồn đầu                              CHỐT KỲ (đóng băng số)
```

## Liên quan trong repo này

- Lỗi đo lường trong sổ lỗi chung: [BUG-028, 043, 044, 048, 079, 085](../../30-so-dang-ky-loi.md) (tracking ở issue `BongTraFnB/BongTraOffice-Website#168`).
- Luồng nghiệp vụ toàn hệ sinh thái: [03-luong-nghiep-vu.md](../../03-luong-nghiep-vu.md).
- Hệ thống Finance và Office: [10-he-thong/finance.md](../../10-he-thong/finance.md), [10-he-thong/office-website.md](../../10-he-thong/office-website.md).
