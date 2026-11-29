# Sau Misty → Lt. Surge → Erika — 19/11/2026

## Phạm vi và nguồn

Tiếp nối đội đã kiếm được ở [đợt starter → Misty](KANTO_PROGRESSION_2026_11_19_REVIEW.md), kiểm Chương3–4 và mở Chương5. Save/profile thử riêng; không sửa dữ liệu người dùng, thêm tính năng hoặc mở vùng mới.

Nguồn native: snapshot `663564f3c2`, app `c2b61ea28c`, SHA256 `c2b61ea28c0335d02aa8b394c7d25d289e64f70ea4d272907221f12a81ba207b`; [manifest](shell-2026-11-18-evidence/source.json). Dùng lại cache đã hash vì lần kiểm mạng trước bị EACCES; chưa xác nhận build live mới nhất.

`scripts/audit-kanto-midgame.mjs` trích trực tiếp template, pool, lớp trainer/quy tắc sinh đội, Gym, cap, EXP và gainXp. [Native](kanto-midgame-2026-11-19-evidence/native.json), [pool diff0](kanto-midgame-2026-11-19-evidence/pool-diff.json). Không nhúng app gốc vào production.

## Kết quả đối chiếu dữ liệu

- Tên/place và90 context pool (10 route ×3 buổi ×3 thời tiết) trùng dữ liệu runtime hiện có, gồm ID, trọng số, min/max level và trạng thái xuất hiện. Chặng Surge: Route5/6, S.S. Anne, Route11, Diglett's Cave; chặng Erika: Route9/10, Cave, Route8/7.
- Lớp trainer, giới hạn hệ theo class, bonus cấp0–1, evolved chance0,75, item-evolution threshold40, phân bố stage và nhóm trainer trước Gym khớp nguồn.
- Cap **30 → 38 → 46** và bảng EXP1–51 khớp native.30 ca gainXp tại các cấp24/29/30/37/38 tiếp tục xác nhận sửa BUG-71: vừa tới cap thì EXP0, còn Pokémon vốn capped không bị sửa.
- Lt. Surge: **Voltorb26, Pikachu23, Magneton28, Raichu30**, power1,15, base reward2400 → lần đầu **2160₽**.
- Erika: **Tangela31, Parasect35, Exeggutor34, Victreebel38, Vileplume38**, power1,1, base reward2900 → lần đầu **2610₽**.
- Replay Gym dùng hệ số0,1; unlock từ hoàn thành chương trước, không thể nhảy thẳng Erika/Koga. Quà Eevee tại Celadon là lựa chọn133/Lv28, không mất tiền; kiểm giữ pending trước khi chọn và chỉ nhận một lần qua reload.

**Chưa phát hiện lỗi mới cần sửa runtime trong ma trận này.** Không thay damage, EXP, level cap hoặc bảng trainer để ép lượt kiểm qua. Chỉ thêm công cụ/bằng chứng/test; không chạy lại build vì không đổi nguồn production. **132/132 core đạt**, `scratch/kanto-midgame-core-final.log`.

## Đội kiếm được và chín lượt mô phỏng

`scripts/verify-kanto-midgame.mjs` nạp checkpoint trước Misty từ lượt trước, hoàn tất lại trận đó để nối tiếp đúng dữ liệu, rồi chạy tới sau Erika. Khôi phục stream RNG từ seed42/draw count, giữ HP/level/EXP/party/PC/inventory; không tạo đội được nâng cấp sẵn. Checkpoint mới ghi cả thời điểm clock và số draw để dùng tiếp.

Chính sách chọn đội chỉ thuộc harness: dùng PC/Center/pendingTeam/Evolve all có sẵn, chọn tối đa một đại diện mỗi họ, ưu tiên loài phù hợp chặng. Trial đầu dùng nhiều dạng cùng họ khiến đội Charmander mắc ở Chương3 (log `policy-v1-starter4-x*.json`); sửa cách chọn đội kiểm tra, không coi đó là bug client hay tăng chỉ số game. Stream RNG được khởi tạo lại **sau loadGame**, rồi bỏ qua đúng draw count để không cộng nhầm các draw bootstrap.

| Nguồn starter | x1/x2/x3 tới Chương5 | Cả đội thua trong mỗi lượt chặng này |
|---|---|---:|
| Bulbasaur | Đạt cả3 | 36 |
| Charmander | Đạt cả3 | 73 |
| Squirtle | Đạt cả3 | 65 |

**9/9 đạt**; cùng seed/chính sách cho kết quả đội/cấp/HP, chiêu, bắt được, tiến hóa và số lần thua giống nhau ở ba tốc độ. Cả player/trainer đều được kiểm key chiêu theo corpus native. Giữ HP hợp lệ, không vượt cap, KO không bắt đầu đòn, Center hồi đầy/xóa status, bốn badge không trùng.

Lượt này **mô phỏng ACK presentation** để chạy nhanh; virtualMs không phải thời gian chơi thật. Số lần thua chỉ phản ánh chiến lược/seed thử, không phải chuẩn cân bằng cho mọi người chơi. [Summary](kanto-midgame-2026-11-19-evidence/summary.json); các file `starter-*-x*-saves.json` có `before-surge`, `before-erika`, `before-center`, `wild-kanto-4` và **`after-erika`** đầy đủ để tiếp tục sau này.

## Browser với hiệu ứng thật

- `tests/kanto-midgame.spec.ts`: **6/6 đạt** — Surge/Erika ở x1/x2/x3, intro/sendout/victory, đúng tiền thưởng lần đầu, badge/chapter, reload không thưởng lại. `scratch/kanto-midgame-gyms-browser.log`.
- `tests/kanto-midgame-field.spec.ts`: **6/6 đạt** — Center từ đội bị thương ở Vermilion và wild/capture ở chặng sau Surge tại ba tốc độ; nền Center đúng, hồi HP/status và chỉ tiến một node. Ba ca capture của fixture này đều là duplicate; reload giữ nguyên toàn bộ UID/species/level/EXP của party+PC và tiền/badge/step. Nhánh bắt mới/Continue đã được kiểm ở đợt starter→Misty, không tính lại là được chạy ở chặng này. `scratch/kanto-midgame-field-browser.log`.
- Các ca browser không ACK/Skip/ép HP để thắng, dùng checkpoint kiếm được từ mô phỏng. Marker reset/rarity chỉ được đặt trong profile thử, init seed một lần để reload không ghi đè save mới.
- Cả ba tốc độ giữ **13 đòn** ở Surge và **30 đòn** ở Erika trong fixture này. Khoảng từ đòn đầu tới đòn cuối lần lượt khoảng27,7/14,4/11,7s và61,6/31,5/25,6s; đây là số đo clone, không phải video timing native toàn trận. [Chi tiết](kanto-midgame-2026-11-19-evidence/gym-timing-summary.json).
- Dùng lại phép đo native cadence/Tackle và recovery/queue1/2/2,5 từ đợt trước, vì mã battle/FX không đổi. Không yêu cầu mọi intro/tail/capture phải chia đồng loạt theo pace. Không suy từ pass state machine rằng mọi pixel/particle/SFX đã giống gốc.

Tổng **12 ca browser riêng biệt đạt**, ngoài9 lượt mô phỏng và132 core. Save người dùng giữ nguyên; không bỏ pin engine b05 hoặc thay source chapter toàn Kanto.

**Điều chỉnh quy trình sau phản hồi người dùng:** phần capture/heal x1–x3 và reload dùng chung đã bị kiểm lặp quá rộng ở đợt này dù source không đổi. Giữ các kết quả làm bằng chứng lịch sử, không yêu cầu lặp chúng ở mọi Gym. Các chương sau dùng ma trận dữ liệu và chỉ kiểm browser cho nhánh khác biệt/lỗi; hồi quy chung chạy lại khi có thay đổi liên quan. Quy tắc đã ghi vào AGENTS và handoff.

[Verification](kanto-midgame-2026-11-19-evidence/verification.json) lưu số ca, log, nguồn và SHA của battle/FX so với lượt trước; các file production được đối chiếu giữ nguyên.

## Chạy lại và giới hạn

```text
node scripts/audit-kanto-midgame.mjs
node scripts/verify-kanto-midgame.mjs
npm test
node scratch/visual-parity/run-browser-checks.mjs tests/kanto-midgame.spec.ts tests/kanto-midgame-field.spec.ts
```

Khôi phục cache/runner theo manifest/hash nếu scratch không có. Cần checkpoint trước Misty từ đợt trước; không tự thay bằng đội Lv100. Không sửa src hoặc ghi lại fixture đang được browser đọc.

Chưa nghiệm thu mọi seed/đội hình, thời gian cày thực tế, forecast/weather tự chuyển, status/tastes/rank đầy đủ hoặc pixel/SFX từng FX. Chương runtime vẫn dựa snapshot5598; chỉ các phần liệt kê đã đối chiếu với6635, không nhập generator mới toàn bộ. Regions tiếp tục để vùng thứ hai. Chặng sau có thể bắt đầu từ checkpoint `after-erika`; không tự chuyển milestone.
