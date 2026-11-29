# Kiểm chứng starter → Brock → Misty sau đổi learnset

Ngày19/11/2026. Dùng profile/save kiểm tra riêng; không sửa save người dùng, marker reset hoặc mở vùng mới.

## Nguồn đối chiếu

Snapshot native `663564f3c2`, app `c2b61ea28c`, SHA256 `c2b61ea28c0335d02aa8b394c7d25d289e64f70ea4d272907221f12a81ba207b`; [manifest](shell-2026-11-18-evidence/source.json). Kết nối live bị chặn ở đợt trước nên dùng cache đã xác minh, không nhận đây là xác nhận build online mới nhất.

- `scripts/audit-kanto-progression.mjs`: lấy trực tiếp bảng EXP1–31, cap trước/sau hai Gym, đội Gym và30 ca `Game.gainXp` có kiểm soát. [Dữ liệu native](kanto-progression-2026-11-19-evidence/native.json).
- `scripts/audit-kanto-cadence.mjs`: trích đúng helper attack `Dt` trong bundle đã hash; chỉ thêm hook đo contact, dựng sân kiểm tra rồi chạy Tackle/nhánh thường và kháng hệ. Không thay helper/FX gốc. [Cadence native mới](kanto-progression-2026-11-19-evidence/native-cadence.json).
- Lựa chọn chiêu đối chiếu corpus native ở [đợt learnset](KANTO_LEARNSETS_2026_11_19_REVIEW.md), gồm cả Pokémon người chơi và trainer.

## Lỗi tìm được và cách sửa — BUG-71

Khi vừa lên tới cap chương20/24, `gainExperience` giữ EXP dư tới `needed-1`, trong khi native `gainXp` đưa về0. Sau mở chương, lượng dư làm người chơi gần lên cấp ngay, khác bản gốc.

Đã sửa riêng nhánh **vừa lên tới cap** thành EXP0. Nếu Pokémon đã ở/qua cap lúc gọi hàm thì vẫn trả nguyên instance như native; không dọn EXP trong save cũ, hạ cấp, hồi sinh hoặc đổi UID. Giữ nguyên công thức EXP, cap20→24→30 và công thức damage.

Test cũ `level-cap.test.mjs` đã khẳng định sai kỳ vọng `needed-1`; sửa kỳ vọng theo native, vẫn giữ các assertion HP0/UID/cap/không hạ cấp. Test mới so30 ca native của ba starter, HP bị thương, cấp trước/đúng/qua cap và EXP lớn. **127/127 core đạt**, `scratch/kanto-progression-core.log`. Build đạt **18,88s**, `scratch/kanto-progression-build.log`; cảnh báo cinematic/chunk lớn cũ.

## Tiến trình từ Lv.5 không cộng cấp/EXP thủ công

`scripts/verify-kanto-progression.mjs` dùng store/runtime thật với clock/RNG inject và localStorage trong bộ nhớ. Chọn một trong ba starter Lv.5, bật hành vi auto-catch sẵn có; chỉ xác nhận card/quà, tiến hóa hợp lệ và chọn đội từ Pokémon đã bắt. Tại Center, chính sách kiểm tra chọn đội theo danh sách loài ưu tiên qua **withdraw/movePartyMember/pendingTeam**, áp dụng theo quy trình Center hiện có; không gán thẳng party hoặc mở khóa chương.

**Phần mô phỏng:** xác nhận hoàn tất presentation bằng API để chạy nhanh. Vì vậy virtualMs không phải thời gian chơi thật và lượt này không chứng minh animation. Không chỉnh HP, cấp, EXP, tiền hoặc phần thưởng để thắng.

Kết quả sau sửa EXP: **9/9 lượt tới Chương3**, nhận mỗi badge một lần, hoàn thành kanto-1/kanto-2, cap30; mọi đòn phát ra khớp native selector, actor KO không bắt đầu đòn mới, HP hợp lệ và không vượt cap. Kiểm Center hồi đầy HP/xóa status.

| Starter | Tốc độ | Số lần cả đội thua | Số đòn |
|---|---|---:|---:|
| Bulbasaur | x1/x2/x3 | 21 ở mỗi tốc độ | 1.544 ở mỗi tốc độ |
| Charmander | x1/x2/x3 | 36 ở mỗi tốc độ | 2.546 ở mỗi tốc độ |
| Squirtle | x1/x2/x3 | 23 ở mỗi tốc độ | 1.933 ở mỗi tốc độ |

Cùng seed/cách chọn đội cho kết quả đội hình, cấp/HP, chiêu, bắt được, tiến hóa và số lần thua giống nhau ở ba tốc độ. Đây là một seed và một chiến lược kiểm tra, không phải cam kết mọi đội hoặc mọi seed đều thắng tự động. Lượt chẩn đoán giữ nguyên sáu con đầu (`first-six-no-team-policy.json`, trước sửa EXP) mắc ở cap24; không tăng damage/XP để ép qua. Các test walkthrough cũ dùng đội được nâng cấp sẵn không được tính làm bằng chứng tăng trưởng tự nhiên.

[Tổng hợp](kanto-progression-2026-11-19-evidence/summary.json), các file `starter-*-x*.json` và `*-saves.json` chứa checkpoint kiếm được trước Gym để chạy lại bằng renderer thật. Fixture Center được tạo riêng với `--centers-only`.

## Trình duyệt và hiệu ứng

`tests/kanto-progression.spec.ts` nạp checkpoint kiếm được bằng lượt tự nhiên, phục hồi stream RNG, chạy intro/sendout/đánh/victory thật tại Brock/Misty ở ba tốc độ; kiểm badge/chương/phần thưởng sau reload. Ba ca save mới đi qua New game/starter Lv.5, wild battle/capture thường, chờ Continue rồi mới qua node. Không ACK/Skip/ép HP trong các ca browser này.

`tests/kanto-progression-cadence.spec.ts` so actor recovery/queue thực tế với native mới. Pace native1/2/2,5; thường chờ(260+325)/pace, nhánh đọc chi tiết cộng450/pace. Đổi learnset không làm mất khoảng chờ của từng actor.

`tests/kanto-progression-heal.spec.ts` dùng đội bị thương từ checkpoint Center, chạy HealFX thật ở ba tốc độ, kiểm nền Center/hồi HP/status/chỉ tiến một node.

Kết quả sau sửa EXP: **15/15 browser đạt** trong `scratch/kanto-progression-browser-fixed.log` (6 cadence,6 trận Gym,3 save mới/capture); **3/3 Center đạt** trong `scratch/kanto-progression-heal-browser.log`. Tổng18 ca riêng biệt. Các file `browser-brock-*`, `browser-misty-*`, `browser-capture-*`, `browser-heal-*` và thư mục `cadence/` lưu kết quả. Reload sau cả hai Gym giữ đúng chapter/badge/money; không nhận lại thưởng.

Lần dựng fixture đầu thiếu marker reset đã khiến save thử bị reset theo quy tắc cũ, chưa tới gameplay; đã sửa **fixture profile riêng** (đặt marker hiện hành và chặn grant rarity thử), không sửa/reset marker production. Fixture Gym chỉ seed một lần để reload không ghi đè kết quả mới. Không tính các lượt bị dừng trước khi sửa EXP/fixture vào kết quả chốt.

## Giới hạn và bước tiếp

- Đội Brock14/15, Misty21/22/24, bảng EXP/cap khớp nguồn hiện tại. Chapter runtime vẫn dựa nguồn5598; Chương1 giữ20 node legacy để tương thích checkpoint. Số node native phụ thuộc generation/seed; không coi các lượt này là đồng bộ toàn bộ generator/chapter sang6635.
- Chưa chứng minh mọi starter/seed/đội hình tự thắng, thời gian cày thực tế hoặc cân bằng toàn Kanto. Không thêm bot chọn đội vào sản phẩm; chính sách chọn đội chỉ thuộc công cụ kiểm tra.
- Không mở rộng status engine/tastes/rank, SFX, cinematic đặc biệt hoặc Regions. Các giới hạn của đợt field/learnset vẫn giữ.
- Tiếp tục kiểm các Gym sau bằng cùng quy trình khi được giao; không tự chuyển milestone.

## Chạy lại

```text
node scripts/audit-kanto-progression.mjs
node scripts/audit-kanto-cadence.mjs
node scripts/verify-kanto-progression.mjs
node scripts/verify-kanto-progression.mjs --centers-only
npm test
node scratch/visual-parity/run-browser-checks.mjs tests/kanto-progression.spec.ts tests/kanto-progression-cadence.spec.ts tests/kanto-progression-heal.spec.ts
npm run build
```

Cache/runner scratch bị ignore; phục hồi theo manifest/hash trước khi dùng. Không sửa src hoặc ghi lại fixture đang được browser đọc trong lúc kiểm tra.
