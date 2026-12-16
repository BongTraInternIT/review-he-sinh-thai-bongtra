# Đánh giá quá trình xây dựng và chất lượng — Module Tài chính – Kế toán (Finance)

> **Ngày đánh giá:** 15-12-2026 · **Phạm vi:** mọi chức năng `/finance/*` **trừ Chuyển đổi đo lường** (đã có đánh giá riêng tại [chuyen-doi-do-luong/09-danh-gia-xay-dung-va-chat-luong-09-12-2026.md](chuyen-doi-do-luong/09-danh-gia-xay-dung-va-chat-luong-09-12-2026.md)).
> **Phương pháp:** chỉ đọc. Đọc code `BongTraOffice-Finance` tại `origin/main` = `8649a3d` (09-12-2026) và phần Finance của `BongTraOffice-Website`; đọc changelog `BongTraOffice-Website/prompts/FEATURES/finance.md` (79 mục, 30-06 → 09-12-2026); thống kê git và 40 PR GitHub; chạy lại unit test trên một worktree tạm của `origin/main` (không chạm DB). Không đọc dữ liệu dòng từ DB; các con số dưới đây là số đếm/tỉ lệ đã có sẵn trong changelog hoặc review 08-12.
> **Tài liệu đi kèm:** cẩm nang nghiệp vụ [cam-nang-tiep-quan/](cam-nang-tiep-quan/README.md); review kỹ thuật [../10-he-thong/finance.md](../10-he-thong/finance.md) (mã lỗi FIN-01…10).

---

## Kết luận điều hành

1. **Về nghiệp vụ, module đã đạt mức dùng được cho quản trị**: bốn nguồn dữ liệu, chống cộng trùng giữa POS và app, VAT khớp IPOS tới từng đồng, tiền về ngân hàng theo kênh, doanh thu lập lương có cấu hình, khuyến mãi có kiểm tra chênh lệch, đối soát theo phương thức thanh toán. Từ tháng 07 đến 09-2026, số liệu từng tháng đã được đối chiếu với file kế toán (BCBH) và khớp tới mức "35/35 điểm dữ liệu" cho tháng 08.
2. **Nhưng con đường tới đó rất tốn kém và rủi ro.** Đã có ít nhất **12 sự cố số liệu nghiêm trọng** (doanh thu phình 19 lần, 3 kênh app bằng 0 trong nhiều tháng, tiền về hụt đúng phần VAT, số ly phình 13%, hơn 120 nghìn dòng trùng…). Định nghĩa **NET bị đổi khoảng 7 lần trong 4 tuần**. Gần như mọi lỗi đều do **người dùng phát hiện** khi so với Excel, không phải do test.
3. **Nguyên nhân gốc là quy trình, không phải năng lực code**: không có đặc tả nghiệp vụ chốt trước, không có bộ test cho đường đi của tiền, không review PR (0/40 PR có review), deploy thẳng production khi push `main`, và một lượng lớn code được đưa vào bằng vài commit khổng lồ ngoài quy trình.
4. **Rủi ro còn mở quan trọng nhất**: lỗi ghi dữ liệu bị nuốt im lặng (FIN-01), không có cơ chế **khoá kỳ** (đổi cờ nội bộ, re-import, backfill đều sửa được tháng đã chốt lương), không có cảnh báo khi thiếu dữ liệu ngày, và quy tắc nằm trong đầu một số người + changelog chứ chưa thành đặc tả được duyệt.
5. **Điểm tổng: 3,1 / 5** — nghiệp vụ tốt (4), kiểm soát và quy trình yếu (2). Muốn coi là "hệ thống số liệu chính thức" cần làm 6 việc ưu tiên ở mục 10 trong khoảng 8–10 ngày công.

---

## Mục lục

1. [Module đã giải bài toán gì](#1-module-đã-giải-bài-toán-gì)
2. [Quá trình xây dựng: dòng thời gian và số liệu](#2-quá-trình-xây-dựng-dòng-thời-gian-và-số-liệu)
3. [Đánh giá nghiệp vụ chi tiết theo từng mảng](#3-đánh-giá-nghiệp-vụ-chi-tiết-theo-từng-mảng)
4. [Sai sót đã xảy ra: lịch sử sự cố số liệu](#4-sai-sót-đã-xảy-ra-lịch-sử-sự-cố-số-liệu)
5. [Sai sót và rủi ro còn tồn tại (kiểm ngày 15-12)](#5-sai-sót-và-rủi-ro-còn-tồn-tại-kiểm-ngày-15-12)
6. [Điểm mạnh](#6-điểm-mạnh)
7. [Điểm yếu](#7-điểm-yếu)
8. [Vai trò của AI và mức hiểu nghiệp vụ](#8-vai-trò-của-ai-và-mức-hiểu-nghiệp-vụ)
9. [Chấm điểm theo 8 trục](#9-chấm-điểm-theo-8-trục)
10. [Khuyến nghị theo thứ tự ưu tiên](#10-khuyến-nghị-theo-thứ-tự-ưu-tiên)
11. [Bài học quy trình cho các module sau](#11-bài-học-quy-trình-cho-các-module-sau)
12. [Phụ lục bằng chứng](#12-phụ-lục-bằng-chứng)

---

## 1. Module đã giải bài toán gì

Bài toán thật: Bông Trà **không có API** từ FABI/IPOS hay các app giao đồ ăn. Kế toán phải tự ghép Excel từ 4 nguồn để biết mỗi tháng bán bao nhiêu, phí app bao nhiêu, tiền về bao nhiêu và cửa hàng nào đạt chỉ tiêu thưởng. Finance tự động hoá việc ghép đó.

| Năng lực | Trạng thái | Nhận xét |
|---|---|---|
| Nhập D05, Grab, Shopee, XanhSM (tay + tự động n8n/grab-fetcher) | ✅ Production | Tự động hoá 2 nguồn chính là bước tiến lớn |
| Chống cộng trùng POS ↔ app | ✅ | Thiết kế 4 lớp đúng hướng, nhưng chỉ ở tầng ứng dụng |
| Gross / Giảm giá / VAT / NET / Hoa hồng / Tiền về | ✅ đã chốt 01-10 | Khớp BCBH sau nhiều vòng sửa |
| Doanh thu lập lương + target + upsell | ✅ | Có phân quyền C&B lọc ở server — làm tốt |
| Khuyến mãi + kiểm tra chênh lệch voucher | ✅ | Kiểm tra chỉ có giá trị khi luật được khai đủ |
| Đối soát theo PTTT, điều chỉnh, báo sai lệch | ✅ | Thiếu quy trình người (ai, khi nào) |
| Đơn nội bộ, ưu đãi nhân viên | ✅ | Liên kết chặt với Office |
| Khoá kỳ, cảnh báo thiếu dữ liệu, sổ cái kế toán | ❌ | Ngoài phạm vi hoặc chưa làm |

## 2. Quá trình xây dựng: dòng thời gian và số liệu

### 2.1 Các giai đoạn

| Giai đoạn | Thời gian | Điều đã xảy ra | Nhận xét |
|---|---|---|---|
| **Khởi tạo** | 18-06 → 29-06 | Repo tạo 18-06; commit "setup codebase" **10.922 dòng / 58 file** cùng ngày. Trang Finance trên Office xuất hiện 29-06 | Code có sẵn từ trước được đổ vào một lần |
| **Đối soát dồn dập với BCBH** | 30-06 → 16-07 | **29 mục changelog trong tháng 7**. Đối chiếu tháng 4, 5, 6 với BCBH; sửa VAT, giảm giá, hoa hồng, vé xe, combo, đơn nội bộ; phát hiện lỗi chèn trùng (doanh thu "38 tỷ"), KPI đọc bảng cũ, tiền về trừ VAT hai lần | Giai đoạn "học nghiệp vụ bằng cách sửa lỗi" — hiệu quả nhưng đắt |
| **Khoảng tối của git** | 17-07 → 11-08 | Không có commit nào trong repo Finance; 12-08 một commit tên "Add seed script…" nhưng thực chất **212 file / 17.660 dòng** | Lịch sử thay đổi của gần 2 tháng không truy được trong git |
| **Sự cố trùng tháng 8** | 18-08 | Sao lưu và xoá 121.036 dòng trùng (`DEV_ZONE/TRACKING DATA/…duplicate_wave_backup_20260818.csv`) | Chống trùng theo đơn chỉ được viết lại đúng vào 07-09 |
| **CI/CD + chuẩn hoá** | 04-09 → 30-09 | 46 commit trong tháng 9: CI/CD (nhiều commit "re-deploy", "test CI/CD"), nối đơn app↔FABI, `dish_sales` (IPOS chuẩn số ly), đối soát tháng 8 khớp 35/35, sửa cache rỗng làm phình số ly, dòng mồ côi | Bắt đầu có cấu trúc; vẫn commit thẳng `main` |
| **Chốt quy tắc** | 01-10 → 27-10 | Một ngày 01-10 có **9 phần changelog**, NET đổi 4 lần trong ngày rồi chốt; khớp pivot D05 (Gross offline theo Thành tiền), đồng bộ cờ nội bộ, heatmap, báo sai lệch toàn trang | Chốt được định nghĩa nhưng bằng thử-sai trên production |
| **Tự động hoá + mở rộng** | 28-10 → 30-11 | Bắt đầu dùng PR (#1 ngày 28-10). API Loyalty, grab-fetcher, Shopee/XanhSM lấy từ D05, cấu hình nguồn lập lương, ly test, VAT theo ngày, lưu lượng khách theo combo, log che PII | Chất lượng thay đổi tốt hơn rõ rệt; vẫn không review |
| **Bảo mật + đo lường** | 01-12 → 09-12 | HMAC S2S (#91), chặn test xoá DB thật, sửa lệch ngày; PR #35→#36→#37 merge rồi rollback cùng ngày | Có quy trình release nhưng chưa có bước kiểm thử |

### 2.2 Số liệu git và PR (repo Finance, `origin/main`)

| Chỉ số | Giá trị | Ý nghĩa |
|---|---|---|
| Tổng commit | 127 (29 merge) | Ít so với khối lượng ~39,5k LOC → commit rất to |
| Ngày có commit | 39 ngày trong ~6 tháng | Làm theo đợt |
| Commit theo tháng | 06: 2 · 07: 0 · 08: 2 · 09: 46 · 10: 20 · 11: 39 · 12: 18 | Tháng 7 làm nhiều nhất (theo changelog) nhưng git trống |
| Commit thẳng `main` trước khi có PR | 65 | Mỗi commit = một lần deploy production (sau khi có CI 04-09) |
| PR | 40 (39 merged, 1 closed) | |
| PR có review | **0 / 40** | Không có người thứ hai kiểm |
| PR mô tả trống hoặc tên "Dev" | 11 | Khó truy lý do thay đổi |
| PR bật test trên CI (#13) | **Đóng, không merge** | Đến nay CI chỉ build + deploy |
| Revert/rollback | PR #37 (08-12) | Phát hành rồi gỡ cùng ngày |
| Commit Website đụng `pages/Finance` | 87 (cao nhất tháng 9: 25) | Giao diện phát triển song song |
| Unit test (chạy lại 15-12) | 65 test / 251 assertion: **2 error + 1 failure** | Giống tình trạng 08-12: không ai chạy test |
| Test cho `CleanDataService`, parser, job import, `SalesAnalyticsService`, `D05AppOrderService`, `OrderAllocationService` | **0** | Đường đi của tiền không có test tự động |

### 2.3 Đánh giá cách làm

- **Đúng hướng:** lấy file kế toán (BCBH, pivot D05, "KẾT QUẢ TRẢ VỀ.xlsx") làm **chuẩn đối chiếu** và tái hiện độc lập logic bằng Python để so (tháng 8). Đây là cách kiểm tra mạnh nhất có thể với dữ liệu không có API.
- **Sai cách:** việc đối chiếu chỉ làm **thủ công, một lần, sau sự cố**. Không có gì được biến thành test hồi quy, nên mỗi lần sửa một chỗ lại phải đối chiếu lại cả tháng.
- **Thiếu đặc tả:** quy tắc NET được quyết định qua chat từng lượt ("user rule phần 8"), không có tài liệu nghiệp vụ được kế toán ký duyệt. Hệ quả là đảo đi đảo lại.

## 3. Đánh giá nghiệp vụ chi tiết theo từng mảng

Thang: ✅ đúng / tốt · ⚠️ đúng nhưng có rủi ro · ❌ sai hoặc thiếu.

### 3.1 Import và chống trùng

| Điểm | Đánh giá |
|---|---|
| Dò header tiếng Việt, không phụ thuộc vị trí cột | ✅ Bền với thay đổi nhỏ của file export |
| SHA1 chống upload lại cùng file | ✅ |
| Chống trùng theo đơn "batch đầu thắng" | ⚠️ Chặn được trùng, nhưng **file xuất lại có đơn đã sửa/huỷ bị bỏ qua im lặng** (FIN-02). Kế toán sửa số ở POS rồi xuất lại sẽ không thấy thay đổi |
| Bẫy "xoá batch đầu → mất dữ liệu" | ❌ Hệ thống không cảnh báo khi xoá batch mà batch sau từng bị skip vì nó |
| Chống trùng theo chuỗi `source` thô | ❌ `grab` và `grabfood`, `d05` và `fabi` coi là nguồn khác nhau → cùng file với nhãn khác sẽ nhân đôi (FIN-06) |
| Không có ràng buộc UNIQUE ở DB | ⚠️ Mọi đảm bảo nằm ở code; một job lỗi là đủ sinh trùng (sự cố 07-07, 18-08) |
| Lỗi chèn một khối 1.000 dòng chỉ ghi log, batch vẫn "completed" | ❌ **Mất doanh thu im lặng** (FIN-01, còn nguyên trên `main`) |
| Job import `tries = 2`, khi worker bị kill/timeout sẽ chạy lại mà không xoá dòng đã chèn của chính batch | ⚠️ GIẢ THUYẾT cần xác minh: có thể sinh trùng trong cùng batch (lớp chống trùng chỉ so với batch khác). "Chạy tiếp" thủ công thì đã xoá dòng cũ — đúng |
| `pending_groups` cho món mới | ✅ Buộc con người phân nhóm, tránh món rơi vào "khác" |
| Shopee/XanhSM lấy từ D05 (05-11) | ✅ Giảm việc tay, đã đối chiếu khớp 100% tháng 8. ⚠️ Xoá batch D05 kéo theo mất tiền 2 kênh mà không cảnh báo |
| grab-fetcher | ✅ Giải quyết thiếu API. ⚠️ Chỉ tải "hôm qua", nghỉ ≥ 2 ngày không tự bù (FIN-05); phụ thuộc giao diện Grab và mật khẩu plaintext |
| Cảnh báo thiếu dữ liệu ngày | ❌ Không có job kiểm "hôm qua đã có D05/Grab cho mọi chi nhánh chưa" |

### 3.2 Quy tắc tính tiền

| Điểm | Đánh giá |
|---|---|
| Gross offline = "Thành tiền" (sửa 05-10) | ✅ Trước đó lấy giá niêm yết làm Gross phình — đã sửa và có lệnh backfill khoá tháng 6 |
| VAT offline lấy cột "Thuế" IPOS | ✅ Quyết định thực dụng, khớp tới từng đồng; tôn trọng quirk "phiếu GG không trừ khỏi gốc VAT" |
| VAT kênh app tự tính r/(100+r) | ✅ Có bảng `vat_rates` theo ngày hiệu lực (11-2026) |
| `VatRate::rateOn()` khi bảng trống trả **0** | ⚠️ Lỡ xoá hết dòng VAT → NET = Gross − Giảm giá, không báo lỗi |
| Bảng kênh đối tác lấy thuế suất theo **ngày cuối kỳ** (`inclusiveFactor($end)`) | ⚠️ Kỳ báo cáo trải qua ngày đổi thuế suất sẽ tính sai một phần |
| Đổi thuế suất không tự tính lại dữ liệu đã import | ⚠️ Cần lệnh/quy trình rõ |
| NET = Gross − Giảm giá − VAT (chốt 01-10) | ✅ Đúng với kế toán. ❌ Quá trình chốt: ~7 lần đổi (04-09, 09-09, 17-09, 01-10 ×4) — dấu hiệu thiếu chủ sở hữu định nghĩa |
| Tiền về = gồm VAT − hoa hồng − quảng cáo ± điều chỉnh | ✅ Sau khi sửa lỗi trừ VAT hai lần (13-07) |
| Vé xe cộng vào doanh thu, đếm vé theo mã | ✅ Đúng ý kế toán, có ghi chú "chủ đích" |
| Đơn nội bộ loại khỏi doanh thu, giữ cho đo lường | ✅ Thiết kế đúng |
| XanhSM theo giá IPOS | ✅ Hợp lý; tạo một chênh lệch có chủ đích phải giải thích mỗi lần so pivot |
| Tiền lưu `decimal(14,2)` ở `sales_items` nhưng `double` ở `grab_refunds`, `revenue_notes`… | ⚠️ Dùng float cho tiền ở bảng phụ |
| Quy tắc "5 nơi phải ra cùng NET" | ✅ Có ý thức nhất quán. ❌ Không có test tự động để giữ |

### 3.3 Doanh thu lập lương

| Điểm | Đánh giá |
|---|---|
| Công thức riêng, tách nguồn, cấu hình theo tháng × chi nhánh | ✅ Linh hoạt, đúng nhu cầu chính sách thưởng |
| C&B chỉ thấy bản rút gọn, **lọc ở server** | ✅ Làm tốt — không lộ qua devtools |
| Shopee trừ phí marketing nhập tay, **Grab không trừ quảng cáo Grab** | ⚠️ Bất đối xứng — có thể là chủ đích để khớp bảng "DOANH THU LẬP LƯƠNG" của BCBH, nhưng không thấy ghi chú quyết định. **Cần kế toán xác nhận** |
| Kênh tại quầy tính "gồm VAT", kênh app tính "sau hoa hồng, gồm VAT" | ✅ Nhất quán về VAT; là chính sách, cần ghi thành văn bản |
| Đổi tên kênh làm mất cấu hình tháng đã lưu | ⚠️ Khoá theo tên, không theo id |
| Dòng không gán chi nhánh bị bỏ khỏi lập lương | ⚠️ Không có cảnh báo trên trang |
| Không khoá tháng đã chốt | ❌ Mọi thao tác (đổi cờ nội bộ, re-import, sửa đơn, backfill) đều đổi được số tháng đã trả thưởng. Chỉ có một khoá cứng tháng 2026-06 trong một lệnh |

### 3.4 Khuyến mãi

| Điểm | Đánh giá |
|---|---|
| Program vs Campaign, quy mã ngẫu nhiên về chiến dịch | ✅ Mô hình đúng |
| Kiểm tra chênh lệch voucher, đánh dấu stacked | ✅ Có giá trị kiểm soát. ⚠️ Bỏ qua chương trình chưa có luật → "không lệch" dễ bị hiểu nhầm |
| Đổi cờ nội bộ tự đồng bộ toàn bộ đơn cũ (05-10) | ✅ Sửa đúng lỗi "tick không có tác dụng". ❌ Không giới hạn thời gian → đổi được cả tháng đã chốt; không cần phê duyệt |
| Xoá Program/Campaign xoá luôn tên lịch sử (PROMO-01) | ❌ Nên lưu trữ thay vì xoá |
| Luật không có phiên bản theo ngày (PROMO-02) | ⚠️ |
| Nhật ký chỉ 30 ngày | ⚠️ Không đủ cho kiểm tra cuối quý/năm |
| `combo_codes`, `program_conditions` | ⚠️ Chỉ CRUD, không báo cáo nào dùng — dữ liệu "trang trí" dễ gây hiểu nhầm |

### 3.5 Đối soát và điều chỉnh

| Điểm | Đánh giá |
|---|---|
| Bảng đối soát theo PTTT (đúng cách kế toán đếm két) | ✅ Thiết kế hiểu nghiệp vụ |
| Xác nhận đúng/sai bắt buộc lý do + "lỗi thuộc về" | ✅ |
| Sửa đơn có log trước/sau, cascade phân bổ | ✅ |
| Ghi nhận doanh thu kèm ảnh chứng từ | ✅ |
| Báo sai lệch từ chuột phải trên mọi ô | ✅ Rất tốt cho người dùng không kỹ thuật |
| Không có phê duyệt hai người cho điều chỉnh tiền | ⚠️ Một người vừa nhập vừa xác nhận |
| Partner report / bank adjustment còn API nhưng không có màn hình | ⚠️ Code chết |

### 3.6 Báo cáo

| Điểm | Đánh giá |
|---|---|
| KPI, so kỳ trước, xếp hạng, heatmap, upsell, AOV | ✅ Phong phú |
| KPI từng đọc bảng cũ đóng băng (sửa 13-07) | ❌ Đã sửa, nhưng cho thấy bảng cũ không được dọn — vẫn còn bảng cũ khác |
| Lưu lượng khách NET nhỏ hơn Tổng quan (chủ đích) | ⚠️ Đúng nhưng gây thắc mắc; đã có giải thích trong UI? Chưa thấy rõ |
| AI insight / agent gửi số liệu ra Gemini | ⚠️ Cần chính sách dữ liệu; agent "huấn luyện" ghi cấu hình không validate từng trường |

## 4. Sai sót đã xảy ra: lịch sử sự cố số liệu

| Ngày (dd-mm) | Sự cố | Mức ảnh hưởng | Ai phát hiện | Nhóm nguyên nhân |
|---|---|---|---|---|
| 07-07 | Chèn trùng do `$rows` không được xoá khi lỗi insert → doanh thu phình ~19 lần ("38 tỷ") | Rất nặng | Người dùng | Nuốt lỗi |
| 07-07 | Tổng/chi nhánh không giới hạn nguồn → cộng trùng kênh app (đảo quyết định trong ngày) | Nặng | Đối chiếu BCBH | Đa nguồn |
| 09-07 | VAT bằng 0 ở 3/6 kênh; hoa hồng Shopee + vé xe FABI cộng trùng | Nặng | Đối chiếu BCBH | Quy tắc |
| 13-07 | KPI Báo cáo bán hàng + AI đọc bảng `grab_data/shopee_data/xanhsm_data` đóng băng từ 02-2026 → 3 kênh app = 0 nhiều tháng | Nặng | Tình cờ khi trả lời câu hỏi khác | Code cũ không dọn |
| 13-07 | Tiền về ngân hàng trừ VAT hai lần (hụt hàng chục triệu/kênh/tháng) | Nặng | Người dùng | Quy tắc |
| 16-07 | Lưu lượng khách đếm trùng đơn Grab/XanhSM | Trung bình | Đối chiếu | Đa nguồn |
| 18-08 | Sóng dòng trùng, sao lưu + xoá 121.036 dòng | Nặng | ❓ | Chống trùng yếu |
| 07-09 | `dish_sales` phình 13% do cache danh sách chi nhánh **rỗng** 1 giờ | Trung bình (số ly, đo lường) | Đối chiếu tháng 8 | Cache |
| 11-09 | Đơn nhân viên tạo qua form không hiện ở báo cáo (thiếu batch) | Trung bình | Người dùng | Đa nguồn |
| 15-09 | Thẻ đơn nội bộ hiện hàng chục triệu cho một ngày chỉ vài trăm nghìn | Trung bình | Người dùng | Truy vấn |
| 28-09 | 4.285 dòng mồ côi (batch bị xoá giữa lúc import) tính trùng ngày 28-09 | Trung bình | Đối chiếu traffic | Đồng thời |
| 05-10 | Gross offline lấy giá niêm yết → Gross/NET phình | Nhỏ (một tháng) | Đối chiếu pivot | Quy tắc |
| 04-09 → 01-10 | Định nghĩa NET đổi ~7 lần | Gây mất niềm tin số liệu | — | Đặc tả |
| 03-11 | File Shopee upload nhầm vào ô XanhSM | Nhỏ | Người dùng | Thiếu kiểm file (đã thêm) |
| 08-12 | Tính năng đo lường merge rồi rollback cùng ngày | Nhỏ | — | Không kiểm thử trước release |

**Đọc bảng này thế nào:** 5 nhóm nguyên nhân lặp lại — (1) **đa nguồn** cùng một đơn, (2) **nuốt lỗi** "best-effort", (3) **cache**, (4) **quy tắc chưa chốt**, (5) **code/bảng cũ không dọn**. Không nhóm nào có test hồi quy chặn lại; lỗi được sửa sau khi đã hiển thị số sai cho người dùng. Tích cực: mỗi sự cố đều được tìm **nguyên nhân gốc** và ghi lại rất kỹ trong changelog, thường kèm "phòng thủ hai lớp".

## 5. Sai sót và rủi ro còn tồn tại (kiểm ngày 15-12)

| # | Vấn đề | Mức | Trạng thái 15-12 | Bằng chứng |
|---|---|---|---|---|
| R1 | Lỗi chèn khối dòng bị nuốt, batch vẫn completed (FIN-01) | **P1** | Còn trên `main` | `CleanDataService.php:329-339` |
| R2 | Không khoá kỳ đã chốt (lập lương, báo cáo tháng) | **P1** | Chưa có | Chỉ `LOCKED_MONTHS` trong `BackfillOfflineGross` |
| R3 | File xuất lại có đơn sửa/huỷ bị bỏ qua (FIN-02) | **P1** | Thiết kế | `excludeDuplicatesAcrossBatches()` |
| R4 | Không cảnh báo thiếu D05/Grab của ngày hôm qua | **P1** | Chưa có | `routes/console.php` |
| R5 | Không test đường đi của tiền, 3/65 test hỏng, không CI test | **P1** | Còn | Chạy `phpunit --testsuite Unit` 15-12 |
| R6 | Cast `date` lệch ngày ở 6 model, Campaign lùi ngày mỗi lần lưu (FIN-03) | P2 | Còn | `Models/Campaign.php:17-18`… |
| R7 | Chống trùng theo `source` thô (FIN-06) | P2 | Còn | `ParserFactory.php` |
| R8 | Retry job import có thể chèn trùng trong cùng batch | P2 | GIẢ THUYẾT | `ProcessSalesFileJob::$tries = 2`, không xoá dòng của chính batch khi bắt đầu |
| R9 | Bất đối xứng quảng cáo Grab vs Shopee trong lập lương | P2 | Cần kế toán xác nhận | `payrollRevenueSummary()` |
| R10 | Đổi cờ nội bộ sửa cả tháng đã chốt, không phê duyệt | P2 | Còn | `SyncInternalProgramFlagsJob` |
| R11 | Finance không tự kiểm quyền chức năng; JWT tự viết không bắt buộc `exp` | P2 | Còn | review 08-12 mục 8 |
| R12 | grab-fetcher không bù ngày thiếu, mật khẩu plaintext (FIN-05) | P2 | Còn | `scheduler.mjs` |
| R13 | `vat_rates` trống → VAT 0 im lặng; thuế suất theo ngày cuối kỳ | P3 | Còn | `VatRate::rateOn()`, `platformBranchBreakdown()` |
| R14 | Nhật ký 30 ngày; xoá Program mất tên lịch sử | P2 | Còn | `PruneActivityLogs`, PROMO-01 |
| R15 | Code/bảng chết: partner reports, channel metrics, bank adjustments, combo/conditions chỉ CRUD | P3 | Còn | grep 15-12 |
| R16 | Tài liệu kỹ thuật lệch code (lệnh không còn, Shopee/XanhSM từ D05) | P3 | Đã ghi chú trong cẩm nang | `technical_docs/service-Finance/README.md` |
| R17 | `local-dev/`, `logs/laravel.log` chưa gitignore trong repo Finance | P3 | Còn | `git status` 15-12 |

## 6. Điểm mạnh

1. **Hiểu sâu dữ liệu nguồn.** Code xử lý đúng nhiều chi tiết mà chỉ người đọc file thật mới biết: "Chiết khấu" FABI là giảm giá, phiếu giảm giá không trừ khỏi gốc VAT, dòng tổng cuối D05, đơn Grab đặt lịch hậu tố `F` ghi trễ ngày, đơn gộp, mã XanhSM gõ tay sai một ký tự, ngày kết thúc XanhSM exclusive, giá gạch ngang XanhSM, file Grab không có cột món.
2. **Lấy kế toán làm chuẩn.** Mọi công thức đều được đối chiếu với BCBH/pivot của kế toán, có tháng tái hiện độc lập bằng Python, khớp 35/35 điểm dữ liệu.
3. **Thiết kế chống cộng trùng đúng khái niệm**: tách "tiền" (`sales_items`) và "số ly" (`dish_sales`), dish copy tiền 0, giới hạn kênh theo nguồn, IPOS làm chuẩn số món.
4. **Ghi chép lý do rất tốt.** Changelog 79 mục và comment trong code giải thích *vì sao* — tài sản quý cho người tiếp quản; nhờ đó cẩm nang có thể viết chính xác.
5. **Tự động hoá thực dụng** khi không có API: n8n đọc email D05, Playwright tải file Grab.
6. **Phân quyền tinh** ở trang lập lương (rút gọn cho C&B, lọc server-side), phạm vi chi nhánh theo `finance.view_all`.
7. **Công cụ cho người dùng không kỹ thuật**: báo sai lệch trên từng ô, ghi nhận doanh thu có ảnh, đối soát có lý do, "Đến phần dữ liệu sai".
8. **Vận hành có ý thức hiệu năng**: cột `platform_channel` có index thay `ILIKE`, queue tách import/export/xoá, warm cache, xuất Excel nền.
9. **Lệnh sửa dữ liệu an toàn theo mặc định**: chạy thử trước, `--commit` sau, bỏ qua đơn đã sửa tay.
10. **Bảo mật cải thiện liên tục**: HMAC S2S, che PII trong log, chặn test xoá DB thật, whitelist cột khách hàng.

## 7. Điểm yếu

1. **Không có đặc tả nghiệp vụ được duyệt** — quy tắc chốt qua hội thoại, đổi nhiều lần; "user rule phần 8" không phải tài liệu kế toán ký.
2. **Không có test cho tiền** — toàn bộ an toàn dựa vào đối chiếu tay; mỗi thay đổi có thể làm hỏng lại lỗi cũ.
3. **Không review, deploy thẳng production** — 65 commit thẳng `main`, 0/40 PR có review, PR bật test bị đóng.
4. **Lịch sử git không trung thực với quá trình** — hai commit chiếm ~28.600 dòng, một commit đặt tên sai nội dung; tháng 7 (nhiều thay đổi nhất) không có commit.
5. **Nuốt lỗi "best-effort"** (42 khối catch rộng) — triết lý "không làm hỏng import" đổi lấy "mất dữ liệu không ai biết".
6. **Không có khoá kỳ và phê duyệt** cho các thao tác làm đổi số đã chốt.
7. **Không giám sát độ đầy đủ dữ liệu** — thiếu một ngày D05/Grab chỉ phát hiện khi người dùng thấy số lạ.
8. **Controller "béo", SQL phân tích nằm trong controller** (`PromotionController` 1.660 dòng) — khó test, khó đảm bảo "5 nơi cùng một NET".
9. **Phụ thuộc người**: quy trình vận hành (ai import, ai duyệt nhóm món, ai chốt tháng, workflow n8n) không nằm trong repo.
10. **Dọn dẹp kém**: bảng/tính năng cũ còn sống (từng gây lỗi KPI đọc bảng cũ), lệnh backfill dùng một lần còn trong code.

## 8. Vai trò của AI và mức hiểu nghiệp vụ

**Điều thấy được:** changelog viết theo ngôi thứ nhất kiểu tác tử AI ("my first draft of `xanhsm()`…"), có `CLAUDE.md`, `prompts/TASKS/…`, `prompts/FEATURES/…`, quy trình spec-driven trong repo Website; phong cách comment dài, giải thích lý do, xác minh bằng số liệu. Có thể khẳng định **phần lớn code và chẩn đoán được viết với sự hỗ trợ mạnh của AI**; con người đóng vai **chủ nghiệp vụ** (đưa file BCBH, quyết định "user rule", phát hiện số sai).

**Về hiểu nghiệp vụ:** chất lượng chẩn đoán từng sự cố là cao (tìm đúng nguyên nhân gốc, sửa hai lớp, đối chiếu lại). Điểm yếu không nằm ở hiểu dữ liệu, mà ở **thiếu người giữ "định nghĩa đúng"**: khi chủ nghiệp vụ đổi ý, hệ thống đổi theo ngay trên production; khi một người dùng nói "gộp lại tất cả", tác tử làm đúng câu chữ rồi phải đảo trong ngày. Mô hình "AI viết + người dùng nghiệm thu bằng mắt" cho tốc độ cao nhưng **không tạo ra lưới an toàn** (test, review, khoá kỳ) — đúng những thứ còn thiếu.

## 9. Chấm điểm theo 8 trục

| Trục | Điểm /5 | Lý do ngắn |
|---|---|---|
| Độ đúng nghiệp vụ hiện tại | **4** | Khớp kế toán sau khi chốt; còn vài điểm cần xác nhận (R9, R13) |
| Độ phủ nghiệp vụ | **4** | Rộng; thiếu khoá kỳ, cảnh báo dữ liệu, phê duyệt |
| Toàn vẹn dữ liệu | **2,5** | Chống trùng tốt về khái niệm nhưng chỉ ở code; nuốt lỗi; không UNIQUE |
| Kiểm soát và truy vết | **2,5** | Có log sửa đơn, báo sai lệch; nhật ký 30 ngày, không phê duyệt, không khoá kỳ |
| Kiểm thử | **1,5** | Không test tiền, test hỏng, không CI test |
| Quy trình phát triển | **2** | Commit khổng lồ, thẳng `main`, không review; cải thiện từ tháng 11 |
| Tài liệu | **4** | Changelog và comment xuất sắc; đặc tả nghiệp vụ được duyệt thì không có |
| Vận hành | **3** | Tự động hoá tốt, deploy có rollback; thiếu giám sát đầy đủ dữ liệu, phụ thuộc người |
| **Trung bình** | **≈ 3,1** | |

## 10. Khuyến nghị theo thứ tự ưu tiên

| # | Việc | Giải quyết | Công (ngày-người) |
|---|---|---|---|
| 1 | Viết **đặc tả nghiệp vụ Finance v1** (dựa trên cẩm nang chương 04–05), kế toán trưởng ký; mọi thay đổi quy tắc sau đó phải sửa đặc tả trước | Gốc rễ của 7 lần đổi NET | 1 |
| 2 | **Bộ test hồi quy tiền**: 10–15 hoá đơn mẫu ẩn danh (tại chỗ, phiếu GG, combo, Grab, gộp đơn, Shopee từ D05, XanhSM, nội bộ, vé xe) → kiểm Gross/Giảm giá/VAT/NET/Hoa hồng/Tiền về; sửa 3 test hỏng; bật CI chạy test trên PR | R5 | 3 |
| 3 | Sửa FIN-01: lỗi insert → batch `failed/partial`, đếm `failed_rows`; xoá dòng của chính batch khi job bắt đầu (R8) | R1, R8 | 0,5 |
| 4 | **Khoá kỳ**: bảng `period_locks`; chặn import/xoá batch/sửa đơn/đồng bộ cờ nội bộ/backfill vào tháng đã khoá, chỉ người có quyền mở khoá, có log | R2, R10 | 2 |
| 5 | **Job kiểm đủ dữ liệu 09:30**: mỗi chi nhánh × (D05, Grab) đã có ngày hôm qua → cảnh báo Office/Telegram; grab-fetcher bù mọi ngày thiếu | R4, R12 | 1,5 |
| 6 | Quy trình PR: bắt buộc 1 review cho thay đổi đụng `CleanDataService`, `FilterHelper`, `SalesAnalyticsService`, parser; mô tả PR theo mẫu | Quy trình | 0,5 |
| 7 | Sửa cast ngày (FIN-03), chuẩn hoá `source` (FIN-06), VAT trống → lỗi, thuế suất theo ngày đơn | R6, R7, R13 | 1 |
| 8 | Chế độ "nhập lại thay thế" theo ngày × chi nhánh cho file xuất lại (FIN-02) | R3 | 2–3 |
| 9 | Kế toán xác nhận R9 (quảng cáo Grab trong lập lương) và ghi vào đặc tả | R9 | 0,1 |
| 10 | Lưu trữ thay vì xoá Program/Campaign; nhật ký ≥ 13 tháng cho module tiền | R14 | 1 |
| 11 | Dọn code chết, gitignore `local-dev/` + log, cập nhật `technical_docs` | R15–R17 | 0,5 |
| 12 | Tách SQL phân tích khỏi controller về service có test | Bảo trì | 3–5 |

Các việc 1–5 (~8 ngày công) là điều kiện để coi Finance là **nguồn số liệu chính thức** thay vì "công cụ phân tích cần đối chiếu".

## 11. Bài học quy trình cho các module sau

1. **Đặc tả trước, code sau** — với số liệu tiền, đặc tả phải có ví dụ số được người chủ nghiệp vụ ký.
2. **Mỗi lần đối chiếu tay là một test** — hoá đơn dùng để đối chiếu phải được biến thành test ngay, không để mất.
3. **Fail loud, không best-effort cho tiền** — thà import thất bại còn hơn import thiếu im lặng.
4. **Khoá kỳ từ ngày đầu** cho mọi dữ liệu dùng để trả lương/thưởng.
5. **Commit nhỏ, PR có review, CI có test** trước khi tự động deploy production.
6. **Dọn code và bảng cũ khi thay thế** — bảng cũ còn sống là bẫy (sự cố 13-07).
7. **Giám sát độ đầy đủ dữ liệu** quan trọng ngang giám sát uptime khi nguồn vào là file.
8. **Quy trình người nằm trong repo** (ai, khi nào, làm gì) — không chỉ code.

## 12. Phụ lục bằng chứng

| Nội dung | Nguồn |
|---|---|
| Thống kê commit, tháng, ngày hoạt động, commit trước PR | `git log origin/main` trong `BongTraOffice-Finance` (fetch 15-12) |
| Hai commit lớn | `59c3928` (18-06, 58 file, +10.922), `075db34` (12-08, 212 file, +17.660, tên "Add seed script…") |
| PR, review, mô tả | `gh pr list --state all` (40 PR, 0 có review, 11 mô tả < 20 ký tự) |
| Test | worktree tạm của `origin/main`, `php vendor/bin/phpunit --testsuite Unit`: 65 test, 251 assertion, 2 error (`ServiceSignatureTest`, `ActivityLogRecorderTest`), 1 failure (`LoyaltyApiTest:429`) |
| Không có test cho luồng tiền | grep `CleanDataService|FabiParser|GrabCsvParser|SalesAnalyticsService|D05AppOrderService|OrderAllocation` trong `backend/tests` = 0 |
| Lịch sử sự cố | `BongTraOffice-Website/prompts/FEATURES/finance.md` — các mục ngày (định dạng ISO) 2026-07-07 p2, 2026-07-09 p4–p6, 2026-07-13 p6–p7, 2026-07-16, 2026-09-07, 2026-09-11, 2026-09-15, 2026-10-01 p1–p9, 2026-10-05, 2026-11-09 p2 |
| Sóng trùng tháng 8 | `DEV_ZONE/TRACKING DATA/sales_items_duplicate_wave_backup_20260818.csv` (chỉ đếm dòng, theo review 08-12) |
| FIN-01 còn mở | `origin/main:backend/app/Services/CleanDataService.php:333` |
| FIN-03 còn mở | `origin/main:backend/app/Models/{Campaign,PartnerReport,RevenueNote,DishSale,ChannelBankAdjustment,GrabMarketingProgram}.php` cast `'date'` |
| Không UNIQUE `sales_items` | `git grep unique` trên migrations |
| Retry job | `origin/main:backend/app/Jobs/ProcessSalesFileJob.php:31` (`$tries = 2`), `purgeOwnRows()` chỉ gọi khi batch bị xoá; `ImportController::resumeBatch()` có xoá dòng cũ |
| Lập lương | `SalesAnalyticsService::payrollRevenueSummary()` dòng 331–460 |
| VAT | `app/Models/VatRate.php`, `SalesAnalyticsService::platformBranchBreakdown()` |
| Review gốc | [../10-he-thong/finance.md](../10-he-thong/finance.md), [chuong-trinh-khuyen-mai/01-review-chuc-nang-va-van-hanh.md](chuong-trinh-khuyen-mai/01-review-chuc-nang-va-van-hanh.md) |
