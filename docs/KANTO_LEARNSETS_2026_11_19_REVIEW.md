# Dữ liệu học chiêu và chọn chiêu Kanto — 19/11/2026

## Phạm vi và nguồn

Đối chiếu 151 loài Kanto, cấp1–100, chiêu chính trên Team/PC/inspect và chiêu chọn theo hệ đối thủ; kiểm lại sau lên cấp/tiến hóa. Không mở vùng mới, thay save hoặc đồng bộ nguyên engine.

Nguồn native đã xác minh: build `663564f3c2`, [app gốc](https://pokecatch-online.pages.dev/bundle/app.c2b61ea28c.js), SHA256 `c2b61ea28c0335d02aa8b394c7d25d289e64f70ea4d272907221f12a81ba207b`. [Manifest gốc](shell-2026-11-18-evidence/source.json). `npm run reference:check` ngày19/11 bị chặn mạng `EACCES`; web fallback cũng không truy cập được boot.js. Vì vậy kết quả chứng minh tương đương **snapshot này**, chưa xác minh live hiện tại có build mới hơn hay không.

`scripts/audit-kanto-learnsets.mjs` chạy native trong Chrome profile kiểm tra riêng, chặn mạng và route tới cache. Trích trực tiếp `Game.learnOf`, `mainMove`, `bestMoveAgainst`, `movePower`, `moveAcc`; mở inspect/moves drawer thật của151 loài để lấy hàng bảng, không dựng nhãn suy đoán. Native `learnAll` chứa bộ ba **level/key/source species**, giữ nguyên thứ tự khi cùng level. [Native corpus](kanto-learnsets-2026-11-19-evidence/native.json), [drawer](kanto-learnsets-2026-11-19-evidence/drawer.json), [so dữ liệu](kanto-learnsets-2026-11-19-evidence/data-diff.json).

## Nguyên nhân và sửa

- **145/151 learnset khác baseline b05.** Vileplume20 dùng Acid; Giga Drain học43 thay vì20. Charmander5 dùng Scratch; tại64 dùng Fire Blast, tại84 dùng Overheat. Không giữ mốc65/85 của snapshot cũ làm luật chung cho snapshot mới.
- Native hiện cho một số loài học lại Hyper Beam/Giga Impact, power thực90 qua override. Catalog nguyên thủy vẫn power150; phải gọi `movePower`. Không xóa các chiêu này theo changelog b05 cũ. Các thông số `type/cat/power/acc` trong catalog661 chiêu không đổi;641 khác biệt `name` là French→English do locale của harness, không phải641 chiêu bị đổi cơ chế.
- **Battle selector cũ sai thuật toán:** dùng ATK/SPA/DEF/SPD đang chiến đấu và công thức damage để chấm chiêu. Native dùng power×accuracy×STAB×base ATK/SPA×type effectiveness, giữ chiêu đầu khi bằng điểm. Nếu mọi đòn vô hiệu hoặc không có đòn gây damage thì fallback `mainMove`, không tự Struggle. Hàm mới dùng đúng thuật toán này; công thức damage có power dương giữ nguyên.
- `rollDamage` từng dùng `movePower || 50`, biến Splash/chiêu fallback power0 thành đòn50. Nay power0 trả damage0, không roll crit/miss giả. Các cơ chế riêng của chiêu trạng thái chưa được mở rộng trong đợt này.
- `src/data/kantoLearnsetsReference.json` tách nguồn mới: effective/raw learnset, nguồn kế thừa, tên English, power override, blacklist, accuracy. `chapterOne.mainMove` và `chooseBattleMove` dùng cùng dữ liệu. Không lưu move cache vào Pokémon nên lên cấp/đổi species tự chọn lại đúng dữ liệu mới.
- `inspectMovesReference.json` được tái trích **1.988 hàng** từ drawer native, gồm level tương lai, nguồn kế thừa, status/accuracy/power. Ditto có drawer rỗng theo native; không tự thêm Transform vào bảng nếu renderer gốc không hiện.
- Generator `scripts/extract-kanto-learnsets.mjs` kiểm hash/build/151 loài và so thông số chiêu trước khi ghi; lệch cơ chế catalog sẽ dừng. Không bỏ guard của `sync-live-moves.mjs`. Catalog/Canvas BattleFX/CaptureFX vẫn pin `b05c8cc201`; `chapterOneReference.json.dex.learn` là dữ liệu lịch sử b05, không còn nguồn chọn chiêu production.

## Kiểm chứng

- **125/125 core đạt**, `scratch/kanto-learnsets-core.log`: gồm15.100 mẫu mainMove (151×100), nhãn collection khớp tên native,116.776 mẫu battle ở mọi mốc learnset và44 tổ hợp hệ (18 hệ đơn + các tổ hợp Kanto). Sai lệch selector **0**; đây là ma trận lựa chọn, không phải116.776 trận chiến hay frame FX.
- Kiểm dữ liệu production trùng raw/effective learnset, thứ tự, source species và drawer native; kiểm fallback miễn nhiễm, biến đổi DEF không làm đổi selector, EXP/tiến hóa giữ UID và chọn lại theo species/level, Splash không gây damage.
- Browser mới **4/4 đạt**: Rare Candy20→21 Vileplume, Acid→Magical Leaf trên Team/inspect và PC20 giữ Acid; drawer Giga Drain43/learned count; Metapod10→Butterfree đổi Bug Bite→Confusion; đòn Acid thật gửi key tới FX và trừ HP tại impact. Hồi quy collection, evolution và arena/capture: lượt rộng **38 đạt/1 timeout**, `scratch/kanto-learnsets-browser.log`. Ca timeline timeout trước khi `.battle-stage` tồn tại, screenshot trang trắng; helper Arena cho60s bootstrap, không sửa assertion. Chạy lại riêng **1/1 đạt**, `scratch/kanto-learnsets-arena-retry.log` (17,6s). Như vậy39 ca trong bộ được phủ qua hai lượt, không phải một lượt39/39.
- Đã xem [ảnh drawer mobile](kanto-learnsets-2026-11-19-evidence/local-drawer-390.png): Vileplume20 học4/16 chiêu hiển thị, Acid5, Magical Leaf21 và Giga Drain43. Có ảnh desktop cùng thư mục.
- Build TypeScript/Vite đạt **11,82s**, `scratch/kanto-learnsets-build.log`; cảnh báo chunk lớn và duplicate key cinematic đã tồn tại.

## Tái tạo và bước tiếp

```text
node scripts/audit-kanto-learnsets.mjs
node scripts/extract-kanto-learnsets.mjs
npm test
node scratch/visual-parity/run-browser-checks.mjs tests/kanto-learnsets.spec.ts tests/collections.spec.ts tests/evolution.spec.ts tests/arena.spec.ts
npm run build
```

Cache scratch bị ignore; phục hồi đúng app/CSS/English theo manifest/hash trước khi audit. Khi chuyển build, đối chiếu cả selector, overrides và drawer; không chỉ thay số level. Chạy lại extractor sau audit để cập nhật hash corpus. Không dùng sync b05 để suy rằng learnset hiện hành đã cập nhật.

Còn ngoài phạm vi: status engine đầy đủ, tastes/rank trong công thức damage, cân bằng tiến trình chơi tự nhiên sau thay learnset và xác nhận build live mới nhất khi kết nối cho phép. Không tuyên bố toàn gameplay giống100%. Regions vẫn để khi nối vùng thứ hai theo quyết định trước.
