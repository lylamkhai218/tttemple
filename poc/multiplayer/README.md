# Multiplayer online pilot và WebSocket POC local

## Tên hiển thị và URL ngắn đang chuẩn bị

- Người chơi có bảng tên trên avatar; đổi tên được broadcast qua phòng. Tên là nội dung khách tự khai, chưa phải tài khoản hoặc danh tính đáng tin cậy.
- Durable Object dùng danh sách spawn tách nhau cho tối đa 20 người; Worker local `TestRoom` kế thừa cùng `GameRoom` để kiểm tra đúng luồng tên/spawn.
- `wrangler.alias.jsonc` chuẩn bị Worker `tttemple` chuyển tiếp toàn bộ request qua service binding tới `tttemple-multiplayer-online`. URL dự kiến là `https://tttemple.khaill22t89.workers.dev`, nhưng alias chưa được deploy hoặc xác nhận còn khả dụng. Tới khi deploy thành công, chỉ dùng URL dài hiện tại bên dưới.
- Xác minh cấu hình bằng `pnpm exec wrangler deploy --config poc/multiplayer/wrangler.alias.jsonc --dry-run`; deploy alias bằng cùng lệnh nhưng bỏ `--dry-run` khi môi trường có quyền Cloudflare. Alias không thay đổi Durable Object hoặc Worker gốc.
- Ngày 27/11/2026, local browser đã kiểm tra hai tab, tên riêng/broadcast, gõ chuông góc nhìn thứ nhất và thắp hương góc nhìn thứ nhất. Đây là thử nghiệm local, chưa phải bản deploy công khai.

## Pilot multiplayer online

- Chơi tại [https://tttemple-multiplayer-online.khaill22t89.workers.dev](https://tttemple-multiplayer-online.khaill22t89.workers.dev). Bản production tự kết nối tới một phòng chùa chung; không cần thêm `?phong-thu=1`.
- Worker riêng `tttemple-multiplayer-online` được cấu hình ở `wrangler.online.jsonc`, entry point `online-worker.mjs`; `game-room.mjs` chạy phòng dùng chung trên Durable Object SQLite. Cấu hình này độc lập với `wrangler.local.jsonc` và `wrangler.vite-preview`.
- Phòng cố định tối đa 20 kết nối; server kiểm tra tốc độ/vùng di chuyển, cửa, nghi lễ và chat. ID người chơi ngẫu nhiên, không phải tài khoản. Chat hiện công khai và không lưu server.
- Deploy hiện tại: ngày 27/11/2026, version `60e1c91d-14ad-41fa-a279-077a45836097`. Build, Wrangler dry-run, integration Worker local và `pnpm test` 67/67 đạt. Browser công khai xác nhận hai tab báo 2/20, avatar di chuyển được đồng bộ và chat tới tab còn lại. Đây là hai phiên browser cùng máy, chưa phải hai thiết bị/mạng riêng, thử 20 người, load test Cloudflare hoặc nghiệm thu bảo mật.
- Đây là pilot ẩn danh mở Internet, chưa có đăng nhập, phân quyền, kiểm duyệt chat hoặc rà soát bảo mật/toàn tải. Không nhập thông tin riêng tư. P1/P2 vẫn là cổng chưa đạt cho tài khoản và sử dụng như sản phẩm nội bộ.
- Để cập nhật Worker này: chạy `pnpm build`, rồi `pnpm exec wrangler deploy --config poc/multiplayer/wrangler.online.jsonc` với Wrangler đã xác thực đúng account. Lệnh deploy sẽ cập nhật Worker online này.

## POC WebSocket cục bộ

POC P4 dùng Durable Objects mô phỏng trong Wrangler và danh tính ngẫu nhiên. Không liên kết game công khai, không dùng tài khoản hoặc dữ liệu thật, không triển khai Worker này lên Internet. Server thử kiểm tra tần suất, tốc độ và va chạm cơ bản; client thử tự kết nối lại. Chưa có xác thực, chống gian lận đầy đủ hoặc quan sát và khôi phục production.

Phòng ghi event hợp lệ ra console Wrangler local khi vào phòng, phòng đầy hoặc ngắt kết nối. Chỉ ghi số kết nối hoặc mã trạng thái cố định; không ghi ID người chơi, tọa độ hoặc nội dung từ client. ID event ngẫu nhiên mới cho từng event, không dùng để theo dõi phiên. Không có lưu trữ bền vững, dashboard hay chính sách lưu log; log này chưa phải hệ thống quan sát production.

Khi WebSocket đóng hoặc báo lỗi, phòng gửi một thông báo `left` cho các client còn lại và chỉ phát một event ngắt kết nối cho cùng socket. Trạng thái đánh dấu đi theo attachment; đây là xử lý presence của POC local, chưa được xác minh bằng test trong thay đổi 25/11.

Client local dừng nhịp gửi vị trí và đóng socket ở `pagehide`. Nếu browser khôi phục trang từ back-forward cache (`pageshow.persisted`), client mở kết nối mới và dùng `welcome` làm snapshot hiện tại để dựng lại presence; nhân vật của client vẫn trở về vị trí spawn do server cấp. Khi tab chỉ bị ẩn, client tạm dừng nhịp gửi và retry timer; socket đang mở được giữ để presence không biến mất. Khi tab hiện lại, client tiếp tục gửi hoặc nối lại nếu socket đã đóng. Bốn unit test local bao phủ pagehide/pageshow, tab ẩn và retry, socket đang kết nối, cùng việc bỏ qua message từ socket cũ; đây là test logic với event target giả, chưa xác nhận BFCache hoặc background throttling thực trong browser.

Chạy `pnpm exec wrangler dev --config poc/multiplayer/wrangler.local.jsonc --port 8796` trong một cửa sổ. Chạy `node poc/multiplayer/check-local.mjs` trong cửa sổ khác. Chương trình kiểm tra hai kết nối, thay đổi vị trí, dữ liệu sai, ngắt và kết nối lại, cùng giới hạn 20 kết nối trên máy. Dừng Wrangler sau khi thử.

Pilot P4 online đã nối vào game và Worker Cloudflare; nghiệm thu P4 đầy đủ vẫn cần thử hai thiết bị/mạng riêng, vòng đời tab, reconnect và review an toàn. Tích hợp tài khoản hoặc dữ liệu nội bộ vẫn chờ P1/P2. P8 mới nghiệm thu tải, an toàn và quota.

Để nhìn POC trong game trên cùng máy: chạy thêm `pnpm dev` và mở URL Vite bằng hai tab với hậu tố `?phong-thu=1`. Nhân vật thứ hai là mô hình giả. Phòng quyết định và lưu trạng thái cửa; chỉ người ở gần được đổi trạng thái, không cho đóng khi có người ở ngưỡng cửa. Cửa được đồng bộ sang các tab và snapshot kết nối mới; khi kết nối lại, nhân vật trở về vị trí xuất phát. Chế độ này chỉ khởi tạo trên Vite development tại `127.0.0.1`, không bật trên bản build công khai.

Chạy `node poc/multiplayer/check-door-local.mjs` với vùng lưu local mới và cửa ban đầu đóng để kiểm tra đồng bộ, khoảng cách, va chạm và chặn đóng đè. Tùy chọn `--leave-open` để lại cửa mở phục vụ kiểm tra khởi động lại. Đây là thử nghiệm một máy, không phải xác thực hay kiểm thử server Cloudflare.

Vị trí nhân vật khác được nội suy theo thời gian giữa các bản tin để giảm giật hình. Đây không phải bù trễ mạng hoặc dự đoán chuyển động; cần kiểm tra cảm giác khi chơi thực tế.

Chế độ local có nút Chat thử. Tin nhắn chỉ chuyển qua các kết nối đang mở, không lưu server, hiển thị như văn bản thuần; người gửi được server gắn ID ngẫu nhiên, không phải tài khoản. Mỗi kết nối gửi cách nhau ít nhất 1,5 giây, mỗi tin tối đa 120 ký tự, tab giữ tối đa 30 dòng. Chỉ dùng dữ liệu giả; khi chạy phòng trên cổng 8796 có thể kiểm thử bằng `node poc/multiplayer/check-chat-local.mjs`. Không bật hoặc triển khai POC này cho người dùng thật.

### Nghi lễ đồng bộ trong phòng local

Khi game chạy với `?phong-thu=1`, ba thao tác thắp hương, gõ chuông và gõ mõ chỉ phát hiệu ứng sau khi Durable Object local xác nhận. Worker kiểm tra đúng loại nghi lễ, vị trí nhân vật gần điểm tương ứng, tối thiểu 1 giây giữa hai yêu cầu của cùng người và 250 ms giữa các yêu cầu trong cả phòng. Yêu cầu bị từ chối không tạo hiệu ứng. Các client nhận hiệu ứng khói/pulse; trình duyệt có thể chặn tự phát âm thanh ở người chỉ nhận sự kiện.

Khi chạy thêm Worker D1 local theo hướng dẫn trong `poc/beads/README.md`, tràng hạt cũng lưu vào SQLite D1 local. Mọi tab dùng chung danh tính giả `synthetic-local`; một lần vuốt tạo mã thao tác và chỉ tăng tổng sau khi server xác nhận. Nếu phản hồi bị timeout tổng hợp, client thử lại tối đa ba lần với cùng mã. Nếu chưa xác nhận sau đó, lần tương tác kế tiếp dùng lại mã còn chờ. Đây chỉ là chống trùng trong phiên tab hiện tại; đóng hoặc tải lại tab khi kết quả chưa rõ có thể làm mất mã chờ.

Chạy Worker bằng lệnh ở trên, chạy `pnpm dev` trong cửa sổ khác, rồi mở hai tab `http://127.0.0.1:5173/?phong-thu=1`. Đi tới cùng điểm hành lễ ở mỗi tab và bấm nút tương tác. Hai cửa sổ này chỉ là cùng một máy và cùng Worker local. Ngày 19/11/2026, hai tab đã kết nối đồng thời và hiển thị hai người; D1 local được đọc/ghi từ giao diện, một lần vuốt tạo một hạt và tab kia đọc được tổng mới khi mở lại tràng. Đây là dữ liệu giả trên cùng máy, chưa có đăng nhập, phân quyền, D1 production, retry qua mạng thật, phục hồi, kiểm tra Cloudflare hoặc thiết bị thật. Không deploy Worker phòng thử.

## Kiểm tra tải giới hạn local

Chạy `pnpm exec wrangler dev --config poc/multiplayer/wrangler.local.jsonc --port 8798`, rồi chạy `node poc/multiplayer/load-local.mjs`. Mặc định kịch bản localhost dùng 20 client giả, từ chối client thứ 21 và gửi 5 lượt di chuyển mỗi client, cách nhau ít nhất 250 ms. Có thể đặt `LOAD_CLIENTS` từ 2-20 và `LOAD_ROUNDS` từ 1-50 để tăng tải thử local; ví dụ 20 client x 20 vòng. Mỗi bản tin được chờ đến khi 19 client còn lại nhận đủ hoặc timeout; đo độ trễ trên cùng máy. Đây không phải thử 20 người thật, mạng Internet, quota Cloudflare hoặc nghiệm thu tải production. Dừng Wrangler sau khi thử.

Với cùng server ở cổng 8798, `node poc/multiplayer/abuse-local.mjs` thử 8 đầu vào bất thường, kiểm tra snapshot không thay đổi và phòng vẫn xử lý di chuyển hợp lệ. Đây không phải kiểm thử xâm nhập hoặc bằng chứng xác thực.

### Kết quả local 27/11/2026

- `check-online-local.mjs` với `wrangler.online.jsonc`: assets/health trả 200, API sai 404, HTTP thường 426 và WebSocket khác Origin 403.
- `check-local.mjs`, `check-door-local.mjs` và `check-chat-local.mjs` với `wrangler.local.jsonc` đều đạt: spawn/name/movement/reconnect/capacity 20, cửa và va chạm, chat plain-text, giới hạn nhịp và độ dài.
- Harness tải dùng vị trí spawn hiện tại của từng người, di chuyển 0,1 m mỗi vòng. Một lượt 20 client x 5 vòng nhận đủ 1.900/1.900 bản tin; client 21 bị từ chối, không có correction hoặc disconnect ngoài dự kiến. Độ trễ nhận trên cùng máy: p50 22,37 ms, p95 35,68 ms, max 40,65 ms.
- Abuse check với 8 payload sai xác nhận snapshot không đổi, không broadcast vị trí sai và room vẫn nhận movement hợp lệ.
- Stress smoke mới nhất dùng 20 client giả x 50 vòng: nhận đủ 19.000/19.000 broadcast, client 21 bị từ chối, corrections/disconnect ngoài dự kiến bằng 0; p50/p95/max 16,59/29,31/36,40 ms trên cùng máy. Chạy tiếp abuse check: 8 payload lỗi không đổi snapshot, không broadcast dữ liệu sai, room vẫn nhận move hợp lệ.
- Kết quả chỉ là test Wrangler local trên cùng máy. Không đại diện Internet, tải kéo dài, 20 người thật, quota Cloudflare, bảo mật production hoặc BFCache; kiểm tra back navigation bằng browser chỉ xác nhận trang quay lại trạng thái có một người kết nối.
