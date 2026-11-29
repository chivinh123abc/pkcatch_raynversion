# Kanto: Koga → Champion — 19/11/2026

## Phạm vi và nguồn

Rà gộp Chương5–14 bằng ma trận dữ liệu, theo yêu cầu không lặp checklist combat/capture/heal/save cho từng Gym. Dùng lại snapshot **663564f3c2**, app SHA256 `c2b61ea28c0335d02aa8b394c7d25d289e64f70ea4d272907221f12a81ba207b`, [manifest](shell-2026-11-18-evidence/source.json). Không xác nhận đây là build live mới nhất.

[Audit](../scripts/audit-kanto-final-data.mjs) chạy source native trong profile Chrome tách biệt, chặn request ngoài và kiểm hash app trước khi trích. [Dữ liệu native](kanto-final-data-2026-11-19-evidence/native.json); [test ma trận](../tests/kanto-final-data.test.mjs). Không đổi source production, asset, save hay marker người dùng trong đợt này.

## Ma trận đã kiểm

| Chặng | Ace của boss | Trần cấp khi bắt đầu chặng | Kết quả dữ liệu |
|---|---:|---:|---|
| Koga | 46 | 46 | Khớp |
| Sabrina | 54 | 54 | Khớp |
| Blaine | 62 | 62 | Khớp |
| Giovanni | 70 | 70 | Khớp |
| Victory Road / rival | 75 | 75 | Khớp |
| Lorelei | 80 | 83 | Khớp |
| Bruno | 85 | 88 | Khớp |
| Agatha | 90 | 93 | Khớp |
| Lance | 95 | 95 | Khớp |
| Champion | 95 | 100 | Khớp |

- Cả10 raw definition khớp catalog. Tên địa điểm, scene/indoor (chuẩn hóa dấu `/` đầu URL), đội boss đã scale, power/reward khớp dữ liệu runtime. Không coi metadata đường dẫn ảnh nguồn là khác cảnh.
- **207 context pool** (23 route ×3 thời điểm ×3 thời tiết): ID, trọng số, cấp min/max và điều kiện bật khớp. Đây là kiểm selector dữ liệu, không chứng minh đồng hồ/thời tiết tự động đã hoàn chỉnh.
- Bốn trainer trước mỗi trận League có lineup cố định khớp native;12 trainer phụ trước bốn Gym khớp số lượng/cấp. **1.000 lượt sinh chương** giữ số wild/trainer, chỉ số node liền mạch và level/species hợp lệ. Không đòi hai generator tiêu thụ cùng RNG hoặc sinh đúng một thứ tự ngẫu nhiên.
- Cap, EXP1–100, mở chương theo hoàn thành chương trước, tiền boss lần đầu/replay và tiền trainer League trước/sau hoàn thành vùng khớp công thức đã trích. EXP League Kanto là2,4. Đây không phải thử nghiệm chơi tự nhiên hết League hoặc reload xuyên mọi nhánh.
- Dojo106/107 Lv42; Silph Scope; item cố định/candy; điều kiện Spirit Marowak và quà Cubone; đổi fossil/Old Amber tại Lab chỉ khi có item tương ứng: payload/gate khớp. Test không thay thế kiểm hiệu ứng hay giao dịch end-to-end.
- `BERRY_BADGES` native có thêm `belue-berry:8`; bảng item Kanto không chứa Belue. So gate cho các item thực sự có trong bảng, ghi nhận khóa ngoài bảng; không tự nhập item/vùng mới.

Lệnh `node --test tests/kanto-final-data.test.mjs`: **6/6 đạt**, gồm1.000 lượt sinh chương; [kết quả/hash](kanto-final-data-2026-11-19-evidence/verification.json). Không chạy lại toàn core/build/browser game vì chưa đổi production; dùng lại kết quả runtime chung ở hai báo cáo progression/midgame.

## Lỗi mới đã xác nhận: BUG-72 — veil tại Pokémon Tower chưa nối

Raw data có `veil:{after:'silph-scope',types:['ghost']}` ở route Tower Chương5. Native `buildChapter` đưa veil lên node khi chưa có Scope; `chapterGenerator.ts` của clone bỏ field này. `loadStepNode` vì thế vẫn tạo Gastly/Haunter hiện rõ, ghi PokédexSeen và cho phép bắt. Đừng hiểu kết quả khớp JSON là runtime đã xử lý mọi field.

[Oracle native riêng](../scripts/audit-kanto-veil.mjs), [hai ca trước/sau Scope](kanto-final-data-2026-11-19-evidence/veil-native.json): chọn đúng wild node của Tower, RNG0,1, Venusaur40; đặt HP địch0 để quan sát nhánh kết thúc. Đây là fixture có kiểm soát, không phải chứng minh thắng bằng combat tự nhiên.

| Native Gastly40 | Chưa có Scope | Đã có Scope |
|---|---|---|
| Enemy `veiled` | true | không có |
| Ghi `seen[92]` | Không | Có |
| Sau hạ địch | `fled`, HP1, veiled=true | `enemyKo`, capture, victory |
| EXP active trong fixture | 418 | 418 |
| Tăng wins của actor | Không | Có |

Source native `as` bỏ ghi seen khi veiled; `At` chuyển KO veiled sang `Qt(...,true)`. `Qt` vẫn cho team EXP và Buddy KO, nhưng không tăng wins của actor; không phát capture/normal victory. Native CSS dùng brightness0/blur1,5px/glow tím, opacity0,8 và veil-waver1,6s; kết thúc fade dịch lên/scale trong **700ms cố định**, không chia pace. Không thay nhánh này bằng capture fail/runOff hay normal faint. Text tiếng Anh và snippet nguồn ở [bằng chứng](kanto-final-data-2026-11-19-evidence/veil-source.json).

Tại thời điểm rà dữ liệu ngày 19/11, BUG-72 chưa được sửa. Kết quả kiểm tra trên mã mới hơn nằm bên dưới.

## Kiểm tra runtime ngày 29/11/2026

Nguồn kiểm tra là `master` tại commit `cd05bbf`. Mã hiện tại đã truyền veil từ dữ liệu chương tới encounter và khôi phục lại điều kiện này khi nạp save. Bổ sung hai ca hồi quy bằng store thật và bộ nhớ lưu mô phỏng.

- Chương 5 từ chối truy cập khi thiếu mốc hoàn thành Chương 4. Sau khi ghi và nạp lại mốc, vào được Chương 5 và Chương 6 vẫn khóa.
- Trước Scope, encounter ẩn không ghi sổ sưu tầm, không thể bắt và giữ đúng UID khi nạp lại. Sau khi nhận Scope tại nút thưởng Chương 6, dấu mở khóa tồn tại sau reload. Quay lại địa điểm ở Chương 5 thì ghi nhận sinh vật và khởi động được lượt bắt.

`node --test --test-name-pattern='unlock gate|prerequisite is recorded|saved detection unlock|gift choices' tests/kanto-runtime.test.mjs` đạt **4/4**. Hai ca mới dùng fixture ghi sẵn mốc hoàn thành và truy cập nút qua `loadStepNode`. Kết quả chưa xác minh hiệu ứng trình duyệt, nhánh KO hoặc lộ trình chơi tự nhiên từ Koga đến Champion.

## Giới hạn còn giữ

Chưa chơi tự nhiên xuyên Koga→Champion, chưa kiểm mọi seed/cân bằng/FX, cảnh Hall null của League vẫn dùng fallback hiện hành. Quà và static/gift presentation chỉ được kiểm payload/gate trong đợt này. Chưa nối Regions, không mở vùng mới hoặc tự nhập generator/engine mới. Kết quả này không phải tuyên bố toàn Kanto hoặc toàn game giống90–100%.

## Chơi xuyên Kanto từ save mới

Kiểm trên mã tiếp nối `e55cf3d` ngày 29/11/2026. Lượt mô phỏng dùng store thật, save trống, Bulbasaur cấp 5, seed 42 và x3. Chọn đội tại Center từ các Pokémon đã bắt hoặc nhận, một đại diện mỗi họ. Từ Victory Road ưu tiên cấp và tổng chỉ số gốc. Đồng hồ ảo xác nhận FX, còn chiến đấu, bắt, EXP, hồi máu và phần thưởng chạy qua logic trong game.

- **Lỗi Chương 7.** Nếu thua sau khi đổi hóa thạch, lượt chạy dùng lại tuyến đã sinh và lab vẫn hiện món đã tiêu. Giờ lấy các lựa chọn từ túi hiện tại và đi tiếp nếu không còn hóa thạch. Kiểm cả trường hợp chỉ còn một món và xác nhận bằng bàn phím với chế độ giảm chuyển động.
- **Save lúc mở trang.** Luồng khởi động giữ save thiếu marker cũ và chỉ thêm mẫu thử khi có `?rarity-test=1` trong môi trường local. Kiểm hồ sơ, đội, PC và tiền qua reload.
- **Màn kết thúc.** Xóa đối thủ đã hạ khỏi sân, dừng chiến đấu, giữ màn vô địch qua reload và cho phép chọn chơi lại từ Progress. Nếu đang chơi lại, nút Continue giữ lượt hiện tại.

Lượt mô phỏng hoàn tất 14 chương với tám huy hiệu, 595 lần thua, 54 loài ghi nhận ở thẻ nhận mới và không phát hiện watchdog trong log runtime cuối lượt. `npm test` đạt **141/141**. `npm run build` đạt, còn cảnh báo cũ về khóa `fy` trùng trong hiệu ứng và kích thước bundle. **5/5 ca Chromium đạt**, gồm onboarding desktop/mobile, save cũ, trao đổi bằng bàn phím và màn vô địch/chơi lại từ fixture. Lượt mô phỏng dùng một chiến lược chọn đội và một seed. Chưa kiểm trọn hành trình bằng FX trình duyệt hoặc cân bằng trên nhiều đội hình. Activities và Social vẫn còn mục giao diện chưa có cơ chế chơi.

Lượt Charmander cấp 5, seed 42 và x3 cũng hoàn tất 14 chương với tám huy hiệu sau 811 lần thua khi ưu tiên tổng chỉ số gốc và cấp từ Chương 5. Thử cách chọn đội ban đầu với cùng seed thì hết ngân sách mô phỏng ở Chương 7 sau 2.169 lần thua. Các lượt này cho thấy kết quả phụ thuộc cách xây đội và chưa đủ để kết luận về cân bằng.
