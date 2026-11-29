# Căn kích thước Team/PC và thanh chức năng

Thực hiện 18–19/11/2026, theo hai ảnh người dùng và yêu cầu sửa tiếp thanh chức năng PC. Không đổi save, đội hình, preset hoặc mở vùng mới.

## Nguồn và cách đối chiếu

- Dùng lại cache native build `663564f3c2`; [manifest nguồn](shell-2026-11-18-evidence/source.json). App SHA256 `c2b61ea28c0335d02aa8b394c7d25d289e64f70ea4d272907221f12a81ba207b`; CSS SHA256 `fba7bd13f9a9668e3f91affd6bf6531a1c8c641eef8a71d0179af21374ac9e33`.
- `scripts/audit-team-pc-geometry.mjs` chạy bundle native trong harness kiểm tra riêng, lưu [reference.json](team-pc-2026-11-18-evidence/reference.json), ảnh native và cấu trúc thanh PC. Không đưa App gốc vào production.
- Hai ảnh người dùng rộng khác nhau (1902 và 1888), khác vùng/level/loài. So fixture Kanto cùng dữ liệu tại viewport CSS 1902/1888/1440/1100/390/320, cao909. Sáu Pokémon đội Lv100; PC Lv20; kiểm thêm đội một con tại1902/390.
- Dừng idle animation chỉ trong phép đo để bounding box sprite không dao động; production giữ animation. Ảnh cần chờ sprite decode, không dùng ảnh trống lúc asset chưa tải làm bằng chứng hình ảnh.
- Harness ảnh clone phục vụ trực tiếp file `public/assets` bằng Playwright route (cùng byte trên đĩa), vì cold Vite có request ảnh treo trong lần chạy kiểm tra. Assert sprite naturalWidth68; không dùng mock artwork. Phép đo trước khi chờ ảnh không đủ để nghiệm thu hình ảnh.

## Thay đổi

- Căn preset: khung lead32px, padding/min-width từng nút, margin16px và hàng preset mobile theo CSS native.
- Nhãn level co theo nội dung; tên shiny được xuống dòng trên màn320px. Khôi phục badge hệ đúng font/padding/vị trí mobile; sửa line-height của mô tả ô trống để chiều cao hàng khớp.
- PC mobile dùng artwork46px và scale1,3. Bộ lọc hệ124px; nút đảo thứ tự34px.
- Bỏ phân trang60 con tự thêm; PC cuộn liên tục. Giữ khóa UID, kéo thả, lọc, preset và đội thu gọn khi cuộn.
- Thanh PC dùng cấu trúc native: desktop Search → Types → Shinies → Can evolve → Evolve all (nếu đủ điều kiện) → Sort/Direction. Mobile Search/Shinies/Evolve all/Sort and filter; bảng mở đặt Sort/Direction trên rồi Types/Can evolve. Types là bảng chọn nhiều hệ theo phép OR; đóng ngoài/Escape, trạng thái on và số bộ lọc theo nguồn. Không thêm nút Done vào thanh PC.
- Danh sách Sort theo native có Rank giữa Level và Rarity; rank thiếu ở dữ liệu cũ được coi0, clamp0–5 theo `Game.rankOf`, không tạo rank giả.
- CSS qua `scripts/extract-team-pc-geometry.mjs`, có hash guard; file sinh `src/styles/team-pc-geometry-reference.css`. React chỉ adapter `PcToolbar`, không chép nguyên màn native.
- Toolbar cần cả generic pixel-button rules: chỉ chép `.pc-filters` khiến font18/700 thay vì native16/600. Bỏ prefix `.pc-sticky` trùng khi scope để giữ margin-bottom0; reset width0 của adapter cũ trên `.pc-more` mobile. `[hidden]` được bảo vệ riêng trong toolbar, tránh display rule làm hiện bảng hệ/Evolve all0.

## Kiểm tra và giới hạn

- Sau bổ sung toolbar: collections/evolution-followup/geometry **25/25 browser đạt** (`scratch/team-pc-toolbar-final2.log`); so khung/ô/EXP/bộ lọc/sprite sáu viewport với sai số dưới1px. Đội thiếu con và99 con PC vẫn cuộn tới cuối/hiện mini team. Bảng mobile mở có rect trùng native, Types multi-select lọc OR đúng. Rank **3/3 unit đạt** (`scratch/team-pc-sort.log`).
- Bổ sung kiểm đóng bảng khi click ô tìm kiếm (ngoài bảng) và Escape; chốt trước icon **2/2 đạt** (`scratch/team-pc-toolbar-close-final.log`). Phát hiện cuối khi xem ảnh: thiếu base `.shiny-ico` khiến nút mobile trống; generator nay trích cả SVG CSS native, test kiểm background-image/width thật. Kết quả chốt icon ghi ở dưới.
- Cold Vite từng làm ca đầu timeout ở page.goto30s, chưa tới kiểm game; helper collections cho60s. Lượt sau25/25 đạt. Không bỏ assertion scroll hoặc lọc để làm ca qua.
- Build TypeScript/Vite sau toolbar đạt20,55s, sau đóng ngoài đạt19,13s; cảnh báo chunk lớn và duplicate key cinematic đã tồn tại. Không chạy lại toàn core vì domain chỉ thêm rank sort và đã kiểm riêng.
- Chốt icon: **2/2 browser đạt**, `scratch/team-pc-toolbar-icons-final.log`; build cuối đạt **18,94s**, `scratch/team-pc-toolbar-build-final3.log`. Đã xem ảnh desktop và mobile mở bộ lọc sau khi sprite tải; biểu tượng shiny có SVG nền thật. [Số đo clone](team-pc-2026-11-18-evidence/local.json), [sai lệch](team-pc-2026-11-18-evidence/diff.json), [bảng mobile](team-pc-2026-11-18-evidence/local-toolbar-open.json).
- Native chỉ hiện Regions khi sở hữu nhiều vùng hoặc đang lọc vùng. Fixture chỉ Kanto nên không hiện Regions; không tự mở Johto để bắt chước ảnh tài khoản khác.
- **Quyết định 19/11/2026:** clone chưa nối Regions. Người dùng thống nhất để khi triển khai vùng thứ hai; đã thêm mục bắt buộc cùng tiêu chí desktop/mobile/multi-select trong [lộ trình Giai đoạn4–5](KE_HOACH_LAM_LAI_TOAN_BO_GAME.md). Không tính Regions vào các tính năng đã hoàn tất của đợt toolbar này. Lượt cập nhật quyết định chỉ sửa tài liệu.
- Native PC dùng virtualization; clone hiện render liên tục toàn danh sách. Đã kiểm100 con; hiệu năng hàng nghìn con chưa nghiệm thu.
- Mobile root tổng cao lệch4px do wrapper ngoài, trong khi các khối Team/PC được so riêng. Sidebar/drawer không thuộc đợt này.
- Phát hiện dữ liệu ngoài phạm vi: Vileplume Lv20 native hiện Acid, dữ liệu học chiêu đang pin cho clone cho Giga Drain, có thể làm nhãn xuống dòng khác. Không ép chiều cao để che khác nội dung; cần đợt đối chiếu learnset riêng. Moves/BattleFX/CaptureFX vẫn pin `b05c8cc201`.

## Chạy lại

```text
node scripts/audit-team-pc-geometry.mjs
node scripts/extract-team-pc-geometry.mjs
node scratch/visual-parity/run-browser-checks.mjs tests/team-pc-geometry.spec.ts tests/collections.spec.ts tests/evolution-followup.spec.ts
npm run build
```

Runner/cache trong scratch bị ignore; phục hồi theo manifest/hash trên khi đổi máy. Không chạy audit và sửa src đồng thời. Không coi fixture đạt là toàn bộ Team/PC hoặc toàn game giống100%.
