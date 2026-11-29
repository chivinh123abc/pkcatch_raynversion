# Thu Pokémon, kết thúc encounter và hiệu ứng x1/x2/x3

Ngày 18/11/2026. Phạm vi: vào trận hoang dã, bắt thành công/thất bại, duplicate EXP, thu Pokémon sau trận và thay actor bị hạ. Không đổi milestone, save, xác suất bắt, damage hoặc lượng EXP.

## Nguồn và cách tái tạo

Dùng lại cache live build **663564f3c2**, không tải/sync lại engine. App SHA-256 `c2b61ea28c0335d02aa8b394c7d25d289e64f70ea4d272907221f12a81ba207b`; CSS `fba7bd13f9a9668e3f91affd6bf6531a1c8c641eef8a71d0179af21374ac9e33`. URL/hash và các helper/case native nguyên bản nằm trong [source.json](field-fx-2026-11-18-evidence/source.json).

`node scripts/extract-field-fx.mjs` trích AST các helper Ma/va/C/ee/ie/Oa/Vn, wild pop và CSS vào adapter client độc lập; generator có hash guard. Chỉ thay selector, quản lý animation/timer/DOM; không đưa App gốc vào sản phẩm. BattleFX/moves/CaptureFX vẫn pin **b05c8cc201**. `node scripts/audit-field-fx.mjs` đo helper native trong DOM kiểm soát, kết quả [native-timing.json](field-fx-2026-11-18-evidence/native-timing.json); đây không phải walkthrough tài khoản native đầy đủ.

## Nguyên nhân và thay đổi

- Encounter từng chuyển theo timer ngắn, trước khi thu actor xong; capture thất bại thiếu chặng chạy trốn. Nay field operation có key/epoch, chỉ chuyển node khi renderer xác nhận hoàn tất. Continue của Pokémon mới vẫn giữ gate riêng. KO/trainer replacement giữ actor cũ tới hết recall rồi mới thay UID/sprite và sendout.
- Wild entry từng pop đồng thời với màn dither, che nhiều frame đầu. Nay transition Vn hoàn tất rồi mới pop/reveal/send. Bỏ generic dither trùng trên entry.
- Watchdog chia theo tốc độ và cleanup capture có thể cắt hạt/animation của chặng kế tiếp. Nay watchdog field/capture30s cố định; mỗi sequence sở hữu timer/animation/layer, encounter mới hủy callback cũ; capture hoàn tất giữ particle tail1000ms, không cancel animation vừa được flee tạo. Đổi tốc độ hoặc mở collection không restart sequence.
- Asset lạnh từng tải bóng/trainer lâu hơn cả animation ở x3. Preload/decode và chờ sprite crop sẵn trước khi chạy chặng, không dùng timeout ngắn để giả hoàn tất.
- EXP từng mất quá sớm ở x3. Giữ các đoạn native có duration cố định, snapshot pace theo popup; duplicate có burst, năm orb mỗi đích, orb về rail hoặc Team icon cho PC và nhãn EXP. Không thêm EXP mới hoặc cho PC nhận EXP KO.

## Timing theo nguồn

Nút x3 dùng **pace2,5**. Không chia tất cả duration cho pace.

| Chặng | Thời lượng nguồn |
| --- | --- |
| Transition Vn | dither420/pace → giữ180/pace → dither420/pace; flash300/pace chạy đồng thời |
| Wild pop | 460/pace +380/pace +**360ms cố định** reveal |
| Sendout | arc420/pace +impact90/pace +gather176/pace +reveal380/pace |
| Recall về rail | 1780/pace; bóng nhảy chạy chồng với đoạn chờ theo native |
| Flee | squash160/pace +sprint340/pace +chờ300/pace |
| Wild enemy KO | chờ450/pace trước capture/kết trận |
| Wild victory | giữ350/pace → recall → hero vào520/pace; chờ400/pace rồi queue325/pace |
| EXP rail | grow**260ms cố định** +giữ380/pace +collapse260/pace |
| Duplicate | grow**360ms cố định**, giữ450/pace; shrink**240ms cố định** chồng với chờ120/pace |
| EXP PC | orb(520+i×30)/pace, stagger55/pace; nhãn**1100ms cố định**, button pulse320ms cố định |

CaptureFX.pix giữ particle lifetime tối thiểu của engine. Native helper recall đo thực tế x1/x2/x3 khoảng1986/948/769ms, gồm overhead frame/tải lần đầu; không dùng số đo overhead để thêm sleep vào runtime.

## Kiểm tra

Lượt cuối **110/110 core**, **35/35 browser đạt**, TypeScript/Vite build thành công (cảnh báo chunk lớn cũ). Fixture không dùng save người chơi. Test browser ghi stage, bóng mở, actor index và runtime event để không bỏ lỡ chặng ngắn do polling. Headless runtime xác nhận callback field thay vì đợi watchdog.

- `npm test`:110 ca, gồm watchdog/key/stale callback/reward một lần, save/startup và walkthrough14 template Kanto.
- `node scratch/visual-parity/run-browser-checks.mjs tests/field-fx.spec.ts tests/battle-cadence.spec.ts tests/trainer-review.spec.ts tests/trainer-route.spec.ts`:35 ca trong3,2phút. Field18 ca gồm entry/KO/fail x1/x2/x3, new catch Continue, duplicate/PC orbs, đổi speed/collection/cancel, ally KO ba tốc độ, trainer replacement, fixed EXP lifetime và hủy đúng lúc orb PC được tạo. Cadence6, trainer review6 và route/victory5 ca hồi quy đạt.
- `npm run build`:tsc và Vite thành công; PowerShell redirect ghi warning stderr thành NativeCommandError/exit1 của wrapper nhưng log có built in23,19s, không lỗi TypeScript hoặc build. Không coi warning này là lỗi sản phẩm, không đổi build config để che warning.

Log cục bộ: `scratch/field-final-core.log`, `scratch/field-final-browser.log`, `scratch/field-final-build.log` (scratch không theo Git). Evidence stage/event JSON và ảnh recall x1/x2/x3 lưu trong [thư mục evidence](field-fx-2026-11-18-evidence/); đã xem ảnh recall x3 có bóng và silhouette/dissolve. Script/test là nguồn tái tạo khi scratch không còn.

Đã bắt và sửa trong triển khai: chờ visibility của sprite đã bắt vốn cố ý ẩn gây treo; khôi phục toàn bộ style làm trả sprite về visibility:hidden; field tự chạy lúc title hydration; assertion polling bỏ lỡ orb/bóng ngắn. Adapter chỉ khôi phục style chuyển động do mình sở hữu, gate renderer chỉ bật sau khi vào gameplay.

## Sửa tiếp theo phản hồi: chạy trốn hai lần và bóng còn dưới chân

Phản hồi người dùng ngay sau bàn giao phát hiện hai điểm mà bộ test stage trước chưa bắt:

- **BUG-63:** CaptureFX.play pin b05 đã có breakout→squash→runOff→ẩn sprite trong nhánh thất bại. Field fled lại reset opacity và gọi va thêm lần nữa, khiến Pokémon xuất hiện/chạy giật lần hai. Native capture case gọi S.play rồi ghi log thất bại; không yêu cầu adapter tự lặp runOff. Nay khi captureRoll thất bại cùng enemy UID, field giữ sprite đã ẩn và tiếp tục kết trận; flee độc lập vẫn dùng va. Test đếm chuyển động sprint thực tế trên sprite, không chỉ kiểm tên stage. Nhận định trước đó “capture thất bại thiếu flee” trong đợt triển khai đầu chưa tính phần runOff nằm bên trong engine và đã được sửa lại tại đây.
- **BUG-64:** bóng `.cb-shadow-pixel` là sibling, Ma chỉ thu ảnh; thêm nữa CSS native `.ally:before/.enemy:before` vẫn tạo bóng thứ hai trên wrapper clone. Cần chỉ giữ bóng explicit của clone, đồng bộ fade với absorption560/pace và giữ ẩn tới khi actor rời sân. Test kiểm cả pseudo-element lẫn opacity sau thu, và bóng hiện lại ở encounter kế tiếp.

Nguồn bổ sung: nhánh failure của `src/utils/captureFxEngine.ts` (engine pin giữ nguyên), native methods.Ma/cases.capture trong source.json; CSS hash ở đầu báo cáo có `.ally:before/.enemy:before`. [followup-source.json](field-fx-2026-11-18-evidence/followup-source.json) giữ hash engine/đoạn runOff/rule shadow. Không sửa generated CSS hoặc engine pin để né guard.

Lượt sau sửa cuối **19/19 field browser đạt** trong1,7phút; TypeScript/Vite build đạt11,25s, cảnh báo chunk lớn cũ. Các ca failure x1/x2/x3 đếm đúng **một** sprint, flee độc lập cũng một. Recall ba tốc độ kiểm shadow opacity0 ở ready, pseudo content:none và opacity0,28 trở lại ở encounter kế; đã xem ảnh recall x3 cập nhật. Hồi quy entry/capture mới/duplicate/actor replacement/collection/speed/cancel đạt. Lượt đầu14/18: ba assertion còn đợi stage flee trùng vừa bị bỏ, một assertion pop hết5s khi texture lạnh; đã đổi kiểm chuyển động thật và preload texture trong fixture, không thêm độ trễ vào sản phẩm. Core không chạy trùng vì đợt sửa tiếp chỉ adapter/CSS, không đổi model/runtime.

Log: `scratch/field-followup-final-browser.log`, `scratch/field-followup-final-build.log`. Build wrapper PowerShell có cùng hiện tượng warning stderr như lượt trước; compiler/bundler thành công. Save người chơi không bị sửa. BUG-63–64 và handoff đã cập nhật.

## Giới hạn và bước tiếp

- Chưa giữ background cũ đến đúng midpoint Vn: callback transition đang noop, React đã cập nhật scene. Timing/thứ tự transition đã tách nhưng chưa nghiệm thu từng frame đổi nền.
- Whiteout toàn đội vẫn dùng luồng legacy recall/heal. Chưa đối chiếu riêng ghost/roamer/stalemate và mọi nhánh flee đặc biệt.
- SFX adapter hiện chưa phát âm thanh. Chưa hoàn thiện toàn bộ level-cross EXP bar reset280/pace hoặc cinematic Gym.
- New catch Continue gate được giữ; chưa nghiệm thu toàn bộ tương tác queue/modal với tài khoản live. Không tuyên bố toàn gameplay/pixel đạt90–100%.
- Ưu tiên tiếp: đối chiếu background midpoint, whiteout, EXP bar qua level và các nhánh encounter đặc biệt bằng ca native cụ thể; không tự đổi chapter/engine hoặc reset save.
