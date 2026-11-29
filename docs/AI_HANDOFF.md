# Bàn giao hiện tại cho AI

Cập nhật **29/11/2026**. Đọc sau `AGENTS.md`, rồi chỉ mở tài liệu đúng phần cần làm.

**Chốt quy trình theo phản hồi người dùng:** combat/capture/heal x1–x3 và save/reload/reward-once là bộ hồi quy runtime dùng chung. Đợt Surge/Erika đã chạy lặp quá rộng khi source chung không đổi; kết quả vẫn hợp lệ nhưng không biến thành việc phải lặp cho mỗi chương. Các chặng tiếp rà dữ liệu Kanto bằng ma trận; browser chỉ cho nhánh mới/khác biệt hoặc ca lỗi. Chỉ chạy lại nhóm chung bị ảnh hưởng khi đổi runtime/persistence/FX, loại node/reward mới hoặc có nghi vấn cụ thể; nêu lý do trước khi chạy. Không chia nhỏ lộ trình bằng các checklist hồi quy giống nhau.

## Đợt mới nhất — chỉnh luồng Progress và Activities theo hồ sơ mới

Sau khi xem live ở đầu Kanto, Progress nhóm các chặng League và có Restart chương hiện tại. Day Care chọn từ lưới PC có tìm kiếm. Game Corner dùng mức x1 2.500 ₽ và hỗ trợ các hệ số ×1/×5/×10/×50 cho phí và coin. [Nguồn và giới hạn xác minh](KANTO_ACTIVITIES_2026_11_29.md#điều-chỉnh-sau-khi-xem-trang-gốc).

## Đợt trước — Progress, Pokédex và Activities

Đã nối Day Care gồm gửi/rút từ PC, EXP theo họ, mua chỗ và nở trứng; Game Corner có lượt quay bằng tiền trong game và quầy đổi coin. Progress dùng trần cấp thực và Pokédex hỗ trợ tìm mã có số 0 ở đầu cùng mở preview bằng bàn phím. Raids có màn trạng thái sau Kanto League, chưa có trận. Dữ liệu hoạt động lưu chung save version 4, với mặc định rỗng cho save cũ. Nguồn, phạm vi đã làm, kiểm tra và phần còn thiếu nằm trong [báo cáo Activities](KANTO_ACTIVITIES_2026_11_29.md).

## Đợt trước — save kiểm thử Kanto

Tiếp nối `c217aa0`. `?test-save=kanto` trên localhost tạo hồ sơ **Kanto QA** ở chương Kanto được hỗ trợ mới nhất. Save mẫu đánh dấu các chương trước hoàn thành, để chương cuối mở nhưng giữ trận vô địch lần đầu. Đội, PC và túi đồ mẫu phục vụ test. Store của trang thử dùng `sessionStorage`, giữ qua reload trong tab. Save thường tiếp tục dùng `localStorage` với cùng schema. [Cách mở save thử](../README.md#save-kiểm-thử-kanto).

Kiểm tra `npm test` đạt 141/141. Ca Chromium mở save thử, xác nhận cả 14 chương khả dụng, chơi lại Chương 7, tải lại và chuyển về save thường đạt. `npm run build` đạt với các cảnh báo cũ về hiệu ứng và kích thước bundle.

## Đợt trước — chơi xuyên Kanto

Một lượt mô phỏng từ save mới, Bulbasaur cấp 5, seed 42 và x3 đã đi hết 14 chương, nhận tám huy hiệu và đến màn vô địch. Lượt chạy có 595 lần thua và dùng xác nhận FX mô phỏng. Đã sửa ba điểm trong hành trình: bỏ thao tác reset và cấp mẫu thử tự động lúc mở trang, lọc hóa thạch có thể đổi theo túi đồ hiện tại, và giữ đúng màn vô địch cùng tiến độ khi mở Progress giữa lượt chơi lại. [Báo cáo kiểm tra runtime](KANTO_FINAL_DATA_2026_11_19_REVIEW.md#chơi-xuyên-kanto-từ-save-mới).

## Đợt trước — kiểm tra điều kiện mở khóa

Commit `cd05bbf` đã có xử lý veil cho BUG-72. Hai ca mới trong [kanto-runtime.test.mjs](../tests/kanto-runtime.test.mjs) kiểm việc chọn chương trước và sau khi nạp mốc hoàn thành, giữ encounter ẩn qua reload, nhận Scope ở Chương 6 và quay lại Chương 5 để thấy và bắt được sinh vật. Fixture ghi sẵn mốc chương để vào đúng nhánh. Xem [báo cáo Kanto](KANTO_FINAL_DATA_2026_11_19_REVIEW.md#kiểm-tra-runtime-ngày-29112026) để biết lệnh chạy và phạm vi xác minh.

## Đợt trước — ma trận Koga → Champion

Đọc [KANTO_FINAL_DATA_2026_11_19_REVIEW.md](KANTO_FINAL_DATA_2026_11_19_REVIEW.md). Đã rà gộp10 chương còn lại với cache663564f3c2/app c2b61ea28c: raw definition, tên/cảnh,207 pool context, scaled boss/League teams, cap/EXP, reward multipliers và gift/static/fossil gates khớp. `node --test tests/kanto-final-data.test.mjs` **6/6 đạt**, gồm1.000 lượt sinh chương. Không đổi production/save; không chạy lại core/build/browser gameplay chung. Native oracle riêng trước/sau Scope có hai ca; không tính là hai ca browser của clone hoặc walkthrough tự nhiên.

Đợt rà ma trận phát hiện BUG-72 ở veil trước Silph Scope. Phần kiểm tra runtime mới đã xác nhận hai nhánh thấy và bắt. Trạng thái KO, hiệu ứng trên trình duyệt và lượt chơi tự nhiên Koga → Champion vẫn cần kiểm riêng.

## Đợt trước: sau Misty → Lt. Surge → Erika

Đọc [KANTO_MIDGAME_2026_11_19_REVIEW.md](KANTO_MIDGAME_2026_11_19_REVIEW.md). Native cache663564f3c2/c2b61ea28c: tên route/90 pool context, trainer rules/classes, đội Surge/Erika, cap30→38→46 và EXP1–51 khớp. Quà Eevee133/Lv28 chỉ nhận một lần qua reload. Không phát hiện lỗi runtime mới cần đổi; BUG-71 tiếp tục đúng ở cap30/38. Không sửa source production/build lại hoặc nhập generator/vùng mới.

**132/132 core**, **9/9 mô phỏng tới kanto-5** từ checkpoint kiếm được trước Misty; giữ level/EXP/HP thật, chỉ ACK FX trong mô phỏng. Test harness chọn đội PC tại Center theo một đại diện mỗi họ; trial chọn nhiều dạng cùng họ bị mắc không phải lý do tăng damage/EXP. Reset lại RNG sau loadGame rồi skip draw count, không đếm nhầm draw bootstrap. Ba speed cùng seed/chính sách cho cùng kết quả; virtualMs không là thời gian chơi thật.

**6/6 Gym browser +6/6 heal/capture browser đạt**: FX thật cả ba speed, tiền Surge2160/Erika2610, badge/chapter/reload không double reward; owned UID/level/EXP giữ qua reload capture. Log `scratch/kanto-midgame-gyms-browser.log`, `scratch/kanto-midgame-field-browser.log`. Fixture profile riêng phải chặn reset/rarity grant, seed một lần; không chỉnh save người dùng. `docs/kanto-midgame-2026-11-19-evidence/starter-*-x*-saves.json` có **after-erika** đầy đủ/clock/draw count để tiếp chặng sau. Chưa chứng minh mọi seed/cân bằng hoặc pixel toàn FX; giữ Regions để vùng thứ hai, không tự chuyển milestone.

## Đợt trước: starter → Brock → Misty sau đổi learnset

Đọc [KANTO_PROGRESSION_2026_11_19_REVIEW.md](KANTO_PROGRESSION_2026_11_19_REVIEW.md), **BUG-71**. Nguồn cache663564f3c2/app c2b61ea28c; audit native bảng EXP1–31, cap20/24/30, đội Brock14/15 và Misty21/22/24 khớp. Phát hiện `gainExperience` giữ EXP dư `needed-1` khi vừa tới cap, native reset0. Đã sửa đúng nhánh vừa lên cap; Pokémon vốn đã chạm/qua cap trả nguyên instance, không migrate/reset save cũ hoặc hồi sinh. Test cũ kỳ vọng sai được sửa theo30 ca native; **127/127 core**, build **18,88s đạt**.

`verify-kanto-progression.mjs` chạy cả ba starter Lv5 ở x1/x2/x3, EXP/level/HP/reward thật, chỉ ACK presentation mô phỏng để chạy nhanh. **9/9 tới kanto-3**, badge đúng một lần, cap30, heal đầy/xóa status, actor sống mới đánh và chiêu cả hai phía khớp native. Chọn đội qua PC/pendingTeam/Center từ Pokémon đã bắt; không có bot mới trong sản phẩm. Cùng seed/chính sách cho đội/chiêu/kết quả/số lần thua giống nhau ở ba speed. Không gọi virtualMs là thời gian chơi thật; các test walkthrough cũ nâng cấp sẵn không chứng minh cân bằng tự nhiên.

Browser dùng các checkpoint kiếm được trước hai Gym và stream RNG, chạy FX thật; thêm save mới→starter→wild/capture/Continue, cadence mới và Center bị thương. Native cadence hiện tại đo helper Dt/Tackle ở1/2/2,5, recovery/queue khớp. Kết quả browser chốt xem báo cáo; giữ node20 legacy/nguồn chapter5598, không tự sync toàn generator mới hoặc mở vùng. Fixture browser phải đặt marker reset/rarity hiện hành trong profile riêng và chỉ seed lần đầu, không reset save mỗi reload. Không sửa src/fixture đang được browser đọc.

Chốt sau sửa cap: **15/15 browser** (6 cadence+6 Gym+3 fresh capture), **3/3 Center**; log `scratch/kanto-progression-browser-fixed.log`, `scratch/kanto-progression-heal-browser.log`.18 ca riêng biệt, đều FX thật; chín lượt mô phỏng chỉ chứng minh logic/EXP/tiến hóa/đổi đội, không tính vào18 browser hoặc thời gian chơi thật. Reload sau Gym giữ chapter/badge/money, không double reward. Chưa chứng minh mọi seed/đội hình/cân bằng tự nhiên hay pixel toàn bộ FX; Regions vẫn để vùng thứ hai.

## Đợt trước: learnset và selector Kanto

Đọc [KANTO_LEARNSETS_2026_11_19_REVIEW.md](KANTO_LEARNSETS_2026_11_19_REVIEW.md), **BUG-70**. Nguồn cache663564f3c2/app c2b61ea28c đã hash; reference:check bị EACCES nên chưa xác minh live mới nhất. 145/151 learnset khác b05; Vileplume20 nay Acid, Giga Drain43. Native nguồn này cho học lại Hyper Beam/Giga Impact với power90; không dùng mốc65/85/recharge blacklist trong báo cáo16/11 làm luật hiện hành.

Production dùng `kantoLearnsetsReference.json` riêng (level/key/source species, tên English, power override, blacklist/accuracy); `inspectMovesReference.json` trích lại1.988 hàng native. `mainMove`/battle dùng cùng learnset; battle score theo base ATK/SPA×power×acc×STAB×type, không dùng DEF hiện tại; mọi chiêu vô hiệu fallback mainMove. Splash/power0 không còn thành damage50 do `||50`. Chọn lại động sau EXP/evolve, không migrate/reset save hoặc lưu move cache. Catalog/Canvas engines vẫn pin b05, `chapterOneReference.dex.learn` là baseline lịch sử, không còn nguồn selector.

Audit/extractor: `scripts/audit-kanto-learnsets.mjs`, `scripts/extract-kanto-learnsets.mjs`; có hash guard và fail khi thông số catalog khác. Native corpus gồm15.100 main samples và116.776 battle boundary cases/44 tổ hợp hệ; selector diff0. **125/125 core**, build **11,82s đạt**. Browser mới Rare Candy desktop/mobile, tiến hóa đổi chiêu, battle Acid thật đạt4/4; hồi quy tổng38 đạt/1 timeout bootstrap trắng trước `.battle-stage`. Cho helper Arena60s bootstrap, giữ assertions; timeline chạy lại riêng **1/1 đạt** (17,6s).39 ca được phủ qua hai lượt, không phải một lượt39/39. Đã xem drawer mobile/có ảnh desktop, nguồn/hash/kết quả trong báo cáo. Giữ Regions để vùng thứ hai; không chuyển milestone.

## Đợt trước: kích thước và thanh chức năng Team/PC

**Quyết định 19/11/2026:** Regions PC **chưa triển khai**, để cùng đợt nối Johto/vùng thứ hai. Đã ghi thành hạng mục bắt buộc và tiêu chí nghiệm thu trong [lộ trình, Giai đoạn4](KE_HOACH_LAM_LAI_TOAN_BO_GAME.md#7-giai-đoạn-4--dữ-liệu-hành-trình-và-tiến-triển-dài-hạn), giao phần UI cho Giai đoạn5. Hiện ưu tiên phần Kanto còn thiếu; không tự bật vùng/thêm nút giả. Không nhầm điều kiện ẩn Regions của native ở fixture Kanto với việc clone đã nối bộ lọc này. Lượt ghi nhận quyết định chỉ sửa tài liệu, không chạy build/browser.

Đọc [TEAM_PC_GEOMETRY_2026_11_18_REVIEW.md](TEAM_PC_GEOMETRY_2026_11_18_REVIEW.md), **BUG-69**. Dùng lại nguồn663564f3c2/app c2b61ea28c/CSS fba7bd13f9, audit native cache và clone cùng fixture100 con/sáu viewport; không scale toàn app theo hai ảnh khác chiều rộng/vùng/level. Sửa preset/lead32, label/type badge, tên shiny xuống dòng, ô trống, PC mobile artwork46/scale1,3; bỏ phân trang60 tự thêm, giữ continuous scroll/mini team/UID/drag/preset/save. CSS qua generator extract-team-pc-geometry có hash guard, không sửa generated trực tiếp.

Phản hồi tiếp thanh PC: PcToolbar dùng markup/order native, Types multi-select OR, Sort and filter mobile chứa sort trên/type/evo dưới; click ngoài/Escape đóng, on/count/pills theo nguồn. Có Rank giữa Level/Rarity, missing rank0/clamp0–5. Kiểm cả hidden/pseudo: style display có thể ghi đè hidden, phải giữ popup/Evolve all0 ẩn thật. Chỉ Kanto nên Regions native ẩn, không thêm lựa chọn vùng giả. Native PC virtualized, clone hiện render toàn list; hiệu năng hàng nghìn con chưa kiểm. Vileplume20 còn lệch learnset Acid/Giga Drain, ghi riêng, không ép CSS che nội dung hoặc sync engine b05 ngoài phạm vi. Kết quả cuối xem báo cáo.

Hồi quy **25/25 browser**, rank **3/3 unit**; sau chốt click ngoài/icon **2/2 browser**, build cuối **18,94s đạt** (cảnh báo cũ). Đã xem ảnh có sprite/icon thật; geometry sáu viewport và mobile popup sai số<1px. Harness ảnh route trực tiếp public/assets do cold Vite treo request; không nhầm ảnh tải dở với sprite đã nghiệm thu. CSS cần generic pixel-button +base shiny-ico, không chỉ pc-filters; tránh scope pc-sticky trùng và width0 legacy trên pc-more. Không đổi save/schema/marker/NEW/milestone.

## Đợt trước: tiến hóa Kanto

**Phản hồi tiếp BUG-67–68:** inspect phủ vàng do generator chưa strip `:where(.px)` nên gold button static, pseudo tràn cả modal. Đã sửa generator/test paint bounds trước click1440/390. Không chữa bằng overflow/ẩn panel. Collection bỏ eligibility evolvesTo demo, dùng canEvolve native cho level/đá/inventory/family block; PC có triangle readiness. Evolve all theo native `#pc-evo-all`: đếm **cả đội/PC**, không theo filter/query; xác nhận rồi snapshot UID đủ level, đi hết chuỗi cấp và recap từ dạng đầu tới cuối; không stone/trade/cinematic từng con. CSS/confirm/recap native có generator riêng và ảnh/source trong followup-native.json.

**Auto/manual đã xác minh:** team tăng level qua EXP có proposal; PC nhận family EXP thụ động lên cấp nhưng evolve:null, phải inspect/Evolve all. Candy trong inspect **cả PC** đề xuất sau khi bar xong. Con đủ cấp từ save cũ không tự đổi lúc hydrate. Native fixture được chạy bằng audit-evolution-followup.mjs, không dựa cảm giác. Link Cable vẫn giấu/chặn; trade online chưa nối. Core **120/120**, browser rộng **11/11**, chốt followup **6/6** đạt; ảnh inspect/confirm/recap đã xem, build cuối đạt10,92s/cảnh báo cũ. Không đọc evolvesTo demo để tính eligibility nữa.

Đọc [EVOLUTION_2026_11_18_REVIEW.md](EVOLUTION_2026_11_18_REVIEW.md), **BUG-66**. Dùng lại cache663564f3c2; audit-evolution chạy runtime native local và lưu gates/HP/methods/UI/trade trong evidence. extract-evolution/styling có hash guard, chỉ source+target Kanto. Nối level/stone/manual/candy/battle queue và native createLinkFx.evolve hiện hữu; không tự thay species khi hydrate save cũ. Level commit tại reveal; stone commit/trừ item trước cinematic theo native. Giữ UID/shiny/EXP/OT/HP ratio/preset/Buddy/pendingTeam; register Dex target.

Gate trùng dùng family-slot deficit theo native, không cấm mọi shiny duplicate. familyRoot dùng cây native (có thể có root baby ngoài151 nội bộ, không mở Pokémon/vùng ngoài Kanto). Thêm ShinyGlint.star native độc lập cho CaptureFX adapter thiếu dependency; không đổi thân engine/moves hoặc bỏ pin b05. Evolution cinematic không chia thời lượng theo x3; Skip/reduced-motion theo helper gốc. Queue/request không persist, không reset marker/save/NEW.

**Yêu cầu Link Cable:** không hiện cable ở Bag/family arrow (hiện Trade), không cho dùng làm item evolution dù save cũ còn cable. Chỉ tiến hóa trade tại bộ nhận giao dịch thật; receivedTradeEvolution là hook domain, **UI/backend trao đổi người chơi chưa triển khai**. Không tạo nút trade giả hoặc biến NPC gift thành online trade. Link Cable để sau theo yêu cầu người dùng.

Core cuối **116/116 đạt**, hồi quy rộng **40/40 browser đạt**; sau bổ sung texture warming **6/6 evolution**, sau chốt PNG palette **2/2 mobile/stone-shiny đạt**. Artwork/PNG palette prewarm khi inspect, decode trước khi mở cinematic để không hiện nền trống lúc tải; GIF Gen5ani vẫn dùng để hiển thị. Build cuối đạt20,37s/cảnh báo chunk cinematic cũ; đã xem ảnh desktop natural và mobile. Còn SFX/no-op, News/evolution stats, keepDup/rank, vùng ngoài Kanto và độ chính xác timing queue khi xen field/trainer; không tự chuyển milestone/toàn game100%.

## Đợt trước: nút shiny trong inspect Pokédex

**Phản hồi tiếp BUG-65/mảng đen:** lượt so đầu chỉ kiểm element/icon, bỏ sót pseudo. Native `--r3o` bị thiếu làm ::after clip-path:none; palette outline cũng bị inspect chung ghi đè. Generator nay trích declaration polygon và rule palette native (giữ supports), scoped dc-shiny. Test mới so cả before/after gradient/mask/clip/inset/z-index với fixture CSS native1440/390, không đoán bỏ shadow toàn bộ. **3/3 cuối đạt**, build đạt14,62s/cảnh báo chunk cũ; ảnh/JSON và nguồn bổ sung trong Dex evidence. Không đổi save/NEW hoặc chạy core trùng; không tự coi kết quả3/3 trước đó là kiểm đủ mọi lớp.

Đọc mục sửa18/11 trong [DEX_CANDY_2026_11_17_REVIEW.md](DEX_CANDY_2026_11_17_REVIEW.md), **BUG-65**. Tailwind `outline` thêm khung ngoài vào class variant native; icon dùng shiny-ico thay shiny-mk nên thiếu opacity/filter/size; inspect adapter chung gán color#fff. Đổi icon đúng native, generator extract-dex-candy thêm outline:revert riêng dc-shiny (giữ UA keyboard focus) và color:var(--text). Không sửa generated CSS trực tiếp, không bỏ outline toàn app hoặc đổi shiny/save/NEW.

Dùng lại cache663564f3c2 so CSS/markup nút, không tải live/sync engine/chapter. **3/3 browser đạt**, gồm computed style bật/tắt so fixture native1440/390, keyboard Tab thật và preview/mine/X/shiny filter; build đạt/cảnh báo chunk lớn cũ. Đã xem ảnh nút. Evidence shiny-button-source/states/PNG ở thư mục Dex; không coi toàn inspect đã hoàn tất. Core không chạy trùng cho sửa presentation. Giữ milestone/save và các giới hạn field bên dưới.

## Đợt trước: field FX, thu Pokémon và kết thúc encounter

**Phản hồi sửa tiếp BUG-63–64:** CaptureFX.play pin b05 **đã chạy squash/runOff khi bắt thất bại**; field không reset opacity/gọi va lần hai nếu captureRoll thất bại cùng enemy UID. Flee độc lập vẫn dùng va. CSS native `.ally:before/.enemy:before` tạo bóng thừa trên markup clone: field-fx.css bỏ pseudo của battle-mon, chỉ giữ cb-shadow-pixel; adapter fade bóng cùng absorption và cleanup khi actor mới xuất hiện. Xem mục sửa tiếp trong báo cáo và followup-source.json. Test mới đếm sprint thực tế, kiểm opacity/pseudo/bóng phục hồi thay vì chỉ tên stage. **19/19 browser cuối đạt**, build TypeScript/Vite đạt; đã xem ảnh recall x3. Chỉ sửa adapter/CSS nên không chạy lại core trùng. Không sửa engine pin/save.

Đọc [FIELD_FX_2026_11_18_REVIEW.md](FIELD_FX_2026_11_18_REVIEW.md). Dùng lại cache **663564f3c2**; `extract-field-fx.mjs` có hash guard trích standalone visual helper Ma/va/C/ee/ie/Oa/Vn, wild pop và CSS. Evidence/source.json chứa helper/case/reward nguyên bản; native-timing.json đo helper trong DOM kiểm soát, không phải walkthrough live. **Moves/BattleFX/CaptureFX vẫn pin b05c8cc201**, không bypass guard hoặc sync chapter mới.

Runtime có field operation/key/epoch/watchdog30s cố định; renderer ACK xong mới chuyển node/actor. Có entry transition→pop→send, failed capture→flee, caught/duplicate/wild victory→recall về rail→hero→queue, ally KO/trainer replacement recall actor cũ trước send con mới. New-catch Continue gate giữ nguyên. fieldEffectsReady chỉ bật khi vào gameplay, không chạy FX lúc title hydrate; request/timer field không persist. Không reset save/marker/NEW, không đổi damage/catch/EXP amount.

Không chia mọi duration cho pace: x3=2,5; wild reveal360ms, EXP grow260ms, duplicate360/240ms và PC label1100ms cố định. Freeze pace theo request/popup; preload/decode bóng/trainer/sprite; completed capture giữ particle tail và không cancel flee vừa bắt đầu. Đổi speed/mở collection không restart FX, encounter mới hủy callback/layer/body XP cũ. Adapter animation phải giữ Animation API/lazy finished; không restore cả style vì BattleSprite crop/visibility có owner riêng.

Core cuối **110/110 đạt**, browser cuối **35/35 đạt** (field18/cadence6/trainer6/route-victory5), build TypeScript/Vite đạt (cảnh báo chunk lớn cũ; chi tiết wrapper PowerShell trong báo cáo). **BUG-61–62**. Đã xem ảnh recall x3. Còn background đổi trước midpoint Vn, whiteout legacy, EXP bar qua level, SFX và cinematic/nhánh encounter đặc biệt; không tuyên bố toàn gameplay100%, không tự chuyển milestone.

## Đợt trước: menu và Activities

Đọc [NAVIGATION_2026_11_18_REVIEW.md](NAVIGATION_2026_11_18_REVIEW.md). Dùng lại nguồn/cache **663564f3c2** của đợt shell ngay trước, không tải lại live hoặc sync moves/chapter. Native đóng/hover/mở được đo bằng handler thật trích AST và sync Te/S trong closure; Title bootstrap chưa bind menu, nên không coi App.show đơn lẻ là test click native. Auditor reset con trỏ giữa viewport để không đo nhầm closed thành hover. Source/hash/markup/style ở `docs/navigation-2026-11-18-evidence`.

LeftSidebar dùng NavButton ic/l chung, padding12/gap12, icon32; submenu nav-grp-in indent18/viền2/gap4, 44px hoặc38px khi desktop cao≤820px. Activities/Social open sáng text; hover sáng+dịch2 riêng, không tự active đỏ; chevron border quay và inert khi đóng. Desktop nhớ nhóm bằng pc-nav-open native, không nằm trong game save. Bốn mục Activities native: Day Care/Game Corner/Raids/Underground; bỏ Battle Tower tự thêm, Black Market build nguồn đang ẩn. Lock/opacity theo nguồn, icon có sẵn trùng4/4 SHA. Gameplay activities/social và tooltip custom chưa được nối đầy đủ; mobile vẫn drawer adapter, không tuyên bố bottom sheet native đã hoàn tất.

Hồi quy rộng25/27, hai ca mới sai fixture đã sửa; navigation+shell **6/6**, navigation có compact1366×768 cuối **5/5 đạt**, ảnh icon loaded bổ sung1/1 đạt và đã xem. Collection/NEW/scroll/preset/drag và Progress giữ nguyên. Build cuối/giới hạn trong báo cáo; không đổi domain nên không chạy core trùng. **BUG-60**, giữ save/NEW/schema/marker và milestone. CSS generated qua extract-navigation.mjs/PostCSS có hash guard, adapter navigation.css riêng.

## Đợt trước: top bar và cấu trúc màn chính

Đọc [SHELL_2026_11_18_REVIEW.md](SHELL_2026_11_18_REVIEW.md). Live mới **663564f3c2**, app `c2b61ea28c`/CSS `fba7bd13f9`/English `f739a4353c`; nguồn/hash và geometry tám viewport trong `docs/shell-2026-11-18-evidence`. Chỉ tải bundle đổi hash phục vụ đối chiếu UI; **moves/FX vẫn pin b05c8cc201**, không nhập chapter/region mới. Cache mới riêng18/11, không ghi đè nguồn17/11.

Top bar dùng kiểu pixel native cho Save/Options và selector Support; Save40×40 ẩn nhãn, floppy/gear từ native, giữ local save. Support native phụ thuộc cấu hình, harness không có; chỉ kiểm CSS bằng fixture DOM tạm, không thêm nút thanh toán giả. `extract-shell.mjs` dùng PostCSS giữ nguyên mask shorthand/biến dither; CSSOM serialization từng làm rơi mask, đã sửa generator, không sửa generated CSS trực tiếp. Avatar dùng PNG still và crop upper portrait theo44/36; không thu cả người về44px.

Chapter card dùng button/side-chap-top/ac-bdg/ac-t/ac-car/gauge/foot, giữ hai nhánh click cũ. Card103px, badge container42px/art32px, gauge8px, caret/padding/gap native. Icon nav max32px. Found here box co nội dung thay height100%; panel ngoài giữ giới hạn scroll. Khung ngoài desktop/sân đã đo khớp ở cùng CSS viewport trước đợt này, không phóng toàn game. Không suy mức zoom ảnh bitmap hoặc dùng tài khoản Johto trong ảnh để đổi save.

Hồi quy rộng25/26 đạt, lỗi còn lại là shadow mask; sau sửa generator geometry/pixel/Save cuối **2/2 đạt**, gồm tám viewport; ảnh loaded desktop/mobile đã xem. Sau chốt avatar, **Progress6/6 đạt** (hai nhánh summary/Continue/locked/mobile/badge/migration fixture), build cuối đạt/cảnh báo chunk lớn cũ. Không sửa domain nên không chạy core trùng. **BUG-59**. Guide/Discord footer, modal Options/Support và mobile news/nav chưa hoàn thiện toàn bộ; không tuyên bố toàn màn/toàn game100%, không tự chuyển milestone. Giữ party/PC/preset/NEW/schema/marker.

## Đợt trước: Rare Candy, stat tracks, Dex và sort PC

Đọc [DEX_CANDY_2026_11_17_REVIEW.md](DEX_CANDY_2026_11_17_REVIEW.md). Live kiểm lại vẫn **1a16948eef**; cache app/CSS dùng lại, moves/FX pin b05c8cc201 giữ nguyên. Evidence/source/hash,151 loài Kanto, UI monDetail/openCard/statBars/statTotal và điều kiện legendary trong `docs/dex-candy-2026-11-17-evidence/reference.json`.

Inspect dùng `useInspectExperience`: model/item/save commit ngay một lần, displayed level chờ fill EXP vượt vòng; quartic/duration920ms một level và catch-up250ms như native. Sáu stat track đã đo cùng x/width1440/390/320; phần màu khác do stat/bonus shiny là đúng. Không thêm rank/Tastes giả.

Dex có X bằng i.dc-x-ic, Shiny version, kế thừa filter Shinies vào sprite/card và **không gắn fresh Shiny/NEW khi preview**; See my Pokémon+level mở đúng UID/variant. Where dữ liệu **phạm vi Kanto** từ renderer native scoped, giữ fallback/gift/trade/casino; row data-ch mở Progress preview riêng, không selectChapter/đổi encounter. Các row hoạt động không có data-ch chỉ giữ thông tin nguồn, không suy thêm gate/gameplay chưa nối. Legendary type/dex/League dùng tập điều kiện native đo được, chỉ thêm thông tin/xem lại, không triển khai zone runtime.

Replay chỉ cho144/145/146/150/151 đã bắt. File cinematic độc lập pin SHA **5abc47fba564…**, archive nén trong evidence/intro-source.json để đổi máy không lệ thuộc URL mutable. `cache-legend-intro.mjs` ưu tiên cache/archive và kiểm hash, không tải lặp; `extract-legend-intro.mjs` sinh module **visual lazy riêng trong ShadowRoot, không App/iframe/account/save**. GIF qua resolver Gen5ani, bg dùng local có sẵn. Adapter quản RAF/fetch/listener/animations và giữ contract Animation khi bọc finished/cancel; tap/Escape/done/watchdog40s đóng. Xem báo cáo cho kích thước chunk và warning nguồn fy.

Sort PC theo native, species tie-break cho name/number/rarity; Level/Stats/Recent có thể cách normal/shiny khi primary khác. Stats là base total×shiny làm tròn; Custom không tự reverse. Giữ UID/party/PC/preset/NEW/schema/reset marker.

Core **107/107 đạt**. Browser hồi quy rộng47/50 rồi sửa focus; **18/18 đạt** Buddy/EXP/tracks/Dex/sort/năm replay boot và Articuno natural. Shiny filter/Where sau chốt2/2 đạt; cinematic cuối **7/7 đạt** gồm năm natural completion không watchdog và đóng giữa chừng Articuno/Mewtwo. Adapter giữ Animation contract và chỉ đọc/wrap finished khi caller yêu cầu; không tạo rejected promise sớm lúc native Mewtwo cancel nội bộ. Shiny GIF HTTP200/decode/mine/X cuối1/1 đạt; ảnh loaded đã xem, giới hạn cold dev asset trong báo cáo. Build cuối đạt/cảnh báo chunk lớn, cinematic lazy khoảng1,34MB trước gzip. **BUG-56–58**. Không tự chuyển milestone hoặc coi toàn inspect/activities đã hoàn chỉnh.

## Đợt trước: font/màu toàn màn chính và nền dấu ? trước Center

Đọc [GAMEPLAY_APPEARANCE_2026_11_17.md](GAMEPLAY_APPEARANCE_2026_11_17.md). Người dùng xác nhận **toàn màn chính, left/right panel**, không phải Team/PC/Pokédex/starter. Cache native vẫn build1a16948eef của đợt trainer/route; không tải lại bundle, sync moves hoặc đổi chương. `docs/gameplay-appearance-2026-11-17-evidence/reference.json` lưu nguồn/hash,32 nhóm typography1440/390 và SCENES; `font-hashes.json` xác nhận4 font-face trùng native. Khác do gán font/cỡ/weight/màu/line-height, không thay file font hay đoán font-synthesis.

`gameplay-appearance-targets.mjs` ánh xạ topbar/profile/wallet/summary/menu/weather/rail/log/speed/HUD/right panel/news. `extract-gameplay-appearance.mjs` sinh CSS có guard,32 nhóm/2 viewport; specificity thắng legacy. Thêm hook span/class/id đúng nhãn trong TopBar/LeftSidebar/Arena; title portal giữ nguyên. Root shared được hồi quy collection, không thêm feature hoặc đổi luồng màn đó.

Nền quà bước5/16 từng đọc townScene sai từ snapshot: collector chỉ đổi type=item còn kind=heal, native resolver vẫn ưu tiên Center. Đã sửa collector cho lần trích sau và dùng correction `kantoTownScenes.json` (nguồn mới) cho đúng40-Jadielle/41-Argenta, outdoor. Bước6/17 heal giữ50-Center. Snapshot lịch sử townScene chưa sửa hàng loạt; không đọc nó làm chuẩn cho hai node. Không đổi thứ tự20 node, seed/checkpoint/save/marker/drop callback/reward.

Kiểm tra **105/105 core,51/51 browser** đạt:32 nhóm chữ không diff ở1440/390, hai city item→Center khi đổi tốc độ, arena/panels/mobile320/scroll collection/progress/trainer/route. Build cuối đạt/cảnh báo chunk lớn cũ. Lượt ảnh cuối2/2 typography đạt, chờ dither kết thúc và đã xem ảnh; runner/Chrome/Vite đã thu hồi. Không tuyên bố mọi pixel/toàn màn khác đã khớp100%. **BUG-54–55**. Không tự chuyển milestone; các giới hạn cinematic/SFX/inspect trước vẫn còn.

## Đợt trước: trainer rời sân, nhịp chiến thắng và thanh route

Đọc [TRAINER_ROUTE_2026_11_17_REVIEW.md](TRAINER_ROUTE_2026_11_17_REVIEW.md). `reference:check` vẫn build **1a16948eef**, dùng lại cache app `17255d8d2e`/CSS `32d3974492`; không sync moves/chapter. Audit có hash/closure helper/geometry1440/390/timing1/2/2,5 trong `docs/trainer-route-2026-11-17-evidence/reference.json`.

Arena không giữ hình activeTrainer suốt trận nữa. Sau tung đối thủ đầu: đợi250/pace rồi trainer rời380/pace; các lần thay Pokémon không hiện trainer. KO cuối tạo request stage **victory**: trainer trở lại520/pace → banner vào300ms/giữ900/pace/ra200ms → trainer rời380/pace → callback mới thu đồng đội/chuyển node. Reward vẫn một lần, key/cancel/watchdog20s chặn lặp; đổi speed không restart chặng. Bỏ banner thắng Gym trùng cũ; **badge cinematic/SFX/recall đầy đủ chưa hoàn thiện**, giữ giới hạn trong báo cáo.

`BattleTimeline.tsx` dùng node/link/cursor native, không dùng ngoặc `[ ]`: trainer12, cỏ18, Center/Gym22, link16×4, cursor14 hoặc frame30. Native rail26px căn giữa hàng28px; gap xuống sân9px. Zone110/count36, font Jersey10 (zone500/count600), mask/padding đúng nguồn. Generator `extract-trainer-route-styles.mjs` sinh CSS có guard; adapter loại font Jersey15/line-height/spacing kế thừa cũ. Chỉ scroll rail, giữ document/collection. Không đổi save/marker/party/chapter.

Kiểm tra **104/104 core**; browser rộng38/40, sửa font rồi5/5 route/victory; sau chốt margin hàng, **2/2 geometry cuối đạt**. Cadence6/6 và victory có kiểm hold3/3 đạt sau sửa font/trước chỉnh margin cuối. Build cuối đạt/cảnh báo chunk cũ, ảnh native/local rail và local victory đã xem. Runner/Chrome/Vite kiểm tra đã dừng. **BUG-51–53**. Không tự chuyển milestone hoặc coi cả cinematic Gym đã xong.

## Đợt trước: Title, idle, badge, duplicate EXP và PC ra đội

Đọc [UI_RUNTIME_2026_11_17_REVIEW.md](UI_RUNTIME_2026_11_17_REVIEW.md). Người dùng xác nhận giao diện ban đầu là **New game/Continue**. Live đổi build **1a16948eef**, app `17255d8d2e`/CSS `32d3974492`/English `0a73092722`; full URL/hash và audit ở `docs/ui-runtime-2026-11-17-evidence`. Chỉ lấy section được giao, **moves/FX vẫn pin b05c8cc201**, không coi chương/toàn UI đã cập nhật.

Title căn native1440/390, font/mask/bóng/nút/provider/legal và entry/fade; pool143 Unova với286 PNG thường/shiny local/bounds, không mở vùng gameplay. `sync-title-icons.mjs` sở hữu titlePresentation; generator ui-polish cũ không còn ghi đè pool. Visual helper Title được trích có guard và adapter quản timer/animation/DOM; không nhúng App gốc. Team/mini/rail/Arena dùng idle image2,4s, stagger sáu slot và KO/reduced guard. Badge entry/hop native, count đổi giữ DOM; điều kiện NEW giữ nguyên.

Duplicate cả family chạm cap **có thể nhận0EXP hợp lệ**; nay hiện native max-level notice, không popup +0 hoặc bịa EXP. English text evidence riêng. PC dùng pointer drag6px/touch-hold260ms, swipe8px hủy hold và mini target; click vẫn inspect, không thêm nút chuyển đội. Native **đội chọn khác đội trên đường**: `pendingTeam` UID lưu tùy chọn, `selectedRoster` cho collection/preset; party thật tiếp tục battle/EXP tới Center thường/whiteout hoặc chọn chương mới rồi mới áp dụng. Capture/gift không tạo actor thứ7; save cũ không có field vẫn đọc được. Không reset save/marker. Mouse capture giữ focus nguồn để inspect đóng trả đúng ô.

Kiểm tra core **104/104**; lượt rộng browser **59/65** rồi sửa fixture/assertion cũ theo native, ba collection/onboarding **3/3** đạt. Phát hiện/sửa thêm focus nguồn, lượt cuối Buddy+UI runtime **10/10 đạt** gồm desktop/mobile, real mouse/CDP touch/mini/swipe/reload/Center/idle/badge; cadence **6/6** đạt x1/x2/x3. Build cuối đạt (cảnh báo chunk lớn cũ); production localhost preview cuối giữ party/backup, cấp36 mẫu/24 shiny và không trùng khi reload. Ảnh native/local title cuối đã xem. Runner/Chrome/Vite/preview của lượt kiểm tra đã thu hồi. **BUG-46–50**. Giới hạn inspect/gift/Tastes/SFX/keep duplicates/preset trống vẫn còn; không đổi milestone. F5 rồi Continue để xem; kéo PC vào đội sẽ ra sân tại **Center tiếp theo**.

## Đợt trước: thẻ tiến trình, badge màu và Center khi cả đội gục

Đọc [PROGRESS_HEAL_REVIEW.md](PROGRESS_HEAL_REVIEW.md). Live kiểm tra07:13UTC16/11 vẫn build `b05c8cc201`, app/CSS hash cũ; dùng cache, không tải bundle mới. Native onclick summary có hai nhánh: đang ở màn khác→sân đang chơi; đang ở sân→Progress của chương hiện tại. `LeftSidebar` đã sửa theo activeView, không reload/selectChapter; Enter/Space chung handler và aria-label tùy hành động.

`chapterIcon` dùng tám badge màu crop từ frlg-n.png, SVG nhúng tile16px sinh bởi `extract-kanto-badge-icons.mjs`, manifest/hash ở `docs/progress-heal-evidence/badge-assets.json`. Summary32px như native zoom2. Không xóa PNG cũ; không tự tô màu Boulder vốn xám. Progress/timeline/trainer dùng cùng resolver; trạng thái off/sil chưa nhận vẫn giữ riêng.

Cả đội gục đã chuyển nodeType=center nhưng Arena còn đọc scene theo currentStep tuyến cũ. Nay center chọn đúng nền50-centre-pokemon-v2 và header Center; HealFX thất bại dùng tên Center chung thay vì ghép badge thành địa danh. Giữ heal request/callback/timing, route cursor về đầu sau heal, không reset save/marker hoặc đổi schema. Native defeat renderer/resolver/handler và hai nhánh click ở `docs/progress-heal-evidence/reference.json`; harness có bridge Adventure tab→native App.show do bỏ qua title bootstrap, không giả là full live session.

Kiểm tra **100/100 core**, build cuối đạt/cảnh báo chunk cũ. Browser arena/progress lượt rộng17/18 (assertion ép Boulder phải có màu sai), sửa assertion theo native rồi badge1/1 đạt. Sau chốt badge32px/tên Center và ảnh, **4/4 cuối đạt**: normal heal, defeat heal, hai nhánh summary, tám tile/cascade. Có một lượt chụp ảnh dùng waitFor strict locator bị lỗi vì hai canvas transition; đổi sang kiểm count0 trước chụp, không sửa product để né test. Không cộng lượt trùng; các ca rộng còn lại thuộc trước chỉnh renderer nhỏ cuối. Đã xem ảnh cuối Cascade xanh và Center. Runner/Vite/Chrome kiểm tra đã dừng. **BUG-43–45**; không tự đổi milestone.

## Đợt trước: mũi tên chiêu inspect bị lặp

Đã bỏ ký tự `›` viết trực tiếp ở `InspectPokemonCard.tsx`, vì CSS native `.dc-move.tap>span:first-child:after` đã sinh đúng một mũi tên. Không đổi CSS sinh, save hoặc runtime. Browser inspect có sẵn **1/1 đạt**, xác nhận label không còn dấu trong text/pseudo còn đúng dấu native và Moves vẫn mở/đóng; build đạt (cảnh báo chunk cũ). Không chạy lại core/toàn browser cho thay đổi JSX một ký tự. Nguồn/chi tiết ở [INSPECT_GIFTS_NATIVE_REVIEW.md](INSPECT_GIFTS_NATIVE_REVIEW.md), ghi **BUG-42**. Runner/Vite/Chrome kiểm tra đã dừng; không đổi milestone.

## Đợt trước: hiển thị shiny trong Team/PC

Theo ảnh người dùng, đã audit cùng snapshot/hash native và sửa **PC thiếu icon shiny trước Lv.**, Team/mini dùng ký tự ✦ sai hình. Nay dùng đúng `i.shiny-mk` với SVG pixel16px native, Team/mini đặt sau tên; `.pc-cell .lvl` giữ flex/align/gap2px. Mobile mini ẩn tên/icon theo native. Generator `extract-team-pc-styles.mjs` trích CSS, không sửa file sinh bằng tay. Sprite PNG shiny/resolver và tierGlow của loài giữ nguyên; không thêm aura, không phục hồi NEW từng ô, không sửa save/marker04 hoặc shiny rate.

Chi tiết/bằng chứng ở [TEAM_PC_PARITY_REVIEW.md](TEAM_PC_PARITY_REVIEW.md), `docs/team-pc-evidence/reference.json` có shinyMarkup/helpers/computed và ảnh native/local. Audit phải đặt `mon.shiny=true`; tham số boolean thứ ba của native `makeMon` không bật shiny. Chỉ dùng cache cùng app/CSS hash, không tải lại bundle/live. Browser **12/12 đạt** (team-pc-parity6, Buddy5, rarity save1); sau đổi thêm icon nút Shinies chạy lại **2/2 shiny desktop/mobile đạt**, build cuối đạt/cảnh báo chunk cũ. Một lượt đầu chờ tải PNG5s không đủ; poll ảnh nay30s, không sửa product để né ca kiểm tra. Đã xem ảnh native và local desktop/mobile. Không đổi domain/runtime nên không chạy lại core. Runner/Vite/Chrome do bài kiểm tra tạo đã dừng. Ghi **BUG-41**; phần thiếu inspect/gift/tiến hóa/Tastes/SFX vẫn giữ.

## Đợt trước: thêm24 mẫu shiny vào local save

Theo yêu cầu mới, `rarityTestSave.ts` nâng marker/backup lên **04**, giữ12 mẫu thường và thêm24 shiny Lv20 qua factory hiện có. Save đã nhận bộ03 chỉ thêm24; UID thường01 giữ nguyên, shiny prefix riêng04, không đè/chuyển đổi Pokémon cũ. Giữ party/preset/tiến trình/schema/reset marker và backup/marker01–03. Tự cấp khi F5 đúng DEV/localhost rồi Continue; không sửa được profile thật từ workspace. Không đổi shiny rate/gameplay hoặc mở vùng. Danh sách và cách dùng ở [RARITY_TEST_SAVE.md](RARITY_TEST_SAVE.md); hướng dẫn marker03 bên dưới là lịch sử.

Core fixture **4/4 đạt** gồm nâng bộ12→36, shiny đúng24/fullHP/level20, backup nguyên chuỗi và chống lặp. Browser fixture **1/1 đạt**: reload không query, Continue,24 shiny trong PC, giữ party/checkpoint và không cấp trùng. Build đạt (cảnh báo chunk cũ); production localhost preview đạt36 mẫu/24 shiny/backup/party/reload không lặp, bằng chứng `docs/team-pc-evidence/preview-grant.json` đã cập nhật. Runner/Vite/Chrome do các bài kiểm tra tạo đã dừng. Chỉ sửa fixture/test/docs; không chạy lại toàn bộ combat/UI vì không đổi runtime hoặc renderer. Không cần bug ID mới vì đây là yêu cầu thêm dữ liệu test.

## Đợt trước: bóng pixel, EXP PC, bộ mẫu và mini team

Đọc [TEAM_PC_PARITY_REVIEW.md](TEAM_PC_PARITY_REVIEW.md). Live kiểm tra lại06:38UTC16/11 vẫn build `b05c8cc201`, app `c0081498f2`/CSS `3e06fa8ed6`; tái sử dụng cache. **Bóng lần trước chưa đủ:** thiếu mask-composite/mask-position khiến caro thành đặc. Generator `extract-team-pc-styles.mjs` lấy đầy đủ mask/hover cho menu/filter, PC EXP native sát mép5px/3px, và CSS mini team. Đã xem crop native/local và ảnh mobile cuối.

Đã có mini team sáu slot khi cuộn qua ngưỡng native, top/width theo header/content, filter bám dưới, inspect/kéo thả và ẩn/inert/cleanup khi rời màn. Desktop sprite fitScale96, mobile tileScale24/34. Chưa đối chiếu từng frame idle.

**PC thường không nhận battle EXP.** Native vẫn cho Buddy trong PC thưởng theo mốc K.O. và family EXP khi bắt/quà trùng; giữ hai ngoại lệ này. Đã nối cap tiến trình Kanto vào reward/capture/gift/candy và Team/PC/inspect:20/24/30/38/46/54/62/70/75/83/88/93/95/100, dựa completedChapters/badge cao nhất, không phụ thuộc replay. Không hạ cấp hoặc ghi lại EXP cũ khi load. Native cap tiến trình giữ EXP dư tối đa next-1, Lv100 về0. Bảng candyXp lấy mẫu dưới cap20 bị0 từ Lv20; thưởng nay dùng round(levelXp×3) và kiểm cap riêng. `extract-kanto-level-caps.mjs` sinh bảng có guard từ bằng chứng native.

**Bộ test03 tự chạy khi reload save đã chọn starter trên DEV hoặc localhost/127.0.0.1/::1, cả production preview local; không cần query.** Có backup03 nguyên chuỗi, giữ marker/backup01/02 và UID01; bộ8 chỉ thêm4, bộ12 không trùng. Không đổi schema/reset marker. Người dùng cần F5 đúng origin rồi Continue; workspace không truy cập được profile thật. Có12 mẫu/4tier native, không bịa Unique Kanto. Chi tiết [RARITY_TEST_SAVE.md](RARITY_TEST_SAVE.md), ghi chú query-only phía dưới đã cũ.

Kiểm tra cuối **99/99 core, 35/35 browser**, production preview grant đạt, build đạt (cảnh báo chunk>500kB cũ). Browser gồm collection/scroll/Buddy/inspect/gift/notification/shadow/mini/EXP cap/save. `tests/buddy.spec.ts` chờ domcontentloaded và timeout60s để tránh tải asset làm fail navigation; hai test badge seed marker fixture để không bị bộ mẫu vừa cấp làm tăng Dex ngoài ca kiểm tra. Runner/Vite/Chrome do bài test tạo đã dừng. Bug mới **BUG-37–40**. Không tự chuyển milestone; giới hạn inspect/gift/Tastes/SFX trước vẫn còn.

## Đợt trước: bộ Pokémon test độ hiếm

Yêu cầu thêm2–3 Pokémon mỗi độ hiếm vào local save. Đã nâng `rarityTestSave.ts` lên **12 mẫu Lv20, 3 con mỗi Common/Uncommon/Rare/Legendary**; Kanto không có Unique, không gán tier giả hoặc mở vùng khác. Người dùng phải mở `?rarity-test=1` trên đúng origin/path đang chơi rồi Continue; không truy cập trực tiếp localStorage profile của họ từ workspace. Giữ party/preset/checkpoint/HP/tiền và save schema/reset marker. Bộ02 có backup riêng, giữ UID bộ01 để save đã nhận8 mẫu chỉ thêm4 con; marker/backup cũ không đụng tới. Xem [RARITY_TEST_SAVE.md](RARITY_TEST_SAVE.md). Core **3/3**, browser **1/1** và build cuối đạt (cảnh báo chunk cũ). Runner/Vite/Chrome do bài test tạo đã dừng.

## Đợt trước: Codex dừng, badge, bóng và font thẻ Pokémon

**Người dùng đã xác nhận “dừng” là Codex ngừng làm việc, chưa phải game bị treo.** Không điều tra/sửa một game freeze giả định hoặc đổi runtime chiến đấu vì câu hỏi cũ. Chưa có log để kết luận nguyên nhân phiên Codex dừng.

Đọc [NOTIFICATION_INSPECT_PARITY.md](NOTIFICATION_INSPECT_PARITY.md). Native v0.5.02/build `b05c8cc201` được kiểm tra live lại, app/CSS vẫn cùng hash. Audit runtime xác nhận **Dex báo loài mới; Team/PC chỉ báo shiny mới không có OT, dù ở đội hay PC**. Đã sửa sidebar, giữ reviewed-ID/schema/save hiện tại và hành vi bấm mở là xóa badge; không khôi phục NEW từng thẻ Dex.

Đã sửa tab chuyển trạng thái/bóng không nội suy theo CSS pixel native, lấy thêm mặt nút khi hover cho cả Team/PC và Dex; modal overlay blur3px/bóng20/60/viền3px; font Jersey10/Jersey15, facts/pips và nhãn New/Shiny của capture. CSS preview cũ đã bỏ, generator inspect dùng chung cho owned/Dex/capture. `extract-ui-polish-styles.mjs` nay cần thêm `docs/notification-inspect-evidence/reference.json` để tái tạo hover; audit riêng là `scripts/audit-notification-inspect.mjs`.

`PokemonStatBars.tsx` dùng chung: phần sọc trắng trong mẫu là **shiny +10%**, không phải HP đang trừ; Dex base stats đã bỏ thanh đơn màu chia180, dùng gradient/base160/vạch40 và không có bonus shiny. Rank/Tastes chưa nối đầy đủ. Keep duplicates/tiến hóa/hold candy/SFX của đợt trước vẫn chưa hoàn chỉnh; không coi tất cả inspect đã xong. **PC native không giới hạn**; không thêm cap dựa ghi chú cũ.

Kiểm tra cuối **30/30 browser đạt** (collections/Buddy/strict gift/parity mới), build cuối đạt; cảnh báo chunk>500kB còn từ trước. Đã xem ảnh capture native/local; native offline thiếu artwork nên không tuyên bố so từng frame GIF. Core/runtime không đổi, không chạy lại core vì đợt này chỉ sửa renderer/badge. Runner/Vite/Chrome do lượt kiểm tra tạo đã dừng. Bug mới **BUG-34–36**; không reset save/marker hoặc đổi milestone.

## Đợt trước: inspect/gift theo native, cấm tự sáng tạo

**Đọc [INSPECT_GIFTS_NATIVE_REVIEW.md](INSPECT_GIFTS_NATIVE_REVIEW.md) trước báo cáo Buddy cũ.** Người dùng yêu cầu bỏ UI/hành vi/điều kiện không có trong bản gốc; quy tắc đã thêm ở `AGENTS.md` và áp dụng các đợt sau. Không đặt nút/luồng giả để lấp tính năng chưa nối.

Build live đã kiểm tra lại bằng `npm run reference:check`: v0.5.02 `b05c8cc201`, trùng app `c0081498f2`/CSS `3e06fa8ed6` trong cache. Đã sửa Stats gradient/segmented/shiny theo base160, History đủ nguồn/địa điểm/OT/Wins, Family tĩnh/nhánh/icon đá; bỏ điều hướng họ, learned moves inline và nút chuyển đội trong inspect. Moves mở drawer native riêng, dữ liệu1977 hàng/151 loài từ runtime native. Team/PC vẫn kéo thả/preset; test đã đổi sang thao tác thật này.

Quà bỏ modal “Choose your gift” tự dựng. `adventureGiftEffects.ts` bọc visual `LinkFx`/`ItemFX.choose` được trích có guard/hash, một/nhiều Pokémon hoặc hóa thạch trong Arena; chọn rồi xác nhận, xong FX mới nhận. Reduced-motion dùng nhánh gift native. Adapter sở hữu timer/RAF/root/listener, hủy khi đổi node; pace hóa thạch chốt đầu FX, LinkFx giữ timing native. CSS keyframe có prefix riêng, không đè battle. Gift shiny/metadata/card dùng dữ liệu thật; fossil kiểm tra số lượng trước commit. Định nghĩa điều kiện gift/find/trade/static14 Kanto đã so thẳng với build này.

HP_BOOST1,1 đã vào công thức thật: Gyarados shiny100=907HP. Party/PC khớp công thức cũ được nâng maxHP, giữ nguyên HP hiện tại/UID/EXP, gục vẫn0; checkpoint đối thủ giữ snapshot tới hết encounter. Save key/version/marker không đổi, không reset.

Kiểm tra core **94/94**; browser **29/29** collections/Buddy/gifts, sau cô lập keyframes **23/23** gồm arena, capture/heal, cadence×1/×2/×3, trận Misty thật và strict parity. Lượt rà hình cuối sửa vị trí nút LinkFx theo CSS native, bỏ lớp dim dư ở Family và lấy nguyên title/footer/Buddy tooltip từ I18n; chạy lại **10/10 Buddy/strict parity** đạt, đã xem ảnh cuối. Các lượt có test trùng, không cộng thành62 ca độc lập. Build cuối đạt, còn cảnh báo chunk>500kB; runner/Vite/Chrome do lượt kiểm tra tạo đã dừng. Save/marker không reset.

**Còn thiếu thật:** Keep duplicates/giới hạn PC và retention nhánh họ, tiến hóa/item/FX, giữ candy liên tục, Tastes/SFX; không được coi inspect/toàn game100%. Chi tiết/giới hạn và cách tái tạo ở báo cáo mới. Không quay về UI tự thêm trong báo cáo lịch sử.

## Đợt trước: Buddy và inspect

Đã nối **Buddy UID riêng**, EXP chiến đấu×1,3, mốc K.O. theo họ gốc/ramp Lv20, thưởng riêng kể cả Buddy trong PC, chọn/bỏ/reset counter và save tương thích. Starter mới tự là Buddy; save cũ không tự chọn hoặc reset. Owned inspect dùng `InspectPokemonCard.tsx`: Love Ball, GIF Gen5ani, facts/move, EXP/candy thật, stats, Family/nhánh Eevee, History; marker Team/PC chỉ đúng Buddy. Không đưa tính năng đánh dấu yêu thích vào.

Đọc [BUDDY_INSPECT_REVIEW.md](BUDDY_INSPECT_REVIEW.md) trước khi sửa. Luật ở `buddy.ts`/`buddyReference.json`, reward commit vẫn một lần, không nhân family/candy XP. CSS sinh bởi `extract-inspect-styles.mjs`; adapter `inspect.css`, tách khỏi class capture/Dex preview. Không bỏ `position:relative` trên action button: pseudo frame có thể phủ toàn thẻ; xem BUG-29. Khung local/native cùng460/348/278px tại1440/390/320.

Kiểm tra cuối: **91/91 core**, **22/22 browser Buddy/collections**, build đạt (cảnh báo chunk cũ). **17/17 arena/cadence** đạt trước chỉnh CSS artwork cuối; walkthrough Chương1×1/×2/×3 và onboarding đạt ở lượt trước chỉnh nhỏ HP chưa lên cấp/CSS cuối. Xem báo cáo để biết thứ tự/phạm vi; không gộp thành một lần43/43. Ảnh cuối đã xem, runner/Chrome đã dừng. Save/marker không đổi.

Ghi chú HP825/chưa migrate và nguồn chỉ cache thuộc đợt cũ, đã được thay thế bởi đợt inspect/gift phía trên. Tastes/tiến hóa/hold candy/SFX vẫn chưa hoàn chỉnh; không dùng ghi chú lịch sử để phục hồi thao tác tự thêm.

## Các đợt trước và việc còn lại

Sổ lỗi tập trung: [BUGS_VA_CACH_KHAC_PHUC.md](BUGS_VA_CACH_KHAC_PHUC.md) ghi60 bug/sai lệch đã gặp, nguyên nhân, cách khắc phục, ca kiểm tra và giới hạn. Khi sửa bug mới, cập nhật mục tương ứng hoặc thêm ID; không đưa tính năng mới vào sổ. Đợt tạo sổ ban đầu chỉ sửa tài liệu; các mục bổ sung có kiểm tra và nguồn riêng.

Đợt sửa trước: **Pokédex tự nhảy lên khi cuộn, kiểm tra/sửa cả Team/PC**. Nguyên nhân là effect sang node của Arena đang mounted gọi `scrollIntoView`, cuộn luôn document dù đang ẩn. Đã đổi sang `rail.scrollTo` chỉ căn ngang timeline; giữ runtime/FX và vị trí đọc của cả hai collection. Xem [COLLECTION_SCROLL_FIX.md](COLLECTION_SCROLL_FIX.md). Không thêm cơ chế pause Arena hay reset save để chữa lỗi cuộn.

Kiểm tra sửa scroll: **10/10 browser đạt**, gồm cả hai collection ở desktop/mobile, timeline vẫn căn node cuối, capture không restart khi chuyển màn, filter/menu/mobile; build đạt với cảnh báo chunk cũ. Không đổi domain/store nên không chạy lại core. Runner/Chrome đã dừng.

Yêu cầu gần nhất: **căn lại phân bổ kích thước theo game gốc và bỏ NEW trên từng ô Pokédex**. Đã đo native v0.5.02 ở10 viewport, sửa mốc mobile640px, sidebar tablet, panel phải xuống dưới khi<1100px, sân mobile1:1, padding/tile PC/Dex và compact filter. Arena khớp vị trí/kích thước ở8 viewport390–1920px; giữ geometry khi mở collection. `markCollectionVisited('pokedex')` đánh dấu tất cả đã đọc và lưu ngay; chỉ còn badge ở menu, không có NEW ở ô hoặc header vùng. Xem [LAYOUT_PARITY_REVIEW.md](LAYOUT_PARITY_REVIEW.md) và các giới hạn toolbar/header còn lại; không coi toàn game100%. Không tự chuyển R05 hoặc đổi save.

Đợt trước: màn chờ có walk/hop/capture/respawn, pool93 loài Sinnoh có cả icon regular/shiny local (Unova chưa có box icon); type badge18 màu/contrast native; stylesheet v0.5.02, frame pixel sidebar/filter, font/tint/scanline/viền Dex và silhouette. Xem [UI_POLISH_REVIEW.md](UI_POLISH_REVIEW.md). Ghi chú NEW nhỏ trong báo cáo đó đã được yêu cầu mới thay thế: **không khôi phục NEW từng thẻ**.

Kiểm tra lượt căn kích thước: **83/83 core**, **37/37 browser**, build đạt (cảnh báo chunk lớn cũ). `docs/layout-evidence/checked-diff.json` rỗng; audit thô còn khác cấu trúc DOM/toolbar/tổng chiều dài trang, xem giới hạn trong báo cáo. Tái tạo native: `node scripts/measure-layout-reference.mjs`; xác minh: runner với `tests/layout-parity.spec.ts`. Adapter cuối `src/styles/layout-parity.css`; không dùng báo cáo style cũ thay cho đo hình học. Server/Chrome thử đã dừng.

Luồng mở game của đợt trước: mỗi lần mở/reload đều có title: save cũ Continue, save mới New game→Oak→starter. Title hydrate bằng `loadGame({deferEncounter:true})`, chưa khởi tạo encounter/FX/watchdog, chưa chạy combat/autosave; Continue mới restore checkpoint và vào runtime. Có hai nút Google/Discord và panel nói rõ bản local chưa nối OAuth/cloud backend, không giả đăng nhập thành công. Xem [ONBOARDING_PARITY.md](ONBOARDING_PARITY.md). Không reset save/marker.

Đợt trước: **thêm Pokémon nhiều độ hiếm vào save để test**. Công cụ dev opt-in `?rarity-test=1` backup save hiện có rồi thêm8 Pokémon Lv20 vào PC, không lặp khi reload; vẫn phải bấm Continue để vào Team/PC. Vì save nằm trong trình duyệt người dùng, chỉ áp dụng khi họ mở URL trên đúng origin đang chơi. Chi tiết [RARITY_TEST_SAVE.md](RARITY_TEST_SAVE.md).

Đợt ngay trước: **cập nhật nền theo độ hiếm**. Đã thêm native tierGlow cho PC/Pokédex, đồng bộ nhãn/sort với tierIndex151 loài. Xem [RARITY_BACKGROUNDS.md](RARITY_BACKGROUNDS.md): manifest vẫn BUILD b05c8cc201, chỉ trích phần UI cần thiết từ cache; chưa tự làm R05.

Đợt trước đã nối 14 chương Kanto và onboarding, cùng tài liệu [HOC_LAM_GAME_TU_DAU.md](HOC_LAM_GAME_TU_DAU.md). Đọc [R04.2](R04_2_KANTO_RUNTIME.md) và [onboarding](ONBOARDING_PARITY.md) khi sửa các phần này. Changelog v0.5.02 vẫn chỉ áp các phần được ghi ở [V0_5_02_UPDATE.md](V0_5_02_UPDATE.md), không coi mọi vùng/hệ thống mới đã có.

- Nếu người dùng ưu tiên UI/FX: rà phần còn lại của R03.1 — chi tiết phụ cinematic Gym, SFX và sai khác mobile đã ghi; chưa nghiệm thu toàn bộ.
- R04.2 đã có generator theo seed, source node và selector chung. Chương1 giữ 20 node để tương thích; bốn hoạt động special chưa có adapter bị khóa. Còn NPC ngẫu nhiên, forecast/đổi weather tự động, roamer và video từng phòng League chưa nghiệm thu.
- Cơ chế riêng chiêu trạng thái, tiến hóa, Shop và hoạt động phụ còn theo roadmap. Vùng mới/raid/trade của live mới chưa được coi là đã clone.

## Phiên bản theo từng phần

| Phần | Nguồn đang áp dụng | Bằng chứng |
|---|---|---|
| Catalog/Canvas Moves/FX | v0.5.02, BUILD `b05c8cc201`, app `c0081498f2` | `src/data/liveMoveUpdate.json`, [LIVE_MOVE_UPDATE.md](LIVE_MOVE_UPDATE.md) |
| Learnset/selector/drawer Kanto151 | BUILD `663564f3c2`, app `c2b61ea28c` | `src/data/kantoLearnsetsReference.json`, [đối chiếu19/11](KANTO_LEARNSETS_2026_11_19_REVIEW.md) |
| Baseline UI, trainer, cadence, chapter catalog | v0.4.103, BUILD `5598c5890a`, app `c0c995f8f9` | [reference-version.md](reference-version.md), các báo cáo R03/R04 |
| Kanto runtime/pool/Gym/League | v0.4.103, BUILD `5598c5890a` | `kantoRuntimeReference.json`, [R04.2](R04_2_KANTO_RUNTIME.md) |
| Onboarding/layout title/Oak/starter | v0.5.02, BUILD `b05c8cc201`, CSS `3e06fa8ed6` | [ONBOARDING_PARITY.md](ONBOARDING_PARITY.md) |
| Nền PC/Dex và tier display/sort | v0.5.02, BUILD `b05c8cc201`, CSS `3e06fa8ed6` | [RARITY_BACKGROUNDS.md](RARITY_BACKGROUNDS.md) |
| Title animation, type18, collection typography/surface, sidebar/filter frame | v0.5.02, BUILD `b05c8cc201`, app/CSS pin như trên | [UI_POLISH_REVIEW.md](UI_POLISH_REVIEW.md), `docs/ui-polish-evidence/reference.json` |

Live có thể đổi sau ngày trên. `npm run reference:check` chỉ so build **moves/FX**, không đánh dấu toàn game đồng bộ. Đối chiếu live bằng profile thử riêng, không dùng tài khoản/save người dùng.

## Mở đúng phần

| Tác vụ | Code bắt đầu | Tài liệu |
|---|---|---|
| Nhịp đánh, speed, HP, KO | `src/game/domain/presentationTiming.ts`, `src/game/systems/battle.ts`, `src/game/presentation/useArenaEffects.ts` | [BATTLE_CADENCE_REVIEW.md](BATTLE_CADENCE_REVIEW.md) |
| Chiêu/FX mới | `src/data/liveMoveUpdate.json`, `scripts/check-live-update.mjs`, `scripts/sync-live-moves.mjs` | [LIVE_MOVE_UPDATE.md](LIVE_MOVE_UPDATE.md) |
| Trainer, rail, sprite/bóng | `src/components/TrainerPresentation.tsx`, `PanelSprite.tsx`; `src/game/presentation/railLayout.ts`, `trainerFx.ts` | [R03_1_TRAINER_SPEED_REVIEW.md](R03_1_TRAINER_SPEED_REVIEW.md), [SPRITE_ASSETS.md](SPRITE_ASSETS.md) |
| Chapter/encounter | `src/game/data/chapterGenerator.ts`, `chapterSelectors.ts`, `src/game/systems/encounter.ts` | [R04_2_KANTO_RUNTIME.md](R04_2_KANTO_RUNTIME.md) |
| Quà/tiền/XP Kanto | `src/game/domain/kantoRewards.ts`, `src/game/systems/rewards.ts` | [R04_2_KANTO_RUNTIME.md](R04_2_KANTO_RUNTIME.md) |
| Title/Oak/starter | `src/components/StarterSelection.tsx`, `src/styles/onboarding.css`, `scripts/extract-onboarding-styles.mjs` | [ONBOARDING_PARITY.md](ONBOARDING_PARITY.md) |
| Đàn Pokémon title, theme/font/type/viền UI | `src/game/presentation/titleScene.ts`, `TitleField.tsx`, `TypeBadge.tsx`, `FilterSelect.tsx`, `scripts/capture-ui-polish-reference.mjs`, `scripts/extract-ui-polish-styles.mjs` | [UI_POLISH_REVIEW.md](UI_POLISH_REVIEW.md) |
| Collection/save | `src/components/CollectionPage.tsx`, `PokemonDetails.tsx`, `src/store/useGameStore.ts` | [R01_COLLECTIONS_OVERLAYS.md](R01_COLLECTIONS_OVERLAYS.md), [R02_RUNTIME.md](R02_RUNTIME.md) |
| Màu nền/độ hiếm Pokémon | `src/components/RarityGlow.tsx`, `src/game/presentation/pokemonRarity.ts`, `scripts/extract-rarity-ui.mjs` | [RARITY_BACKGROUNDS.md](RARITY_BACKGROUNDS.md) |
| Changelog v0.5.02, preview chiêu Team/PC | `src/game/domain/chapterOne.ts` (`mainMove`), `src/components/collectionUtils.ts` | [V0_5_02_UPDATE.md](V0_5_02_UPDATE.md) |
| Roadmap | — | [KE_HOACH_LAM_LAI_TOAN_BO_GAME.md](KE_HOACH_LAM_LAI_TOAN_BO_GAME.md); các mốc cũ là lịch sử |

Không in toàn `battleFxEngine.ts`, `chapterOneReference.json`, font hoặc bundle: có dòng rất dài. Dùng AST/script chỉ xuất section/diff/count/tên khóa cần xét.

## Kết quả gần nhất và giới hạn

- UI polish: **82/82 core**, hồi quy rộng44/46 browser; sửa2 lỗi cascade/assertion cũ rồi chạy lại3/3 (geometry/style/title), sau chỉnh padding control mobile thêm3/3 (geometry/mobile/style). Không cộng các lượt trùng; tập mẫu computed style và18 badge khớp native, `style-diff.json` rỗng. Build đạt, cảnh báo chunk cũ còn; ảnh desktop/mobile đã xem. Đàn title dùng93 loài Sinnoh vì box icon Unova chưa có; chưa nghiệm thu từng frame/SFX/theme sáng/toàn bộ hoạt động khóa. Giữ save/FX; runner đã dừng. Xem [UI_POLISH_REVIEW.md](UI_POLISH_REVIEW.md).
- Sửa màn vào game: **80/80 core**, browser17/17 ở lượt đầu; sau deferEncounter chạy lại **7/7** fresh/reload/Kanto checkpoint/onboarding/grant, build đạt. Không cộng hai lượt browser có ca trùng. Ảnh Continue mobile đã kiểm tra. Chi tiết [ONBOARDING_PARITY.md](ONBOARDING_PARITY.md); OAuth thật vẫn chưa nối. Runner/Chrome đã dừng.
- Công cụ thêm Pokémon test: **2/2 core**, **1/1 browser**, build đạt. Chỉ cấp khi URL dev có `?rarity-test=1`, giữ backup và chống lặp; save thật chỉ được sửa khi người dùng mở URL trên đúng origin. Xem [RARITY_TEST_SAVE.md](RARITY_TEST_SAVE.md).
- Đợt rarity: **19/19 browser** collections/sprites, build đạt; sau chờ ảnh thật test rarity chạy lại1/1 đạt. Computed gradient/animation so với native fixture; unknown ẩn, seen mờ, reduced motion tắt nhịp. Không chạy lại core hoặc sửa save. Runner/Chrome của đợt kiểm tra đã dừng.
- R04.2/onboarding: **77/77 core**, strict audit **0 vấn đề**, build đạt. Browser hồi quy đạt39/39 (arena/cadence/collection/Kanto/onboarding/trainer), sau căn title/focus đạt24/24 (onboarding, panel/sprite/progress và Chương1×1/×2/×3). Sau sửa nốt payout/XP/loot, chạy lại **24/24** arena/panel/Kanto/onboarding và fresh game/walkthrough Chương1×3 đạt. Các lượt có test trùng; không cộng thành số ca duy nhất. Không còn server/Chrome kiểm tra do lượt này giữ lại.
- Chương1 giữ20 node; 14 chương chính dùng selector chung, tổng bước run theo seed/snapshot. Node checkpoint mới có source; không nạp checkpoint legacy chương sau vào route khác. Champion kết thúc và reload không lặp thưởng; replay từ Adventure.
- Title luôn hiện trước khi vào sân; onboarding Oak/starter chỉ cho save chưa chọn. Có Red/Leaf/tên lưu, GIF Gen5ani, nhánh Pikachu/Escape, reduced motion. Title đã cập nhật pool143 Unova và helper visual theo đợt17/11 ở đầu file; chưa nghiệm thu toàn onboarding/từng frame/SFX, không có cloud login.
- Berry ngoài bốn loại đang dùng được giữ trong Bag; chưa nối tác dụng sử dụng. Item drop và League payout/XP đã dùng bảng/hệ số nguồn. Tiến hóa sở hữu/level cap/Shop và weather tự động cần tiếp tục, không suy ra đã xong từ dữ liệu encounter.
- Trước R04.2, sau đối chiếu changelog: **64/64 core**, **12/12 browser collection**, build đạt; `mainMove` khớp **1.057 mẫu native** của151 loài ở1/5/64/65/84/85/100. Các số này là lịch sử theo từng đợt.
- Danh mục503→661 chiêu:160 thêm,2 bỏ;116 chiêu mới gây damage có FX đã chạy. Dùng `learnAll` hiệu lực cho151 loài, không lấy raw learn;44 entry mới còn lại không được giả làm damage.
- **63/63 core**, **20/20 browser** cuối đạt: toàn116 FX mới, cancel/reuse canvas, arena/capture/heal và cadence ba tốc độ. 6 ca trainer đạt ở lượt trước sửa fallback4 FX, không phải lượt toàn bộ sau đó.
- Build đạt; cảnh báo chunkJS>500kB còn. Walkthrough Chương1×3 đạt sau sửa cadence **trước** nâng moves/FX; không ghi nhầm là video sau nâng cấp.
- Strict audit R04.2 hiện đạt **0 vấn đề**, thay kết quả lịch sử 32 vấn đề legacy. Runtime đã đi tới Misty ở ba speed và qua các chương đến Champion bằng fixture đã huấn luyện; chưa chứng minh cân bằng cày tự nhiên.
- Save giữ key `pokecatch_save_v1`, version2/saveVersion4. Marker code hiện tại `pokecatch_reset_20261115_02`; không kích hoạt reset mới. Tên cũ trong lịch sử không phải chỉ dẫn reset.

## Kiểm tra theo thay đổi

| Thay đổi | Kiểm tra trước bàn giao |
|---|---|
| Chỉ tài liệu/rule | Link tồn tại, nội dung đúng code; không chạy bộ game |
| Domain/store/data | `npm test`; build nếu đổi nguồn production |
| Battle/timing/FX | Khi phần chung thay đổi: core + ca bị ảnh hưởng trong arena/cadence/live-moves; tái sử dụng kết quả đã đạt nếu chỉ đổi chương dùng cùng flow |
| Trainer/Gym | Ma trận dữ liệu; browser/ảnh/video cho behavior, cinematic hoặc ca lỗi mới; không mặc định đánh lại mỗi Gym ở cả ba tốc độ |
| Rail/sprite/collection | Chọn `tests/pokemon-sprites.spec.ts`, `tests/battle-panels.spec.ts`, `tests/collections.spec.ts` theo phần sửa |
| Chapter generator | Kiểm dữ liệu các chương bằng ma trận; khi sửa generator thì core/audit và walkthrough đại diện cho nhánh bị ảnh hưởng, ghi seed/team/speed |

Browser: `node scratch/visual-parity/run-browser-checks.mjs <spec...>`. Thiếu runner thì xem Playwright config, dùng runner sở hữu/thu hồi server tương đương; tránh Vite trùng port. Không sửa production source khi kiểm tra chạy.

## Quy trình cập nhật và bàn giao

1. Chốt phạm vi được giao → đọc metadata phần đó → kiểm tra build nếu cần.
2. Dùng cache; chỉ tải file đổi hash, trích section cần dùng, so cấu trúc và lưu provenance. Native renderer có alias/closure: rà adapter, không copy tùy tiện.
3. Sửa phần cụ thể → chạy nhóm kiểm tra tương ứng → ghi kết quả/giới hạn. Đã đạt thì dừng, trừ khi sửa mới tạo nghi vấn.
4. Cập nhật trạng thái đầu file này và báo cáo chuyên đề: nguồn, file chính, test/phạm vi, việc còn lại. Nếu dừng giữa chừng, ghi ca tái hiện và lệnh tiếp theo, không chỉ ghi “continue”.

Raw snapshot/runner trong `scratch/` không đi theo Git. Thiếu nguồn thì dùng manifest trong `docs` khôi phục đúng URL/hash; chưa có nguồn phải ghi chưa xác minh. Nhật ký nguyên bản: [PROJECT_HISTORY.md](PROJECT_HISTORY.md).
