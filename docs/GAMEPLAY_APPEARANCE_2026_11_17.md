# Chữ màn chính và nền quà trước Center — 17/11/2026

## Phạm vi và nguồn

Người dùng xác nhận rà **toàn màn chính, cả left/right panel**; không yêu cầu làm lại Team/PC, Pokédex hoặc starter trong đợt này. Giữ màn New game/Continue hiện tại.

Dùng cache native build **1a16948eef**, app `17255d8d2e`/CSS `32d3974492`, vừa kiểm ở đợt trainer/route cùng ngày. Không tải lại bundle hoặc sync engine/chapter mới. [reference.json](gameplay-appearance-2026-11-17-evidence/reference.json) lưu nguồn/SHA256 đầy đủ,32 nhóm computed typography tại1440/390, resolver SCENES và mẫu heal/item của14 chương Kanto trong harness native cô lập. HUD trainer được seed riêng chỉ để đo style; không coi đó là walkthrough native toàn trận.

## Vì sao cùng font mà vẫn khác

Bốn font-face Jersey10/Jersey15 của clone và native **trùng SHA256**, xem [font-hashes.json](gameplay-appearance-2026-11-17-evidence/font-hashes.json). Không cần thay file font. Sai khác nằm ở gán font cho phần tử, cỡ/weight, màu, line-height, letter-spacing và text-shadow kế thừa. Font-synthesis native và clone đều none; không thay chế độ này theo suy đoán.

Native dùng Jersey10 cho phần lớn nhãn/nội dung; Jersey15 cho tên trainer, tên badge, tiêu đề Found here và tên trainer trong HUD. Các tiêu đề này thường weight400, không phải ép tất cả thành font-bold. Ví dụ native chapter region16px/500, badge20px/400; CSS cũ clone còn ép14px và22px. Battle log18px/500/màu#222 trên nền sáng, nội dung chính màu#eef1f8, nhãn phụ#9aa3bb; giữ màu trắng ở rail/weather và các trạng thái vàng/đỏ theo nguồn.

`gameplay-appearance-targets.mjs` ánh xạ32 nhóm: profile/wallet/save/settings, summary chương/menu trái, weather/clock/level rail/log/speed, HUD trainer, Found here và condition/rate, news container. `extract-gameplay-appearance.mjs` sinh `gameplay-appearance-reference.css` từ computed native; chỉ sửa typography/text color, không thêm nội dung hoặc tương tác. Adapter có specificity đủ thắng utility/CSS legacy. Thêm span/class/id ngữ nghĩa cho header/summary và speed để target đúng nhãn, không đụng badge thông báo.

Root shared dùng font/weight/color native; title portal ở ngoài game-shell giữ nguyên. Vì root dùng chung, hồi quy collection được chạy để kiểm tra ảnh hưởng kế thừa; không dùng đợt này để làm thêm feature collection. Số đo là32 nhóm/2 viewport trong trạng thái được kiểm tra, **không tuyên bố mọi pixel/mọi màn/hover đã khớp100%**.

## Nền quà trong thành phố

`capture-kanto-runtime.mjs` trước đây tạo townScene bằng `{...node,type:'item',bg:step.bg}` nhưng còn giữ **kind:'heal'**. Native resolver ưu tiên `type==='heal' || kind==='heal' || bg==='pokecenter'`, nên snapshot townScene bị ghi thành Center. Chapter1 dùng dữ liệu đó cho dấu ? ở bước5 và16, khiến quà chưa heal đã đứng trong Center.

Đã chuẩn hóa kind và type thành item trong collector cho những lần tái tạo sau. Không chạy lại toàn bộ snapshot cũ/không thay dữ liệu chương ngoài phạm vi. `kantoTownScenes.json` là correction có provenance từ resolver native mới, chứa đúng hai cảnh được sử dụng:

- Bước5: Viridian City → `40-jadielle-710x400.webp`, outdoor.
- Bước16: Pewter City → `41-argenta-710x400.webp`, outdoor.
- Bước6/17 heal vẫn `50-centre-pokemon-v2-710x400.webp`.

`chapterGenerator.ts` dùng correction cho hai ô quà, không đổi thứ tự20 node, checkpoint/seed, drop/callback/reward hoặc save. townScene trong snapshot lịch sử còn lỗi nhưng không còn được đọc cho hai node này; không nhầm đó là nguồn đúng khi tái tạo. Generator appearance kiểm asset tồn tại và từ chối cảnh Center cho city item.

## Kiểm tra và bàn giao

**105/105 core,51/51 browser đạt**, build cuối đạt với cảnh báo chunk lớn cũ. Core thêm ca bảo vệ ?/Center/tổng20 node. Browser so đầy đủ property của32 nhóm ở hai viewport, diff JSON bằng0; cả hai quà đổi speed vẫn giữ nền thành phố, hoàn tất drop mới sang Center. Hồi quy arena, battle panels/mobile320, collection, progress và trainer/route bảo vệ layout, scroll, capture/heal và timing. Ảnh main được chụp lại sau khi dither kết thúc để tránh ảnh đang chuyển cảnh; không sửa source giữa lượt browser. Log gọn ở scratch/gameplay-appearance-*.log.

Các lượt đầu phát hiện specificity còn đè cỡ chữ summary14/22; đã sửa target theo id side-chapter của native. Không thay expected cho qua test. Cache và log trong scratch không đi theo Git; nguồn lâu dài nằm ở evidence/manifests và script có guard. Không reset save/marker hoặc tự chuyển milestone.

Lượt chụp cuối **2/2 typography đạt** sau bổ sung chờ dither; ảnh desktop/mobile cuối đã xem. Runner/Chrome/Vite kiểm tra đã thu hồi. BUG-54–55 được cập nhật trong sổ lỗi và handoff.
