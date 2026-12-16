# Những chỗ còn chưa nắm — tổng hợp từ lịch sử làm việc (24/11 → 16/12/2026)

> Bản gốc ở máy local: `BongTra/docs/business/lo-hong-kien-thuc-16-12-2026.md`. Các link tới cẩm nang trỏ vào `60-tai-chinh-ke-toan/cam-nang-tiep-quan/` của repo này; tài liệu chỉ có ở máy local được ghi dạng đường dẫn.
>
> Nguồn: đọc lại ~940 câu hỏi/yêu cầu tự gõ trong 110 phiên làm việc. Mỗi mục ghi: **dấu hiệu** (đã hỏi gì, khi nào), **ý cốt lõi cần nắm** (ngắn), và **đọc ở đâu**. Mức ưu tiên dựa trên tần suất hỏi lại + mức rủi ro nếu hiểu sai.
>
> Đây không phải danh sách lỗi — hỏi là đúng. Mục đích là biết **chỗ nào nên dành thời gian học có hệ thống** thay vì hỏi lại từng lần.

## Tóm tắt nhanh

| # | Mảng | Ưu tiên | Vì sao |
|---|---|---|---|
| 1 | Mã chi nhánh và cách các hệ thống gọi nhau | 🔴 Cao | Hỏi "CN3 là chi nhánh nào" 2 lần; gốc của nhiều lỗi dữ liệu |
| 2 | FABI: món, tuỳ chọn, topping, đồng bộ app food | 🔴 Cao | Làm đi làm lại nhiều lần (topping Hạt nổ 04/12, customization trùng 15/12) |
| 3 | Finance: dữ liệu vào → cấu hình → báo cáo | 🔴 Cao | Đang tiếp quản; hôm nay còn hỏi cấu hình hoạt động thế nào |
| 4 | Đo lường (chuyển đổi đo lường) | 🟠 Trung bình–cao | Đã tự nhận "chưa hiểu luồng" (04/12, 09/12) |
| 5 | Pre-order | 🟠 Trung bình–cao | Rất nhiều câu "cái này để làm gì" về cấu hình; đang chạy thật |
| 6 | Ưu đãi nội bộ, đơn test, đơn sự kiện, set đặc biệt | 🟠 Trung bình | Hỏi cách làm cũ, cách thêm set hoa / set Giáng sinh |
| 7 | Phân quyền Office | 🟠 Trung bình | Nhiều lần "sao tài khoản X không thấy chức năng Y" |
| 8 | Bảo mật S2S (#91), biến môi trường | 🟡 Trung bình | Đã xong, nhưng còn mơ hồ về dual/hmac, env nằm đâu, đổi env xong làm gì |
| 9 | Hạ tầng: VPS, cPanel, FTP, DB, TLS, log | 🟡 Trung bình | FTP/cPanel mới, DBeaver chưa kết nối được (16/12) |
| 10 | Phát hành mobile: OTA vs build, EAS, store | 🟡 Trung bình | Hỏi lại mỗi lần phát hành |
| 11 | Git/deploy: nhánh, thứ tự merge, migrate | 🟢 Thấp–trung bình | Đã quen dần; còn vài chỗ cụ thể |
| 12 | Backup, giám sát, kiến trúc dài hạn | 🟢 Thấp | Đang ở mức tìm hiểu/đề xuất |

**Nếu chỉ có 1 tuần:** học 1 → 2 → 3 theo thứ tự (mục [Lộ trình](#lộ-trình-đề-xuất) cuối file).

---

## 1. Mã chi nhánh và cách các hệ thống nối nhau 🔴

**Dấu hiệu**
- 12/12 và 15/12: hỏi "chi nhánh 3 Bông Trà là chi nhánh nào" — hỏi 2 lần.
- 15/12: nhân sự CN3 không có trên lịch làm + ưu đãi nội bộ.
- 16/12: chưa rõ mapping chi nhánh trong Finance là map sang `CN*` hay mã khác.

**Ý cốt lõi**
- Cùng một chi nhánh có **ít nhất 3 cách gọi**:
  - **Office** dùng mã ngắn `CN1`, `CN2`…
  - **FABI/IPOS** dùng mã cửa hàng số (POSID, VD `68615`). Finance lưu doanh thu theo mã này.
  - **Grab/Shopee/XanhSM** dùng store id riêng của từng app.
- Các hệ thống nối với nhau qua **bảng map theo tên**: `branch_name_mappings`, `channel_partner_stores`. Map sai hoặc thiếu thì dữ liệu không mất, nhưng **rơi sai chỗ** (sai chi nhánh, "Chưa gán chi nhánh").
- **Việc nên làm:** tự lập 1 bảng tra cứu "CN? ↔ tên ↔ POSID FABI ↔ store id Grab/Shopee/XanhSM" và để cạnh tay. Lấy từ DB local, chỉ tên + mã, không lấy số liệu tiền.

**Đọc ở đâu**
- [cam-nang-tiep-quan/10 mục 5](60-tai-chinh-ke-toan/cam-nang-tiep-quan/10-cau-hinh-du-lieu-bao-cao.md) và [03 mục 9](60-tai-chinh-ke-toan/cam-nang-tiep-quan/03-nguon-du-lieu-va-import.md)
- 01-tong-quan.md (`BongTra/docs/business/01-tong-quan.md`, ở máy local), 04-quy-trinh-lien-phong-ban.md (`BongTra/docs/business/04-quy-trinh-lien-phong-ban.md`, ở máy local)

## 2. FABI: món, tuỳ chọn, topping, đồng bộ app food 🔴

**Dấu hiệu**
- 01/12: topping "Ăn vặt" mất liên kết với món nước, không biết nguyên nhân.
- 03/12: "ai tạo ra những mã món khác nhau gắn với từng món (NT03-100N…), FABI mặc định vậy à"; "ngọt bình thường lặp lại nhiều quá, đúng hay sai".
- 04/12: gắn topping Hạt nổ yến mạch qua **5 lần tải file** `update-customize-city` mà vẫn chưa thấy.
- 04/12: "chỉ cần setup trên FABI, không cần đồng bộ qua app food đúng không"; chương trình Giáng sinh của CEO và của marketing khác nhau thế nào.
- 05/12: import customization lỗi, phải tìm lại file gốc.
- 15/12: tạo nhầm customization → nhân bản nhiều, không phân biệt được bản gốc.
- 16/12: "thêm set hoa / set Giáng sinh vào Office thế nào".

**Ý cốt lõi**
- FABI có 2 tầng:
  - **Item** = món, có mã.
  - **Customization** = nhóm tuỳ chọn (mức ngọt, đá, topping) gắn vào món.
- Mỗi món nước có **mã tuỳ chọn riêng** (`NT03-100N` = món NT03, ngọt 100%). Đó là cách FABI thiết kế, nên nhìn "lặp" là bình thường.
- Import qua file là **ghi đè theo file**. File sai thì cấu hình sai hàng loạt, và không có nút hoàn tác.
- Đồng bộ FABI → Grab/Shopee **không tự động 100%**. Có thứ phải cấu hình bên app food riêng.
- Office (ưu đãi nội bộ) và Finance (nhóm sản phẩm) đều **nhận món từ FABI qua import**. Món mới trên FABI chưa tự có ở Office.

**Đọc ở đâu**
- Loyalty/NghiepVu/fabi-he-thong/KIEN_THUC_FABI.md (`BongTra/Loyalty/NghiepVu/fabi-he-thong/KIEN_THUC_FABI.md`, ở máy local) — đọc trọn một lần
- ra-soat-customization-15-12-2026.md (`BongTra/Loyalty/NghiepVu/fabi-he-thong/ra-soat-customization-15-12-2026.md`, ở máy local)
- import-menu-fabi/QUY_TRINH.md (`BongTra/Loyalty/NghiepVu/import-menu-fabi/QUY_TRINH.md`, ở máy local), 10-import/02-danh-muc-va-tuy-chon-mon.md (`BongTra/docs/business/10-import/02-danh-muc-va-tuy-chon-mon.md`, ở máy local)

**Tự kiểm tra:** giải thích được vì sao thêm 1 topping vào "tất cả món nước" cần sửa file customization, không phải file item.

## 3. Finance: dữ liệu vào → cấu hình → báo cáo 🔴

**Dấu hiệu**
- 03/12: hỏi Quản lý dữ liệu, Cấu hình dữ liệu báo cáo, Nhóm sản phẩm, import customization… "được xử lý như nào".
- 10/12: "tại sao 20-10 có nhiều loại doanh thu nhiều giá vậy".
- 15/12: tự nhận "chưa biết gì về ngành FnB".
- 16/12: tưởng cấu hình là **bộ lọc** (chưa cấu hình thì bỏ qua). Thực tế là **gắn nhãn**: chưa cấu hình vẫn ghi dòng, chỉ nhãn sai. Chưa rõ cột "Liên kết".

**Ý cốt lõi**
- Mỗi ngày D05 (FABI) vào qua n8n, file Grab qua grab-fetcher. Mỗi dòng được **gắn nhãn**: kênh, PTTT, chi nhánh, nhóm món.
- Có 3 kiểu cấu hình:
  - Đọc lúc xem báo cáo → sửa là đổi cả quá khứ.
  - Ghi lúc import → chỉ đổi dữ liệu import sau.
  - Có cơ chế tự áp lại → hiện chỉ có Kênh bán hàng.
- Thiếu cấu hình gần như **không làm mất tiền** mà làm **tiền rơi sai cột**. Loại lỗi này không báo đỏ, phải chủ động soát.
- Các thuật ngữ cần thuộc: Gross, giảm giá, NET, VAT tách 8/108, hoa hồng app, doanh thu lập lương, đối soát.

**Đọc ở đâu**
- [cam-nang-tiep-quan/](60-tai-chinh-ke-toan/cam-nang-tiep-quan/README.md) theo thứ tự chương 01 → 04 → 10 → 05 → 07
- 02-tu-dien-thuat-ngu.md (`BongTra/docs/business/02-tu-dien-thuat-ngu.md`, ở máy local)

**Tự kiểm tra:** D05 có PTTT "XANHSM2" chưa map thì trang nào lệch, sửa thế nào, có phải import lại không? (Đáp án ở chương 10 mục 3.)

➡️ **Chi tiết đầy đủ về Finance ở [Phần F](#phần-f--tài-chính-kế-toán-chi-tiết) cuối file.**

## 4. Đo lường (chuyển đổi đo lường) 🟠

**Dấu hiệu**
- 02/12: "chỗ nào cho chị import dữ liệu tồn cuối lên".
- 04/12: "chưa hiểu được luồng… từ mobile đến web, chức năng từng role".
- 04/12: phiếu huỷ hiện thiếu món, sai ngày.
- 09/12: "là người không hiểu gì về vận hành và phần này"; phải nhờ diễn giải yêu cầu chỉnh số gr theo mức ngọt.
- 10/12: "do đâu mà sai đơn vị tính" (ml/gr).

**Ý cốt lõi**
- Đo lường = so **lượng nguyên liệu lẽ ra dùng** (số ly bán × công thức) với **lượng thực tế** (tồn đầu + nhập − tồn cuối − huỷ).
- Lệch nhiều nghĩa là hao hụt hoặc nhập sai.
- Cần thuộc 3 chuỗi:
  - Công thức (recipe, theo mức ngọt) → định lượng.
  - Phiếu huỷ (SM nhập trên mobile, phải đúng **đơn vị**) → trừ kho.
  - Kỳ kiểm kê (tồn cuối, có import từ KiotViet).
- Sai đơn vị (ml vs gr) làm sai mọi phép nhân phía sau.

**Đọc ở đâu**
- huong-dan-chuyen-doi-do-luong-04-12-2026.md (`BongTra/huong-dan-chuyen-doi-do-luong-04-12-2026.md`, ở máy local)
- 30-finance/02-do-luong-nguyen-lieu.md (`BongTra/docs/business/30-finance/02-do-luong-nguyen-lieu.md`, ở máy local), 10-import/03 (`BongTra/docs/business/10-import/03-master-do-luong.md`, ở máy local), 10-import/04 (`BongTra/docs/business/10-import/04-do-luong-xnt-kiotviet.md`, ở máy local)
- Issue Website #168 (MEA-01…30)

## 5. Pre-order 🟠

**Dấu hiệu**
- 10/12 có cả loạt câu:
  - "khách đặt xong thì có bấm đơn trên máy POS không".
  - "bán theo set hay theo ly"; "sao cho chọn nhiều món trong 1 set".
  - "13–18/12 giá 114K, ngoài thời gian thì giá khác?".
  - Kho, trạng thái kho, ngưỡng chuyển vận, ngưỡng chọn KM, cutoff, bước khung giờ, chênh lệch gợi ý, giá bánh, **mã PIN nội bộ** dùng làm gì.
  - Dashboard chiến dịch "ai xây, khác biệt quá".
- 13/12: voucher tặng khách kiểu gì.
- 16/12:
  - Nút "Đặt làm chiến dịch đang hoạt động" dùng làm gì.
  - Chữ "đang giữ" dùng làm gì.
  - Lỗi "không đồng bộ giỏ hàng".
  - Phí ship luôn 0đ.
  - Code có idempotency/transaction chưa.

**Ý cốt lõi**
- Pre-order là **hệ riêng** (repo PreOrder + trang quản trị trên bongtra.vn/FnB), thanh toán qua SePay, **không đi qua FABI/POS**. Cửa hàng chuẩn bị theo danh sách đơn.
- Cấu hình nào **ảnh hưởng tiền** (giá, khuyến mãi, phí ship) thì phải test bằng đơn thật trước mỗi đợt.
- **Giữ kho**: đơn chưa thanh toán giữ hàng. Đơn hết hạn thì nhả lại (cron mới thêm 16/12).
- Deploy PreOrder **không chạy migrate** — phải nhớ khi có thay đổi DB.

**Đọc ở đâu**
- 40-chuc-nang-khac/02-preorder-va-website-cong-ty.md (`BongTra/docs/business/40-chuc-nang-khac/02-preorder-va-website-cong-ty.md`, ở máy local), 11-dong-bo/07-preorder-va-fnb.md (`BongTra/docs/business/11-dong-bo/07-preorder-va-fnb.md`, ở máy local)
- `review-preorder-28-11-2026/`

**Việc nên làm:** viết 1 trang "giải thích từng ô trên màn cấu hình pre-order" — hiện chưa có. Đây là chỗ hỏi nhiều nhất mà chưa có tài liệu dạng tra cứu.

## 6. Ưu đãi nội bộ, đơn test, đơn sự kiện, set đặc biệt 🟠

**Dấu hiệu**
- 03/12: "cách làm của Kiệt lúc trước với các đơn nội bộ, test… là sao"; món mới FABI không có trong ưu đãi nội bộ.
- 05/12: tưởng sửa/huỷ đơn sự kiện là cho mọi loại đơn; tài khoản admin không thấy chức năng.
- 16/12: thêm set hoa, set Giáng sinh cho đơn test/ưu đãi nội bộ thế nào.

**Ý cốt lõi**
- Đơn nội bộ, đơn test, đơn nhân viên uống… **vẫn bấm trên FABI** (có tiền trên D05). Finance nhận ra chúng nhờ **mã voucher/chương trình** đánh dấu "Nội bộ", rồi tách khỏi doanh thu thật.
- Danh sách món trên app ưu đãi nội bộ lấy từ import FABI → phải import lại khi có món/set mới.

**Đọc ở đâu**
- 20-office/05-uu-dai-noi-bo-va-splh.md (`BongTra/docs/business/20-office/05-uu-dai-noi-bo-va-splh.md`, ở máy local)
- [cam-nang-tiep-quan/09](60-tai-chinh-ke-toan/cam-nang-tiep-quan/09-don-noi-bo-va-uu-dai-nhan-vien.md), [06](60-tai-chinh-ke-toan/cam-nang-tiep-quan/06-chuong-trinh-khuyen-mai.md)

## 7. Phân quyền Office 🟠

**Dấu hiệu**
- 02/12: chủ tịch công đoàn không thấy menu trên production nhưng local thì thấy.
- 02/12: đổi email nhân viên nghỉ việc nhưng **quyền admin vẫn đi theo tài khoản** cũ.
- 03/12: `khovan@` mất phần công đoàn.
- 04/12: "nên cấp quyền ghi chú ca cho staff không"; "sửa được ghi chú là sửa được thông tin khác?"; "chỉ chặn ở frontend, backend không chặn đúng không"; "best practice là gì".
- 05/12: `intern.it` không có chức năng sửa/xoá đơn sau deploy.

**Ý cốt lõi**
- Quyền gắn vào **tài khoản + role**, không gắn vào email hay tên. Đổi người thì phải gỡ role, không chỉ đổi thông tin.
- Code mới thêm permission thì **production phải được gán quyền** (seed/migration hoặc thao tác tay). Deploy xong không tự có quyền.
- Một permission to (VD "sửa ca") cho phép nhiều việc → muốn tách thì phải **tách API + permission**. Chặn ở frontend không đủ.

**Đọc ở đâu**
- ma-tran-phan-quyen-office-09-12-2026.xlsx (`BongTra/docs/ma-tran-phan-quyen-office-09-12-2026.xlsx`, ở máy local) và Google Sheet ma trận quyền
- 03-co-cau-phong-ban.md (`BongTra/docs/business/03-co-cau-phong-ban.md`, ở máy local)

**Tự kiểm tra:** sau khi merge một tính năng có permission mới, cần làm gì trên production để role X dùng được?

## 8. Bảo mật S2S (#91) và biến môi trường 🟡

**Dấu hiệu**
- 01/12: "bật dual để làm gì, tại sao 3 chế độ"; "APP_ENV=local trên prod đổi thành production có bị gì không".
- 02/12: "đổi giá trị trong .env xong không cần reload gì sao"; "giá trị các biến nằm ở đâu, trên VPS à"; "khai báo 3 biến lên EAS để làm gì"; "PAT GitHub bị lộ ở đâu".
- 03/12: "bước D4 để làm gì"; "không thấy K6 ở đâu để paste"; "#91 đã đáp ứng hết bảo mật chưa, đã fix tương tự cho customer/union chưa".

**Ý cốt lõi**
- 3 chế độ xác thực giữa các service:
  - `legacy` = chỉ key cũ.
  - `dual` = nhận cả key cũ lẫn chữ ký HMAC. Đây là giai đoạn chuyển tiếp để không gián đoạn.
  - `hmac` = chỉ HMAC, từ chối key cũ.
  - Rollback chỉ cần đổi env về `dual`.
- **Sửa `.env` xong phải tạo lại container**, nếu không app vẫn chạy giá trị cũ. Đây là bước hay quên nhất.
- Biến nằm ở 3 nơi:
  - `.env` trên từng VPS (backend).
  - EAS (app mobile khi build/OTA).
  - Mobile `.env` local (script vẫn đọc).

**Đọc ở đâu**
- local-dev/docs-91/README.md (`BongTra/local-dev/docs-91/README.md`, ở máy local), RUNBOOK_MERGE_KEYS_DUAL_NHOM1.md (`BongTra/local-dev/docs-91/RUNBOOK_MERGE_KEYS_DUAL_NHOM1.md`, ở máy local), CHECKLIST_PRODUCTION.md (`BongTra/local-dev/docs-91/CHECKLIST_PRODUCTION.md`, ở máy local)

## 9. Hạ tầng: VPS, cPanel, FTP, DB, TLS, log 🟡

**Dấu hiệu**
- 03/12: "hướng dẫn truy cập FTP, chưa biết truy cập bằng cách nào"; FTP có giúp gì không.
- 04/12: TLS hết hạn thì sao, có sập không; file log ảnh hưởng gì.
- 12/12: "Office bị mà sao dùng FileZilla". Đây là nhầm giữa VPS Office và hosting cPanel của bongtra.vn.
- 15/12: "bot dò lỗ hổng là sao", "khả năng bị tấn công bao nhiêu %", ai đã tải file backup.
- 15/12: vì sao các site cũ dùng cPanel/phpMyAdmin.
- 16/12: DBeaver kết nối DB production báo lỗi.

**Ý cốt lõi** — hai kiểu hosting khác hẳn nhau:

| | VPS (Office, Finance/Marketing/Merchant, Customer) | Hosting cPanel (bongtra.vn = FnB, PreOrder, Tuyển dụng, Proposal) |
|---|---|---|
| Vào bằng | SSH | cPanel web, FTP/FileZilla |
| Chạy | Docker, deploy bằng GitHub Actions/GHCR | Upload file PHP, DB MySQL qua phpMyAdmin |
| DB | Postgres trong Docker, **không mở cổng ra ngoài** | MySQL của hosting |

- DB trên VPS không mở cổng ra ngoài → DBeaver phải đi qua **SSH tunnel** (tab SSH trong DBeaver). Nhập host:5432 trực tiếp sẽ không kết nối được.
- TLS hết hạn: server vẫn chạy, nhưng trình duyệt chặn bằng cảnh báo, còn app mobile/API gọi HTTPS sẽ **lỗi kết nối**. Với người dùng thì gần như "sập".

**Đọc ở đâu**
- SETUP_VPS.md (`BongTra/SETUP_VPS.md`, ở máy local), danh-gia-docker-office-16-12-2026.md (`BongTra/docs/business/danh-gia-docker-office-16-12-2026.md`, ở máy local)
- Review repo `42-devops-van-hanh.md`, `44-su-co-lo-backup-bongtra-vn.md`
- `su-co-lo-backup-fnb-12-12-2026/`

## 10. Phát hành mobile 🟡

**Dấu hiệu**
- 02/12: "có cần đẩy lên store không hay OTA"; update checker báo update mãi.
- 02/12: muốn gom app về một tài khoản Expo.
- 03/12: tên gói khi tạo ứng dụng; hỏi lại từng bước lên Google Play (04/12, 07/12).
- 09/12: ẩn app trên store thì "người đã tải app thì sao".
- 03/12, 10/12: dùng iPhone cắm cáp thay máy ảo, Expo Go không kết nối.

**Ý cốt lõi**
- **OTA** chỉ thay được **JS/giao diện/logic**.
- Đổi **native** thì **phải build mới + lên store**. Native gồm: thêm thư viện native, quyền, icon/splash, `app.json` phần native, tăng runtime version.
- OTA chỉ tới máy có **cùng runtime version** (ở đây runtime = appVersion).
- Hai tài khoản Expo: Loyalty/Merchant ở `bongtra-dev`, Office ở `itbongtra`. Phải login đúng tài khoản trước khi OTA.
- Ẩn app trên store **không ảnh hưởng người đã cài**. Họ vẫn dùng và vẫn nhận OTA.

**Đọc ở đâu**
- docs/HUONG_DAN_CH_PLAY_OFFICE.md (`BongTra/docs/HUONG_DAN_CH_PLAY_OFFICE.md`, ở máy local)
- Memory: "Mobile release via EAS", "Customer app OTA", "Store hidden"

**Tự kiểm tra:** thêm 1 màn hình mới dùng thư viện đã có sẵn thì OTA hay build? Thêm `expo-camera` lần đầu thì sao?

## 11. Git, deploy, dữ liệu production 🟢

**Dấu hiệu**
- 01/12: thứ tự merge/deploy, "chỉ cần merge main là xong hay phải làm gì thêm".
- 04/12: "merge dev vào nhánh FnB để làm gì".
- 11/12: muốn **"fake commit", deploy rồi xoá dấu vết, xoá đơn + doanh thu "mất dấu vết"**.
- 03/12: sửa trực tiếp tin nhắn ticket trong DB production.

**Ý cốt lõi**
- Merge main chỉ là một bước. Còn phải kiểm: **migration** (PreOrder không tự chạy), **env mới**, **permission mới**, **OTA** nếu có mobile.
- Dữ liệu test trên production: cách đúng là **xoá có ghi lại** (lệnh/SQL lưu trong issue, chạy 1 lần), hoặc thêm cờ `is_test`. Tránh deploy code tạm rồi gỡ — lịch sử Git và log server vẫn còn. Việc "xoá dấu vết" trên hệ thống tài chính cũng là rủi ro về kiểm soát nội bộ, nên **báo trước cho người duyệt** (Kiệt/CEO).
- Sửa DB production: luôn **đọc trước → xác nhận → ghi trong transaction**, và lưu câu lệnh đã chạy.

**Đọc ở đâu**
- GOLDEN_RULES.md (`BongTra/GOLDEN_RULES.md`, ở máy local), local-dev/README.md (`BongTra/local-dev/README.md`, ở máy local), local-dev/HUONG-DAN-TAI-DB-PROD.md (`BongTra/local-dev/HUONG-DAN-TAI-DB-PROD.md`, ở máy local)

## 12. Backup, giám sát, kiến trúc dài hạn 🟢

**Dấu hiệu**
- 01/12: "backup chỉ DB chứ không backup ảnh/tài liệu upload à".
- 15/12: S3 có nên dùng, trong nước hay nước ngoài, đổi nhà cung cấp thì sao.
- 16/12: Grafana/Prometheus/Discord có nên dùng; Docker của hệ sinh thái thiết kế thế nào; làm lại các site cPanel thì dùng gì.
- 03/12: làm đặt hàng trên app Loyalty có tách khỏi FABI được không, có phải mua API FABI không.

**Ý cốt lõi**
- Backup đủ = **DB + file upload + `.env`/secret**, có lịch, có **thử khôi phục**.
- S3 là chuẩn chung (API giống nhau), nên đổi nhà cung cấp chủ yếu là đổi endpoint/key + chép dữ liệu.
- Đặt hàng qua app: **không có API IPOS** (đã chốt), dữ liệu đi qua D05/Finance. Tách khỏi FABI là quyết định lớn ảnh hưởng cả POS, báo cáo, kế toán.

**Đọc ở đâu**
- Issue Office #202 (Discord)
- Issue S3
- `docs-bongtra/app-loyalty` (doc 14)
- office-viec-can-lam-16-12-2026.md (`BongTra/docs/business/office-viec-can-lam-16-12-2026.md`, ở máy local)

---

## Phần F — Tài chính kế toán (chi tiết)

> Lịch sử chat có ít câu hỏi trực tiếp về Finance. Phần lớn việc đã làm là sửa giao diện, đo lường, hoặc nhờ viết tài liệu. Vì vậy phần này gồm 2 loại:
> - **(a)** chỗ đã lộ ra là hiểu chưa đúng;
> - **(b)** chỗ **chưa từng đụng tới** nhưng bắt buộc phải nắm khi tiếp quản. Danh sách (b) đối chiếu với "bản đồ kiến thức" ở [chương 14](60-tai-chinh-ke-toan/cam-nang-tiep-quan/14-lo-trinh-hoc-va-nguyen-tac-maintain.md).

### F.1 Dòng thời gian những lần đụng tới Finance

| Ngày | Việc / câu hỏi | Mức hiểu thể hiện |
|---|---|---|
| 25/11 | Cố định cột "Danh mục / Món" ở Báo cáo món theo danh mục | Sửa giao diện, chưa đụng số liệu |
| 01/12 | Finance bị 503 khi làm #91; `APP_ENV=local` trên prod "đổi có bị gì không" | Chưa rõ hạ tầng Finance (container, env) |
| 02/12 | "Chỗ nào cho chị import dữ liệu tồn cuối" | Chưa biết bản đồ trang Finance |
| 03/12 | Hỏi Quản lý dữ liệu, Cấu hình dữ liệu báo cáo, Nhóm sản phẩm, import customization/món "được xử lý như nào"; người làm trước có vibe code không | Nhìn module từ ngoài vào, chưa có bức tranh tổng |
| 04/12 | Phiếu huỷ thiếu món, sai ngày; "chưa hiểu luồng chuyển đổi đo lường"; setup 2 combo | Đo lường: mới bắt đầu |
| 08/12 | Nhờ rà soát Finance (lỗi, clean code, thiết kế DB) → thư mục `60-tai-chinh-ke-toan` | Đã có báo cáo, chưa có dấu hiệu đã đọc kỹ |
| 09/12 | Chỉnh số gr theo mức ngọt (PR Finance #39) — phải nhờ diễn giải yêu cầu | Chưa quen ngôn ngữ của người vận hành |
| 10/12 | "Do đâu mà sai đơn vị" ml/gr | Đo lường |
| 15/12 | Nhờ viết cẩm nang; tự nhận "chưa biết gì về ngành FnB" | — |
| 16/12 | Tưởng cấu hình là bộ lọc; hỏi cột "Liên kết"; DBeaver vào DB Finance lỗi | Đang đọc chương 10 |

**Nhận xét:** chưa thấy lần nào hỏi về **cách tính tiền**, **doanh thu lập lương**, **chốt tháng**, **khuyến mãi / cờ nội bộ**, **đối soát**. Đây lại là 4 phần rủi ro nhất của module (mục F.3).

### F.2 Hiểu lầm đã lộ ra — và thực tế

| Đang hiểu | Thực tế | Chỗ đọc |
|---|---|---|
| Cấu hình là **bộ lọc**: chưa cấu hình thì bỏ qua dòng | Cấu hình là **gắn nhãn**: dòng vẫn vào, tiền vẫn tính, chỉ rơi sai cột/nhóm/chi nhánh | Ch.10 đầu chương |
| Sửa cấu hình thì chỉ ảnh hưởng dữ liệu mới | 3 kiểu: đổi cả quá khứ / chỉ dữ liệu import sau / tự áp lại (Kênh bán hàng) | Ch.10 mục 1 |
| Chi nhánh trong Finance là `CN*` | Mã số FABI (POSID). `CN*` là của Office | Ch.10 mục 5 |
| Món mới trên FABI tự có ở Finance/Office | Phải duyệt `pending_groups` (Finance) và import danh mục (ưu đãi nội bộ). ShopeeFood còn tạo món "Chưa liên kết" | Ch.10 mục 4, ch.03 mục 11 |
| "Combo" là một thứ | Có **3 thứ** cùng tên: combo trên FABI (món bán), **mã combo** của chương trình khuyến mãi (ch.06 mục 7), **cấu hình combo** để chia doanh thu ở Lưu lượng khách (`traffic_combo_configs`) | Ch.06, ch.08 |

### F.3 Phần chưa từng đụng tới nhưng bắt buộc phải nắm

Xếp theo rủi ro nếu hiểu sai.

**1. Quy tắc tính tiền** — [ch.04](60-tai-chinh-ke-toan/cam-nang-tiep-quan/04-quy-tac-tinh-tien.md), chương quan trọng nhất
- Mọi con số đi theo chuỗi: **Gross → Giảm giá → VAT (gồm trong giá, tách 8/108) → NET → Hoa hồng app → Tiền về ngân hàng**.
- Một đơn Grab/Shopee/XanhSM có thể có **2 loại dòng**:
  - Dòng tiền từ file app hoặc sinh từ D05.
  - Dòng món từ D05, đánh dấu `is_dish_copy` và **tiền bị đưa về 0** để không cộng trùng.
  - Báo cáo tiền chỉ lấy dòng tiền; số ly lấy dòng món.
- Mọi truy vấn tiền **bắt buộc** đi qua `FilterHelper::scopeChannelSource()` / `onlyPlatformSource()`. Viết truy vấn mới mà quên là cộng trùng.
- Có **chênh lệch có chủ đích** so với file kế toán (ch.04 mục 7). Không phải chênh lệch nào cũng là lỗi.

**2. Doanh thu lập lương** — [ch.05](60-tai-chinh-ke-toan/cam-nang-tiep-quan/05-doanh-thu-lap-luong-target-upsell.md)
- Đây là số dùng để **xét thưởng cửa hàng**, tức là ảnh hưởng thu nhập nhân viên. Nó khác NET.
- Mỗi tháng lưu một **cấu hình nguồn đơn** (nguồn nào được tính) theo quyết định quản lý.
- **Đổi tên kênh** ở ch.10 làm tháng đã lưu mất lựa chọn cũ.
- **Sau mốc chốt tháng: không re-import, không backfill tháng đó.** Hệ thống **chưa có khoá kỳ chung** (nợ kỹ thuật #10 ở ch.14), nên việc này hoàn toàn dựa vào kỷ luật người vận hành.

**3. Khuyến mãi và cờ "Nội bộ"** — [ch.06](60-tai-chinh-ke-toan/cam-nang-tiep-quan/06-chuong-trinh-khuyen-mai.md), [ch.09](60-tai-chinh-ke-toan/cam-nang-tiep-quan/09-don-noi-bo-va-uu-dai-nhan-vien.md)
- Tick "Nội bộ" cho một chương trình → job đồng bộ đánh dấu lại đơn **cả quá khứ**, kể cả tháng đã chốt lương (rủi ro #5, mức Cao).
- **Xoá** Program/Campaign làm mất tên trong lịch sử (rủi ro #3). Hãy tắt chứ đừng xoá.
- Đơn nội bộ, ly test, vé xe `FB2XE`, `FBNV100` là nguồn của phần lớn tranh cãi số liệu.

**4. Đối soát và điều chỉnh** — [ch.07](60-tai-chinh-ke-toan/cam-nang-tiep-quan/07-doi-soat-va-dieu-chinh.md)
- Đối soát theo PTTT gom theo **đúng chuỗi** `payment_method`, nên map PTTT sai thì ra cột lạ (ch.10 mục 3).
- Điều chỉnh Grab theo sao kê, phí marketing Shopee nhập tay, "Ghi nhận doanh thu" khi cần sửa tháng đã chốt. **Không sửa thẳng `sales_items` bằng SQL.**

**5. Nguồn dữ liệu tự động** — [ch.03](60-tai-chinh-ke-toan/cam-nang-tiep-quan/03-nguon-du-lieu-va-import.md), [ch.11](60-tai-chinh-ke-toan/cam-nang-tiep-quan/11-ky-thuat-tich-hop-phan-quyen.md)
- **D05 vào qua n8n.** Workflow **không nằm trong repo** và **không có cảnh báo rõ khi thiếu file** (rủi ro #7, mức Cao). Một ngày thiếu D05 sẽ không ai biết, trừ khi tự kiểm.
- **Grab vào qua `grab-fetcher`** lúc 08:15. Nó phụ thuộc giao diện Grab Merchant và **tài khoản của một người**: đổi mật khẩu là dừng.
- Từ 05/11/2026, **tiền ShopeeFood và XanhSM sinh từ D05**. Không cần file riêng; file riêng nhập vào sẽ bị bỏ qua phần đã có.
- Chống cộng trùng có 4 lớp (ch.03 mục 5). Phải hiểu khi nào xoá batch là an toàn.

**6. Kỹ thuật cho người maintain** — [ch.11](60-tai-chinh-ke-toan/cam-nang-tiep-quan/11-ky-thuat-tich-hop-phan-quyen.md), [ch.14](60-tai-chinh-ke-toan/cam-nang-tiep-quan/14-lo-trinh-hoc-va-nguyen-tac-maintain.md)
- 5 file phải đọc thuộc:
  - `CleanDataService`
  - `FilterHelper`
  - `ProcessSalesFileJob`
  - `SalesAnalyticsService`
  - changelog `BongTraOffice-Website/prompts/FEATURES/finance.md` — ghi **lý do** của từng quy tắc. Nhiều thứ trông như lỗi thật ra là quyết định đã chốt với kế toán.
- **Cache Redis**: "deploy rồi / import rồi mà chưa thấy số" thường là do cache, không phải lỗi.
- Container riêng cho queue và scheduler. Import nằm ở queue, nên queue chết thì batch đứng ở `queued`.
- Truy cập DB Finance production: qua **SSH tunnel** (mục 9 ở trên). Chỉ đọc, và chỉ xem số tổng hợp.

**7. Phạm vi module** — 03-pham-vi-va-khoang-trong-ke-toan.md (`BongTra/docs/business/30-finance/03-pham-vi-va-khoang-trong-ke-toan.md`, ở máy local)
- Finance là **phân tích doanh thu quản trị**, **không phải phần mềm kế toán**: không sổ cái, không công nợ, không hoá đơn đầu vào. Đừng hứa với kế toán/CEO những gì hệ thống không làm.

### F.4 Câu hỏi nghiệp vụ chưa ai trả lời

Lịch sử chat **chưa có dấu hiệu** đã hỏi người phụ trách các câu ở [ch.14 mục 6](60-tai-chinh-ke-toan/cam-nang-tiep-quan/14-lo-trinh-hoc-va-nguyen-tac-maintain.md). 4 câu nên hỏi ngay vì ảnh hưởng vận hành hằng ngày:

| Câu hỏi | Hỏi ai | Vì sao gấp |
|---|---|---|
| Ai duyệt `pending_groups` (món mới) hằng ngày, hạn chót? | Kế toán trưởng | Không duyệt thì món mới không có nhóm |
| Workflow n8n D05 ở đâu, ai quản lý, lỗi thì báo ai? | Kiệt | Rủi ro #7 — thiếu dữ liệu không ai biết |
| Tài khoản Grab Merchant của grab-fetcher là của ai? | Kiệt / Kế toán | Người đó nghỉ hoặc đổi mật khẩu → mất dữ liệu Grab |
| Ngày chốt tháng, và số nào là số chính thức cho CEO / kế toán? | Kế toán trưởng / CEO | Quyết định khi nào không được re-import nữa |

Thêm 1 câu từ đợt pre-order: **doanh thu pre-order có vào Finance không, bằng cách nào?** (ch.14 câu 9). Câu này liên quan trực tiếp tới câu hỏi "vì sao 20-10 có nhiều mức giá" ngày 10/12.

Khi có câu trả lời, ghi vào chương liên quan, kèm ngày và người xác nhận.

### F.5 Tự kiểm tra Finance

12 câu ở [ch.14 mục 3](60-tai-chinh-ke-toan/cam-nang-tiep-quan/14-lo-trinh-hoc-va-nguyen-tac-maintain.md) cộng 4 câu mới từ đợt đọc chương 10:

1. Đổi tên kênh "PRE ORDER" thành "ĐẶT TRƯỚC" thì số tháng trước có đổi không? Doanh thu lập lương tháng đã lưu thì sao?
2. Một món ShopeeFood "Chưa liên kết" thì doanh thu của nó nằm ở đâu trên Lưu lượng khách?
3. D05 ghi cửa hàng bằng tên chưa có trong `branch_name_mappings` thì `branch_code` của dòng là gì? Sửa map xong có tự đúng không?
4. Thêm thuế suất mới lúc 9:00 rồi import lúc 9:05 thì batch dùng thuế suất nào?

(Đáp án: ch.10 mục 2, 4, 5, 6.)

### F.6 Lộ trình học Finance (2 tuần, song song việc khác)

| Ngày | Việc | Xong khi |
|---|---|---|
| 1–2 | Ch.01 + ch.02. Mở thử 1 file D05 và 1 file Grab thật trên local | Kể lại được dòng chảy: POS/app → file → import → báo cáo |
| 3–4 | **Ch.04** — tính tay 3 ví dụ (tại chỗ có phiếu, Grab, đơn nội bộ) rồi so với báo cáo trên local | Số tự tính khớp số hệ thống |
| 5 | Ch.03 + ch.10 (đã sửa 16/12) | Trả lời được 4 câu F.5 |
| 6–7 | Ch.05 + ch.06 + ch.09 | Giải thích được vì sao đổi cờ Nội bộ là nguy hiểm |
| 8 | Ch.07 + ch.12 | Tự làm checklist buổi sáng trên local |
| 9 | Ch.11 + đọc lướt 5 file code | Biết sửa một con số thì phải kiểm 5 nơi nào |
| 10 | Ch.13 + ch.14, hỏi 4 câu ở F.4 | Có câu trả lời ghi vào tài liệu |

## Mẫu hình chung

1. **Hỏi lại cùng một thứ ở các phiên khác nhau**: chi nhánh 3, cách dump DB, các bước OTA, cách đọc mail. → Những thứ này nên có **1 trang tra cứu ngắn** (cheat sheet) thay vì hỏi lại.
2. **Hiểu tính năng qua giao diện, chưa qua luồng dữ liệu.** Câu hỏi thường dạng "nút này để làm gì", "ô này là gì". → Mỗi module nên đọc theo thứ tự: **dữ liệu từ đâu vào → lưu ở đâu → ai sửa → báo cáo đọc từ đâu**. Nắm luồng thì phần lớn nút tự hiểu.
3. **Nghiệp vụ FnB là lỗ hổng gốc** (tự nhận 15/12). Hầu hết câu hỏi Finance/Đo lường/Pre-order quy về: giá vốn, định lượng, kênh bán, chiết khấu app, VAT, NET.
4. **Deploy ≠ xong.** Nhiều lần "deploy rồi mà không thấy": thiếu quyền, thiếu OTA, thiếu migrate, container chưa tạo lại. → Dùng checklist sau deploy (mục 11).

## Lộ trình đề xuất

| Tuần | Việc | Đầu ra tự kiểm |
|---|---|---|
| 1 | Bảng tra cứu chi nhánh (mục 1) + đọc KIEN_THUC_FABI (mục 2) + từ điển thuật ngữ | Tự trả lời "CN3 là gì, mã FABI nào" không cần hỏi; giải thích item vs customization |
| 2 | Cẩm nang Finance chương 01, 04, 10, 05, 07 (mục 3) | Trả lời được 3 câu tự kiểm ở mục 3, 6 |
| 3 | Đo lường (mục 4) — chạy local, tự đi một vòng: nhập phiếu huỷ trên mobile → xem web | Vẽ lại được luồng đo lường trên 1 trang |
| 4 | Viết trang "giải thích màn cấu hình pre-order" (mục 5) + cheat sheet phát hành mobile/deploy (mục 10, 11) | 2 trang tra cứu mới trong `docs/business` |

Song song: mỗi lần hỏi "cái này để làm gì" mà câu trả lời đáng giữ, thêm 1 dòng vào tài liệu tương ứng ngay lúc đó.
