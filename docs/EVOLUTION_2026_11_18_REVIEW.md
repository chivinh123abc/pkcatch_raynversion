# Tiến hóa Kanto — 18/11/2026

Phạm vi người dùng: nối evolution còn thiếu theo game gốc; bỏ Link Cable trong trải nghiệm hiện tại, loài tiến hóa trao đổi chỉ được tiến hóa qua trao đổi. Không mở vùng mới hoặc thêm trao đổi giả/offline vào UI.

## Phản hồi tiếp: inspect phủ vàng, auto/manual và Evolve all

**BUG-67:** lỗi phủ vàng do generator chưa xử lý prefix `:where(.px)` trong rule native đặt position:relative cho nút. Button thành static, pseudo-element absolute của nút gold dùng thẻ inspect làm containing block. Đã sửa generator, không sửa generated CSS. Test mới đo position và kích thước vùng vẽ `::after` của nút, kiểm các section và chụp inspect **trước khi bấm** ở1440/390. Test trước chỉ đi tới cinematic nên bỏ sót lỗi paint này; kết quả trước không phải nghiệm thu giao diện inspect đủ.

**BUG-68:** Can evolve vẫn đọc evolvesTo demo (gán level giả cho trade, thiếu đá); chưa có Evolve all. Nay filter và tam giác PC dùng gate level **hoặc** đá hiện có/không bị family block, loại Link Cable. Nút Evolve all theo `#pc-evo-all` nguồn, đếm mọi Pokémon thuộc phía Kanto hiện tại, **gồm đội và PC**, không phụ thuộc query/filter PC. Có xác nhận Cancel/Evolve; xử lý snapshot các UID đủ điều kiện theo cấp, mỗi UID đi hết chuỗi level hợp lệ rồi hiện recap từ dạng đầu tới dạng cuối. Không dùng đá/trade, không chạy một cinematic cho mỗi con. Snapshot quan trọng: một slot vừa được giải phóng trong batch không tự kéo Pokémon trước đó bị block vào cùng batch.

Nguồn bổ sung cùng build663564f3c2: [followup-native.json](evolution-2026-11-18-evidence/followup-native.json), tái tạo bằng `audit-evolution-followup.mjs`. Fixture native level16 Bulbasaur trong đội, PC Charmander40/Caterpie8/Kadabra100/Pikachu5/Eevee40: nút đếm3, sau xác nhận thành `[2,6,11,64,25,133]`; recap3 dòng, Charmander đi qua5 lên6 và Dex ghi cả hai. Audit lưu HTML/ảnh confirm/recap và source handler xe/sa/sideMons. CSS batch qua `extract-evolution-batch-styles.mjs`, gồm palette/polygon/position/media/animation, scoped dialog/control mới.

### Khi nào tự tiến hóa, khi nào phải bấm

| Nguồn thay đổi | Hành vi native đã đối chiếu |
| --- | --- |
| Pokémon trong đội tăng level qua EXP battle/family | Đề xuất cinematic khi có edge level đủ điều kiện |
| PC nhận EXP family thụ động từ bắt trùng | Lên level nhưng `fed.evolve:null`; mở inspect Evolve hoặc Evolve all |
| Dùng candy trong inspect, cả đội lẫn PC | Sau khi thanh EXP hoàn tất, đề xuất evolution nếu vừa tăng level và đủ điều kiện |
| Save cũ/con đã đủ cấp trước khi vào UI | Không tự đổi species lúc hydrate; Evolve/Evolve all vẫn khả dụng |
| Stone hoặc trade | Stone dùng thủ công; trade vẫn phải giao dịch, không có Link Cable shortcut |

Native feed fixture hai Caterpie6 (một đội/một PC), cùng lên7: chỉ record trong đội có evolve; PC có null. Native candy trên PC Charmander15 trả evolve sau lên16. Có test model đường capture thật và browser candy-PC, không suy từ level chung.

Kiểm tra đợt sửa tiếp: **120/120 core**, **11/11 browser** (followup5+evolution6), rồi **6/6 followup cuối** thêm candy-PC và chốt ảnh sau animation. Hai assertion hình học đầu dùng boundingClientRect lúc modal còn scale, đã đổi sang offsetWidth/Height và đợi animation hữu hạn; không nới sai số để che paint tràn. Đã xem ảnh inspect mobile/confirm/recap ổn định, đối chiếu ảnh native. **Build TypeScript/Vite cuối đạt10,92s**, cảnh báo chunk/cinematic cũ; wrapper PowerShell có cùng cảnh báo stderr như lượt trước. Log `scratch/evolution-followup-core-final.log`, `scratch/evolution-followup-verified.log`, `scratch/evolution-followup-final-browser.log`, `scratch/evolution-followup-final-build.log`. Save/UID/đội hình/Link Cable policy giữ nguyên. Các giới hạn cuối báo cáo vẫn áp dụng.

## Nguồn

Dùng lại cache build **663564f3c2**, app SHA-256 `c2b61ea28c0335d02aa8b394c7d25d289e64f70ea4d272907221f12a81ba207b`, CSS `fba7bd13f9a9668e3f91affd6bf6531a1c8c641eef8a71d0179af21374ac9e33`. [reference.json](evolution-2026-11-18-evidence/reference.json) chứa URL/hash, bảng EVOLUTIONS chỉ giữ nguồn/đích Kanto, runtime samples và methods native, UI inspect/propose/play cùng điểm nhận trade. Không tải lại live/moves/chapter.

`audit-evolution.mjs` chạy bundle cache trong context browser riêng, định tuyến toàn bộ request về file local và abort URL không có cache. Tám fixture kiểm level/stone/trade/ordinary duplicate/shiny; mẫu evolve giữ UID/level/xp/provenance và HP theo tỷ lệ. Đó là runtime native thực thi, không chỉ suy từ Pokémon chính thống.

`extract-evolution.mjs` có hash guard, sinh evolutionReference và helper **ShinyGlint.star** độc lập; không cài observer/RAF toàn document của App gốc. `extract-evolution-styles.mjs` trích CSS control qua PostCSS, giữ supports/media và polygon pixel, scoped vùng more-actions. Không sửa generated CSS trực tiếp.

## Cơ chế đã xác minh

- Game.levelEvolutions kiểm đúng edge.level và không bị family block. Nút Evolve thủ công nằm cuối inspect. Đủ cấp trong save cũ vẫn có nút, không tự thay species ngay khi hydrate.
- Item evolution dùng đúng item/đích; native useItem commit species và trừ item trước cinematic. Level evolution commit ở callback reveal. Đá không cần mốc level giả như bảng demo trước đây.
- Native Game.evoBlocked so **family-slot deficit**, không chỉ hỏi đã có target hay chưa. Pokémon thường và shiny khác nhau; ví dụ shiny Charmander vẫn có thể lên shiny Charmeleon đang sở hữu nhờ slot bổ sung của family. Đã port thuật toán cho phạm vi Kanto mở, keepDup chưa bật.
- HP sau evolve bằng round(maxHP mới × HP cũ/maxHP cũ), KO giữ0. UID, shiny, level/EXP, nguồn/OT, caughtAt, wins và tham chiếu Buddy/preset/pendingTeam giữ nguyên; stats/move được tính theo species mới. Dex thêm target, không bịa Pokémon mới/metadata hoặc reset save.
- Candy đợi EXP bar qua level mới bắt đầu cinematic; EXP battle/Buddy/duplicate có queue evolution khi thực sự tăng level. Queue không serialize và không chạy trên title. Chuỗi hiện tại hoàn tất trước khi đưa overlay; combat không đánh thêm khi có evolution chờ.

## Animation và vòng đời

Dùng lại **createLinkFx.evolve** đã trích ở đợt gift (pin b05c8cc201), qua adapter adventureGiftEffects: glow/silhouette/pulse, reveal, particles, jump, message/Skip/tap. Không dựng animation tự chế hoặc chia thời lượng cinematic theo x3; helper native T chỉ rút khi Skip. Controller sở hữu root/timer/RAF/listener và guard callback khi hủy. Manual commit/key một lần; item request đánh dấu đã commit nên reveal không tiêu đá/tiến hóa lần hai. Reduced-motion bypass cinematic theo native.

Kiểm tra texture lạnh phát hiện root native được tạo trước khi spriteGlow tải xong, có thể hiện nền trống/chờ Skip. Nay inspect prewarm các nhánh tiến hóa, cache palette và decode trước khi mở root cinematic. Native artSrc(...,true) lấy ảnh still: adapter dùng PNG resolver cho palette, vẫn dùng **GIF Gen5ani** cho artwork hiển thị. Không đổi duration bên trong engine để che độ trễ tải ảnh. Test đợi artwork sẵn sàng trước khi đo chặng, không dùng timeout ngắn giả hoàn tất animation.

Trong kiểm tra shiny phát hiện CaptureFX adapter thiếu namespace ShinyGlint, gây lỗi reading star. Đã bổ sung painter native độc lập vào adapter `t.ShinyGlint`; không thay thân engine CaptureFX/moves hoặc bỏ pin guard. Family EXP cũng chuyển sang family đã trích từ native, vì đường evolvesTo demo thiếu nhiều nhánh stone.

## Trade và Link Cable

Native bản nguồn đã ẩn nút dùng link-cable trong inspect, hiện dòng “Evolves into … when traded”; native receiver mới áp edge link-cable khi nhận giao dịch. Theo yêu cầu người dùng, clone cũng bỏ hình cable ở arrow (hiện Trade), giấu cable khỏi Bag và từ chối beginEvolution với cable dù inventory/save cũ còn số lượng. Không xóa vật phẩm khỏi save cũ.

`receivedTradeEvolution` là hook domain dành riêng cho bộ nhận giao dịch thật sau này. Không có nút gọi tại chỗ hoặc cấp vật phẩm để lách điều kiện. **UI/backend trao đổi người chơi chưa có trong clone**, nên Kadabra/Machoke/Graveler/Haunter hiện chỉ ghi điều kiện, chưa thể thực hiện giao dịch online trong đợt này. NPC quà/đổi vật phẩm cũ không bị biến thành trao đổi người chơi. Link Cable để sau, không mở shortcut.

## Kiểm tra và giới hạn

Core cuối **116/116 đạt**: thêm sáu ca native gates/identity/HP/stone/trade/cancel/family/save-load; walkthrough starter headless ACK evolution như renderer. Không để watchdog hoặc bỏ queue để test vượt qua. Lượt rộng **40/40 browser đạt** (evolution6, cadence6, field19, Buddy5 và candy/Dex4). Sau bổ sung texture warming, **6/6 evolution đạt**, gồm natural cinematic desktop, Skip mobile, candy, stone shiny, trade-only và battle level-up; sau chốt still-palette resolver, **2/2 mobile/stone-shiny cuối đạt**. Không cộng các lượt trùng thành tổng kiểm tra mới. Đã xem ảnh natural desktop và mobile có Pokémon/message/Skip.

Lượt đầu browser có hai locator không tính icon ▲ trong accessible name và một lỗi thiếu ShinyGlint.star; đã sửa locator theo title native và nối dependency thật. Hai lượt kiểm tra texture lạnh bắt timeout ở bước root/tap trước khi helper được chuẩn bị; đã tách readiness của asset khỏi timing animation và prewarm trong sản phẩm, không coi việc tăng timeout đơn thuần là sửa gameplay. **Build TypeScript/Vite cuối đạt20,37s**, cảnh báo chunk lớn/duplicate key cinematic có từ trước. Wrapper PowerShell coi warning stderr là NativeCommandError nên exit1 ngoài nhưng compiler/bundler đã thành công, không thay config để giấu cảnh báo. Log cục bộ: `scratch/evolution-final-core.log`, `scratch/evolution-delivery-browser.log`, `scratch/evolution-artwork-verified.log`, `scratch/evolution-palette-final.log`, `scratch/evolution-complete-build.log`; scratch bị ignore, scripts/tests và evidence là nguồn tái tạo.

Chưa nghiệm thu toàn inspect/cinematic so từng frame, SFX adapter vẫn no-op, chưa nối News/thống kê evolution của bản online; keepDup/rank và các vùng/loài ngoài Kanto không triển khai. Queue battle ưu tiên kết thúc request field/capture/trainer hiện hữu, chưa khẳng định timing xen kẽ giống toàn bộ queue native. Chưa có xác minh đầy đủ flow online trade. Không đổi milestone hoặc tuyên bố toàn game90–100%.
