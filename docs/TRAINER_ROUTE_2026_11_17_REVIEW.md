# Trainer rời sân, kết thúc trận và thanh route — 17/11/2026

## Nguồn và phạm vi

Yêu cầu: trainer không đứng trên sân suốt trận; sau thắng không nhảy route quá nhanh; thanh route phải đúng kích thước native.

`npm run reference:check` xác nhận live vẫn **1a16948eef**. Dùng lại cache app `17255d8d2e`/CSS `32d3974492` từ đợt Title, không tải lại bundle hoặc moves. [Bằng chứng](trainer-route-2026-11-17-evidence/reference.json) lưu manifest/hash đầy đủ, hàm UI native, geometry1440/390 và timing ba pace. Audit riêng `scripts/audit-trainer-route.mjs` nạp cache có kiểm hash, expose đúng helper closure để đo; đây là harness native cô lập, không giả là một phiên chơi live trọn vẹn.

## Trainer

Lỗi cũ: Arena render hình trainer chỉ dựa vào activeTrainer nên vẫn đứng suốt trận. Sau KO cuối runtime chờ500/pace rồi phát thưởng, chỉ giữ thêm800/pace cho trainer hoặc1400/pace cho Gym rồi chuyển node. Thiếu trainer quay lại và thông báo kết thúc native.

Native `vn` tung đối thủ xong, chờ250/pace, gọi `xs` rời sân380/pace; sau đó tung đồng đội. Native victory handler dọn đối thủ, gọi `es` để trainer trở lại, `Ea` hiện kết quả, rồi `xs` rời đi trước khi thu đồng đội. Các chặng:

| Chặng | Thời lượng native |
|---|---|
| Trainer vào/quay lại | 520/pace ms |
| Sau khi tung đối thủ, trước rời sân | 250/pace ms |
| Trainer rời sân | 380/pace ms |
| Banner vào | 300ms cố định |
| Banner giữ | 900/pace ms |
| Banner ra | 200ms cố định |

Đo helper enter/banner/exit lần lượt: x1≈552/1431/389ms, x2≈274/972/202ms, x3(2,5)≈220/882/160ms. Bao gồm sai số frame/lập lịch; không ép số đo đúng từng ms.

Clone thêm request `trainerPresentation.stage='victory'`, chờ renderer kết thúc mới thu Pokémon/chuyển node. Tiền/EXP/badge vẫn commit một lần qua guard hiện có. Watchdog20s chỉ dự phòng, callback gắn key/encounter, đổi node hủy request cũ. Đổi tốc độ không remount chặng; mỗi chặng lấy pace khi bắt đầu như intro. Trainer chỉ mounted ở lần send-out đầu và victory, không tái xuất khi đổi Pokémon giữa trận. Banner thắng dùng markup/CSS và animation native; bỏ banner thắng Gym trùng cũ. Đội đối thủ ẩn trong victory.

Giữ phần badge/chapter notification hiện có; **chưa hoàn thiện toàn cinematic nhận badge/SFX native**. Thu đồng đội sau victory vẫn dùng presentation recall hiện có của clone, chưa thay toàn bộ hiệu ứng bóng thu native. Không gọi đây là khớp từng frame toàn chuỗi Gym.

## Route

Lỗi cũ: JSX dùng node tùy ý, ngoặc `[ ]` cho current, link bị CSS khác đè thành8px và margin3px; rail chưa dùng cấu trúc native. Tăng riêng chiều cao thanh không sửa được tỷ lệ.

`BattleTimeline.tsx` dùng `.tl-rail`, `.timeline`, `.tl-node`, `.tl-link`, `.tl-cursor` theo native. Node trainer12×12, cỏ18×18 (ảnh18×16), Center/Gym22×22, badge16×16, link16×4 không margin. Current là một cursor di chuyển: thường14×14, frame30×30 cho cỏ/Center/Gym. Không còn ngoặc tự dựng. Nhãn zone rộng110px, số bước tối thiểu36px, gap8px; timeline padding2px24px và mask hai mép. Native rail cao26px ở cả1440/390 với scene fixture tương ứng; không làm dày theo cảm giác.

Generator `extract-trainer-route-styles.mjs` trích CSS có guard/hash vào `trainer-route-reference.css`, adapter chỉ xử lý khác biệt flex column của React và loại override cũ. Text đã bị rule cũ ép Jersey15 đậm; nay chỉ định Jersey10, zone500/count600 và line-height normal theo computed native. Hai font nguồn đã so hash, không thay font để né lỗi. Rail26px được căn giữa hàng28px bằng margin1px trên/dưới; khoảng trống từ mép rail xuống sân9px như native, giữ vị trí sân. Không sửa CSS sinh bằng tay. ResizeObserver cập nhật cursor khi viewport/khung đổi; chỉ scroll bên trong rail, không cuộn trang khi background adventure tiến bước trong collection. Không thay chapter/seed/save.

## Kiểm tra và bước tiếp

Core **104/104 đạt**, gồm reward/advance một lần, chờ callback victory và watchdog không advance lần2; walkthrough headless chấp nhận callback kết thúc mới trước khi yêu cầu chương kế. Browser rộng arena/collection/trainer/new cases **38/40**: hai geometry mới phát hiện font kế thừa sai. Sau sửa font **5/5** route/victory đạt; thêm kiểm khoảng cách xuống sân tìm lệch1px, đã sửa căn hàng và **2/2 geometry cuối đạt**. Cadence **6/6** và victory có kiểm thời gian giữ **3/3** đạt ở lượt riêng sau sửa font, trước căn margin cuối. Không cộng các lượt trùng thành một lần chạy mới.

Build cuối đạt, cảnh báo chunk lớn cũ còn. Đã xem ảnh native rail/local rail và local victory. Ảnh native full frame có asset/scene không hiện trong harness nên chỉ dùng phần rail để so geometry, không tuyên bố Arena cả màn khớp pixel từ ảnh này. Ảnh local cuối chỉ crop rail; victory dùng sân thật. Runner/Chrome/Vite do các lượt kiểm tra tạo đã thu hồi. Log gọn trong scratch/trainer-route-*.log; nguồn lâu dài là manifest và bằng chứng trong docs. Giữ toàn bộ save/marker/version; không reset dữ liệu.

Chỉ xử lý phạm vi trên; không mở vùng hoặc đổi engine moves. Bước tiếp do yêu cầu mới quyết định. Các giới hạn badge/SFX/recall ở trên cần đối chiếu tiếp nếu làm trọn cinematic Gym.
