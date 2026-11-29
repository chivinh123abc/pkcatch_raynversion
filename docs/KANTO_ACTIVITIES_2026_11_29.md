# Progress, Pokédex và Activities ở Kanto

Cập nhật 29/11/2026, tiếp nối `3b7d54c`. Luồng mới chạy client-side. Save cũ dùng cùng version và được khởi tạo Day Care trống khi thiếu trường này.

- **Progress** lấy trần cấp hiện tại từ luật tiến độ, còn mức đề xuất vẫn thuộc chương được xem. Đồng hồ ở thanh bên đạt 100% khi kết thúc Kanto League; lượt chơi lại vẫn tính theo bước đang đi.
- **Pokédex** tìm đúng mã loài cho dạng `25`, `025`, `#025` và `No. 025`. Có thể chọn hàng Where to find bằng Enter hoặc Space để mở preview của chương. Thao tác preview giữ nguyên encounter.
- **Day Care** cho gửi Pokémon từ PC, mua thêm chỗ gửi và chỗ ấp, trả về PC, nhận EXP cho họ tiến hóa và ấp/nở trứng. Pokémon gửi được giữ trong dữ liệu sở hữu để chia EXP và giữ UID, nhưng ẩn khỏi PC khả dụng và không thể được đưa vào đội qua kéo thả hoặc preset. EXP ngoài phiên giới hạn tám giờ. Đồng hồ trứng dùng thời gian thực và lưu qua reload.
- **Game Corner** có một lượt quay năm đường trả thưởng, dùng tiền trong game và nhận coin. Quầy đổi coin cập nhật đội hoặc PC và Pokédex. Số tiền, coin và quà được lưu cùng giao dịch.
- **Raids** vẫn cần hoàn thành Chương 14 để mở màn hình. Chưa tích hợp trận raid, lịch boss, phần thưởng và bảng xếp hạng.

## Nguồn và giới hạn

Đối chiếu [Day Care](reference/2026-11-14/live-pension.json), [Game Corner](reference/2026-11-14/live-casino.json), [Raid bị khóa](reference/2026-11-14/live-raid-locked-menu.json) và các hằng số tính năng trong cache `public/bundle/app.f9da276408.js` (SHA256 `2477e9e4a7aa5ea636876f126e64985984b1cf5641b4a18aa8cb53cf92cb7be7`). Giao diện Activities được viết riêng. Phí máy quay dùng mức Kanto 1.000 ₽ đã ghi trong cấu hình cache; ảnh chụp cũ hiển thị 2.500 ₽ trong ngữ cảnh khác. Mỗi cột dùng tần suất ký hiệu tương ứng và rút độc lập từng ô, nên tương quan giữa các hàng không tái hiện dải cuộn của bản ghi. Game Corner hiện giới hạn ở lượt quay x1 và quầy đổi thưởng. Pachinko, mốc thưởng tích lũy và tự quay chưa triển khai. Day Care chưa có berry tăng tốc và các tùy chọn thay/chuyển thứ tự trực tiếp. Bản ghi Raid chỉ xác nhận gate, còn cache có lịch và bảng xếp hạng phụ thuộc dữ liệu ngoài.

## Kiểm tra

- `npm test` 144/144, gồm phí gửi/ấp, giữ Pokémon ngoài đội, EXP một lần qua reload, nở trứng một lần, trừ tiền quay và tiêu coin đổi quà.
- Chromium 6/6 nhóm Activities, Kanto QA, Progress desktop/mobile và Pokédex Where to find. Fixture đánh dấu hoàn thành League để kiểm menu Raid, chưa chạy trận raid.
- `npm run build` đạt với các cảnh báo đã có về bundle và khóa trùng trong hiệu ứng.
- Kanto QA mới có Ditto trong PC và 110.000 ₽ để thử gửi Pokémon, mua thêm chỗ và quay. Mở tab thử mới để nhận bộ dữ liệu mới.
