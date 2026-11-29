# Rare Candy, stat tracks, Pokédex và sort PC — 17/11/2026

## Nguồn và phạm vi

Yêu cầu gồm EXP khi dùng Rare Candy, chiều rộng thanh stat, See my Pokémon/level, Where to find it, xem shiny, replay legendary và nút X, cùng sort PC thường/shiny. Live kiểm tra lại trong đợt này vẫn **1a16948eef**, app `17255d8d2e`/CSS `32d3974492`. Dùng cache, không tải lại engine/moves hoặc tự cập nhật chapter. [Bằng chứng](dex-candy-2026-11-17-evidence/reference.json) lưu hash đầy đủ, hàm monDetail/statBars/openCard/statTotal, HTML mẫu,151 loài với thông tin Kanto và các tập điều kiện legendary đã đo từ native.

`audit-dex-candy.mjs` chạy harness riêng, không chạm save người dùng. Phần Where được chạy thêm với STORY/CASINOS giới hạn Kanto để lấy chính fallback/định dạng native cho phạm vi clone; không bịa địa điểm hoặc mở vùng mới. Giữ HTML mẫu full-native riêng trong evidence; không coi dữ liệu scoped là toàn151 loài trong mọi vùng. Metadata vùng ngoài Kanto và runtime các hoạt động khóa chưa được nhập trong đợt này.

## EXP và stat

Native dùng item/ghi level vào model ngay, nhưng level trên inspect chỉ đổi khi thanh đi hết một vòng. `monDetail.gn` dùng easing `1-(1-t)^4`, duration `min(1800,700+220×số level)` ms; nếu đang chạy mà nhận thêm EXP thì cập nhật đích trong250ms. `useInspectExperience` tái hiện phần hiển thị đó, bắt đầu từ EXP/level đang nhìn thấy, hỗ trợ nhiều level và hủy RAF khi đóng/đổi Pokémon. Không delay commit item/save để giả animation, không phát thưởng/tiêu kẹo lần2. Cap tiến trình và EXP thật giữ nguyên.

Đã trích lại CSS statbars từ nguồn pin. **Sáu đường nền phải cùng độ rộng và cùng x**; phần màu có độ dài khác vì base stat và bonus shiny khác nhau, không ép chúng bằng nhau. Kiểm tra1440/390/320 xác nhận sáu track bằng nhau, không tràn. Không có bằng chứng để kết luận mọi phần màu khác nhau là bug. Thang160/vạch40 và sọc shiny+10% giữ nguyên; không thêm rank/Tastes giả.

## Pokédex

- Nút X dùng `i.dc-x-ic` native thay cho ký tự bị CSS che, áp dụng thẻ Dex và owned inspect.
- Loài đã thấy/bắt có nút **Shiny version** ở hero; bộ lọc Shinies cũng truyền trạng thái vào ảnh lưới/thẻ. Chỉ đổi GIF xem trước; không sửa shiny flag, NEW hoặc save, không gắn fresh-tag cho preview. Gen5ani vẫn qua resolver chung.
- **See my {name} · Lv. {n}** chọn bản cùng shiny-state nếu có, fallback bản sở hữu đầu tiên như native. Bấm mở đúng owned inspect và cập nhật theo UID khi dùng candy; không tạo Pokémon/metadata giả.
- **Where to find it** dùng dữ liệu nguồn cho151 loài/phạm vi Kanto: nhóm chương, route/level/tỉ lệ/điều kiện, nguồn gift/trade/casino, fallback evolution. Row có data-ch mở Progress preview của chương, kể cả chương khóa; **không selectChapter, không đổi encounter/route hiện tại**. App/AdventurePage nhận previewId riêng. Right panel và thẻ trong Progress dùng cùng callback.
- Row có data-ch tính lock theo tiến trình chương; row hoạt động không liên kết giữ thông tin nguồn, không tự suy thêm gate từ chapter. Legendary dùng đúng tập điều kiện native: Zapdos8 loài Electric, Articuno4 Ice, Moltres11 Fire; Mewtwo hoàn tất League, Mew150 loài khác. Tập ID được đo bằng progress native, không suy từ danh sách type tùy ý; trạng thái sở hữu hiển thị Cleared. Không nối gameplay legendary zone hoặc tạo điều kiện mở mới.

Quyền replay native: loài có intro **và đã bắt**; không phải mọi Pokémon có nút replay và không tự mở khi chỉ xem loài chưa bắt. Năm loài Kanto:144/145/146/150/151. Replay luôn dùng artwork thường, metadata ưu tiên bản thường sở hữu như native, dù đang preview shiny.

## Cinematic

Chỉ tải file cinematic độc lập `intros/legend-intros.html` — [URL/hash/kích thước](dex-candy-2026-11-17-evidence/intro-source.json), SHA256 `5abc47fba564da1c2d1fbe7302cb1eb5d577f79c9c934ecd6ff31f3d143bffdc`. `extract-legend-intro.mjs` có pin hash, sinh **module visual riêng** và player markup/CSS. Không nhúng App gốc, account/save hoặc iframe. Renderer chạy trong ShadowRoot, sprite đi qua `getPokemonArtUrl` dùng GIF Gen5ani local; background Kanto cần dùng đã có sẵn. Bộ chọn/debug của trang nguồn bị ẩn trong player như native, không thành tính năng người chơi.

`LegendReplay` dùng overlay/fitting16:9, tap/Escape/hoàn tất để đóng và watchdog40s theo native. Adapter sở hữu RAF, fetch/AbortController, listener resize và animations; cleanup chỉ tác động cây cinematic. Hủy fetch không tạo unhandled rejection; promise decode đến muộn bị guard. Native FrameDecoder fallback được giữ cho môi trường thiếu ImageDecoder. Renderer tải bằng dynamic import; build cuối có chunk riêng khoảng1,34MB trước gzip, không nạp khi chỉ mở game/Dex. Chunk lớn và warning duplicate key `fy` trong nguồn cinematic vẫn còn; không sửa logic renderer native để giấu warning.

Kiểm tra tới cuối bắt được hai lỗi adapter trong quá trình triển khai: helper `anim` trả về **Animation**, không phải Promise; và đọc/wrap `finished` ngay khi tạo animation sinh promise rejection không có consumer khi Mewtwo hủy animation nội bộ. Nay giữ contract bằng proxy và chỉ wrap `finished` khi caller thực sự đọc, guard hủy lúc cleanup; không sửa nhịp/cảnh nguồn. Năm ca natural completion và hai ca đóng giữa chừng đều đạt sau sửa.

## Sort PC

`Team.Ce` native không có quy tắc gom shiny tuyệt đối trong mọi mode. Đã dùng comparator tương ứng và species tie-break:

- Number: số Dex tăng, cùng loài level giảm.
- Name: A–Z, cùng tên level giảm.
- Rarity: tier giảm rồi số Dex tăng — sửa lỗi chỉ so tier khiến cùng loài bị chen cách xa.
- Level: level giảm rồi số Dex tăng.
- Stats: tổng base stats đã nhân shiny và làm tròn giảm, rồi level/Dex. Không lấy tổng stat phụ thuộc level của instance.
- Recent: caughtAt mới trước; Custom giữ thứ tự PC đã lưu, không tự reverse.

Thường/shiny đứng cạnh nhau ở các sort theo loài hoặc khi cùng giá trị primary. Khác level/Stats hoặc thời điểm bắt vẫn có thể cách nhau theo đúng native; không ép gom loài làm hỏng tiêu chí chính. Không đổi UID, party/PC/preset, reviewed/NEW hoặc save schema/marker.

## Kiểm tra và giới hạn

### Sửa nút shiny theo phản hồi 18/11/2026 — BUG-65

Ảnh người dùng chỉ ra viền trắng ngoài nút shiny. Native markup dùng `btn small outline dc-shiny` với icon `UI.shinyIc()` trả `.shiny-mk`. Clone dùng `.shiny-ico` nên không nhận selector opacity/filter/size18px của nút, còn Tailwind hiểu `outline` là outline-style:solid nên thêm khung ngoài thường trực. Adapter inspect chung cũng gán color trắng thay var(--text) cho outline control.

Đối chiếu lại cache build663564f3c2, app SHA `c2b61ea28c0335d02aa8b394c7d25d289e64f70ea4d272907221f12a81ba207b`, CSS SHA `fba7bd13f9a9668e3f91affd6bf6531a1c8c641eef8a71d0179af21374ac9e33` (manifest ở shell-2026-11-18-evidence/source.json). Rule shiny không đổi so với nguồn17/11 đang pin generator. Native `.px :is(.btn.ghost,.btn.outline,.mp-go.ghost):not(#_)` dùng color:var(--text).

Đã đổi icon sang `.shiny-mk`; generator `extract-dex-candy.mjs` thêm adapter chỉ cho `.dc-shiny`: outline:revert trả outline về hành vi browser native, giữ focus bàn phím; color:var(--text) khôi phục màu nguồn thay rule inspect chung. Giữ class/native mask/border/state `.on`, không bỏ outline toàn app hoặc tự tạo kiểu nút mới. Không đổi preview logic, save, Pokémon sở hữu hoặc NEW.

Kiểm tra bổ sung so computed style với iframe fixture chỉ chứa CSS/markup native đã pin, cả trạng thái tắt/bật và icon, ở1440/390; iframe chỉ nằm trong test. **3/3 browser cuối đạt**: hai viewport so width/height/outline/border/background/icon opacity/filter và keyboard focus, một ca preview/mine/X/shiny filter. Build TypeScript/Vite đạt8,94s, cảnh báo chunk lớn cũ. Đã xem ảnh nút sau sửa. Lượt so đầu phát hiện thêm color#fff từ adapter inspect chung; sau sửa màu, lượt keyboard phát hiện test locator.press tự focus lại trước Shift+Tab, đã dùng page.keyboard để kiểm đường tab thật. Không thêm handler focus vào sản phẩm để đáp ứng lỗi test.

Evidence `shiny-button-states-*.json`, `local-shiny-button-*.png` và `shiny-button-source.json` trong thư mục Dex evidence. Log local `scratch/dex-shiny-button-verified.log`, `scratch/dex-shiny-button-final-build.log`; core không chạy trùng vì chỉ sửa markup/CSS presentation. Chỉ sửa nút shiny, không nghiệm thu lại toàn inspect hoặc cinematic.

**Phản hồi tiếp cùng BUG-65: mảng đen ngoài nút vẫn còn.** Lượt trước chưa so pseudo-element nên bỏ sót lỗi: clone thiếu `--r3o` (native polygon evenodd cắt phần ngoài của viền pixel), dẫn tới `::after.clip-path:none`. Các biến palette `--b-hi/--b-lo/--sh` của outline cũng bị rule inspect chung ghi đè; chỉ khôi phục color chưa đủ. Không suy rằng bản gốc phải bỏ mọi shadow: native outline có bóng riêng; lỗi đã xác minh là polygon và palette sai.

Generator nay trích chính declaration `--r3o` và các rule `.px :is(.btn.ghost,.btn.outline,.mp-go.ghost):not(#_)` / `.px .btn.outline:not(#_)` từ nguồn pin, giữ supports wrapper và chỉ áp lên dc-shiny. Không sửa nút khác hoặc tắt pseudo toàn modal. Test bổ sung cả `::before/::after`: background, background-image, mask-image/composite, clip-path, inset và z-index; hai trạng thái ở desktop/mobile so với CSS native18/11 đã kiểm hash. JSON `shiny-button-states-*.json` nay chứa các lớp này, ảnh nút cập nhật đã xem. Lượt cuối **3/3 đạt** gồm so pseudo ở1440/390 và hồi quy preview/mine/X/shiny filter; build TypeScript/Vite đạt14,62s, cảnh báo chunk lớn cũ. Log `scratch/dex-shiny-shadow-final.log` và `scratch/dex-shiny-shadow-build.log`; chỉ presentation nên không chạy core trùng. Không đổi save/NEW.

Core **107/107 đạt**, có comparator cases và giữ toàn bộ cap/save/item guard. Browser lượt đầu7/8 đạt; Rare Candy đã đạt logic cuối nhưng hết timeout lúc chờ lần chạy đầu, nâng timeout fixture rồi qua. Hồi quy rộng47/50 phát hiện focus mới chạy trước lúc modal lưu focus nguồn. Đã xếp lại effect; một lượt phát hiện còn effect cũ trùng do chỉnh newline, đã bỏ và kiểm lại. **18/18 đạt**: Buddy ba viewport/focus, candy fill/click liên tiếp, sáu stat tracks, shiny/mine/X, Where→preview, sort và cả năm intro boot. Shiny filter/Where sau chốt **2/2 đạt**. Sau sửa vòng đời adapter, lượt cinematic cuối **7/7 đạt** (`scratch/dex-candy-cinematic-verified.log`): năm renderer tự hoàn tất không watchdog, Articuno/Mewtwo đóng giữa chừng không late error. Các ca rộng còn lại gồm collection/scroll/preset/EXP, Progress, notification, inspect/gifts. Không cộng lượt trùng thành tổng mới.

Build cuối đạt (`scratch/dex-candy-build-final.log`). Ảnh stat/cinematic/Where/shiny đã xem. Hai lượt bổ sung chờ ảnh shiny hết timeout khi nhiều asset còn pending ở dev server; ca cuối kiểm tra HTTP200 của GIF local và đợi decode thật trước chụp, **1/1 đạt** (`scratch/dex-candy-shiny-image-debug.log`). Không đổi source sprite hoặc coi việc tăng timeout là sửa sản phẩm. Giữ nguyên save, không đổi milestone. Các phần chưa hoàn chỉnh trước đó như keep duplicates, tiến hóa/hold candy/Tastes/SFX và runtime hoạt động khóa vẫn là công việc riêng; không tuyên bố toàn inspect/toàn game khớp100%.

Tái tạo: cache app/CSS theo manifest → `audit-dex-candy.mjs` → `extract-dex-candy.mjs`; cinematic cần `cache-legend-intro.mjs` rồi `extract-legend-intro.mjs` đúng pin. Cache ưu tiên snapshot đã có hoặc archive `legend-intros-5abc47fba564.html.gz` trong evidence, kiểm SHA trước khi dùng; không lệ thuộc URL mutable khi đổi máy. Không sửa generated CSS/module hoặc nới guard để nhập bản mới. Log kiểm tra nằm trong scratch/dex-candy-*.log; evidence/manifest trong docs mới đi theo Git.
