# Menu và Activities — 18/11/2026

## Bằng chứng

Tiếp tục yêu cầu căn menu, mục con Activities và trạng thái/màu chữ khi mở. Dùng lại cache live **663564f3c2**, app `c2b61ea28c`/CSS `fba7bd13f9`, đã kiểm ngay đợt shell cùng ngày. Không tải bundle lần nữa hoặc sync engine/region. [reference.json](navigation-2026-11-18-evidence/reference.json) lưu source/hash, markup và computed geometry/style đóng/hover/mở/mở+hover của menu native tại desktop/tablet/mobile.

Harness không dùng tài khoản người chơi. Title bootstrap đang chờ chọn starter nên sidebar handler chưa được bind; auditor trích **đúng call bind handler** bằng AST, gọi trong closure native cùng Te/S/ResizeObserver; ẩn gift overlay chỉ trong harness. Không giả handler viết lại rồi coi là bằng chứng. Bản chụp đầu không có hook này chưa mở nhóm thật, đã bỏ bằng chứng đó và chụp lại. Một sai lệch tablet do auditor giữ con trỏ hover từ viewport trước, đã reset vị trí trước khi đọc closed; không sửa game để khớp trạng thái đo sai.

## Đã sửa

- Thống nhất `ic`32px, nhãn `l`, padding ngang12px và gap12px cho Progress/Team-PC/Pokédex/nhóm/mục con. Bỏ layout utility riêng khiến từng loại lệch vị trí chữ.
- Cây native `nav-grp`/header/`nav-grp-in>div`: thụt thêm18px, viền trái2px, khoảng cách mục4px, chuyển grid0fr/1fr. Mục cao44px, hoặc38px ở desktop cao≤820px theo nguồn. Nhóm đóng inert để không tab/click vào mục đang bị clip.
- Activities/Social đóng màu text-2, mở màu text; hover sáng riêng và dịch2px. Chevron border CSS quay từ-45° sang45°, thay ký tự tam giác. Mở nhóm không tự biến thành nút active đỏ.
- Chỉ giữ bốn mục Activities của bản nguồn: Day Care, Game Corner, Raids, Underground. Bỏ Battle Tower tự đặt trong nhóm này; Black Market đang bị native ẩn ở build này, không hiện mục Social giả. Bốn icon đang có sẵn **trùng SHA256** native, không tải lại: [icon-hashes.json](navigation-2026-11-18-evidence/icon-hashes.json).
- Raids có biểu diễn khóa trước Kanto League theo điều kiện native; Underground giữ khóa trong phạm vi clone hiện có. Dùng opacity ở nội dung và pseudo lock native, không giảm opacity/grayscale cả nút hai lần.
- Trạng thái mở nhóm desktop dùng preference `pc-nav-open` như native, độc lập game save. Nhãn dùng thuật toán fit native, tối thiểu80%, theo ResizeObserver. Không đổi NEW, party/PC/preset/schema/reset marker.

`extract-navigation.mjs` sinh CSS từ source pin, giữ raw mask qua PostCSS. `navigation.css` chỉ làm adapter DOM React và drawer mobile hiện có. Không sửa generated CSS tay. Các handler gameplay của Day Care/Game Corner/Raids/Underground/Social vẫn chưa được nối đầy đủ; thay đổi này không tuyên bố đã triển khai các hoạt động đó. Tooltip khóa hiện dùng title của nút, chưa tái hiện toàn tooltip native. Bottom sheet native trên mobile là phần riêng; đợt này giữ drawer đã có và kiểm không tràn.

## Kiểm tra

Lượt rộng **25/27 đạt**: toàn collection/NEW/scroll/preset/drag và Progress đạt; hai ca mới sai fixture: con trỏ native còn hover ở tablet và selector Menu cần tính icon trong accessible name. Đã sửa phép đo/selector, không bỏ assertion màu/kích thước. Navigation+shell **6/6 đạt**: spacing desktop/tablet, màu mở/hover, danh sách/lock/persist, drawer mobile và geometry tám viewport/Save. Sau thêm compact desktop và đợi icon tải, navigation cuối **5/5 đạt** ở1440×900/1000×900/1366×768 và mobile390; không cộng lượt trùng thành tổng mới. Ảnh source/local được lưu trong evidence; thêm1/1 kiểm icon Activities visible32px/không filter/opacity1 và chụp lại sau decode, ảnh cuối đã xem. Build cuối đạt (`scratch/navigation-build-final.log`) với cảnh báo chunk lớn đã có. Không đổi domain/runtime nên không chạy lại core trùng.

Tái tạo: cache/source từ báo cáo shell → `node scripts/audit-navigation.mjs` → `node scripts/extract-navigation.mjs`; không nới hash guard hoặc sửa generated CSS. Browser: `node scratch/visual-parity/run-browser-checks.mjs tests/navigation.spec.ts` khi runner còn, không sửa src giữa lượt. Giữ nguyên save thật; fixture/preference trong browser test độc lập.
