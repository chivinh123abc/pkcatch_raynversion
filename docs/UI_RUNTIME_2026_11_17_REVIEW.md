# Title, idle, thông báo và chuyển đội — 17/11/2026

## Phạm vi và nguồn

Theo xác nhận của người dùng, “giao diện ban đầu” là màn tiêu đề New game/Continue. Đợt này sửa màn đó, idle Pokémon, thông báo family EXP bằng0, chuyển động badge Team/PC/Pokédex và thao tác đưa Pokémon từ PC vào đội.

Live kiểm tra lúc02:11:12UTC17/11 đổi sang build **1a16948eef**. [Manifest nguồn](ui-runtime-2026-11-17-evidence/source.json) lưu URL/SHA256 đầy đủ: app `17255d8d2e`, CSS `32d3974492`, English `0a73092722`. [Audit native](ui-runtime-2026-11-17-evidence/reference.json) lưu DOM, computed styles desktop/mobile, các hàm runtime, touch-hold và setChapter. [Chuỗi duplicate](ui-runtime-2026-11-17-evidence/duplicate-text.json) lấy từ chính English bundle.

Chỉ áp dụng các section liên quan. **Moves/FX vẫn pin build b05c8cc201**; không suy ra chapter, toàn UI hoặc gameplay khác đã đồng bộ với build mới.

## Thay đổi

- **Title:** căn main/logo/menu/legal theo native1440×900 và390×844; Jersey15 logo, Jersey10 nội dung/nút; kích thước nút, mask viền/bóng pixel, provider SVG, màu accent và chuyển cảnh. Bỏ padding-bottom140px cũ đang đẩy bố cục lên. Xử lý class outline trùng utility tạo viền trắng. Giữ thông báo backend chưa nối trong panel tài khoản; không giả cloud login.
- **Pokémon trang trí:** pool native mới là143 loài Unova, có thường/shiny. Tải286 PNG68×56 và tính alpha bounds, [manifest từng asset](ui-runtime-2026-11-17-evidence/title-assets.json). Resolver dùng local cả ID>556; không mở vùng Unova trong gameplay. Dùng các helper trang trí thuần của Title qua adapter pool/bounds/resolver, sở hữu timer/animation/DOM và hủy khi rời màn; không nhúng App gốc. GIF Gen5ani người dùng không bị thay.
- **Idle:** native pen-idle2,4s, tại50% scale1.05/.95, đúng image/origin; Team/mini/rail lệch pha0/-0,4/-0,8/-1,2/-1,6/-2s. KO không idle; reduced-motion tắt. Scale độc lập để không ghi đè vị trí/flip sprite.
- **Badge thông báo:** nền gold-soft, bóng inset/glow, entry0,35s và hop2,4s. Team delay0,5s; Dex1,1s. Count đổi không remount/restart. Giữ điều kiện thông báo đã xác minh: Dex loài mới, Team shiny mới không có OT; mở đúng collection xóa badge, không thêm NEW từng ô.
- **Duplicate EXP0:** có thể xảy ra hợp lệ khi cả family chạm cap tiến trình. Native nói family đã đạt max level, không tạo popup +0. Giữ giá trị thưởng thật và cap; không bịa EXP để tránh số0. Khi còn nhận EXP dùng thông báo duplicate tương ứng.
- **PC→Team:** kéo chuột ngưỡng6px; touch nhấn giữ260ms, di chuyển8px trước hold hủy để cuộn bình thường. Có lift/drop marker/swap preview, kéo vào main hoặc mini team. Click vẫn inspect; không thêm nút chuyển đội trong inspect. Giữ focus ô khi bắt đầu chuột để đóng inspect trả về đúng chỗ.

## Hợp đồng đội chọn và đội trên đường

Native có S.team (đội chọn) và S.road (đội chiến đấu). Thay đội trên đường **áp dụng tại Pokémon Center tiếp theo**, hoặc khi chọn chương vì native setChapter gọi healTeam. Không cắt animation hiện tại để thay actor.

Clone giữ `party`/`pcBox` làm nơi sở hữu thật và đội trên đường, thêm `pendingTeam` chỉ chứa UID. `selectedRoster` cấp dữ liệu cho Team/PC/inspect/preset; Arena, battle và battle EXP dùng party thật. Pokémon vừa được chọn gửi vào PC nhưng còn đi đường vẫn thuộc đội chiến đấu cho tới Center; Pokémon chỉ ở PC không nhận battle EXP, các ngoại lệ Buddy/family giữ nguyên.

Center thường/whiteout áp dụng UID trước snapshot HealFX; HP hồi theo callback heal hiện có. Chọn chương áp dụng rồi heal như native. Capture/gift cập nhật cả lựa chọn khi cần, không tạo actor thứ7. Save lưu lựa chọn chờ; reload phục hồi, old save thiếu field vẫn đọc được. Giữ key `pokecatch_save_v1`, persist version2/saveVersion4 và marker reset/test hiện tại. Không reset hoặc thay Pokémon người dùng.

## Tái tạo và kiểm tra

Các script nguồn: `cache-reference-ui.mjs` tải file đổi hash; `audit-ui-runtime-20261117.mjs` audit cache có guard; `sync-title-icons.mjs` sở hữu titlePresentation/pool/assets/bounds; `extract-title-scene.mjs` sinh helper/adapters/metadata/provider SVG; `extract-ui-motion-20261117.mjs` sinh CSS. Không sửa CSS/generated helper bằng tay. Generator ui-polish cũ không ghi đè pool title nữa. Cache scratch không được Git lưu, dùng manifest để khôi phục đúng phiên bản.

Kết quả: **104/104 core** đạt. Browser rộng59/65, sau sửa fixture/assertion ba collection/onboarding3/3; sau sửa focus cuối, Buddy+UI runtime **10/10** đạt. Nhịp chiến đấu **6/6** đạt ở x1/x2/x3 cả kháng hệ và thường. Không cộng các lượt có test trùng thành một tổng mới. Build cuối đạt, chỉ cảnh báo chunk>500kB đã có; production preview local cuối cấp36 mẫu/24 shiny, giữ party/backup và reload không trùng. Runner/Chrome/Vite/preview do kiểm tra tạo đã thu hồi.

Ảnh native/local title cuối đã xem; geometry ở cùng [thư mục bằng chứng](ui-runtime-2026-11-17-evidence/reference.json). Test mới có mouse swap giữa attack không đổi encounter/FX, save/reload pending, Center deploy, rail send-out, CDP touch kéo tới mini và swipe trước hold, reduced motion, badge identity và title geometry/mask. Log kiểm tra gọn trong scratch/ui-runtime-{core,regression,recheck,final-browser,cadence,build-final,preview-final}.log, không phải nguồn lâu dài đi theo Git.

Lượt rộng đầu59/65 đạt: ba Buddy đo khi modal còn scale, hai collection vẫn kỳ vọng đổi road ngay, một saved-onboarding bị fixture36 Pokémon cấp vào. Đã sửa assertion/fixture theo native, chờ animation trước đo. Chạy lại lộ lỗi focus thật do preventDefault pointerdown; đã sửa và chạy lại nhóm liên quan. Không chỉnh product để bỏ cấp fixture hoặc cho đổi actor ngay nhằm qua test.

## Giới hạn và bước tiếp

Không tuyên bố khớp toàn game/từng frame hoặc có cloud login. Keep duplicates, tiến hóa sở hữu, Tastes, tạo preset trống đúng native, SFX và các phần chưa hoàn chỉnh trong báo cáo inspect/gift trước vẫn còn. Không tự chuyển milestone. Người dùng F5 rồi Continue; kéo PC vào slot, chờ Center tiếp theo để đội ra sân cập nhật. Auto-counter có thể chọn Pokémon khác làm lead; rail vẫn cho chọn thủ công.
