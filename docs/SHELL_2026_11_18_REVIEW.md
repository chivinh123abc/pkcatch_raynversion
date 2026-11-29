# Top bar và cấu trúc màn chính — 18/11/2026

## Nguồn

Yêu cầu: áp dụng kiểu nút mới cho Support/Save/Options và đối chiếu phân bổ kích thước trong hai ảnh người dùng. `npm run reference:check` xác nhận live **663564f3c2**. Chỉ tải app/CSS/English đổi hash; không sync moves/FX, chapter, pool, save hoặc vùng mới.

[source.json](shell-2026-11-18-evidence/source.json) lưu URL/SHA đầy đủ: app `c2b61ea28c`, CSS `fba7bd13f9`, English `f739a4353c`. Harness native dùng cache với hash guard; seeded Pokémon và pause chỉ để đo, không phải walkthrough tài khoản người dùng. [reference.json](shell-2026-11-18-evidence/reference.json) giữ geometry/CSS/markup ở2534/1920/1440/1100/1000/800/390/320 CSS px. Không dùng số Pokémon, chương Johto hoặc inventory khác nhau trong ảnh để sửa save.

## Thay đổi

- Trích đúng lớp nút pixel native cho top bar, bao gồm Support và trạng thái hover/pressed. Save40×40, ẩn nhãn như native; icon floppy và gear từ nguồn. Giữ callback lưu local. Support là nút được native thêm khi có cấu hình hỗ trợ; harness native hiện không có nút này, clone không thêm nút thanh toán giả. Ca kiểm tra Support chỉ gắn fixture DOM tạm để xác minh CSS, không nằm trong sản phẩm.
- Chapter card đổi sang cấu trúc `side-chap-top`, `ac-bdg/ac-t/ac-car`, `side-gauge`, `side-chap-foot`; dùng button native thay role-button thủ công. Badge42px container/32px artwork, padding8/12, gap8/12, thanh8px, mũi tên và màu nền active theo nguồn. Giữ hành vi hai trạng thái click và dữ liệu tiến trình.
- Found here không còn ép `.zone-box` cao100% của phần trống bên phải; box co theo nội dung, panel ngoài vẫn giữ vùng giới hạn và scroll. Góc sân14px theo native. Không thay cơ chế battle/reward/encounter hoặc Arena mount.
- Chỉnh padding/gap và khung avatar top bar theo DOM native; dùng PNG `trainers/still` crop phần trên với scale44/36 thay thu cả sprite về44px. Icon nav max32px như native. CSS sinh qua `extract-shell.mjs`, adapter React riêng `shell-20261118.css`, không chỉnh CSS generated bằng tay.

## Số đo và giới hạn

Ở1440 CSS px, gutter10px làm vùng hiển thị1430px. Native sidebar x0/w264, main adventure x280/w1134, sân x280/y108/w798/h448,875, panel phải x1094/w320. Clone trước đợt này đã khớp các khung ngoài desktop đó; sai rõ nằm ở card/chrome/chiều cao box phải. Không phóng toàn app để bù sai thành phần. Max-width1860px; so ảnh cần cùng viewport CSS và zoom. Không suy ra mức zoom của hai ảnh người dùng từ bitmap.

Ảnh native có progress/tài khoản/nhóm menu mở khác clone. Guide/Discord footer và các modal chức năng Options/Support chưa được triển khai đầy đủ trong clone; đợt này không tạo nút rỗng hoặc nhập App gốc để giả chức năng đó. Mobile vẫn có adapter news/navigation riêng; geometry sân được đối chiếu, không tuyên bố toàn mobile/collection/hoạt động khóa đã giống100%.

## Kiểm tra

Hồi quy rộng **25/26 đạt**: panel/berries/Bag/rail/mobile320, scroll và collection desktop/mobile, geometry. Lỗi còn lại bắt được shadow mask của nút pixel. CSSOM serialize mask shorthand với custom properties thành longhand rỗng; generator đã chuyển sang PostCSS giữ raw declarations, thêm biến dither native. Không đổi expected để bỏ kiểm tra. Hai ca cuối geometry tám viewport và style/Save/Support fixture **2/2 đạt**. Ảnh đầu chụp quá sớm thiếu asset; fixture sau đợi ảnh avatar/badge/floppy decode thật rồi chụp, thêm **2/2 đạt**. Sau chốt crop avatar, lượt giao cuối **2/2 đạt** (`layout-20261118-delivery.log`). Đã xem ảnh loaded desktop/mobile, không coi ảnh thiếu nền là bằng chứng hoàn tất UI.

Progress **6/6 đạt** sau chốt avatar: Continue giữ sân mounted/geometry, chương khóa, mobile, hai nhánh click chapter summary, badge màu và save migration trong fixture riêng (`layout-20261118-progress.log`). Build cuối đạt (`layout-20261118-build-final.log`), giữ warning chunk lớn có từ trước. Các lần kiểm lặp không cộng thành tổng mới. Không chạy lại core vì chỉ đổi markup/CSS/asset UI, không sửa domain/runtime/save.

Tái tạo: `reference:check` → `cache-shell-reference.mjs` (guard build663564f3c2) → `audit-shell.mjs` → `extract-shell.mjs` (guard CSS đầy đủ). Không sửa source khi browser đang chạy. Snapshot/log chỉ phục vụ đối chiếu; không reset save hoặc marker. Tiếp tục theo yêu cầu mới nhất, không tự chuyển milestone.
