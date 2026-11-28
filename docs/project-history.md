# Nhật ký dự án TTTemple

Chỉ bổ sung mục mới. Ngày theo múi giờ Việt Nam. Thông tin đã thay đổi được đính chính ở mục sau, không viết lại lịch sử.

## 18/11/2026 - Thiết lập nhật ký

- Người dùng yêu cầu dùng dấu gạch nối đơn trong văn xuôi và bảo toàn ngữ cảnh, bài học dự án. Quy tắc cho agent được đặt tại `AGENTS.md`.
- Tại thời điểm lập nhật ký, repo chưa có `AGENTS.md`; `HANDOFF.md` và bảng trạng thái có thể được sửa trực tiếp. Lịch sử Git cục bộ chỉ chứng minh các bản đã commit, không chứng minh mọi chi tiết trong các phiên trước được bảo toàn.
- Nguồn hiện trạng: `HANDOFF.md`, `specs/tasks-and-gates.md`, `specs/game-review.md`, `poc/auth/README.md`, Git và các phiên làm việc trước. Không coi các tài liệu hoặc trao đổi không còn truy cập được là đã kiểm chứng.
- Bản game thử riêng đã mở theo yêu cầu cho IP được Cloudflare nhận diện tại Việt Nam; đây chưa phải xác thực người dùng. Tài khoản, nhiều người và số hạt đồng bộ chưa triển khai.
- Người dùng không muốn thêm thẻ để kích hoạt Cloudflare Zero Trust. Không kích hoạt gói yêu cầu thẻ hoặc mở rộng thanh toán khi chưa có chỉ dẫn mới.
- POC: Web Crypto từ chối PBKDF2 600.000 vòng; một mẫu scrypt trên Cloudflare ghi 250 ms CPU, chưa chứng minh phù hợp Free. Phiên SQLite cục bộ chưa chứng minh tính an toàn trên Cloudflare. Xem `poc/auth/README.md` để biết giới hạn phép đo.
- Bài học: xóa trường cấu hình cron không đủ để kết luận lịch đã tắt; dùng `triggers.crons: []`, đưa Worker thử về trạng thái không xử lý và kiểm tra lịch thực tế qua API.

## 18/11/2026 - Kiểm tra cổng P1 và P2

- Bổ sung POC D1 giả lập tại `poc/auth/d1-local-experiment.mjs`; Wrangler 4.164.0 hiển thị D1 ở chế độ local. Sự kiện thử cục bộ trả `outcome: ok`, log xác nhận chỉ còn một phiên hợp lệ sau hai yêu cầu đồng thời, kiểm tra hết hạn và khóa tài khoản đạt. Dữ liệu và mã token đều giả. Đây chưa phải phép đo D1 hoặc kiểm thử bảo mật trên Cloudflare.
- Giữ nguyên lựa chọn không thêm thẻ. Zero Trust/Access chưa được kích hoạt; bản thử công khai theo IP Việt Nam không bảo vệ danh tính. P2 còn thiếu phương án xác thực an toàn phù hợp quota, kiểm chứng phiên trên hạ tầng thật và log cơ bản.
- Có thể phát triển nguyên mẫu mỹ thuật, UX, quan sát và thử nghiệm phòng nhiều người bằng dữ liệu giả song song; không công bố P3 - P5 đã đạt, không đưa tài khoản hoặc dữ liệu thật vào trước khi qua cổng liên quan. P8 - P10 và UAT cần bằng chứng kỹ thuật theo kế hoạch.

## 18/11/2026 - Mở cảnh bằng mây và kiểm tra Lighthouse

- Người dùng yêu cầu mở đầu bằng mây tách sang hai bên, kiểm tra Lighthouse và clean code. Màn chờ có trạng thái tải, tùy chọn tải lại, hỗ trợ giảm chuyển động; game mở sau khi tài nguyên do Three.js quản lý và khung hình đầu sẵn sàng. Chi tiết thực hiện tại `index.html`, `src/intro.js`, `src/intro.css` và `src/intro-clouds.svg`.
- Lighthouse 13.6.0 đo bản build local ở chế độ giả lập di động, Edge headless và CPU chậm giả lập 4 lần. Một lượt sau chỉnh sửa: performance 62, accessibility 100, best practices 100, SEO 91; FCP 0,8 giây, LCP 4,4 giây, TBT 980 ms, CLS 0. Đây là phép đo phòng thí nghiệm một lần, không phải số đo điện thoại thật hoặc mạng Cloudflare thực tế.
- Vẫn còn công việc: `src/main.js` gộp nhiều hệ thống game và khó bảo trì; bundle JavaScript còn cảnh báo lớn hơn 500 kB, LCP và công việc main thread cần phân tích thêm trên thiết bị thật. Không coi các điểm Lighthouse hoặc unit test là nghiệm thu hiệu năng game.

## 18/11/2026 - POC phòng nhiều người cục bộ

- Dựng thử phòng WebSocket tại `poc/multiplayer` bằng Durable Object giả lập của Wrangler 4.164.0, chỉ dùng localhost và ID ngẫu nhiên. Không đưa POC lên Internet hoặc nối vào bản game công khai.
- Chạy `node poc/multiplayer/check-local.mjs` khi Wrangler local đang mở: hai kết nối nhận thông tin nhau, di chuyển được gửi sang phía còn lại, tọa độ vượt phạm vi bị bỏ qua, ngắt và kết nối lại nhận danh sách mới, 20 kết nối được mở và kết nối thứ 21 bị từ chối. Đây là test chức năng cục bộ, không phải test tải 20 người thật hay đo Cloudflare.
- Chưa có xác thực, kiểm tra tốc độ/va chạm, phân quyền, rate limit, kết nối vào game, đồng bộ WebSocket sau lỗi mạng, telemetry và quan sát. P1 - P2 vẫn chưa đạt; P4 chưa nghiệm thu.

## 18/11/2026 - Kết nối POC vào game local

- Đính chính mục ngay trước: game ở chế độ Vite local với `?phong-thu=1` đã nối được phòng giả lập. Hai tab trên cùng máy hiển thị hai người; khi một tab di chuyển, tab còn lại thấy nhân vật giả ở vị trí mới; đóng một tab làm số người còn lại về một.
- Build production không chứa mã kết nối tới `127.0.0.1:8796`; bản công khai không có tính năng nhiều người. Các giới hạn về xác thực, tốc độ/va chạm, WebSocket, quan sát và nghiệm thu tại mục trước vẫn còn hiệu lực.
- 24 kiểm thử tự động và build đạt; test phòng WebSocket riêng cũng đạt trên Wrangler local. Chưa thử hai thiết bị độc lập hoặc triển khai Cloudflare.

## 18/11/2026 - Phòng thử kết nối lại và POC hạt D1

- P4: Durable Object cục bộ kiểm tra tọa độ, tần suất, tốc độ và va chạm theo từng đoạn; từ chối dịch chuyển bất thường. Thử hai tab cùng máy, ngắt và khởi động lại server thì hai tab kết nối lại; nhân vật trở về vị trí xuất phát. Cửa phía server luôn được coi là đóng trong POC. Kịch bản tự động kiểm tra 20 kết nối và từ chối kết nối thứ 21. Chưa kiểm thử hai thiết bị, xác thực hoặc triển khai Cloudflare.
- P5: POC D1 giả lập chỉ dùng danh tính synthetic, chưa nối vào game. Kiểm tra 10 lần gửi đồng thời cùng mã thao tác chỉ ghi một lần, gửi lại qua ngày, ranh giới 00:00 giờ Việt Nam và cách ly hai tài khoản giả đều thành công. Không dùng dữ liệu thật hoặc tạo D1 trên Cloudflare.
- Kiểm tra: `pnpm test` đạt 27 bài; `pnpm build` thành công, còn cảnh báo bundle lớn hơn 500 kB. P1 và P2 chưa qua cổng; P4 và P5 vẫn là thử nghiệm độc lập, chưa nghiệm thu hoặc phát hành.

## 18/11/2026 - POC quan sát phòng local

- P7: phòng WebSocket giả lập phát event theo hợp đồng khi vào phòng, phòng đầy và ngắt kết nối. Log ứng dụng chỉ có trạng thái hoặc số kết nối; không có ID người chơi, tọa độ hoặc nội dung client. Mỗi event có ID ngẫu nhiên riêng, không theo dõi phiên. Lỗi sink không làm gián đoạn phòng; unit test từ chối trường ngoài hợp đồng.
- Bằng chứng: Wrangler 4.164.0 local ghi event vào phòng và ngắt; kiểm tra mở 20 kết nối và từ chối kết nối thứ 21. `pnpm test` đạt 29 bài, `pnpm build` thành công với cảnh báo bundle lớn hơn 500 kB. Đây không phải đo tải người thật, không có dashboard, lưu bền vững hoặc triển khai Cloudflare. P1, P2 và P7 chưa đạt cổng.

## 18/11/2026 - Tối ưu P4 - P7 và giới hạn P2

- P2 chưa đạt ảnh hưởng đến tài khoản và phiên thật, đồng thời chặn nghiệm thu phòng nhiều người và số hạt gắn tài khoản. Có thể tiếp tục UX, đồ họa và POC giả lập độc lập, không kết luận an toàn hoặc đưa dữ liệu thật vào.
- P4: nhân vật khác trong phòng Vite local được nội suy giữa vị trí nhận được. Chưa kiểm tra cảm giác trên hai thiết bị hay mạng thật.
- P5: Wrangler D1 giả lập 4.164.0 báo `transaction_rollback: ok` khi một câu ghi lỗi; gửi lặp, ranh giới ngày và cách ly tài khoản giả vẫn đạt. Đây không phải phục hồi backup hay xác minh D1 triển khai.
- P6: chia sẻ hình học và vật liệu trong cảnh vườn. Đếm trên cùng mã Node/Three.js: 373 mesh không đổi; hình học riêng 165 xuống 90, vật liệu 29 xuống 21. Chưa đo draw call, FPS, điện thoại thật hoặc Lighthouse sau thay đổi; không khẳng định mức tăng tốc.
- P7: adapter log phòng thử ràng buộc số trường, trạng thái và số người trong phạm vi phòng; dữ liệu ngoài hợp đồng bị từ chối. `pnpm test` đạt 29 bài, build thành công với cảnh báo bundle > 500 kB. Không triển khai công khai, không thay đổi trạng thái các cổng.

## 18/11/2026 - P8 thử tải giới hạn cục bộ

- Bổ sung `poc/multiplayer/load-local.mjs` chỉ kết nối localhost: 20 client giả, 5 lượt gửi vị trí/client, chờ đủ bản tin mỗi lượt, khoảng nghỉ ít nhất 250 ms, thử từ chối client thứ 21. Mỗi lượt dự kiến 1.900 bản tin nhận, đo từ lúc client gửi đến lúc client khác nhận trên cùng máy.
- Wrangler 4.164.0, Node local: hai lần đều nhận 1.900/1.900, từ chối client thứ 21, không correction hoặc ngắt ngoài dự kiến. p50/p95/max lần một 20,23/30,80/34,82 ms; lần hai 18,59/38,25/47,23 ms. `pnpm test` đạt 29 bài và build thành công; vẫn có cảnh báo bundle > 500 kB.
- Đây chỉ là thử ngắn theo lượt, không phải đo 20 người thật, mạng hoặc Cloudflare, kiểm thử tải kéo dài, xác thực hay an ninh. Còn quota, backup/restore và rollback triển khai; P8 chưa đạt và P1 - P2 vẫn là phụ thuộc. Đã dừng Wrangler local sau thử, không triển khai hoặc tạo tài nguyên Cloudflare.

## 18/11/2026 - Chuẩn bị P9 và kiểm tra đầu vào phòng local

- P9 chưa mở nghiệm thu vì P1 - P8 và các điều kiện tài khoản, thiết bị chưa hoàn tất. Bổ sung `specs/uat-runbook.md` liên kết ma trận TC01 - TC12, điều kiện mở, cách ghi kết quả và yêu cầu không ghi dữ liệu nhạy cảm. Không coi tài liệu hoặc thử nghiệm local là UAT.
- P8: `poc/multiplayer/abuse-local.mjs` gửi 8 trường hợp giả gồm JSON lỗi, kiểu sai, tọa độ ngoài phạm vi, bản tin quá dài, loại sai và dữ liệu nhị phân đến phòng Wrangler 4.164.0 local. Snapshot không đổi, không phát chuyển động sai; di chuyển hợp lệ sau đó thành công. Đây chỉ là số trường hợp hữu hạn, chưa phải đánh giá xâm nhập, chống lạm dụng hay xác thực.
- `pnpm test` đạt 29 bài. Đã dừng server local; không triển khai hay dùng dữ liệu thật.

## 18/11/2026 - Lời chào, định hướng vui nhẹ và yêu cầu chat

- Người dùng đồng ý cập nhật lời chào và hướng dẫn, chọn cách xưng hô thí chủ; mục đích là ghé chùa thư giãn, gõ mõ hoặc thắp hương sau khi căng thẳng với khách hàng. Không xem đây là cam kết sức khỏe hay điều trị.
- Người dùng yêu cầu tài khoản `khaill` hiển thị là trụ trì; yêu cầu này phụ thuộc tài khoản xác thực P2 - P3, không gán vai trò theo tên tự nhập ở bản thử. Quyền quản trị cần được kiểm tra riêng ở server.
- Người dùng đề nghị có chat, thay đổi chủ trương không thêm chat trong `specs/constitution-and-spec.md` và AP ban đầu. Ghi đề xuất, phụ thuộc và điều kiện trong `specs/story-and-social.md`; chưa triển khai chat, chưa quyết định thời gian lưu hay quyền quản lý. Không ghi nội dung chat vào log kỹ thuật mặc định.
- Đã cập nhật lời chào, hướng dẫn và nút mở lại trên bản local; 29 test và build thành công, còn cảnh báo bundle. Đã xem lời chào và thao tác ẩn/mở hướng dẫn trên trình duyệt desktop; chưa kiểm thử điện thoại thật, chưa triển khai bản công khai.

## 18/11/2026 - POC chat và vai trò, góc nhìn mở đầu

- Đã thêm chat văn bản thử trong phòng WebSocket local, chỉ dùng dữ liệu giả. Server gắn ID ngẫu nhiên, từ chối tin dài hơn 120 ký tự hoặc gửi trong vòng 1,5 giây; client dùng textContent, không tạo liên kết, giữ tối đa 30 dòng trên tab. Không lưu lịch sử server, chưa có xác thực, quản lý lạm dụng hay chính sách lưu production. Game build production không chứa kết nối phòng thử; không triển khai chat công khai.
- Hai tab Vite cùng máy đã trao đổi tin giả; script `check-chat-local.mjs` kiểm tra gắn ID phía server, giới hạn tần suất, độ dài. Script phòng cũ đạt di chuyển, từ chối dịch chuyển, ngắt/kết nối lại, 20 người và từ chối người thứ 21. Không coi đó là kiểm tra hai thiết bị hay bảo mật hoàn chỉnh.
- Thêm role fixture chỉ dùng ID tổng hợp đáng tin cậy giả lập và kiểm thử không gán trụ trì theo tên `khaill` do người dùng nhập. Chưa có tài khoản, quyền hoặc vai trò trụ trì thật; cần P2 - P3 trước khi nối vào game.
- Đặt camera ở góc nhìn sân chùa ngay khung hình đầu và bổ sung lời nhắc ngắn khi gõ chuông. Chưa nghe kiểm tra trên loa hoặc đo trên điện thoại thật. `pnpm test` đạt 31 bài; build thành công, cảnh báo bundle lớn hơn 500 kB. Wrangler và Vite thử đã dừng.

## 18/11/2026 - Logo và favicon cho bản chơi thử

- Người dùng cung cấp `public/Logo_TTTemple.png` và `public/favicon.png`. Giữ nguyên PNG gốc; cắt khoảng trống và chuyển sang WebP: logo 1.718.137 xuống 21.740 byte, favicon 802.910 xuống 22.580 byte. Bản favicon giữ kênh trong suốt. Giao diện mở đầu và góc game dùng logo, favicon dùng WebP. `public/.assetsignore` loại hai ảnh gốc khỏi upload Worker, không xóa file gốc.
- `pnpm test` đạt 31 bài; `pnpm build` và `wrangler deploy --dry-run` thành công, còn cảnh báo JS > 500 kB. Đã triển khai Worker thử `tttemple-vite-test`, phiên bản `b8bdbac0-119f-4c81-89fb-b00a1aedadf6`; trang, logo và favicon trả HTTP 200 từ kết nối hiện tại; quan sát logo trong game. Worker vẫn có kiểm tra country VN, nhưng chưa thử từ IP nước ngoài thực tế. Không triển khai Worker chat local hay tạo tài khoản thật.
- Đây là tiến triển P1/P6, chưa phải nghiệm thu mỹ thuật trên thiết bị thật; P2 chưa đạt và vẫn chặn xác thực, tài khoản, dữ liệu đồng bộ thật. Build hiện tại được triển khai trực tiếp từ máy, không đại diện CI cho commit mới.

## 18/11/2026 - Khảo sát chữ ký khóa công khai cho P2

- Thêm thử nghiệm ECDSA P-256 với dữ liệu giả, không endpoint xác thực, không lưu khóa và không triển khai từ xa. Wrangler 4.164.0 local cho kết quả chữ ký hợp lệ được chấp nhận, challenge hoặc chữ ký bị sửa bị từ chối. Đây là kiểm tra chức năng, chưa có số đo CPU hay quota Cloudflare.
- Thêm fixture challenge chỉ trong bộ nhớ một tiến trình; unit test kiểm tra sai tài khoản, hết hạn, hai lần xác minh đồng thời và replay. `pnpm test` đạt 34 bài. Giới hạn: không có lưu trữ phân tán, đăng ký, khôi phục hay hệ thống phiên thật.
- Đây không phải WebAuthn/passkey, không chọn phương án thay thế mật khẩu và không thay đổi yêu cầu đổi mật khẩu. Nếu xét passkey thật cần kiểm tra origin, RP ID, dữ liệu xác thực, user verification, đăng ký và khôi phục, kiểm tra Cloudflare và có quyết định sản phẩm. P2 chưa đạt. Nguồn: tài liệu Cloudflare Web Crypto và W3C WebAuthn liên kết trong `poc/auth/README.md`.

## 18/11/2026 - Thử đo chữ ký trên Worker Cloudflare riêng

- `wrangler dev --remote --test-scheduled` khởi tạo preview nhưng lệnh kích hoạt nhận lỗi Cloudflare 1042, không có kết quả xác thực hoặc CPU. Preview đã dừng.
- Triển khai Worker thử riêng `tttemple-auth-poc` với mã chữ ký giả, phiên bản `8856c978-afc4-408b-93bb-f4ba37d8124a`, tạm đặt cron mỗi phút; tail lần đầu bị ECONNRESET, nối lại không thấy sự kiện trong thời gian chờ. Dashboard không có event một giờ tại lúc xem và ghi sự kiện có thể trễ; API truy vấn log qua token Wrangler trả 403. Không khẳng định phép thử đã chạy, thành công hay có số CPU.
- Đã khôi phục Worker idle phiên bản `3a00527a-39eb-4867-b40e-db2ba1100b04`, API lịch trả `schedules: []`; dashboard cho thấy workers.dev bị tắt, không có route, và gói Workers Free. File cấu hình thử cũng đã đưa về cron rỗng. Thay đổi chỉ ở Worker thử, không thay đổi bản game và không dùng dữ liệu thật. P2 chưa đạt.

## 18/11/2026 - Kiểm thử phiên giả trên D1 từ xa

- Kiểm tra dashboard sau độ trễ vẫn không thấy event ECDSA của lần trước; không suy kết luận về CPU hoặc việc cron đã chạy. Đã tiếp tục bằng thử nghiệm độc lập D1 remote binding.
- Tạo D1 riêng `tttemple-session-synthetic-20261118`, ID `c24d52d2-dbd8-4f1f-8999-410cf05c614e`, tại APAC. Wrangler 4.164.0 hiển thị D1 `remote`, trong khi Worker thực thi local. Bốn lượt tuần tự với dữ liệu giả đều báo một phiên hợp lệ sau hai lệnh cấp đồng thời, kiểm tra hết hạn và khóa tài khoản đạt. Tên `d1-local-session` trong log là nhãn mã cũ, không thể dùng để xác định chế độ binding của lượt này.
- Truy vấn `wrangler d1 execute --remote` đối chiếu ID, thấy hai bảng `poc_accounts` và `poc_sessions`, kết quả từ D1 primary vùng APAC. D1 thử riêng đã xóa thành công; `wrangler d1 list` sau đó không còn database thử. Không đụng dữ liệu thật, không tạo tài khoản thật, không thay đổi game.
- `pnpm test` đạt 34 bài. Kết quả không chứng minh đăng nhập an toàn, tính nhất quán nhiều Worker, hệ thống phiên production, phục hồi, chi phí ở quy mô thật hoặc CPU Worker Cloudflare; P2 vẫn chưa đạt.

## 18/11/2026 - Tối ưu và tách vòng lặp game

- Tách tính toán camera sang `src/camera-controller.js`, tái sử dụng vector; tách chọn điểm nghi lễ sang `src/stations.js`, dùng một lượt tính và so sánh bình phương khoảng cách. Vòng render dễ đọc hơn, tránh truy vấn `.card`, tạo mảng phím và cập nhật nhãn nghi lễ mỗi khung hình. Giữ cấu trúc va chạm và hành vi cũ.
- Test so sánh công thức camera cho góc nhìn thứ nhất/thứ ba, trong/ngoài chính điện và cửa mở/đóng; test bán kính và trường hợp bằng nhau. Tổng `pnpm test` 37 bài đạt; build đạt, JS 529,51 kB và còn cảnh báo > 500 kB.
- Trên trình duyệt desktop local đã thử đổi góc nhìn, di chuyển tới tràng hạt và bấm tăng một hạt. Microbenchmark Node một lần, 500.000 lượt và 100 vị trí giả, kiểm tra đầu ra tương đương: cách cũ 155,80 ms, cách mới 18,41 ms. Đây không phải FPS, Lighthouse, đo điện thoại hoặc cam kết tốc độ thực tế. Chưa triển khai thay đổi lên Cloudflare.

## 18/11/2026 - Cảnh báo trình duyệt trong ứng dụng

- Theo yêu cầu, game nhận diện một số dấu hiệu trình duyệt nhúng Zalo, Facebook/Messenger, Instagram, LINE, TikTok, Google/Twitter và Android WebView; các trường hợp nhận diện được thấy hướng dẫn mở ngoài trước khi tải game. Android có nút thử mở trình duyệt qua intent; iPhone được hướng dẫn dùng menu ứng dụng hoặc sao chép liên kết vào Safari. Sao chép bỏ query và fragment để không mang theo dữ liệu nhạy cảm có thể xuất hiện về sau. Không đảm bảo nhận diện mọi ứng dụng hoặc ép iOS mở Safari.
- `pnpm test` đạt 39 bài; build và Wrangler dry-run thành công. Mô phỏng giao diện Zalo/iPhone trong trình duyệt desktop, xác nhận nút sao chép; game bình thường tải được trên desktop local và bản thử Cloudflare. Chưa kiểm tra bằng Zalo/Facebook trên iPhone/Android thật; nút Android phụ thuộc ứng dụng và hệ điều hành.
- Triển khai Worker thử `tttemple-vite-test` phiên bản `d31f763e-ccb5-42b0-95dd-e9736cc9de00`, vẫn dùng lọc quốc gia của Worker. Bản build này cũng đưa lên các thay đổi tối ưu camera và vòng lặp ghi ở mục trước. Không thay đổi P2 hoặc triển khai chat thử.

## 18/11/2026 - P5 thử lại thao tác hạt khi timeout

- Thêm `poc/beads/retry-local.mjs` chỉ dùng trong POC, thử lại tối đa ba lần đối với lỗi timeout tổng hợp và giữ nguyên operation ID; lỗi khác không retry. Khi hết lần thử, trạng thái ghi có thể chưa rõ, không được suy đoán kết quả.
- Kịch bản tạo timeout giả trước khi ghi và sau khi ghi nhưng trước phản hồi, xác minh mỗi thao tác chỉ ghi một lần. D1 giả lập local và Worker local nối remote binding tới D1 thử APAC đều báo thành công; truy vấn trực tiếp primary từ xa xác nhận mỗi tài khoản giả có đúng một dòng. Không mô phỏng timeout mạng thực hoặc đóng tab, chưa nối game.
- D1 `tttemple-beads-synthetic-20261118`, ID `75fafcd2-c426-409a-aba9-7bff3108471f`, chỉ chứa dữ liệu giả, đã xóa sau phép thử; `wrangler d1 list` xác nhận không còn D1 thử. `pnpm test` đạt 41 bài. P2 và P5 chưa đạt, không tạo tài khoản hoặc triển khai chức năng hạt thật.

## 18/11/2026 - P4 đồng bộ cửa phòng local

- Đính chính giới hạn cửa luôn đóng ghi tại mục `Phòng thử kết nối lại và POC hạt D1`: phòng thử hiện lưu và phát trạng thái cửa, kiểm tra yêu cầu ở gần cửa và từ chối đóng khi có người trong vùng ngưỡng mở rộng theo bán kính va chạm. Di chuyển phía server dùng trạng thái cửa; khi mất kết nối, game local không tự đổi cửa.
- Wrangler 4.164.0 local với vùng lưu thử riêng: kịch bản giả kiểm tra từ chối điều khiển từ xa, phát trạng thái tới hai kết nối, snapshot kết nối mới, đi qua cửa mở, không đóng đè người, mở/đóng; khởi động lại Wrangler vẫn nhận trạng thái cửa mở. Hai tab Vite cùng máy nhận thông báo cửa đóng rồi mở. Hồi quy 20 kết nối và client thứ 21 đạt.
- `pnpm test` đạt 42 bài, build thành công với cảnh báo bundle lớn hơn 500 kB. POC chưa xác thực, chưa thử mạng/thiết bị thực hoặc Cloudflare, vị trí người kết nối lại về điểm xuất phát; P2 và P4 chưa đạt. Không đưa phòng thử lên game công khai.

## 18/11/2026 - Thêm nghi lễ được server local xác nhận

- Trong POC P4/P5 bật riêng bằng `?phong-thu=1` ở Vite localhost, Worker Durable Object kiểm tra ba nghi lễ `incense`, `bell`, `fish`, vị trí server hiện biết và giới hạn nhịp 1 giây/người, 250 ms/phòng. Chỉ sau xác nhận Worker mới phát event cho cả phòng. Event `ritual_result` dùng trường đã có trong hợp đồng và không ghi actor ID, nội dung chat hay tọa độ; lỗi vị trí được ghi bằng mã `forbidden`.
- Game phát khói thắp hương tại cùng vị trí giữa các tab; chuông/mõ phát pulse và thử phát âm thanh khi nhận event. Âm thanh phía người nhận vẫn phụ thuộc chính sách autoplay của trình duyệt. Bản chơi thường và build production không khởi tạo kết nối phòng thử. Số tràng hạt vẫn chỉ lưu trong localStorage; POC D1 chưa nối vào game.
- Thay đổi mã trong `poc/multiplayer/ritual-rules.mjs`, `poc/multiplayer/worker.mjs`, `poc/multiplayer/telemetry.mjs`, `src/multiplayer-dev.js` và `src/main.js`. Chỉ đọc lại mã và hợp đồng trong lượt này; chưa chạy test, build hoặc hai tab sau thay đổi. P2 chưa đạt; P4/P5 vẫn là POC chưa nghiệm thu, không triển khai Cloudflare.

## 18/11/2026 - Kiểm tra quy tắc nghi lễ local

- Bổ sung kiểm tra quy tắc cho ba điểm nghi lễ, từ chối loại không hợp lệ, vị trí xa và giới hạn nhịp của người chơi và phòng. `pnpm test` đạt 43 bài; `pnpm build` thành công, cảnh báo gói JavaScript 528,57 kB. Các kiểm tra này chưa xác minh WebSocket, hiệu ứng hai tab hoặc âm thanh thiết bị.
- P2 và P4/P5 vẫn chưa đạt; chưa triển khai thay đổi lên Cloudflare. Cần thử luồng phòng và thiết bị thật trước nghiệm thu.

## 19/11/2026 - Nối giao diện tràng hạt vào POC D1 local

- Chế độ `?phong-thu=1` gọi Worker local tại cổng 8797 cho lượt đọc và ghi hạt. Worker tự gắn danh tính giả `synthetic-local`, lấy giờ server để tính ngày Việt Nam, từ chối payload có trường thừa và dùng mã UUID làm khóa chống ghi trùng. Giao diện chỉ tăng tổng sau khi nhận kết quả từ D1; timeout thử tối đa ba lần với cùng mã và giữ mã đó trong bộ nhớ tab nếu vẫn chưa rõ kết quả.
- Bài thử scheduled hiện có xóa dữ liệu trước khi chạy; hướng dẫn dùng một vùng lưu riêng cho kịch bản đó để không xóa số hạt của phiên game local. Không tạo database Cloudflare, không dùng danh tính thật.
- `pnpm build` thành công, 27 module; bundle JavaScript 528,63 kB và còn cảnh báo trên 500 kB. Chưa chạy Worker, chưa kiểm tra request trình duyệt, hai tab, retry mạng, test suite hoặc thiết bị. P5 vẫn là POC chưa đạt; P2 chưa đạt, không đưa lên Cloudflare.

## 19/11/2026 - Review lien phong va kiem tra P4-P6

- Hai agent review doc lap theo vai tro senior tech va game artist. Day la review noi bo bang agent AI, khong phai danh gia cua chuyen gia nguoi that 30 nam hoac nghiem thu my thuat. Chi tiet o `specs/reviews/2026-11-19-cross-discipline.md`.
- Tech xac nhan P1 con can xac minh CI va cau hinh Workers cho Vite tren commit hien tai; loc quoc gia khong phai dang nhap. P2 chua chot xac thuc/quota. P3 cho P2 va dau vao tai khoan. Khong mo cac tinh nang production phu thuoc xac thuc.
- Artist giu dinh huong choi nhe sau cac cuoc tro chuyen kho voi khach hang. Uu tien silhouette mai chinh dien va khung anh Phat 2D co chu y; kiem tra khoang trong mobile, vuot trang hat va chat luong tren thiet bi truoc khi nghiem thu P6.
- Trang nhan vat mac dinh an khi loi chao dang mo; mo panel nhan vat tu dong dong loi chao. Tren viewport browser 390 x 844, loi chao nam sau cum nut tren cung, chat thu an khi loi chao mo va trang thai phong dat duoi logo thay vi chong joystick.
- P5 local: `renderBeadCount` chi danh dau/animate hat hien tai va hien tien trinh hoan thanh du 20 hat trong mot vong. Moi lan mo trang doc lai tong tu D1 local de dong bo so moi giua tab. Moi lan bam hoac mot lan vuot trong browser tao dung mot thao tac.
- Bang chung local: Wrangler 4.164.0 tren cong 8796 (Durable Object phong thu) va 8797 (D1), Vite tren 5173, vung luu `.wrangler/beads-review-2026-11-19` tach rieng. Hai tab Vite cung may ket noi phong; giao dien bao 2 nguoi. D1 local tang tu 1 len 2 sau bam, tab hai doc 2 roi vuot mot lan len 3, tab mot mo lai doc 3. Gui lai cung operation ID qua API khong tao dong thu hai. Khong phai hai thiet bi, Cloudflare D1 da deploy hay retry tren mang that.
- `pnpm test` dat 43 bai; `pnpm build` thanh cong voi 27 module. Bundle game chinh 529,44 kB, con canh bao Vite tren 500 kB. Build production khong chua `127.0.0.1:8797`, `beads-local` hoac `synthetic-local`. Day chua phai so do FPS hoac Lighthouse.
- Lighthouse CLI va MCP performance trace khong co san; khong tao score hay Core Web Vitals gia lap. Chua co nghiem thu iPhone/Android. Da dung toan bo server local; khong deploy, commit hoac push.

## 19/11/2026 - Dinh chinh cach trinh bay muc review

- Muc `Review lien phong va kiem tra P4-P6` ngay truoc bi thieu dau tieng Viet do loi nhap lieu. Giu nguyen muc do theo quy tac append-only. Ban doc co dau va cung bang chung review nam trong `specs/reviews/2026-11-19-cross-discipline.md`; trang thai phase duoc cap nhat trong `specs/tasks-and-gates.md` va `HANDOFF.md`.

## 19/11/2026 - Bổ sung xác minh P1 qua Cloudflare API

- Cloudflare API read-only lúc 03:06 UTC xác nhận Worker `tttemple-vite-test` có assets, `workers.dev` bật, Preview URLs tắt, không có custom route; phiên bản mới nhất `d31f763e-ccb5-42b0-95dd-e9736cc9de00` nhận 100% traffic và được deploy bằng Wrangler ngày 18/11. Cấu hình hiện nằm tại `poc/vite-preview/wrangler.jsonc`, Worker chỉ cho request có `request.cf.country === 'VN'`.
- Đính chính phạm vi review trước đó: cấu hình Workers cho Vite đã có và bản thử đang chạy; phần chưa xác minh là CI cho commit `d17ad53`, quy trình deploy/rollback từ GitHub và kiểm tra từ IP ngoài Việt Nam. Lọc quốc gia vẫn không phải đăng nhập.
- Yêu cầu đọc trạng thái CI commit hiện tại qua GitHub connector lỗi transport; không có bằng chứng CI mới. Không thay đổi Worker hay traffic.

## 19/11/2026 - Sửa ô tên mobile và bố cục landscape

- Tăng cỡ chữ tên/chọn nhân vật trên mobile lên 16px để tránh cơ chế tự phóng to khi focus trên Safari iOS, giữ viewport không khóa phóng to trợ năng và tăng chiều cao vùng chạm tối thiểu lên 44px. Thêm bố cục ngang màn hình thấp, tính safe area, thu gọn logo và nút, đặt panel nhân vật ở góc phải; điều khiển cảm ứng dùng joystick hiện có theo media query coarse pointer.
- Đã quan sát giao diện local ở viewport 390 x 844 và 844 x 390. Ô tên là 16px/cao 44px; cảnh game phủ khung ngang, logo và hành động không chồng lên nhau. Đây là kiểm tra browser desktop bằng viewport, không phải thiết bị thật hoặc kiểm chứng hành vi Safari.
- `pnpm build` đạt, 27 module; bundle game 529,51 kB (gzip 138,31 kB), còn cảnh báo Vite trên 500 kB. Chưa chạy `pnpm test`, không triển khai, commit hoặc push. Cần xác minh bàn phím, zoom focus, notch/safe area và joystick trên iPhone/Android thật trước khi đóng P6.

## 19/11/2026 - Điều tra báo lỗi không vào được game trên iPhone Safari

- Nguồn là ảnh người dùng ghi nhận 23:00 ngày 18/11/2026, tương ứng 16:00 UTC. Màn hình fallback là chuỗi riêng trong `src/boot.js`, được đặt khi `import('./main.js')` reject; điều này xác định lỗi ở tải hoặc khởi tạo module client, không xác định exception cụ thể. Game hiện chưa có join phòng production.
- Cloudflare API: deployment đang chạy `d31f763e-ccb5-42b0-95dd-e9736cc9de00` được tạo 14:38:59 ICT ngày 18/11, không có deployment quanh 23:00. Workers GraphQL metrics khung 22:55-23:05 ghi 139 request và 139 subrequest ASSETS, 0 lỗi runtime; riêng 23:00 có 54 request/subrequest và 0 lỗi. Đây là số tổng hợp cho Worker, không gắn với user và không cung cấp HTTP status.
- Settings của script trả `observability: null`, `logpush: false`; Workers Observability query không có event trong khung incident. Vì thế không lấy được console/error stack phía client. Worker chặn quốc gia trước khi gọi ASSETS; mọi invocation có subrequest trong thống kê đi tiếp tới ASSETS, nên không có bằng chứng bộ lọc quốc gia là nguyên nhân của các request được thống kê.
- Mã dựng `THREE.WebGLRenderer` ở đầu `src/main.js`; Three.js r180 chỉ hỗ trợ WebGL 2. Context không tạo được có thể làm dynamic import reject. Đây là giả thuyết phù hợp nhưng chưa được chứng minh; Safari/WebKit có hỗ trợ WebGL 2 từ Safari 15, còn iOS version và model của máy báo lỗi chưa biết. Thử bản live qua Chromium desktop thành công, không thay thế thiết bị iOS.
- Không thay đổi mã, không bật logging, không deploy. Cần model/iOS version, WebGL 2 check và console/network capture trên máy thật để chốt nguyên nhân; nếu tái hiện cần lấy HTTP status của JS chunk.

## Bằng chứng cục bộ 19/11/2026 - Thu gọn HUD màn chơi

- Rà mã giao diện thấy lời chào lớn tự hiện lần đầu; phần hướng dẫn, chỉ đường tới điểm tương tác, chú thích logo, nhãn phiên bản, tên mặc định và mô tả phụ của nút nghi lễ cùng chiếm màn hình hoặc lặp nội dung. Đã ẩn hướng dẫn mặc định và cho mở bằng nút `?`; rút gọn header thành nút biểu tượng 44px có aria-label/title; bỏ chỉ đường cố định, nhãn mặc định trên avatar, mô tả lặp và phụ đề logo; thu ngắn toast nghi lễ. Trạng thái phòng local vẫn có nội dung cho trình đọc màn hình nhưng không chiếm diện tích nhìn.
- Giữ nút hành động nghi lễ theo ngữ cảnh khi đến gần điểm tương tác; nội dung hướng dẫn ngắn còn trong panel trợ giúp. Không thay đổi màn intro.
- `pnpm build` đạt, 27 module; bundle game 529,78 kB (gzip 138,21 kB), tiếp tục cảnh báo Vite trên 500 kB. `git diff --check` không phát hiện lỗi whitespace; PowerShell báo chuyển đổi LF/CRLF dự kiến cho các file đã sửa.
- Không kiểm tra hình ảnh trong browser vì môi trường không cho mở socket localhost; không chạy test suite, không deploy, commit hoặc push. Bản build xác nhận cú pháp/đóng gói, không thay thế kiểm tra viewport hay iPhone/Android thật. P6 vẫn chưa đạt.

## Bằng chứng cục bộ 19/11/2026 - P1 CI/rollback và P6 mái chùa

- GitHub API read-only: Actions run `44264957288` hoàn tất thành công cho branch `progress/2026-11-18`, commit `d17ad530a750f1c654e9c6de07246b34baa01bc0`. Workflow `.github/workflows/ci.yml` chỉ chạy `pnpm test` và `pnpm build`; chưa deploy.
- Cloudflare API read-only cho Worker `tttemple-vite-test`: version `d31f763e-ccb5-42b0-95dd-e9736cc9de00` nhận 100% traffic; version trước là `b8bdbac0-119f-4c81-89fb-b00a1aedadf6`, có tổng cộng 8 versions trong danh sách. Không thay đổi cấu hình hoặc traffic.
- Wrangler local 4.164 `rollback --help` và tài liệu Cloudflare xác nhận rollback lập tức tạo deployment mới trỏ 100% traffic tới version chọn. Đã thêm runbook `poc/vite-preview/README.md`; không chạy lệnh rollback. P1 còn thiếu quy trình deploy qua GitHub và kiểm tra bằng IP ngoài Việt Nam thực tế. P6 vẫn độc lập để tiếp tục.
- P6: thay mái phẳng bằng custom low-poly roof mesh có mặt cong và góc mái vút lên; thêm các đường gờ thưa; thêm viền gỗ vàng nổi quanh ảnh Phật. Cụm mái giảm từ 47 mesh xuống 12 mesh theo mã nguồn; chưa đo FPS/draw calls.
- `pnpm build` đạt với 28 module; bundle game 530,81 kB (gzip 138,60 kB), còn cảnh báo Vite trên 500 kB. Không xem được bản local trong browser ở môi trường hiện tại; không chạy test suite, không deploy, rollback, commit hoặc push. P1 và P6 vẫn chưa nghiệm thu.

## 19/11/2026 - Bật Workers Observability và rà Logpush

- Lý do trước đó chưa bật: mục điều tra incident ngày 19/11 ghi nhận logging đã hoãn tới khi đánh giá chi phí và mức thu thập dữ liệu. Sau khi kiểm tra tài liệu Cloudflare, Workers Logs/Traces trên Free không tính phí trước 01/12/2026; từ ngày đó Free có 0,5 GB ingestion/ngày, lưu 7 ngày, không tính phí vượt mức mà dừng ingestion khi chạm hạn mức. Workers Logs hiện có hạn mức 200.000 event/ngày và lưu 3 ngày tới hết 30/11. Nguồn: https://developers.cloudflare.com/observability/pricing/ và https://developers.cloudflare.com/workers/observability/logs/workers-logs/.
- Ngày 19/11 bật Workers Observability qua Cloudflare API cho `tttemple-vite-test` và `tttemple-auth-poc`: Logs enabled, invocation logs enabled, persist, sampling 100%; Traces enabled, persist, sampling 10%; `redact_query_string: true`. GET xác minh lại cùng cấu hình trên cả hai script. Đây là cập nhật cấu hình account từ xa, không sửa mã hoặc deploy Worker.
- Truy vấn Workers Observability API khoảng 03:34-04:04 UTC ngày 19/11 chạy thành công nhưng không trả event; vì vậy chỉ xác nhận cài đặt đã bật, chưa xác minh ingestion bằng request mới. Các log cũ của incident Safari lúc 16:00 UTC ngày 18/11 không thể khôi phục hồi tố.
- Cloudflare API trả `logpush:false` cho cả hai Worker; account không có Logpush job hoặc Workers Observability destination. Workers Trace Events Logpush chỉ dùng được trên Workers Paid và tính theo request; không nâng cấp plan, tạo destination, bật dịch vụ lưu trữ trả phí hoặc thay đổi billing. Nguồn: https://developers.cloudflare.com/workers/platform/pricing/#workers-trace-events-logpush.
- Kết luận: Logs và Traces đã bật để hỗ trợ sự cố tiếp theo, P7 chưa đạt đến khi xác minh event sau request mới và chốt quy trình dashboard/owner. Logpush chưa bật do giới hạn Workers Free và chưa có destination; cần Workers Paid và nơi nhận log để triển khai loại Worker Trace Events Logpush.

## 19/11/2026 - P6 giảm payload texture cảnh game

- Đổi import texture trong `src/main.js` sang WebP cho ảnh Phật, logo TTPC và logo T&T Vina. Giữ nguyên các PNG nguồn. Kích thước lần lượt: PNG 980.823 / 346.111 / 21.069 byte; WebP 57.164 / 70.698 / 20.440 byte. Tổng giảm từ 1.348.003 xuống 148.302 byte, tiết kiệm 1.199.701 byte, xấp xỉ 89%.
- Mở trực quan các bản WebP sau chuyển đổi: bố cục, màu và chi tiết chính nhìn vẫn nguyên ở ảnh Phật và hai logo; không giảm độ phân giải (600x800, 1200x800, 1000x620). Vì intro đợi texture của cảnh, giảm payload này có thể rút ngắn thời gian tải ảnh trước khi mở cảnh; chưa đo độ trễ mạng hay LCP thực tế.
- `pnpm build` thành công, 28 module. Ba texture trong output là 148,30 kB tổng; JavaScript `main` còn 530,81 kB (gzip 138,60 kB) và Vite vẫn cảnh báo chunk trên 500 kB; âm thanh WAV còn 322,32 kB. Không có Lighthouse/Core Web Vitals tool trong môi trường; không chạy test suite, không xem browser/điện thoại, không deploy, commit hoặc push. P6 chưa nghiệm thu.

## 19/11/2026 - Chuẩn bị deploy P1 từ GitHub vào Worker thử

- Tài liệu Cloudflare xác nhận `wrangler preview` tạo branch Preview riêng, nhưng Preview URL công khai mặc định và thiết lập Workers.dev Preview URL cần được bật. Để không mở thêm hostname hoặc đổi thiết lập production trong lượt này, chọn workflow thủ công nhắm Worker thử đã có `tttemple-vite-test`; job buộc chạy trên nhánh `progress/2026-11-18`, mặc định `SKIP`, chỉ deploy khi chọn `DEPLOY_PREVIEW`.
- Tạo `.github/workflows/deploy-preview.yml`: setup pnpm 11.15.1/Node 24, cài theo lockfile, dùng test và build hiện có, chạy `wrangler deploy --dry-run` trước `wrangler deploy`; token và account ID lấy từ GitHub Actions secrets. Workflow chưa commit/push/chạy, secrets chưa xác minh. Khi chạy, `wrangler deploy` đặt version mới vào 100% traffic của Worker thử, không phải thao tác vô hại; rollback đổi traffic ngay.
- Thêm cấu hình Observability Logs/Traces vào `poc/vite-preview/wrangler.jsonc` với cùng sampling và che query string như settings đã xác minh qua API, để lần deploy qua Wrangler không làm lệch cấu hình khai báo.
- Wrangler 4.164.0 local `deploy --dry-run --config poc/vite-preview/wrangler.jsonc` đọc 16 asset trong `dist`, nhận binding `ASSETS`, tổng Worker upload 0,51 KiB và thoát ở chế độ dry-run. Công cụ báo không ghi được file log dưới AppData do sandbox quyền, nhưng vẫn hoàn tất gói; không gọi Cloudflare API, không deploy.
- Không chạy workflow/test suite, không đổi GitHub secrets, traffic hay Cloudflare resource, không commit/push. P1 vẫn chưa đạt đến khi workflow được push/chạy, secrets được cấp, kết quả Worker thử được kiểm tra và IP ngoài Việt Nam được xác minh. Nguồn cấu hình: https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/ và https://developers.cloudflare.com/workers/previews/.

## 19/11/2026 - P2 đánh giá hướng xác thực trong giới hạn Free

- Đối chiếu POC hiện có với tài liệu Cloudflare và OWASP. Workers Free giới hạn 10 ms CPU mỗi HTTP request/Cron Trigger; mẫu scrypt tổng hợp đã ghi nhận 250 ms CPU, nên không phù hợp mức giới hạn này. PBKDF2-HMAC-SHA-256 600.000 vòng vẫn bị Workers Web Crypto từ chối. Không giảm mức băm hoặc đánh dấu P2 đạt từ một mẫu.
- API GET danh sách Access applications ngày 19/11 trả `access.api.error.not_enabled`. Không bật Zero Trust, thay billing, hay tạo cấu hình Access. Access/IdP cần định danh email/SSO và mapping tài khoản; không tương thích trực tiếp với luồng mật khẩu tạm hiện tại.
- Ghi ma trận và đề xuất trong `specs/p2-auth-assessment.md`: nếu giữ Workers Free và không thêm billing, thử passkey/WebAuthn bằng tài khoản giả là hướng đáng nghiên cứu; đây là đề xuất cần duyệt vì thay đổi AP. ECDSA fixture hiện có không phải WebAuthn và không chứng minh CPU/độ an toàn đầu-cuối.
- Không chạy benchmark/deploy hoặc test suite trong lượt đánh giá này; không sửa Worker từ xa. P2 vẫn chưa đạt; P1 không chặn P2, còn P3 và tích hợp tính năng chờ cổng P2.
- Nguồn: https://developers.cloudflare.com/workers/platform/limits/ ; https://developers.cloudflare.com/workers/configuration/cloudflare-access/ ; https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html ; https://www.w3.org/TR/webauthn-3/.

## 19/11/2026 - P2 POC WebAuthn và phép đo Cloudflare không có telemetry

- Nối tiếp đánh giá P2, tạo POC cô lập tại `poc/auth/webauthn/` bằng SimpleWebAuthn 14.1.0/14.0.0. Tài khoản, công ty, role và state đều giả; challenge/session ở bộ nhớ đơn tiến trình. `npm test --prefix poc/auth/webauthn` đạt 5 bài; Vite production build và Wrangler `deploy --dry-run` đạt. Chưa dùng authenticator thật, không nối vào game và không đổi AP.
- Deploy benchmark ECDSA với public key/challenge/signature tổng hợp lên `tttemple-auth-poc`, version `3fe65bba-0fd2-40bf-a4c2-ce4ba321cb51`, đặt cron mỗi phút trong khoảng thử. Truy vấn Workers Observability đã lọc chính xác `$metadata.service=tttemple-auth-poc` nhưng trả 0 event; không có bằng chứng về số trigger, CPU time, wall time hoặc outcome. Không chạy truy vấn account-wide.
- Xóa cron và deploy Worker idle version `44843bd1-b78d-4a09-814f-cd0a36e3b8b0`. GET xác nhận `schedules: []`, workers.dev/preview tắt, bindings rỗng; Logs/Traces vẫn bật với cấu hình hiện có. Không sửa Worker game, thêm billing hoặc bật Access.
- Kết luận P2 vẫn chưa đạt. Phép thử local chứng minh luồng POC và kiểm tra mã, không chứng minh xác thực production; phép đo ECDSA từ xa không có kết quả. Cần lấy được telemetry bằng truy vấn lọc, hoàn thiện state bền vững, thử authenticator/iOS, review bảo mật và được duyệt thay đổi AP trước khi triển khai.
- Nguồn kỹ thuật: https://simplewebauthn.dev/docs/packages/server ; https://simplewebauthn.dev/docs/packages/browser ; https://developers.cloudflare.com/workers/observability/ ; https://developers.cloudflare.com/workers/platform/limits/.

## 19/11/2026 - P6 giảm dung lượng tiếng mõ

- Giữ `src/assets/mokugyo.wav` làm bản nguồn CC0; tạo `src/assets/mokugyo.mp3` bằng FFmpeg/libmp3lame, stereo 44,1 kHz, 192 kbit/s. Cập nhật game dùng MP3 và ghi rõ nguồn/cách chuyển đổi trong `src/assets/SOUNDS.md`.
- `ffprobe` xác nhận MP3 dài 1,827 giây, 44,1 kHz, 2 kênh; kích thước 45.182 byte so với WAV 322.320 byte, giảm 277.138 byte (86,0%). `pnpm build` đạt, 28 module và đóng gói MP3 ở 45,18 kB. JavaScript game giữ nguyên 530,81 kB (gzip 138,60 kB), Vite vẫn cảnh báo chunk trên 500 kB.
- Chưa đo thời gian tải thực, Lighthouse, FPS hoặc nghe nghiệm thu trên Safari/iPhone/Android; môi trường không có MCP trace hiệu năng. Không chạy test suite, không deploy, commit hoặc push. P6 tiếp tục chưa đạt; tối ưu âm thanh chỉ xử lý một asset tải cùng game.

## 19/11/2026 - P7 xác minh Workers Logs ingestion

- Cloudflare API xác nhận `tttemple-vite-test` có workers.dev bật, route qua ASSETS, Logs persist/sample 100%, Traces persist/sample 10% và redaction query string. Không đổi cấu hình trong phép thử.
- Mở một lần trang bản thử bằng browser in-app. Query Workers Observability `view=invocations`, lọc chính xác `$metadata.service=tttemple-vite-test`, trả 10 log invocation mức `info` cho GET trang và asset tại thời điểm 07:29 UTC; không đọc hoặc đưa query string vào báo cáo. Bằng chứng xác nhận Logs ingestion. Worker đang phục vụ version `d31f763e-ccb5-42b0-95dd-e9736cc9de00`; log cho thấy bản triển khai này vẫn tải WAV và PNG cũ, nên thay đổi P6 mới ở checkout chưa được deploy.
- Truy vấn `view=traces` đã lọc theo đúng Worker nhưng không trả trace trong mẫu đã thu; với trace sampling 10%, chưa đủ cơ sở kết luận trace ingestion bị lỗi. `logpush:false`; tài liệu Cloudflare xác nhận Workers Trace Events Logpush chỉ có trên Workers Paid, account hiện Free. Không bật billing hoặc tạo destination.
- Kết luận P7 tiến triển một phần: Logs đã xác minh, Traces và quy trình dashboard/owner còn mở. Không truy vấn log account-wide, không đổi deployment hoặc traffic. Nguồn: https://developers.cloudflare.com/workers/observability/logs/logpush/ ; https://developers.cloudflare.com/workers/platform/pricing/.

## 19/11/2026 - P7 truy vết thêm mẫu Traces

- Mở thêm hai lượt trang thử bằng browser in-app, nâng mẫu lên 25 invocation log trong giờ gần nhất. Query đã lọc theo `$metadata.service=tttemple-vite-test`; 25 sự kiện `cf-worker-event` mức `info` có trace ID.
- Truy vấn Traces lọc đúng Worker, sau đó đối chiếu trực tiếp các trace ID trong phạm vi dữ liệu đó, đều trả 0 trace. Đây là bằng chứng Logs ingestion hoạt động và Traces chưa quan sát được trong mẫu; sample rate cấu hình 10%, nên chưa thể kết luận hệ thống Traces lỗi.
- GET xác nhận cấu hình vẫn nguyên trạng: Logs enabled/persist/sample 100%, Traces enabled/persist/sample 10%, redaction query string bật; workers.dev bật, preview URL tắt, lịch rỗng, `logpush:false`. Không sửa cấu hình, deployment hoặc traffic.
- P7 chưa đạt nghiệm thu Traces và quy trình dashboard/owner. Logpush cho Workers Trace Events vẫn không khả dụng trên Workers Free theo tài liệu Cloudflare; không nâng cấp billing hoặc tạo nơi nhận log. Nguồn: https://developers.cloudflare.com/workers/observability/traces/ ; https://developers.cloudflare.com/workers/observability/logs/logpush/.

## 19/11/2026 - P7 soạn runbook quan sát

- Tạo `docs/observability-runbook.md` với trạng thái cấu hình đã xác minh, cách truy vấn đúng Worker, cách xử lý khi thiếu event, quy tắc không log dữ liệu nhạy cảm và giới hạn Logpush hiện tại.
- Runbook ghi owner vận hành và incident response đang chờ chỉ định; đây là tài liệu dự thảo, chưa phải quyết định phân công. P7 vẫn chưa đạt vì chưa thấy trace trong các mẫu và chưa có owner. Không đổi cấu hình Cloudflare.

## 19/11/2026 - P6 thiết kế và lịch night mode

- Thêm `src/time-of-day.js` để tính chuyển ngày - đêm theo múi giờ `Asia/Ho_Chi_Minh`: hoàng hôn 18:00-19:00, đêm 19:00-04:00, bình minh 04:00-05:00. Smoothstep làm chậm chuyển màu ở đầu/cuối; cảnh lấy mẫu mỗi giây.
- Cập nhật `src/main.js`: màu trời/sương và ánh sáng chuyển giữa ngày, chạng vạng ấm, đêm xanh chàm; trăng lưỡi liềm và 108 sao mờ theo thời gian; hai đèn vàng nhỏ gần chính điện. Giữ nguyên HUD và thao tác chơi. Đặc tả và checklist nghiệm thu ở `specs/night-mode-design.md`.
- `pnpm build` đạt ngày 19/11/2026 với 29 module. JavaScript game 535,58 kB (gzip 140,12 kB), tăng 4,77 kB raw so với build 530,81 kB trước đó; Vite tiếp tục cảnh báo chunk trên 500 kB. Build chỉ xác nhận biên dịch/đóng gói, không phải kiểm tra hình ảnh hoặc FPS.
- Chưa xem browser local, chưa chạy Lighthouse, chưa nghiệm thu Safari iOS/Android, chưa deploy hay kiểm tra giờ biên trên thiết bị. P6 tiếp tục chưa đạt; nguồn bằng chứng là mã nguồn và output build cục bộ.

## 19/11/2026 - P6 kiểm tra night mode và chỉnh bầu trời

- Thêm `tests/time-of-day.test.js` cho giờ ngày/đêm ICT, bốn mốc chuyển tiếp, tiến trình hoàng hôn/bình minh và ngày không hợp lệ. `pnpm test` đạt 52/52; `pnpm build` đạt 29 module, JavaScript game 535,66 kB (gzip 140,19 kB), cảnh báo chunk trên 500 kB vẫn còn.
- Dùng query dev-only `?clock=HH:mm` để dựng lại giờ 12:00, 18:30, 23:00 và 04:30 trong preview. Search output `dist/assets` không thấy `previewClock` hoặc `?clock`, xác nhận điều khiển preview bị loại khỏi production build.
- Browser in-app đã hiển thị local game ở desktop 1280x720, viewport giả lập dọc 390x844 và ngang 844x390. Dusk/dawn chuyển ấm; ban đêm còn đọc được sân và HUD. Console không có error/warning trong mẫu đã thu. Khi camera ngẩng, ảnh đầu cho thấy trăng bị cắt ở mép trên và sao dồn thành dải; hạ trăng xuống, phân bố lại 108 sao bằng seed xác định. Ảnh sau sửa thấy trăng/sao gọn trong phần trời.
- Góc camera mặc định hướng xuống sân nên thiên thể chỉ thấy khi kéo góc nhìn lên; đây là giới hạn bố cục hiện tại cần cân nhắc trong review, không thay góc vào game trong lượt này. Viewport browser không phải iPhone/Android thật. Chưa đo FPS/Lighthouse, chưa deploy; P6 vẫn chưa đạt.

## 19/11/2026 - P7 xác nhận Traces ingestion trên Worker thử

- Cloudflare API read-only ngày 19/11 xác nhận cấu hình `tttemple-vite-test`: Workers Observability, Logs và Traces bật; Logs lưu bền vững và lấy mẫu 100%; Traces lưu bền vững và lấy mẫu 10%; query-string redaction bật; `logpush:false`. Không thay đổi cấu hình, deployment hoặc traffic.
- Query Observability API `view=traces`, lọc chính xác `$metadata.service=tttemple-vite-test` trong 24 giờ gần nhất, trả 2 trace summaries. Không lưu trace ID hoặc dữ liệu thô vào repo; chưa đối chiếu từng trace với request log nên chưa xác nhận được quan hệ từng request.
- Usage API cho service trong bucket hiện hành trả 30 event và 183.093 byte. Truy vấn traces đã đọc 19.066.540 rows / 158.187.746 bytes, vì vậy runbook yêu cầu giới hạn timeframe và service, tránh truy vấn rộng lặp lại.
- Tài liệu Cloudflare Workers Traces ghi retention 7 ngày và cho biết từ 01/12/2026 traces lưu trữ được tính vào usage ingestion/storage cấp account: https://developers.cloudflare.com/workers/observability/traces/. Giữ sampling 10%; không bật Logpush hoặc đổi billing.
- P7 tiến triển: Logs và Traces ingestion đã được quan sát. P7 vẫn chưa đạt vì chưa chỉ định owner vận hành/xử lý sự cố và chưa có đối chiếu trace-request; Logpush tiếp tục tắt, chưa có destination được duyệt. Nguồn bằng chứng là Cloudflare API GET settings, GET usage, POST telemetry query và tài liệu Cloudflare tại thời điểm kiểm tra.

## 19/11/2026 - P6 giảm draw call ở cụm trúc

- Rà mã phát hiện 23 cụm trúc ở viền sân tạo 184 `Mesh` riêng (mỗi cụm 4 thân và 4 lá) nhưng chuyển động chung theo cụm. Đổi mỗi cụm thành 2 `InstancedMesh`, giữ 4 thân và 4 lá trong cùng cụm chuyển động; cấu trúc mã giảm phần này từ 184 xuống 46 đối tượng render, tức 138 draw call ít hơn theo ước lượng từ scene graph.
- `pnpm build` đạt với 29 module. JavaScript game tăng từ build trước 535.660 byte (gzip 140.190 byte) lên 539.300 byte (gzip 141.290 byte), tăng 3.640 byte raw và 1.100 byte gzip do mã instancing; cảnh báo bundle trên 500 kB vẫn còn. Cần đo renderer.info/FPS trên thiết bị để xác nhận lợi ích thực tế và kiểm tra hình ảnh cụm trúc.
- Không có Lighthouse CLI hoặc browser performance tracing MCP trong môi trường này. Browser in-app không kết nối được preview local `127.0.0.1:4173`, nên chưa có kiểm tra hình ảnh. Không chạy test suite, không deploy/commit/push; build chỉ xác nhận đóng gói.
- P6 vẫn đang thực hiện. Nguồn bằng chứng: `src/garden.js`, output `pnpm build` và kết quả thử mở local preview ngày 19/11/2026.
## 19/11/2026 - P7 thử đối chiếu trong timeframe hẹp

- Query Cloudflare Observability API từ 06:30 đến 08:30 UTC, lọc chính xác `tttemple-vite-test`, trả 6 invocation groups với trace ID; truy vấn `view=traces` cùng timeframe trả 0 trace summaries. Chỉ đếm ID trong bộ nhớ để đối chiếu, không đưa ID vào output hoặc repo. Kết quả chưa đủ để kết luận Traces lỗi vì sampling cấu hình 10%.
- Query invocations đọc 1.357.445 rows / 36.976.978 byte; query traces đọc 1.338.640 rows / 11.506.960 byte. Không lặp truy vấn nếu chưa có request mới để đối chiếu; ưu tiên timeframe ngắn quanh thời điểm request đã biết.
- Nguồn: Cloudflare Observability API POST telemetry query lúc 08:30 UTC ngày 19/11/2026. Không đổi cấu hình, sampling, deployment hoặc traffic.
## 19/11/2026 - P1 xác minh cục bộ workflow preview

- `pnpm test` đạt 52/52; `pnpm build` đạt với 29 module. Wrangler 4.164.0 `deploy --dry-run --config poc/vite-preview/wrangler.jsonc` thoát mã 0, đọc 16 file asset từ `dist` và nhận binding `ASSETS`; không deploy Worker.
- Lượt dry-run đầu cảnh báo Wrangler không ghi được log vào thư mục user profile ngoài workspace (`EPERM`) nhưng vẫn đóng gói. Đọc tài liệu Wrangler xác nhận có biến `WRANGLER_LOG_PATH`; chạy lại với log trong thư mục tạm thì dry-run sạch. Nguồn: https://developers.cloudflare.com/workers/wrangler/system-environment-variables/.
- Workflow deploy thủ công vẫn chưa push hoặc chạy trên GitHub; Actions secrets chưa xác minh, chưa kiểm tra IP ngoài Việt Nam. Không đổi cấu hình Cloudflare hoặc traffic. P1 vẫn chưa đạt.
## 19/11/2026 - P1 xử lý CI fail do dependency POC tách riêng

- GitHub Actions run `44499048283` cho commit `feb11eb` fail tại `pnpm test`: 47 bài qua, 1 lỗi nạp `poc/auth/webauthn/tests/poc-state.test.mjs` vì `@simplewebauthn/server` chưa có trong dependency root. Root `pnpm install --frozen-lockfile` không cài package có lockfile riêng của POC.
- Thêm bước `npm ci --prefix poc/auth/webauthn` sau root install trong cả `.github/workflows/ci.yml` và `.github/workflows/deploy-preview.yml`. Đây là thay đổi workflow, chưa push/rerun.
- Đã thử cài lại local theo `package-lock.json`; npm registry trả `ECONNRESET`, nên `node_modules` riêng của POC hiện thiếu package và local test fail vì cùng nguyên nhân. Không sửa lockfile, mã POC hoặc cấu hình Cloudflare; không deploy. Cần CI sau khi push để xác minh bước cài đặt trên runner.
- Nguồn: GitHub Actions run https://github.com/lylamkhai218/tttemple/actions/runs/44499048283 và log job; kết quả `npm ci` local ngày 19/11/2026.
## 19/11/2026 - P1 CI thành công sau khi cài dependency WebAuthn riêng

- Commit `45f2ddd` bổ sung `npm ci --prefix poc/auth/webauthn` vào CI và deploy workflow. GitHub Actions run [44500261192](https://github.com/lylamkhai218/tttemple/actions/runs/44500261192) thành công trên commit này: npm ci package riêng, `pnpm test` đạt 52/52 và `pnpm build` thành công. Wrangler dry-run local cũng đạt với 16 assets và binding ASSETS.
- Trang GitHub Settings Actions Secrets được đọc read-only, xác nhận hiện chưa có repository hoặc environment secrets. Vì vậy deploy workflow chưa chạy; chưa thay đổi Worker, traffic hoặc Cloudflare config. Cần người quản lý repo cấu hình `CLOUDFLARE_API_TOKEN` và `CLOUDFLARE_ACCOUNT_ID` trong Settings rồi mới có thể chạy deploy đã xác nhận.
- Thử cài lại POC local gặp `ECONNRESET` từ npm registry; node_modules riêng đang thiếu dependency, dù CI cài đúng lockfile và pass. GitHub runner cảnh báo các action `@v4` vẫn khai báo Node 20 và bị ép chạy Node 24; đây là warning không làm fail run, cần xem xét cập nhật riêng.
- P1 vẫn chưa đạt: thiếu Actions secrets, chưa deploy/kiểm tra IP ngoài Việt Nam và chưa diễn tập rollback. Không dùng lọc quốc gia thay đăng nhập.

## 19/11/2026 - P2 đưa state WebAuthn tổng hợp vào Durable Object SQLite local

- Thêm entrypoint Worker local và cấu hình riêng `poc/auth/webauthn/wrangler.local.jsonc`, dùng một SQLite-backed Durable Object theo tài khoản giả `synthetic-user`. Worker kiểm thử Node hiện vẫn dùng storage fixture trong bộ nhớ; cấu hình Wrangler local mới là đường chạy Durable Object.
- Refactor state adapter sang API `get`/`transaction` tương thích `DurableObjectStorage`: challenge có TTL và giới hạn số lượng; credential công khai chỉ được đăng ký một lần; counter cập nhật bằng compare-and-set; bộ đếm lỗi, khóa, token session đã băm và user ID được lưu qua transaction. Không lưu private key hoặc token phiên dạng rõ.
- Thêm hai test adapter: state còn sau khi tái tạo handler, challenge không thể consume hai lần đồng thời và chỉ một session thắng khi cấp đồng thời. Chạy cục bộ `node --test poc/auth/webauthn/tests/persistent-state.test.mjs`: 2/2 pass. Đây là fixture tuân hợp đồng transaction, chưa chứng minh runtime SQLite Durable Object.
- Checkout thiếu `@simplewebauthn/server` sau lỗi npm registry `ECONNRESET`, nên chưa chạy Wrangler DO local hoặc toàn bộ POC suite. Thêm bước `wrangler deploy --dry-run` vào CI để bundle/kiểm tra lớp và binding khi CI chạy; chưa có kết quả CI cho thay đổi mới. Không deploy, không thay config Cloudflare từ xa, không đổi AP hoặc luồng đăng nhập game.
- Nguồn thiết kế: https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/ và https://developers.cloudflare.com/durable-objects/best-practices/rules-of-durable-objects/; bằng chứng checkout: `poc/auth/webauthn/poc-state.mjs`, `worker-cloudflare.mjs`, `wrangler.local.jsonc` và `tests/persistent-state.test.mjs`.

## 19/11/2026 - P2 xác minh smoke test Durable Object qua restart trong Wrangler local

- GitHub Actions run [44545367865](https://github.com/lylamkhai218/tttemple/actions/runs/44545367865), commit `221ba6a`, thành công: 54/54 test, build, Wrangler deploy dry-run và smoke test runtime `wrangler dev --local`. Run #6 [44544560827](https://github.com/lylamkhai218/tttemple/actions/runs/44544560827) trước đó cũng qua test/build/dry-run.
- Smoke test tạo registration challenge, dừng và khởi động lại Worker với cùng thư mục persistence, xác minh assertion tổng hợp sai bị từ chối ở bước WebAuthn (challenge vẫn còn), rồi xác minh dùng lại challenge bị từ chối. Sau đó khóa tài khoản giả, restart Worker lần nữa và xác nhận trạng thái khóa còn. Test không tạo credential thật hoặc session thật.
- Đây là xác minh runtime Wrangler local với SQLite DO, không phải deploy hoặc phép đo trên Cloudflare remote. Không đổi Worker Cloudflare, cấu hình Observability, billing hay AP. Authenticator thật, kiểm thử iOS, recovery và review bảo mật vẫn còn mở.
- `gh secret list --repo lylamkhai218/tttemple` trong lượt này trả danh sách rỗng; không có Actions secrets, vì vậy P1 deploy vẫn chờ cấu hình secrets. Không đọc hoặc ghi giá trị bí mật.
- Nguồn: run logs của GitHub Actions #7; https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/ và https://developers.cloudflare.com/durable-objects/best-practices/rules-of-durable-objects/.

## 19/11/2026 - P2 smoke test session rotation và revoke qua Durable Object restart

- Commit `3b8f6c2` thêm các RPC và endpoint smoke chỉ bật trong config local bằng `SMOKE_MODE=1`. Không có endpoint này trong Worker entrypoint chạy game hoặc config khác; config local vẫn được ghi rõ là không deploy.
- GitHub Actions run [44546650556](https://github.com/lylamkhai218/tttemple/actions/runs/44546650556) thành công: 54/54 test, build, Wrangler dry-run và smoke runtime. Trong Wrangler local, hai session giả liên tiếp chỉ giữ session mới; session còn hợp lệ sau Worker restart; revoke vẫn có hiệu lực sau restart khác. Smoke cũng xác nhận challenge replay bị từ chối và trạng thái khóa bền qua restart. Token không được ghi log hoặc lưu vào repo.
- Đây chỉ là runtime local mô phỏng SQLite Durable Object; chưa deploy hoặc đo Cloudflare remote, chưa dùng authenticator thật và không chứng minh recovery production. Không thay đổi AP, game login, billing hoặc cấu hình Cloudflare remote.
- Nguồn: GitHub Actions #9 logs; `poc/auth/webauthn/worker-cloudflare.mjs`, `wrangler.local.jsonc` và `tests/durable-object-smoke.mjs`.

## 19/11/2026 - P2 giới hạn bộ nhớ khi đọc JSON request

- Rà soát Worker POC phát hiện `readJson()` dùng `request.text()` rồi mới đếm byte. Body lớn không khai báo hoặc khai sai `Content-Length` vẫn có thể được giữ toàn bộ trong bộ nhớ trước khi bị từ chối.
- Chuyển sang reader streaming với trần 64 KiB, kiểm tra `Content-Length` như một kiểm tra sớm nhưng vẫn đếm byte thực, hủy stream khi vượt trần và giải mã UTF-8 strict trước `JSON.parse`. Worker trả `invalid_request` cho body không hợp lệ.
- Tách helper thành `poc/auth/webauthn/request-json.mjs`; thêm bốn ca kiểm tra stream vượt trần không Content-Length, UTF-8 lỗi, JSON hợp lệ và Content-Length khai vượt mức. Hai test state hiện có và bốn test helper đạt 6/6 cục bộ. `node --check` và `git diff --check` đạt.
- Test tích hợp Worker và CI chưa chạy cho thay đổi này: package `@simplewebauthn/server` thiếu trong checkout vì npm registry trả `ECONNRESET`. CI cài package riêng qua `npm ci` theo lockfile nên cần push để xác minh tích hợp. Không deploy hoặc thay đổi cấu hình/traffic Cloudflare. P2 vẫn chưa đạt; authenticator thật, iOS, CPU telemetry Cloudflare, phương án recovery và review bảo mật còn mở.
- Nguồn: diff checkout ngày 19/11/2026 tại `poc/auth/webauthn/worker.mjs`, `request-json.mjs`, `tests/request-body.test.mjs`; kết quả `node --test` với 6 ca.

## 19/11/2026 - P2 CI xác nhận body streaming và Durable Object

- Commit `8017edd` đã push lên `progress/2026-11-18`. GitHub Actions run [44548661766](https://github.com/lylamkhai218/tttemple/actions/runs/44548661766) hoàn tất thành công: package WebAuthn cài theo lockfile, 58/58 test đạt, Vite build đạt, Wrangler Durable Object dry-run đạt và local SQLite smoke đạt.
- Bốn test body streaming mới cùng Worker integration test đều chạy trong suite CI. Smoke runtime xác nhận challenge replay bị từ chối, session được giữ và thu hồi qua restart, trạng thái khóa còn sau restart.
- Đây là test trên GitHub runner với Wrangler local; không phải deploy hoặc kiểm thử Cloudflare remote. Bundle game hiện 539,30 kB gzip 141,29 kB và vẫn có cảnh báo Vite chunk trên 500 kB. P2 chưa đạt vì còn authenticator/iOS thật, đo CPU trên Cloudflare có telemetry truy xuất được, recovery và review bảo mật.
- Nguồn: log run [44548661766](https://github.com/lylamkhai218/tttemple/actions/runs/44548661766); commit `8017edd`.

## 19/11/2026 - P2 giới hạn body cho smoke endpoint local

- Rà tiếp entrypoint local-only phát hiện endpoint `/__smoke/` vẫn gọi `request.text()` rồi mới kiểm tra mốc 1 KiB. Dù endpoint chỉ bật trong `SMOKE_MODE=1` và config local, đây vẫn là đường đọc body không bị chặn trước.
- Dùng chung `readBoundedJson()` với giới hạn cấu hình được, đặt API smoke về 1 KiB và yêu cầu `application/json`. Thêm test xác nhận giới hạn thấp hơn được thực thi; bộ test body/state local đạt 7/7.
- CI run [44549611574](https://github.com/lylamkhai218/tttemple/actions/runs/44549611574), commit `79832b7`, đạt: 59/59 test, build, Wrangler dry-run và smoke test SQLite Durable Object local.
- Không deploy hoặc đổi cấu hình Cloudflare remote. Đây vẫn là kiểm tra Wrangler local trên GitHub runner; P2 chưa đạt authenticator/iOS, CPU Cloudflare, recovery hoặc review bảo mật.
- Nguồn: diff `79832b7`; log GitHub Actions run [44549611574](https://github.com/lylamkhai218/tttemple/actions/runs/44549611574).

## 19/11/2026 - P2 đặt chỗ lượt xác thực nguyên tử

- Rà luồng WebAuthn phát hiện `canAuthenticate()` chỉ đọc trạng thái. Nhiều yêu cầu verify đồng thời có thể cùng qua bước này trước khi các thất bại được ghi, làm giới hạn 5 lượt không chặn lượng xác minh chữ ký đồng thời.
- Thêm `beginAuthenticationAttempt()` chạy trong storage transaction và tăng bộ đếm ngay trước bước tiêu tốn CPU. Worker từ chối thêm verify khi hết lượt; lỗi vẫn không tiết lộ chi tiết chữ ký.
- Test storage transactional gửi 20 lượt đồng thời, xác nhận chính xác 5 lượt được nhận, rồi xác nhận cửa sổ mới mở lại; kiểm tra cục bộ cùng bộ đọc body/state đạt 8/8. `node --check` và `git diff --check` đạt.
- GitHub Actions run [44550788943](https://github.com/lylamkhai218/tttemple/actions/runs/44550788943), commit `b045531`, thành công: 60/60 test, build, Wrangler dry-run và smoke SQLite Durable Object local. Không deploy hoặc đổi cấu hình Cloudflare. P2 vẫn cần authenticator/iOS thật, CPU telemetry Cloudflare, recovery và review bảo mật.
- Nguồn: code `poc/auth/webauthn/poc-state.mjs`, `worker.mjs`, `tests/persistent-state.test.mjs`; log run [44550788943](https://github.com/lylamkhai218/tttemple/actions/runs/44550788943).

## 19/11/2026 - P2 ngăn cấp phiên sau khi tài khoản bị khóa

- Rà soát race condition cho thấy đăng nhập đã xác minh có thể gọi `issueSession()` sau khi một thao tác khóa hoàn tất. Token vẫn bị `validateSession()` từ chối khi đang khóa, nhưng hash phiên có thể được ghi lại sau khi hàm khóa đã xóa phiên.
- Đưa kiểm tra `state.locked` vào transaction cấp session; khi tài khoản đã khóa, state không lưu hash và handler trả lỗi `account_locked`. Bổ sung khẳng định ở test state và transactional storage rằng cấp phiên sau khóa trả `null`.
- Kiểm tra cục bộ cùng body/state đạt 8/8; cú pháp và diff sạch. GitHub Actions run [44551885489](https://github.com/lylamkhai218/tttemple/actions/runs/44551885489), commit `e465a88`, thành công với 60/60 test, build, Wrangler dry-run và smoke SQLite Durable Object local.
- Đây không phải kiểm tra trên Cloudflare remote. P2 còn chờ authenticator/iOS, CPU telemetry truy xuất được, recovery và review bảo mật; không deploy hoặc đổi cấu hình Cloudflare.
- Nguồn: `poc/auth/webauthn/poc-state.mjs`, `worker.mjs`, `tests/poc-state.test.mjs`, `tests/persistent-state.test.mjs`; log CI run [44551885489](https://github.com/lylamkhai218/tttemple/actions/runs/44551885489).

## 19/11/2026 - P2 kiểm tra chính xác MIME type JSON

- Rà request validation phát hiện cả auth API và smoke endpoint dùng `startsWith('application/json')`. Cách này nhận tiền tố giả như `application/jsonp`; body vẫn bị JSON parser kiểm tra nhưng header contract chưa chặt.
- Thêm helper `hasJsonContentType()` dùng chung, nhận `application/json` không phân biệt hoa thường và tham số hợp lệ như `charset=utf-8`, từ chối `application/jsonp` và `application/json-seq`.
- Test helper/state cục bộ đạt 9/9; syntax check và `git diff --check` đạt. GitHub Actions run [44553204486](https://github.com/lylamkhai218/tttemple/actions/runs/44553204486), commit `469161b`, đạt 61/61 test, build, Wrangler dry-run và smoke SQLite Durable Object local.
- Không deploy hoặc đổi cấu hình Cloudflare. P2 còn cần authenticator/iOS thật, telemetry CPU trên Cloudflare, phương án recovery và review bảo mật.
- Nguồn: `poc/auth/webauthn/request-json.mjs`, `worker.mjs`, `worker-cloudflare.mjs`, `tests/request-body.test.mjs`; log CI run [44553204486](https://github.com/lylamkhai218/tttemple/actions/runs/44553204486).

## 19/11/2026 - P2 chuẩn bị checklist authenticator thiết bị

- Đối chiếu cấu hình POC và hướng dẫn phát hiện RP ID/origin khóa ở `localhost` cùng Vite bind `localhost`. Passkey có thể thử trên authenticator của chính máy đang chạy server; iPhone truy cập `localhost` sẽ trỏ về iPhone, không phải Windows host.
- Thêm `specs/p2-webauthn-device-test.md` với bước đăng ký, restart giữ persistence, đăng nhập, kiểm tra và thu hồi session; tách rõ test cùng máy, iOS Safari và smoke CI. Ghi cổng iOS là HTTPS hostname có RP ID trùng khớp; hiện chưa cấu hình hostname hoặc thay Worker từ xa.
- Cài package offline không thành công do npm cache thiếu `tsyringe` (`ENOTCACHED`). Thử `npm ci` online chờ registry hơn 50 giây không có output và đã dừng; không thay đổi file source. CI run [44553204486](https://github.com/lylamkhai218/tttemple/actions/runs/44553204486) vẫn là bằng chứng mới nhất: 61/61 test, build, Wrangler dry-run và smoke SQLite Durable Object local.
- Chưa thực hiện authenticator vật lý hoặc iPhone. P2 còn mở; hostname HTTPS, tài khoản/luồng auth đã duyệt, Cloudflare CPU telemetry và phương án recovery vẫn là cổng riêng.
- Nguồn: cấu hình `worker.mjs`, `vite.config.mjs`, README POC, kết quả `npm ci` ngày 19/11/2026 và CI run [44553204486](https://github.com/lylamkhai218/tttemple/actions/runs/44553204486).

## 19/11/2026 - P2 cấu hình hostname HTTPS cho test thiết bị

- Thay RP ID/origin cố định bằng cấu hình `RP_ID` và `RP_ORIGIN`. Giá trị mặc định vẫn `localhost` và `http://localhost:5178`; hostname khác chỉ chấp nhận HTTPS, hostname RP ID phải khớp chính xác, origin không chứa path hoặc query. Smoke endpoint dùng cùng origin cấu hình.
- Vite hỗ trợ bind LAN theo lựa chọn rõ ràng, một hostname cụ thể và cert/key TLS do người chạy cung cấp. Hướng dẫn được thêm vào `poc/auth/README.md`; không tạo chứng thư, cấu hình DNS, mở server hoặc deploy Cloudflare trong thay đổi này.
- Test validator cấu hình đạt 5/5. Nhóm test độc lập transactional state, body parser và validator đạt 14/14; `node --check` và `git diff --check` đạt. Full `npm test --prefix poc/auth/webauthn` có 9 test qua và 2 file không khởi động do checkout hiện không có nội dung package `@simplewebauthn/server`; CI run mới chưa có.
- Chưa có hostname/cert thật, chưa dùng authenticator desktop hoặc iPhone, chưa xác minh HTTPS server thực. P2 vẫn mở; cần CI sau push, thông tin hostname/cert đã tin cậy, authenticator thật, Cloudflare CPU telemetry, phương án recovery và review bảo mật.
- Nguồn: `poc/auth/webauthn/webauthn-config.mjs`, `worker.mjs`, `worker-cloudflare.mjs`, `vite.config.mjs`, `tests/webauthn-config.test.mjs`, log lệnh test Node ngày 19/11/2026.

## 19/11/2026 - P2 xác minh CI cấu hình HTTPS/passkey

- Commit `fcabbe15911a7b72a4dae060e5f828ccbad70aab` đã push lên `progress/2026-11-18`. GitHub Actions run [44559409512](https://github.com/lylamkhai218/tttemple/actions/runs/44559409512) hoàn tất thành công: 67/67 test, build, Wrangler deploy dry-run và smoke Durable Object SQLite local. CI cài dependencies WebAuthn qua `npm ci` từ lockfile; smoke xác nhận challenge replay bị từ chối, session mới nhất tồn tại qua restart rồi thu hồi đúng, trạng thái khóa còn qua restart.
- Đây là CI runner và Wrangler local, không phải Cloudflare remote, không chạy HTTPS với cert thật và không dùng authenticator trên desktop/iPhone. P2 vẫn chưa đạt nghiệm thu thiết bị hoặc bảo mật.
- Nguồn: GitHub Actions run [44559409512](https://github.com/lylamkhai218/tttemple/actions/runs/44559409512), commit `fcabbe15911a7b72a4dae060e5f828ccbad70aab`.

## 25/11/2026 - P2 chặn race giữa đăng ký passkey và khóa tài khoản

- Rà luồng đăng ký phát hiện tài khoản được kiểm tra chưa khóa trước khi xác minh WebAuthn, nhưng credential được ghi ở transaction khác. Nếu thao tác khóa hoàn tất trong khoảng đó, credential vẫn có thể được lưu vào tài khoản đã khóa.
- Thêm điều kiện `onlyIfUnlocked` vào transaction `setCredential()` và bật điều kiện này khi Worker ghi credential sau xác minh. Trạng thái khóa và credential hiện được kiểm tra/cập nhật nguyên tử trong cùng transaction.
- Đây là thay đổi mã cục bộ ngày 25/11/2026; chưa chạy test, build hoặc CI trong lượt này. P2 vẫn chưa đạt vì chưa có authenticator thật, HTTPS hostname/certificate đã tin cậy, CPU telemetry Cloudflare truy xuất được, phương án phục hồi hoặc review bảo mật.
- Nguồn/bằng chứng: `poc/auth/webauthn/poc-state.mjs`, `poc/auth/webauthn/worker.mjs`, và diff checkout ngày 25/11/2026. Không deploy hoặc thay đổi cấu hình Cloudflare.

## 25/11/2026 - P3 chuẩn bị hợp đồng quản trị tài khoản

- Thêm `specs/p3-account-management-prep.md` để nối FR03/FR08, UF01/UF02/UF09/UF11, KR08 và `admin_action` với mô hình khái niệm, kiểm soát quyền server-side, audit và checklist acceptance; thêm `poc/accounts/synthetic-fixture.mjs` với dữ liệu công ty/tài khoản giả để chuẩn bị các nhánh trạng thái.
- Ghi rõ P2 vẫn chặn triển khai; không chọn database, cơ chế xác thực, chuẩn username, onboarding, thời gian lưu audit hoặc hành vi phiên khi đổi công ty. Không đưa danh sách người dùng/công ty thật vào repo.
- Trạng thái: tài liệu chuẩn bị thiết kế; chưa có chức năng P3, tài khoản thật hoặc acceptance test chạy. Nguồn/bằng chứng: `specs/p3-account-management-prep.md`, `specs/tasks-and-gates.md`, `specs/traceability.md`, AP UF11 và diff checkout ngày 25/11/2026.

## 25/11/2026 - P3 thêm catalog miền cục bộ cho fixture giả

- Thêm `poc/accounts/account-catalog.mjs` để mô phỏng tạo player, khóa tài khoản, đổi công ty và ghi `admin_action` trong bộ nhớ; thêm README nêu giới hạn.
- Catalog chỉ dùng `synthetic-fixture.mjs`, không có credential reset, phiên xác thực, database, endpoint hoặc tích hợp game. Role check với actor ID fixture chỉ mô phỏng luồng; không phải kiểm soát truy cập. So sánh username hiện chính xác và chưa chốt chuẩn phân biệt hoa/thường.
- Trạng thái: POC miền cục bộ, chưa chạy test/build/CI và chưa đạt P3. P2 cùng các quyết định danh sách username/công ty, quyền quản trị và onboarding vẫn chặn triển khai thật. Nguồn/bằng chứng: `poc/accounts/`, `specs/p3-account-management-prep.md`, và diff checkout ngày 25/11/2026.

## 25/11/2026 - P3 giữ tài khoản mới ở trạng thái chờ trong POC

- Rà mô hình thấy tạo tài khoản `active` khi onboarding chưa được định nghĩa có thể gây hiểu nhầm về khả năng đăng nhập. Catalog giả nay tạo người chơi ở trạng thái `pending`; trạng thái này chỉ dùng trong bộ nhớ và không phải chính sách sản phẩm đã duyệt.
- Nguồn/bằng chứng: `poc/accounts/account-catalog.mjs`, `poc/accounts/README.md`, `specs/p3-account-management-prep.md`; chưa chạy test/build/CI.

## 25/11/2026 - P4 dọn presence khi WebSocket lỗi

- Luồng `webSocketClose` trước đây thông báo player rời phòng, còn `webSocketError` chỉ đóng socket. Khi có lỗi socket, các client khác có thể giữ player cũ trong presence.
- Dùng chung handler đóng/lỗi, đánh dấu attachment và WeakSet trong vòng đời object để tránh phát lặp thông báo `left` và event disconnect; lỗi socket vẫn được đóng với code 1011.
- Thay đổi mã local, chưa chạy test/build/CI. P4 vẫn là POC một máy; không deploy và không đổi xác thực hoặc danh tính người chơi.
- Nguồn/bằng chứng: `poc/multiplayer/worker.mjs`, `poc/multiplayer/README.md`, diff checkout ngày 25/11/2026. Cloudflare mô tả các handler WebSocket close/error và attachment ở [Use WebSockets](https://developers.cloudflare.com/durable-objects/best-practices/websockets/); tài liệu API hỗ trợ đọc attachment trong close handler.

## 25/11/2026 - P5 lưu operation ID chưa xác nhận trong UI local

- Rà luồng `countBead()` thấy operation ID chỉ nằm trong biến JavaScript; nếu tab tải lại hoặc đóng sau khi server ghi nhưng trước khi client nhận xác nhận, lượt sau có thể sinh ID mới và cộng trùng thao tác chưa rõ kết quả.
- UI local nay lưu riêng mỗi operation ID chờ trong `localStorage`, giữ mã qua timeout và thử tối đa 10 mục khi game khởi động/mở tràng hạt. Worker D1 local nhận lại cùng ID nên khóa idempotency hiện có tiếp tục áp dụng; mục chỉ bị xóa khỏi trình duyệt sau phản hồi thành công.
- Trạng thái: POC local với danh tính giả; chưa chạy test/build/CI. Chưa chứng minh browser storage bị xóa, mất D1, mạng thật, D1 triển khai hoặc auth. Không deploy và không lưu credential/token.
- Nguồn/bằng chứng: `src/beads-local.js`, `src/main.js`, `poc/beads/README.md`, `poc/beads/bead-store.mjs`, diff checkout ngày 25/11/2026.

## 25/11/2026 - P6 phân biệt lỗi WebGL 2 với lỗi tải game

- Fallback ở `src/boot.js` trước đây chỉ báo chung khi dynamic import game thất bại. Nay thử tạo WebGL 2 context sau lỗi; nếu thất bại thì hiện mã `WEBGL2_UNAVAILABLE`, còn nếu tạo được thì hiện `GAME_LOAD_FAILED`. Console chỉ ghi mã và tên loại exception, không ghi message hoặc dữ liệu thiết bị.
- Đây là cải thiện chẩn đoán phía client, không chứng minh nguyên nhân incident Safari ngày 18/11 hoặc HTTP status của chunk. Chưa chạy test/build hay thử trên iPhone Safari/Android thật; không deploy.
- Nguồn/bằng chứng: `src/boot.js`, `src/main.js`, diff checkout ngày 25/11/2026.

## 25/11/2026 - P7 thêm mã hỗ trợ cục bộ cho lỗi khởi động

- Fallback khởi động trong `src/boot.js` nay tạo ID ngẫu nhiên 12 ký tự hex qua Web Crypto, hiển thị cùng mã lỗi và đưa vào `data-reference-id` cùng bản ghi console. Nếu Web Crypto không sẵn sàng, UI ghi `unavailable`.
- ID chỉ giúp người dùng và kỹ thuật tham chiếu cùng một báo lỗi phía client; chưa gửi telemetry, không được giữ bền vững và không thể tra trực tiếp trong Cloudflare. Runbook nêu rõ cần dùng mã lỗi, thời điểm và Worker/version để điều tra thủ công. P7 vẫn chưa đạt vì chưa có client-event ingestion, owner vận hành và đối chiếu trace tới request.
- Chưa chạy test/build/CI, chưa thử Safari/Android thật và không deploy. Nguồn/bằng chứng: `src/boot.js`, `docs/observability-runbook.md`, `specs/tasks-and-gates.md`, diff checkout ngày 25/11/2026.

## 25/11/2026 - P7 chuẩn hóa client_error ở console

- Thêm `src/telemetry/client-error.js`: ánh xạ mã khởi động sang `WEBGL_ERROR` hoặc `LOAD_ERROR`, tạo event theo contract hiện có, gắn mã hỗ trợ vào `reference_id` và `correlation_id`, rồi chỉ ghi JSON đã qua `validateEvent()` vào console.
- Event không chứa message/stack, dữ liệu thiết bị, user ID hoặc nội dung tự do. Đây vẫn là ghi nhận cục bộ phía trình duyệt; không có endpoint gửi, lưu bền vững hoặc tra Cloudflare. Owner vận hành và đối chiếu trace với request còn thiếu.
- Chưa chạy test/build/CI, chưa thử thiết bị thật và không deploy. Nguồn/bằng chứng: `src/telemetry/client-error.js`, `src/boot.js`, `src/telemetry/contract.js`, diff checkout ngày 25/11/2026.

## 25/11/2026 - P7 chuẩn bị collector Worker tắt mặc định

- Worker thử có route `POST /api/telemetry`, chỉ chạy khi `TELEMETRY_ENABLED=true`; client chỉ gửi khi build đặt `VITE_TELEMETRY_ENABLED=true`. Collector từ chối request khác origin, MIME không đúng, body vượt 4 KiB, JSON lỗi hoặc event ngoài allowlist `client_error`; correlation ID phải trùng reference ID. Chỉ event hợp lệ được ghi console Worker.
- Hai cờ chưa bật, chưa deploy và chưa có rate limiting, kho event chuyên dụng hoặc chống trùng `event_id`. Trước khi bật còn cần owner, quota/retention review và kiểm tra log sau deploy; chưa chứng minh ghép event với trace cụ thể. Không ghi header, user-agent, IP, stack hoặc text tùy ý vào event.
- Chưa chạy test/build/CI hoặc Worker local. Nguồn/bằng chứng: `poc/vite-preview/worker.mjs`, `src/telemetry/client-error.js`, `poc/vite-preview/README.md`, diff checkout ngày 25/11/2026.

## 25/11/2026 - Làm rõ lưu trữ log P7

- Cụm “chưa có kho event chuyên dụng” chỉ nói ứng dụng chưa có database/queue và chưa dedupe `event_id`; không phủ nhận cấu hình Cloudflare Workers Logs hiện bật persist. Collector mới chỉ gọi `console.log()` cho event hợp lệ, còn thời hạn và khả năng tra cứu phụ thuộc cấu hình Logs/Observability của Worker.
- Nguồn/bằng chứng: `poc/vite-preview/wrangler.jsonc`, `poc/vite-preview/worker.mjs`, `docs/observability-runbook.md`.

## 25/11/2026 - P7 thêm rate limit binding cho collector

- Thêm binding `CLIENT_ERROR_LIMITER` với ngưỡng dự thảo 60 request/phút/location, key chung `client-error`; Worker trả 429 khi ngưỡng báo vượt và 503 nếu binding không khả dụng. Collector kiểm tra binding trước khi đọc body để chặn burst request hợp lệ về method/origin/MIME.
- Cloudflare mô tả limit là xấp xỉ và tách theo location; key chung có thể chặn event của người dùng hợp lệ trong cùng location. Ngưỡng 60 chưa được owner duyệt. `namespace_id` `992511251` chưa kiểm tra trùng trên toàn account. Hai cờ telemetry vẫn tắt; không deploy. Rate limiting này không phải giới hạn bảo mật nghiêm ngặt.
- Chưa chạy test, build, Worker local hoặc deploy. Nguồn/bằng chứng: schema Wrangler local 4.164.0, `poc/vite-preview/wrangler.jsonc`, `poc/vite-preview/worker.mjs`; [Cloudflare Rate Limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/).

## 25/11/2026 - P7 kiểm tra namespace rate limit hiện có

- Cloudflare API read-only liệt kê 3 Worker trong account (`tttemple`, `tttemple-auth-poc`, `tttemple-vite-test`) và đọc settings bindings của từng Worker; không Worker nào đang có binding loại `ratelimit`. Namespace dự thảo `992511251` không trùng với binding trong danh sách hiện được API trả về.
- Đây chỉ là kiểm tra trạng thái hiện tại; xác nhận lại trước deploy vì cấu hình account có thể đổi. Không sửa cấu hình Cloudflare và không deploy. Threshold 60/phút/location vẫn cần owner duyệt.
- Nguồn/bằng chứng: Cloudflare API GET list Worker scripts và GET settings cho từng script, ngày 25/11/2026.

## 25/11/2026 - P6 trì hoãn tải âm thanh mõ

- `src/main.js` trước đây đặt `mokugyoAudio.preload='auto'`, khiến trình duyệt được yêu cầu tải file MP3 khoảng 45 KB trước khi người chơi chọn gõ mõ. Đổi sang `preload='none'` để trình duyệt chờ đến lúc phát âm thanh mới tải.
- Tác động dự kiến là bỏ một request âm thanh khỏi lần vào game nếu người chơi chưa dùng mõ. Đây là mục tiêu theo thuộc tính media, chưa đo network trên browser; chưa chạy build/test hoặc thử trên điện thoại.
- Nguồn/bằng chứng: `src/main.js`, `src/assets/SOUNDS.md`, `HANDOFF.md`, diff checkout ngày 25/11/2026.

## 25/11/2026 - Làm rõ tác động preload âm thanh P6

- `preload='none'` là gợi ý cho trình duyệt, không đảm bảo mọi browser bỏ request trước thao tác phát. Mục trước ghi tác động dự kiến; chỉ đo network mới xác nhận hành vi thực tế.
- Nguồn/bằng chứng: `src/main.js` và thuộc tính `HTMLMediaElement.preload`.

## 25/11/2026 - P6 trì hoãn tải ảnh trong chính điện

- `createInterior()` trước đây tải và tạo texture ảnh Phật ngay khi game khởi động dù ảnh chỉ nằm bên trong chính điện. Nay tạo panel màu nền trước và chỉ bắt đầu `TextureLoader` khi cửa chính điện mở lần đầu; bộ cờ ngăn tải lặp.
- File WebP hiện 57.164 byte. Mục tiêu là dời request và decode khỏi lần vào game nếu người chơi chưa mở cửa; chưa đo network, decode hoặc độ trễ khi mở cửa trên browser thật.
- Chưa chạy test/build, chưa nghiệm thu thiết bị và không deploy. Nguồn/bằng chứng: `src/interior.js`, `src/main.js`, `src/assets/buddha-reference.webp`, diff checkout ngày 25/11/2026.

## 25/11/2026 - P6 dừng vòng render khi tab ẩn

- `tick()` trước đây luôn xếp frame tiếp theo bằng `requestAnimationFrame`; khi tab ẩn, handler chỉ xóa input. Nay dừng frame đang chờ khi `document.hidden`, khởi động lại khi tab hiện và reset clock để delta không tính thời gian nền. Bộ tích lũy `sceneElapsed` giữ tiến trình animation qua thời gian hiển thị.
- Thay đổi hướng tới giảm công việc render và tiêu thụ pin khi tab chạy nền; chưa đo FPS, CPU hoặc pin trên browser/điện thoại.
- Chưa chạy test/build/CI, chưa thử thiết bị thật và không deploy. Nguồn/bằng chứng: `src/main.js`, diff checkout ngày 25/11/2026.

## 27/11/2026 - P6 tôn trọng prefers-reduced-motion

- Khi `prefers-reduced-motion: reduce` bật, game bỏ cập nhật chuyển động môi trường của mây, cá, tre, nước, lá và khói; pulse nghi lễ không khởi chạy và vòng được đặt về tỷ lệ/độ mờ tĩnh. Nếu thiết lập đổi trong lúc chơi, pulse đang diễn ra được dừng. Hiệu ứng khói mới không được tạo ở chế độ này. Điều khiển do người chơi chủ động, gồm di chuyển và camera, vẫn hoạt động.
- CSS tắt chuyển tiếp thông báo; quy tắc hiện có giữ animation hạt ở trạng thái tắt và rút transition intro còn 0,01 ms. Thay đổi này hỗ trợ một phần cho chuyển động UI/cảnh, chưa phải đánh giá đầy đủ khả năng truy cập hoặc xác nhận mọi chuyển động.
- Chưa chạy test, build, browser/CI hay nghiệm thu thiết bị; không deploy. P6 tiếp tục mở. Nguồn/bằng chứng: `src/main.js`, `src/style.css`, `src/intro.css`, diff checkout ngày 27/11/2026.

## 27/11/2026 - P6 gom lá rơi bằng InstancedMesh

- 32 lá rơi trước đây là 32 `Mesh` cùng dùng một geometry/material. Nay lưu transform và trạng thái animation thành dữ liệu thuần, rồi ghi ma trận lên một `InstancedMesh`; ước lượng theo cấu trúc giảm từ 32 draw call xuống 1 cho nhóm lá. Ma trận cập nhật theo frame khi giảm chuyển động không bật; trạng thái static ban đầu giữ nguyên khi người dùng bật giảm chuyển động.
- Bounding sphere được tính từ vị trí khởi tạo và nới bán kính 0,5 để chứa khoảng dịch chuyển và điểm hồi vị; chuyển động ngang được giới hạn trong bán kính 1,25 quanh cây để giữ instance trong vùng đã tính. Đây là xử lý culling theo cấu trúc mã, chưa kiểm tra hình ảnh hoặc xác nhận biên culling trong renderer.
- Chưa chạy test, build, browser/CI hoặc thiết bị; chưa đo draw call/FPS thực tế; không deploy. P6 vẫn mở. Nguồn/bằng chứng: `src/main.js`, diff checkout ngày 27/11/2026.

## 27/11/2026 - P6 điều chỉnh nhóm instance lá để giữ frustum culling

- Đính chính thiết kế ở mục P6 ngay trước đó: thay vì một batch toàn sân, lá rơi hiện chia thành bốn `InstancedMesh`, mỗi batch ứng với một cụm cây và tám lá. Cách này giữ culling theo vùng và bounding sphere tĩnh bán kính 3 tại tâm từng cụm, bao phủ phạm vi x/y/z của vị trí khởi tạo, dao động và hồi vị theo giới hạn trong mã.
- Tối đa 32 mesh hiển thị được gom còn bốn draw call, tức giảm tối đa 28 nếu cả 32 lá đều nằm trong khung nhìn. Số draw call thực tế phụ thuộc góc camera và chưa được đo; thay đổi cũng chưa được kiểm tra hình ảnh/renderer.
- Chưa chạy test, build, browser/CI hoặc thiết bị; không deploy. P6 vẫn mở. Nguồn/bằng chứng: `src/main.js`, review cấu trúc culling ngày 27/11/2026.

## 27/11/2026 - P6 instancing trụ tường theo cạnh sân

- `createGarden()` tạo 35 trụ tường cùng geometry/material nhưng trước đó mỗi trụ là một `Mesh`. Nay dùng bốn `InstancedMesh` tĩnh theo bốn cạnh; cạnh cổng trước có tám instance, ba cạnh còn lại có chín. Ma trận dịch chuyển giữ nguyên vị trí và kích thước trụ.
- Khi cả 35 trụ nằm trong khung nhìn, cấu trúc chuyển từ tối đa 35 draw call sang tối đa 4, giảm tối đa 31. Mỗi cạnh có bounding sphere riêng để frustum culling; số draw call thực tế phụ thuộc camera và chưa đo.
- Chưa chạy test, build, browser/CI hoặc thiết bị; chưa xem ảnh để so hình học; không deploy. P6 vẫn mở. Nguồn/bằng chứng: `src/garden.js`, diff checkout ngày 27/11/2026.

## 27/11/2026 - P6 gom lá súng và hoa quanh hồ

- Bảy lá súng và bảy bông hoa ở hồ trước đây tạo thành 14 `Mesh` riêng, dù dùng chung pad geometry và hai màu flower geometry. Nay lá súng dùng một `InstancedMesh`; hoa chia hai batch theo hai vật liệu, bốn instance màu thứ nhất và ba instance màu thứ hai.
- Cấu trúc giảm từ tối đa 14 draw call xuống 3 khi toàn cụm hiển thị, tức tối đa 11 ít hơn. Bounding sphere tính riêng sau khi nạp ma trận từng batch để frustum culling theo cụm hồ.
- Chưa chạy test, build, browser/CI hoặc thiết bị; chưa đo draw call/FPS hoặc xem hình ảnh sau đổi; không deploy. P6 vẫn mở. Nguồn/bằng chứng: `src/garden.js`, diff checkout ngày 27/11/2026.

## 27/11/2026 - P6 instancing các phần đèn đá

- Bốn đèn đá trước đây gồm 28 mesh hộp/mái. Các hộp dùng một geometry chung với ba vật liệu; mái dùng một geometry và vật liệu đã có. Nay tạo tám `InstancedMesh`: bốn loại phần/vật liệu theo hai hàng z, giữ nguyên tọa độ, scale và góc quay.
- Cấu trúc giảm từ tối đa 28 draw call xuống 8 khi toàn bộ đèn hiển thị, tức tối đa 20 ít hơn. Bốn batch theo từng hàng/material/geometry có bounding sphere riêng để culling.
- Chưa chạy test, build, browser/CI hoặc thiết bị; chưa đo draw call/FPS hoặc xem hình ảnh sau đổi; không deploy. P6 vẫn mở. Nguồn/bằng chứng: `src/garden.js`, diff checkout ngày 27/11/2026.

## 27/11/2026 - P4 khôi phục kết nối local sau BFCache

- Client multiplayer local trước đây dừng nhịp gửi và đóng socket trên `pagehide`, nhưng `stopped` không được reset nếu browser phục hồi cùng document từ back-forward cache. Nay `pageshow` với `persisted=true` mở lại socket và nhịp gửi; `welcome` xóa presence cũ rồi dựng roster từ snapshot hiện tại. Handler của socket cũ bị bỏ qua sau khi connection mới được gán để tránh reconnect kép.
- Đây chỉ sửa vòng đời của POC anonymous localhost. Server tiếp tục cấp player ID mới và spawn position; không thêm identity/session hoặc khôi phục player giữa các tab.
- Chưa kiểm tra browser BFCache, test/build/CI hoặc hai thiết bị; không deploy. P4 vẫn là local POC, P1/P2 tiếp tục chặn multiplayer online. Nguồn/bằng chứng: `src/multiplayer-dev.js`, `poc/multiplayer/README.md`, diff checkout ngày 27/11/2026.

## 27/11/2026 - P4 tạm dừng nhịp gửi ở tab nền

- Client POC local trước đây gửi snapshot vị trí mỗi 100 ms ngay cả khi document bị ẩn. Nay `visibilitychange` dừng timer vị trí và retry timer; socket đang mở được giữ để presence trong phòng không phát thông báo rời. Khi tab hiện lại, timer chạy lại; nếu socket đã đóng trong lúc ẩn, client kết nối mới.
- Khi khởi động trang đã ẩn, kết nối và timer chờ tới khi trang hiện. Cổng `pagehide`/BFCache hiện vẫn đóng và phục hồi socket như mục P4 liền trước.
- Chưa kiểm tra browser, tab suspension, test/build/CI hoặc hai thiết bị; không deploy. Đây chỉ là giảm traffic của POC localhost, P4/P1/P2 chưa đạt online. Nguồn/bằng chứng: `src/multiplayer-dev.js`, `poc/multiplayer/README.md`, diff checkout ngày 27/11/2026.

## 27/11/2026 - Khôi phục test WebAuthn và sửa fixture geo-access

- `npm ci --prefix poc/auth/webauthn` cài 26 package theo `package-lock.json`; dependency `@simplewebauthn/server` trước đó thiếu trong checkout local đã được khôi phục. NPM báo không có lỗ hổng trong 27 package được audit.
- Fixture trong `tests/geo-access.test.js` gửi request giả không có thuộc tính `url`, trong khi Worker dùng `new URL(request.url)` để định tuyến. Fixture nay có URL HTTPS tổng hợp; không đổi chính sách địa lý hay Worker production.
- Ba file test lỗi trước đó đạt 7/7; `pnpm test` đạt 67/67. Đây là test local, không thay đổi cổng triển khai P1/P2 hay trạng thái P4 online.
- Nguồn/bằng chứng: `poc/auth/webauthn/package.json`, `poc/auth/webauthn/package-lock.json`, `tests/geo-access.test.js`, đầu ra `npm ci` và `pnpm test` ngày 27/11/2026.

## 27/11/2026 - Triển khai pilot multiplayer công khai có giới hạn

- Theo yêu cầu người dùng triển khai multiplayer để nhiều người có thể cùng vào chơi, tạo Worker mới `tttemple-multiplayer-online` tại `https://tttemple-multiplayer-online.khaill22t89.workers.dev`. Worker dùng `online-worker.mjs`, static assets và Durable Object SQLite `OnlineRoom`; cấu hình tách khỏi `tttemple-vite-test` và POC local. Một tên phòng cố định ngăn client tạo tùy ý nhiều Durable Object; sức chứa tối đa 20 kết nối.
- Wrangler dry-run và deploy ngày 27/11 thành công; deployment version `60e1c91d-14ad-41fa-a279-077a45836097`, Worker báo binding `ROOM (OnlineRoom)` và `ASSETS`. `pnpm test` đạt 67/67; `pnpm build` thành công với cảnh báo chunk JavaScript trên 500 kB. Integration Worker local xác nhận health/assets, route API sai 404, HTTP thường 426, Origin khác bị 403, hai client cùng phòng, di chuyển hợp lệ, từ chối teleport/vị trí ngoài giới hạn, reconnect snapshot, cửa, chat/rate limit và giới hạn 20.
- Browser trên URL công khai xác nhận hai tab độc lập cùng báo `2/20`; nhấn giữ điều khiển di chuyển ở tab thứ nhất làm avatar tương ứng chuyển vị trí ở tab thứ hai; tin nhắn chat thử xuất hiện ở tab thứ hai. Đây là kiểm tra hai phiên browser cùng máy, không phải thử hai thiết bị hoặc mạng riêng, không phải kiểm thử 20 người hay load Cloudflare.
- Pilot mở Internet và ẩn danh, không đăng nhập/phân quyền, không kiểm duyệt chat và không lưu chat server. P1/P2 vẫn chưa đạt; pilot không thay đổi các cổng tài khoản hoặc nghiệm thu sản phẩm nội bộ. Chưa rà soát bảo mật toàn diện, tải, quota Cloudflare, iPhone/Android hoặc khôi phục BFCache. Bản deploy không được coi là nghiệm thu production.
- Nguồn/bằng chứng: `poc/multiplayer/online-worker.mjs`, `poc/multiplayer/game-room.mjs`, `poc/multiplayer/wrangler.online.jsonc`, `src/multiplayer-dev.js`, `src/main.js`, output `pnpm test`, `pnpm build`, Wrangler dry-run/deploy và browser kiểm tra công khai ngày 27/11/2026.

## 27/11/2026 - Tên người chơi, vị trí sinh và phản hồi nghi lễ góc nhìn thứ nhất

- Bổ sung chuẩn hóa tên hiển thị, nhãn trên avatar và broadcast đổi tên; tên do khách tự khai vẫn không phải danh tính xác thực. Server chọn điểm sinh tách nhau cho phòng 20 người. Worker local `TestRoom` kế thừa `GameRoom` để kiểm tra cùng luồng tên và spawn như pilot.
- Gắn camera vào scene và đặt dụng cụ góc nhìn thứ nhất lên lớp hiển thị trước cảnh; browser local xác nhận dùi hiện/vung khi gõ chuông và cây hương hiện khi thắp hương. Hai phiên local cùng phòng hiển thị hai tên tách nhau; đổi tên một phiên lan sang phiên còn lại.
- Chủ sản phẩm đã gửi roster nhân sự ngoài repository và chốt username theo tên gọi cuối + chữ cái đầu các phần trước, cùng điểm +1 cho mỗi nghi lễ được chấp nhận và +1 cho mỗi hạt được xác nhận. Không ghi họ tên hoặc username cá nhân vào mã, tài liệu hay lịch sử. Chưa tạo tài khoản hoặc bảng điểm thật: P2 chưa chọn xác thực, chưa có company mapping/onboarding, và tên guest không đủ tin cậy để khóa quyền hoặc điểm.
- Chuẩn bị Worker alias `ttt` qua service binding tới Worker online. Dry-run alias và Worker online đạt; chưa deploy. Wrangler `whoami` không truy cập DNS Cloudflare API trong môi trường này, không có `CLOUDFLARE_API_TOKEN` hoặc `CLOUDFLARE_ACCOUNT_ID`. URL dài hiện tại tiếp tục là URL đang hoạt động; alias dự kiến chưa được xác nhận.
- Bằng chứng local ngày 27/11: `pnpm test` 74/74; `pnpm build` thành công với chunk chính 544,95 kB và cảnh báo trên 500 kB; `node poc/multiplayer/check-local.mjs` xác nhận spawn tách, tên broadcast, movement, teleport bị từ chối, reconnect và giới hạn 20; browser local xác nhận tên cùng hai hoạt ảnh. Không deploy; chưa thử thiết bị/mạng riêng.
- Nguồn/bằng chứng: `poc/multiplayer/name-rules.mjs`, `poc/multiplayer/spawn-rules.mjs`, `poc/multiplayer/game-room.mjs`, `poc/multiplayer/worker.mjs`, `poc/multiplayer/short-alias-worker.mjs`, `poc/multiplayer/wrangler.alias.jsonc`, `src/multiplayer-dev.js`, `src/main.js`, `tests/player-name.test.js`, `tests/multiplayer-spawn.test.js`, `poc/multiplayer/check-local.mjs`, đầu ra test/build/Wrangler dry-run và local browser ngày 27/11/2026.

## 27/11/2026 - Chọn passkey cho tài khoản TTTemple

- Chủ sản phẩm chọn passkey/WebAuthn thay cho mật khẩu mặc định dùng chung. Luồng dự kiến dùng mã đăng ký riêng, ngắn hạn, một lần cho từng tài khoản; không dùng tên tự khai làm identity và không ghi mã onboarding vào repository.
- Đây là quyết định hướng xác thực cho sản phẩm, thay thế lựa chọn credential đang để mở. Chưa tạo tài khoản thật hoặc thay đổi Worker public. POC hiện tại vẫn một tài khoản tổng hợp và mã demo local.
- P2 vẫn chưa đạt: còn cần hoàn thiện phát hành/thu hồi mã onboarding, phương án phục hồi passkey và quản trị, kiểm tra bằng authenticator thật, xác nhận CPU/quota trên Cloudflare cùng review bảo mật. P3 vẫn chờ ánh xạ công ty, provisioning an toàn và các cổng P2; điểm chưa được lưu bền vững.
- Bằng chứng/nguồn: lựa chọn passkey của chủ sản phẩm trong hội thoại ngày 27/11/2026; `poc/auth/webauthn/worker.mjs`, `poc/auth/webauthn/poc-state.mjs`, `specs/p2-auth-assessment.md`. Chưa có kết quả kiểm thử mới trong mục quyết định này.

## 27/11/2026 - P2 POC mã đăng ký passkey một lần

- Thay mã enrollment cố định của tài khoản tổng hợp bằng token ngẫu nhiên 256 bit. Durable Object chỉ lưu SHA-256, hạn token là 24 giờ, đăng ký tiêu thụ token nguyên tử cùng thao tác lưu public credential; token hết hạn, đã dùng, tài khoản khóa hoặc đã enroll bị từ chối. Route phát hành token chỉ có trong local smoke config và dùng tài khoản giả.
- `pnpm test` đạt 77/77; `npm test --prefix poc/auth/webauthn` đạt 22/22; `node poc/auth/webauthn/tests/durable-object-smoke.mjs` đạt với state local cô lập theo account ID ngẫu nhiên. Smoke kiểm tra invitation/challenge qua lúc DO restart, session rotation/revoke và lock persistence. Browser local xác nhận phát hành invitation cùng tạo registration options; dừng trước lời gọi authenticator nên chưa đăng ký credential trên thiết bị.
- Build production đạt với main chunk 544,95 kB và cảnh báo trên 500 kB. Chỉ local, không deploy; P2 vẫn mở vì chưa thử authenticator thật/iOS, chưa có phép đo CPU Cloudflare có telemetry, chưa review bảo mật hoặc diễn tập phục hồi/account recovery. Không có tên nhân sự, username cá nhân, mã invite hoặc credential nào ghi vào history.
- Nguồn/bằng chứng: `poc/auth/webauthn/poc-state.mjs`, `worker.mjs`, `worker-cloudflare.mjs`, static POC, `tests/poc-state.test.mjs`, `tests/persistent-state.test.mjs`, `tests/durable-object-smoke.mjs`, `src/telemetry/contract.js`, `docs/AP-TTTemple.html`, đầu ra test/build và local browser ngày 27/11/2026.

## 27/11/2026 - P2 kiểm tra WebAuthn với authenticator ảo local

- Dùng Edge InPrivate và DevTools WebAuthn virtual authenticator CTAP2/USB, bật resident key và user verification. Với tài khoản/invitation tổng hợp trên Worker Durable Object local, phát hành invitation, đăng ký credential, đăng nhập, kiểm tra session hợp lệ, revoke và xác nhận session không hợp lệ đều thành công; DevTools hiển thị một credential. Worker không được restart sau khi credential tạo, nên persistence của chính credential này chưa được xác nhận qua restart.
- `pnpm test` đạt 77/77; `npm test --prefix poc/auth/webauthn` đạt 22/22; `node poc/auth/webauthn/tests/durable-object-smoke.mjs` đạt, xác nhận challenge replay bị từ chối, session còn qua restart rồi revoke được và trạng thái khóa còn qua restart. `pnpm build` thành công với main JavaScript chunk 544,95 kB và cảnh báo trên 500 kB. Smoke cần quyền loopback local; cấu hình/log Wrangler được chuyển vào thư mục tạm trong workspace.
- Đây là kiểm tra browser giả lập và test local. Không thử khóa bảo mật/Windows Hello vật lý, iPhone, Android, Cloudflare remote, tải thật hoặc phục hồi tài khoản. P2 chưa đạt và không triển khai auth vào game.
- Chủ sản phẩm xác nhận roster đã cung cấp không gắn với công ty; mô hình P3 dùng `company_id = null`, không tạo công ty giả hoặc yêu cầu ánh xạ cho nhóm này. Không ghi tên, username hoặc dữ liệu xác thực nhân sự vào repo.
- Nguồn/bằng chứng: `poc/auth/README.md`, `specs/p2-auth-assessment.md`, `specs/p2-webauthn-device-test.md`, `specs/p3-account-management-prep.md`, đầu ra Edge local, test, smoke và build ngày 27/11/2026.

## 27/11/2026 - P3 catalog giả hỗ trợ tài khoản không gắn công ty

- Catalog trong bộ nhớ nay mặc định `companyId` thành `null` khi admin tạo player; company ID không null vẫn phải trỏ tới fixture hợp lệ. Tài khoản tạo mới giữ trạng thái `pending` và ghi event audit giả. Không đưa roster hoặc username nhân sự vào mã.
- Thêm ba test tổng hợp cho tạo account không công ty/audit accepted, từ chối username trùng hoặc company ID lạ, và từ chối actor không phải admin. `pnpm test` sau thay đổi đạt 80/80.
- Đây không phải backend, kiểm soát quyền hay provisioning thật; module catalog không nối vào game hoặc deployment. P3 vẫn chờ P2 cùng onboarding/admin/recovery, và chưa tạo tài khoản hoặc điểm thật.
- Nguồn/bằng chứng: `poc/accounts/account-catalog.mjs`, `poc/accounts/README.md`, `tests/account-catalog.test.js`, `specs/p3-account-management-prep.md`, đầu ra `pnpm test` ngày 27/11/2026.

## 27/11/2026 - P4/P5/P7/P8 tăng độ phủ kiểm tra local

- Worker `wrangler.online.jsonc` chạy local với assets đã qua `check-online-local.mjs`: assets/health 200, route API lạ 404, HTTP thường 426 và WebSocket Origin khác 403. POC `wrangler.local.jsonc` qua `check-local.mjs`, `check-door-local.mjs` và `check-chat-local.mjs`: spawn/name/movement/reconnect/capacity, cửa/va chạm, chat plain-text và rate/length limit đều đạt.
- P8 load harness trước đây giả định mọi client đứng ở `(0, 8)`, lỗi sau khi spawn được tách. Harness nay lấy vị trí từ welcome rồi dịch 0,1 m; 20 client x 5 vòng nhận 1.900/1.900 broadcast, client 21 bị từ chối, corrections/disconnect 0; p50/p95/max trên cùng máy là 22,37/35,68/40,65 ms. Abuse check cho 8 payload sai không đổi tọa độ, không broadcast move sai và room vẫn nhận move hợp lệ. Đây là một lượt localhost ngắn, không phải load test Internet hoặc 20 người thật.
- P5 thêm `check-worker-local.mjs`: Origin khác bị 403, ghi hạt và gửi lại operation ID chỉ tăng tổng một lần. Scheduled D1 local smoke đạt duplicate/retry trước-sau commit, biên ngày ICT, account isolation và rollback transaction. Dữ liệu dùng database local mới và tổng hợp.
- P7 thêm năm test Worker collector: disabled default, event allowlist/same-origin, country/method/content-type/body size, limiter và lỗi limiter. Cờ triển khai vẫn tắt. `pnpm test` đạt 85/85; WebAuthn unit đạt 22/22; Durable Object local smoke đạt. Hai Wrangler dry-run cho online Worker và alias đạt; build thành công với game chunk 544,95 kB (gzip 144,15 kB), còn cảnh báo >500 kB.
- Browser local xác nhận cảnh game và góc nhìn thứ nhất hiển thị; browser back navigation quay về một người kết nối, nhưng không xác nhận trang được phục hồi từ BFCache. Không có Chrome performance trace/Lighthouse tool trong phiên; chưa đo LCP/CLS/FPS. Không thử iPhone/Android.
- Cloudflare MCP trả account không có Worker pilot/alias, còn workers.dev subdomain khác host đang chạy. Vì vậy không deploy alias hoặc mã Worker online; URL pilot vẫn là URL cũ. P1 vẫn chờ GitHub Actions secrets/IP check/rollback; P2 chờ authenticator thật/iOS, recovery, telemetry Cloudflare và review; P3/P5 dùng account/score thật vẫn chờ P2; P4/P8 còn cần thiết bị/mạng, tải và review production; P9/P10 chưa mở do các cổng này và owner vận hành chưa chỉ định.
- Nguồn/bằng chứng: `poc/multiplayer/check-online-local.mjs`, `check-local.mjs`, `check-door-local.mjs`, `check-chat-local.mjs`, `load-local.mjs`, `abuse-local.mjs`, `poc/beads/check-worker-local.mjs`, `worker-local.mjs`, `tests/worker-telemetry.test.js`, `poc/auth/webauthn/tests/durable-object-smoke.mjs`, đầu ra test/build/Wrangler dry-run và browser local ngày 27/11/2026.

## 27/11/2026 - P6 giảm tải render trên thiết bị cảm ứng

- Thêm `chooseRendererPixelRatio` để đặt trần pixel ratio theo đặc tính thiết bị: desktop giữ 1.5, pointer cảm ứng dùng 1.25, và chế độ tiết kiệm dữ liệu hoặc thiết bị báo tối đa 4 GB RAM dùng 1.0. So với renderer cap 1.5, số pixel trong backing canvas giảm khoảng 31% ở cap 1.25 và 56% ở cap 1.0; đây là ước lượng số pixel, không phải phép đo hiệu năng GPU.
- `pnpm test` đạt 88/88, gồm ba kiểm thử ngưỡng render; `pnpm build` đạt 33 module với game chunk 545,29 kB (gzip 144,28 kB), cảnh báo chunk >500 kB vẫn còn. Browser local hiển thị game ở 1280x720; viewport giả lập 390x844 sau tải lại tạo canvas 390x844 và console không có error/warning. Browser giữ DPR 1 và pointer không coarse, nên chưa xác nhận nhánh thiết bị cảm ứng/DPR cao trong renderer.
- Chỉ là tối ưu cục bộ. Chưa đo FPS, GPU, pin hoặc network trên thiết bị thật; chưa có Lighthouse/performance trace và không deploy. P6 chưa đạt.
- Nguồn/bằng chứng: `src/renderer-quality.js`, `src/main.js`, `tests/renderer-quality.test.js`, đầu ra `pnpm test`, `pnpm build` và browser local ngày 27/11/2026.

## 27/11/2026 - P5 harden body, P6 pacing và P8 load local

- P6 giới hạn xử lý game khoảng 60 lần/giây trên màn hình refresh rate cao bằng accumulator, reset lịch khi tab chạy lại; giữ cap pixel ratio theo pointer/deviceMemory/saveData đã bổ sung. Test cadence ở 60/90/120/144 Hz và restart đều đạt. Bản build cuối có 33 module, game chunk 545,62 kB (gzip 144,42 kB), cảnh báo >500 kB còn.
- P5 Worker D1 local đọc JSON theo luồng với giới hạn 256 byte, kiểm tra content type, kiểm tra Content-Length nếu được gửi và từ chối body quá cỡ trước khi gọi D1. Unit/integration check xác nhận stream vượt giới hạn dù thiếu Content-Length bị từ chối, không ghi điểm; origin lạ bị từ chối và replay giữ idempotency. Scheduled D1 local smoke đạt retry trước/sau commit, ngày ICT, account isolation và transaction rollback.
- P8 load profile local cho phép 2-20 client và 1-50 vòng; lượt 20 x 20 nhận đủ 7.600/7.600 broadcast, client 21 bị từ chối, corrections/disconnect 0, p50/p95/max 19,84/36,72/44,33 ms trên cùng máy. Abuse test tám payload sai không đổi snapshot, không phát move sai và room vẫn nhận move hợp lệ.
- P2/P4 smoke, `pnpm test` 100/100, WebAuthn unit 22/22, build và browser local đều đạt trong lượt này. Đây là kiểm thử local; không deploy, không dùng danh tính thật, không chứng minh tải Internet, quota Cloudflare, backup/restore, FPS/GPU/pin hoặc hoạt động trên thiết bị thật. P1-P10 không được đánh dấu hoàn tất bằng các kết quả này.
- Nguồn/bằng chứng: `poc/beads/request-validation.mjs`, `worker-local.mjs`, `check-worker-local.mjs`, `poc/multiplayer/load-profile.mjs`, `load-local.mjs`, `abuse-local.mjs`, `src/renderer-quality.js`, `src/main.js`, các test mới, đầu ra Wrangler local, test/build và browser local ngày 27/11/2026.

## 27/11/2026 - Đính chính kiểm thử P5 và full suite

- Sau khi rà lỗi biên P5, chuyển thao tác tạo schema D1 ra khỏi nhánh bắt lỗi thao tác ghi. Lỗi khởi tạo D1 nay giữ nguyên dạng lỗi hạ tầng và không bị báo nhầm thành HTTP 400 do dữ liệu client. Thêm regression test và chạy lại API D1 local: Origin sai bị chặn, ghi/replay đúng, stream vượt 256 byte bị từ chối và tổng không tăng.
- Bài regression mới làm full `pnpm test` đạt 101/101; WebAuthn unit đạt 22/22; `pnpm build` vẫn đạt 33 module, game chunk 545,62 kB (gzip 144,42 kB), cảnh báo >500 kB còn. `git diff --check` không báo whitespace error.
- Đây là bổ sung sau mục P5/P6/P8 trước đó trong cùng ngày; không có deploy hoặc dữ liệu thật.
- Nguồn/bằng chứng: `poc/beads/worker-local.mjs`, `tests/beads-worker.test.js`, đầu ra P5 D1 local, full suite, WebAuthn unit và build ngày 27/11/2026.

## 27/11/2026 - P2 bỏ cảnh báo Node của smoke runner trên Windows

- Durable Object smoke runner nay gọi script pnpm cục bộ trực tiếp qua Node trên Windows khi có global CLI, tránh `child_process.spawn(shell: true)` ở môi trường hiện tại. Chạy lại smoke đạt: challenge replay bị chặn, session tồn tại qua restart rồi revoke được, trạng thái khóa còn sau restart; không còn cảnh báo `DEP0190`.
- Đây chỉ là thay đổi cách khởi chạy bài test, không thay Worker hoặc P2 runtime; vẫn là smoke local với tài khoản giả.
- Nguồn/bằng chứng: `poc/auth/webauthn/tests/durable-object-smoke.mjs`, đầu ra chạy `node poc/auth/webauthn/tests/durable-object-smoke.mjs` ngày 27/11/2026.

## 27/11/2026 - P3 catalog username/audit và P6 renderer heuristic

- P3 catalog giả canonical hóa username trước kiểm tra trùng: chữ thường ASCII, bỏ dấu tiếng Việt, đ thành d; ký tự ngoài chữ, số và gạch nối bị từ chối. Caller gửi role/status không thay đổi role synthetic-player hoặc trạng thái pending. Catalog sinh correlation ID tổng hợp an toàn nếu ID đầu vào thiếu/sai; thêm kiểm tra lock/repeated-lock, company change/no-op và audit không chứa credential. node --test tests/account-catalog.test.js đạt 8/8.
- P6 renderer giữ antialias cho cấu hình desktop thông thường và tắt MSAA cho pointer cảm ứng, RAM khai báo tối đa 4 GB hoặc chế độ save-data. Đây là heuristic, không phải benchmark GPU. Browser in-app không kết nối được Vite local ở 127.0.0.1:5173 nên không có quan sát hình ảnh sau thay đổi; không thử thiết bị thật.
- Full pnpm test đạt 107/107; WebAuthn unit đạt 22/22; pnpm build thành công 33 module, chunk game 545,75 kB (gzip 144,47 kB), cảnh báo trên 500 kB vẫn còn. Không deploy; P1-P10 không được đánh dấu hoàn tất bởi các kiểm tra local này.
- Nguồn/bằng chứng: poc/accounts/account-catalog.mjs, poc/accounts/README.md, tests/account-catalog.test.js, src/renderer-quality.js, src/main.js, tests/renderer-quality.test.js, đầu ra unit/full test và build ngày 27/11/2026.
## 27/11/2026 - P7 best-effort khử log event lặp

- Collector telemetry sau khi validate event kiểm tra event_id trong cache isolate có giới hạn 1.024 ID và TTL 5 phút. Lần đầu log event allowlist, lần gửi trùng vẫn trả 204 nhưng không ghi log lần hai. Event sai schema không được đánh dấu, nên request hợp lệ tiếp theo cùng ID vẫn xử lý được.
- Có 7 test Worker route và 3 test cache: disabled/origin/MIME/country/method/body/schema/rate-limit, duplicate event, invalid-then-valid, TTL/capacity/config errors đều đạt. Full pnpm test 112/112; WebAuthn unit 22/22; build đạt; Wrangler dry-run đóng gói Worker 10,02 KiB trước gzip sau khi chuyển Wrangler logs vào thư mục tạm.
- Cache không bền vững và không chia sẻ giữa isolate; restart, nhiều isolate hoặc eviction có thể cho phép lặp. Không ghi payload/request vào cache. Không bật client/Worker telemetry, không deploy; P7 vẫn chờ owner, quota/retention, threshold approval và trace correlation.
- Nguồn/bằng chứng: poc/vite-preview/event-id-dedupe.mjs, poc/vite-preview/worker.mjs, tests/event-id-dedupe.test.js, tests/worker-telemetry.test.js, đầu ra test/build/Wrangler dry-run ngày 27/11/2026.
## 27/11/2026 - P2 kiểm thử storage credential giả qua Durable Object restart

- Mở rộng smoke local-only của SyntheticAuthAccount: sau khi invitation tổng hợp được tạo, test chấp nhận một credential fixture cố định qua method nội bộ chỉ có trong SMOKE_MODE, restart Wrangler với cùng persistence, rồi DO so sánh ID, public key bytes, counter và metadata, chỉ trả boolean. Kết quả persisted true. Method không nhận credential từ client, không trả credential fields qua HTTP và bypass WebAuthn response verification; mục đích duy nhất là kiểm tra serialization/storage qua restart.
- Smoke xác nhận challenge replay bị từ chối, credential fixture còn qua restart, session replacement/revoke và trạng thái khóa còn qua restart. WebAuthn unit 22/22, full pnpm test 112/112. Lượt đầu bị sandbox chặn loopback; sau khi chạy test local loopback được cấp quyền theo yêu cầu smoke, lượt kiểm tra đạt và temp persistence được dọn.
- Đây không chứng minh credential do browser authenticator tạo qua restart, không phải Cloudflare remote hoặc thiết bị thật. P2 vẫn chờ authenticator vật lý/iOS, recovery drill, CPU telemetry và review bảo mật; không deploy hay tạo account thật.
- Nguồn/bằng chứng: poc/auth/webauthn/worker-cloudflare.mjs, poc/auth/webauthn/tests/durable-object-smoke.mjs, poc/auth/README.md, specs/p2-webauthn-device-test.md, đầu ra WebAuthn unit và Durable Object local smoke ngày 27/11/2026.

## 27/11/2026 - P6 tách chunk Three.js khỏi logic game

- Thêm cấu hình Vite để xuất Three.js thành chunk `three-vendor`; logic game thành chunk riêng. Build chuyển app chunk từ 545,75 kB (gzip 144,47 kB) thành 42,84 kB (gzip 17,27 kB), vendor 502,73 kB (gzip 126,86 kB). Tổng gzip hai chunk 144,13 kB, gần như không đổi; lợi ích dự kiến là app có thể dùng cache dependency khi chỉ logic game thay đổi, chưa có phép đo cache hoặc thời gian tải.
- `pnpm build` đạt nhưng cảnh báo chunk trên 500 kB còn ở vendor. `pnpm test` đạt 112/112; `git diff --check` không báo lỗi whitespace. Không kiểm tra browser/device, không deploy; P6 vẫn mở.
- Nguồn/bằng chứng: `vite.config.js`, đầu ra build và full test ngày 27/11/2026.

## 27/11/2026 - P4 quản lý vòng đời socket và message stale

- Tách handler pagehide/pageshow.persisted/visibilitychange vào `src/room-lifecycle.js`; client kiểm tra socket hiện hành trước khi xử lý event. Sau pagehide, late message từ socket cũ bị bỏ qua để không ghi đè trạng thái phòng đã dọn hoặc trạng thái kết nối mới.
- Bốn unit test với event target giả kiểm tra reconnect persisted, tab ẩn và retry, đóng socket CONNECTING, idempotent pagehide và message socket cũ. `pnpm test` đạt 116/116; `pnpm build` đạt 34 module. Cảnh báo chunk trên 500 kB vẫn còn ở `three-vendor` 502,73 kB.
- Chưa thử BFCache/throttling browser thật, hai thiết bị/mạng riêng hoặc Worker production; không deploy. P4 vẫn mở.
- Nguồn/bằng chứng: `src/room-lifecycle.js`, `src/multiplayer-dev.js`, `tests/room-lifecycle.test.js`, đầu ra test/build ngày 27/11/2026.

## 27/11/2026 - P8 stress smoke 20 client x 50 vòng

- Wrangler 4.164.0 chạy `TestRoom` với Durable Object binding local và persistence tạm riêng. 20 client giả x 50 vòng phát 1.000 movement và nhận đủ 19.000/19.000 broadcast; client 21 bị từ chối, corrections 0, disconnect ngoài dự kiến 0. Độ trễ cùng máy p50/p95/max 16,59/29,31/36,40 ms.
- Abuse check nối tiếp đạt 8/8: payload lỗi không đổi snapshot, không broadcast vị trí sai, room vẫn xử lý movement hợp lệ. Đã dừng Wrangler và dọn vùng persistence tạm.
- Đây là stress smoke localhost khoảng 16 giây, không phải tải Internet/20 người thật, quota Cloudflare, kiểm thử xâm nhập hoặc backup/rollback production. P8 vẫn mở.
- Nguồn/bằng chứng: `poc/multiplayer/load-local.mjs`, `load-profile.mjs`, `abuse-local.mjs`, `poc/multiplayer/wrangler.local.jsonc`, đầu ra Wrangler và load/abuse check ngày 27/11/2026.

## 27/11/2026 - P5 kiểm thử client bead store và xoay vòng retry batch

- Thêm dependency injection cho storage/fetch của POC client store. Bốn test bao phủ lưu ID trước request, retry timeout cùng ID, chỉ xóa sau xác nhận, giữ lại ID chưa xác nhận, dọn entry sai định dạng và cursor recovery.
- Rà thấy `recoverPending()` chỉ thử 10 ID đầu mỗi lần, nên ID phía sau có thể bị bỏ đói nếu các ID đầu liên tục thất bại. Thêm cursor xoay vòng local; với 11 ID chờ, lần recovery thứ hai xử lý tiếp các ID tiếp theo thay vì luôn lặp cùng batch. Cursor chỉ điều phối lượt, không thay đổi operation ID hoặc tính idempotent của Worker.
- Test client store đạt 4/4; full `pnpm test` đạt 118/118; `pnpm build` đạt 34 module. Bundle vẫn cảnh báo `three-vendor` 502,73 kB. Không có thử browser/thiết bị, D1 production, tài khoản thật hoặc deploy.
- Nguồn/bằng chứng: `src/beads-local.js`, `tests/bead-store.test.js`, `poc/beads/retry-local.mjs`, đầu ra test/build ngày 27/11/2026.

## 27/11/2026 - P6 dừng và phục hồi vòng render khi WebGL context mất

- Thêm `attachWebGLContextLifecycle()` để đăng ký sự kiện WebGL mất/phục hồi context. Mất context gọi `preventDefault()`, dừng animation loop, xóa chuyển động đang giữ và hiện thông báo; phục hồi context chạy lại animation loop và báo đã hoạt động.
- Bốn unit test với event target giả đạt. Full `pnpm test` đạt 122/122; `pnpm build` đạt 35 module. `three-vendor` vẫn 502,73 kB; build tiếp tục cảnh báo chunk trên 500 kB.
- Browser in-app không truy cập được Vite localhost (`ERR_CONNECTION_TIMED_OUT`), vì vậy chưa xác nhận giao diện, gameplay, context recovery trong browser thật, FPS, Lighthouse hoặc thiết bị. Không deploy; P6 vẫn mở.
- Nguồn/bằng chứng: `src/renderer-lifecycle.js`, `src/main.js`, `tests/renderer-lifecycle.test.js`, đầu ra `pnpm test` / `pnpm build` ngày 27/11/2026 và lỗi điều hướng browser in-app.

## 27/11/2026 - P2 hỗ trợ nhiều passkey dự phòng trên tài khoản giả

- State WebAuthn POC chuyển từ một `credential` sang `credentials[]`, với migration từ state key/version 1 sang version 2 khi có mutation; credential hiện hữu được giữ lại và counter được cập nhật theo ID. Việc thêm credential vẫn phải đi qua invitation một lần riêng; khi đã có passkey, chỉ đường admin giả local được phép tạo invitation bổ sung.
- Worker đưa credential hiện hữu vào `excludeCredentials` khi đăng ký và `allowCredentials` khi đăng nhập. Khi xác minh, ID client chỉ được dùng để chọn credential đã lưu ở server; ID lạ bị từ chối. Dùng smoke Durable Object local kiểm tra hai fixture qua restart và xác nhận cả hai xuất hiện trong options đăng ký/đăng nhập.
- `npm test --prefix poc/auth/webauthn` đạt 25/25; full `pnpm test` đạt 125/125; Durable Object local smoke đạt; `pnpm build` đạt 35 module. `three-vendor` 502,73 kB vẫn có cảnh báo. Một lượt smoke ban đầu phát hiện test persistence đang yêu cầu hai credential ngay sau lần đăng ký đầu; đã sửa assertion theo trạng thái một rồi hai và chạy lại đạt.
- Đây chỉ là luồng fixture tổng hợp, không xác minh authenticator thật hoặc khôi phục khi mất mọi thiết bị. P2 vẫn chờ recovery policy, iOS/Windows Hello/khóa vật lý, CPU/quota Cloudflare có telemetry và security review; không tạo account thật hoặc deploy.
- Nguồn/bằng chứng: `poc/auth/webauthn/poc-state.mjs`, `worker.mjs`, `worker-cloudflare.mjs`, `static/app.js`, tests POC/Durable Object smoke và đầu ra ngày 27/11/2026.

## 27/11/2026 - P2 recovery giả lập khi mất mọi thiết bị

- Nguồn/bằng chứng: thay đổi code POC local và `npm test --prefix poc/auth/webauthn` 26/26, `pnpm test` 126/126, Durable Object local smoke qua restart, `pnpm build` đạt 35 module.
- POC recovery mới thu hồi credential, challenge và session hiện có trong transaction khi admin giả phát hành invite. Login bị từ chối cho tới đăng ký lại; invite một lần, chỉ lưu hash, TTL 24 giờ; admin giả có thể cấp lại nếu mất invite. Có nút UI local kèm xác nhận và ghi rõ tác động.
- Quyết định/đính chính: mục P2 ngày 27/11 về nhiều passkey ghi recovery policy còn thiếu. Phần semantics recovery trong fixture tổng hợp nay đã có bằng chứng local; giới hạn còn lại là browser/device, xác minh danh tính, audit, policy vận hành, Cloudflare telemetry và review bảo mật. P2 vẫn mở; không tạo tài khoản thật hoặc deploy.

## 27/11/2026 - bổ sung kiểm tra recovery UI P2

- Nguồn/bằng chứng: thử mở `http://127.0.0.1:5178/` trên Thorium sau khi Vite báo ready; browser hiển thị `ERR_CONNECTION_TIMED_OUT` cho localhost.
- Kết quả: process Worker/Vite chạy được trong sandbox nhưng browser desktop không truy cập được loopback đó. Không thấy giao diện; không coi recovery UI đã được xác minh. Cập nhật `specs/tasks-and-gates.md`, `specs/p2-auth-assessment.md` và `HANDOFF.md` để ghi đúng giới hạn.

## 27/11/2026 - P4 chặn WebSocket thiếu Origin; chưa phát hành

- CTO/security agent chỉ ra online Worker chấp nhận WebSocket không có `Origin`. Tách luật thành `isAllowedRoomOrigin()` và hiện từ chối request thiếu Origin hoặc Origin không trùng chính xác `request.url` origin trước khi truy cập Durable Object.
- Nguồn/bằng chứng: `poc/multiplayer/origin-rules.mjs`, `online-worker.mjs`, `check-online-local.mjs`, `tests/origin-rules.test.js`; `pnpm test` đạt 127/127; `pnpm build` đạt 35 module nhưng còn cảnh báo `three-vendor` 502,73 kB; Wrangler local smoke same-origin 101, cross-origin 403, missing-Origin 403; deploy dry-run online 13,76 KiB và alias 0,22 KiB đều đạt.
- CTO/security follow-up xác nhận luật chặn đúng, nhưng còn ẩn danh, không có hạn chế client trực tiếp giả Origin, thiếu chống chiếm chỗ và kiểm duyệt chat; không thay đổi NO-GO cho phát hành. Đây là đánh giá của agent AI, không phải ký duyệt của CTO là người thật.
- Cổng triển khai không đạt: account Cloudflare hiện kết nối không liệt kê Worker scripts, Wrangler credential local hết hạn/không xác thực được, workflow sẵn có nhắm Worker preview khác; chưa xác minh cấu hình/migration Durable Object trên Worker production. Không deploy hoặc push. Bản public vẫn là phiên bản cũ; P1/P2/P4/P8 và nghiệm thu đa thiết bị còn mở.

## 27/11/2026 - release review xác nhận NO-GO

- Release-gate agent review riêng sau khi có bằng chứng smoke/dry-run và xác nhận không đổi quyết định: chưa thể chứng minh namespace đích bằng account hiện tại; workflow không deploy multiplayer; cần credential đúng, kiểm tra version/DO migration và rollback trước khi phát hành, rồi smoke trực tiếp trên public Worker.
- Nguồn/bằng chứng: báo cáo follow-up của release-gate agent ngày 27/11/2026; account/script inventory và workflow được kiểm tra read-only. Đây là review AI, không phải phê duyệt của người vận hành Cloudflare.

## 27/11/2026 - chuẩn bị alias multiplayer `tttemple`

- Theo yêu cầu link `tttemple.khaill22t89.workers.dev`, cập nhật tên Worker alias trong `poc/multiplayer/wrangler.alias.jsonc` từ `ttt` thành `tttemple`; service binding vẫn trỏ đến Worker online gốc. README và handoff ghi alias mong muốn, chưa xác nhận live.
- Wrangler dry-run cấu hình alias đạt, upload 0,22 KiB. Kiểm tra read-only Cloudflare cho thấy account đang kết nối có subdomain `polished-tree-fe51` và không có Worker scripts; `wrangler whoami` báo token hết hạn, không thể refresh do auth server không truy cập được.
- Quyết định: không deploy alias vào account sai. URL chơi tiếp tục là `https://tttemple-multiplayer-online.khaill22t89.workers.dev/`; alias mong muốn chưa hoạt động. Cần tái kết nối account/token đúng, xác minh Worker online rồi deploy và kiểm tra link từ Internet.

## 27/11/2026 - cập nhật nhánh GitHub và sửa CI smoke P2

- Đính chính trạng thái push trong các mục P4/alias phía trên: tại thời điểm ghi các mục đó chưa push; sau đó các commit local đã được đẩy lên nhánh `progress/2026-11-18` của GitHub, hiện tại không có deploy Worker.
- GitHub Actions run [45978739193](https://github.com/lylamkhai218/tttemple/actions/runs/45978739193) chạy test, build và Wrangler dry-run thành công nhưng Durable Object smoke thất bại vì kiểm tra lock state không truyền `smoke_account`, nên đọc tài khoản mặc định thay vì fixture vừa khóa. Sửa assertion để query đúng fixture; Durable Object smoke local sau sửa đạt.
- Commit `cba6f7c` đã push lên nhánh `progress/2026-11-18`; run [45979224721](https://github.com/lylamkhai218/tttemple/actions/runs/45979224721) hoàn tất success. Nguồn/bằng chứng: `poc/auth/webauthn/tests/durable-object-smoke.mjs`, output smoke local và GitHub Actions ngày 27/11/2026.

## 27/11/2026 - P4 sửa đồng bộ cửa, nghi lễ và tên chat

- Build public trước đó bật room nhưng nút cửa/nghi lễ vẫn đi vào nhánh local-only; server không cập nhật trạng thái cửa hoặc phát hiệu ứng cho người khác. `routeRoomAction` gửi các thao tác qua room trong chế độ public/local, còn standalone dùng hiệu ứng local. Bổ sung kiểm tra đường đi qua ngưỡng khi cửa server mở.
- Durable Object chat gửi kèm `senderName` lấy từ `player.name`; client ưu tiên tên server và dùng cache/fallback cho message cũ. Name tag hiển thị profile từ server. Đây là tên hiển thị do người chơi chọn, không xác thực danh tính nhân viên.
- Hạ root mái 0,48 đơn vị để mép mái trùng đỉnh tường local y=4,9.
- Nguồn/bằng chứng ngày 27/11/2026: `pnpm test` đạt 134/134; `pnpm build` đạt 37 module, còn cảnh báo `three-vendor` 502,73 kB; bốn Wrangler TestRoom local two-client smoke cho room/movement/reconnect/capacity, cửa mở/broadcast/đi qua, sender name trong chat và broadcast nghi lễ tới người thứ hai đều đạt; `git diff --check` sạch. Đã đối chiếu hướng dẫn Cloudflare Durable Objects WebSockets ở https://developers.cloudflare.com/durable-objects/best-practices/websockets/ và https://developers.cloudflare.com/durable-objects/examples/websocket-server/.
- Trạng thái: chưa chạy browser sau sửa, chưa deploy. Account Cloudflare trước đó đang kết nối không có Worker multiplayer và token hết hạn; public vẫn là bản cũ. Cần đúng credential/account, sau đó deploy và xác minh từ link public; P4 chưa đóng.
## 27/11/2026 - đính chính trạng thái kết nối Cloudflare sau khi kiểm tra lại

- Lượt `mcp__cloudflare__whoami` hiện xác nhận connector có phiên xác thực và `GET /accounts` trả một account truy cập được; `GET /accounts/{account_id}/workers/scripts` của account đó trả danh sách rỗng. Lệnh local `pnpm exec wrangler whoami` lại báo Wrangler CLI chưa xác thực.
- Đính chính trạng thái triển khai ở mục P4 cùng ngày: connector đã kết nối, nhưng account hiện có không chứa Worker `tttemple-multiplayer-online`; credential Wrangler local chưa dùng được. Không deploy vào account không đúng. Link public vẫn chưa có các sửa lỗi mới.
- Nguồn/bằng chứng: đầu ra Cloudflare MCP `whoami` và Worker script inventory, cùng `wrangler whoami` ngày 27/11/2026.

## 28/11/2026 - P6 giới hạn khói hương và kiểm tra lại multiplayer local

- Thêm giới hạn 90 sprite khói hương đang hiển thị cùng lúc. Trước khi tạo một plume mới, client loại sprite cũ nhất cho tới khi đủ chỗ; dọn sprite qua cùng helper để tránh giữ vật liệu đã bị loại. Cùng thay đổi hiện có làm cung vung búa góc nhìn thứ nhất rõ hơn trong 900 ms và giữ plume tĩnh cho người bật reduced motion.
- `pnpm test` đạt 139/139, gồm test giới hạn plume; `pnpm build` đạt 39 module. `three-vendor` 502,73 kB (gzip 126,86 kB), cảnh báo chunk >500 kB chưa giải quyết; `git diff --check` sạch.
- Smoke local với Wrangler 4.164.0: cấu hình Worker online đạt assets/health, 404 route lạ, 426 request thường, handshake cùng origin 101, Origin khác/thiếu 403. Cấu hình TestRoom local dùng state mới đạt các smoke roster/movement/reconnect/capacity 20, cửa mở/đóng và đi qua, chat sender name/rate/length, incense broadcast tới client thứ hai và actor ID do server cấp. Một lượt thử ban đầu tái dùng state có cửa mở nên thất bại assertion ban đầu; chạy lại với state riêng bắt đầu cửa đóng và đạt.
- GET tới link public ngày 28/11 trả `/api/health` 200 và HTML tham chiếu `assets/index-Bsgbi8jU.js`; local build sau thay đổi tham chiếu `assets/index-Dv0DiXsT.js`. Lượt Cloudflare API read-only liệt kê một account và 0 Worker scripts. Không deploy vì chưa có quyền truy cập account sở hữu Worker public; account đang kết nối không được coi là target.
- Browser UI sau thay đổi, thiết bị/mạng riêng, tải production và deploy chưa được xác minh. P4/P6 tiếp tục mở. Nguồn: `src/incense-effect.js`, `src/ritual-animation.js`, `src/main.js`, `tests/incense-effect.test.js`, `tests/ritual-animation.test.js`, Wrangler output, GET public và Cloudflare Worker script inventory ngày 28/11/2026.

## 28/11/2026 - P6 budget khói hương theo thiết bị

- Điều chỉnh trần khói hương theo profile renderer hiện có: 90 sprite desktop thường, 54 pointer touch, 36 nếu bật tiết kiệm dữ liệu hoặc thiết bị báo tối đa 4 GB RAM. Khi vượt trần mới, client loại sprite cũ nhất trước khi thêm hiệu ứng. Cách này giữ hiệu ứng người chơi mới nhìn thấy trong khi giới hạn chi phí cập nhật/render; đây là heuristic cấu hình, chưa đo FPS hoặc pin trên phần cứng.
- Test budget từng profile và eviction đạt; full `pnpm test` đạt 140/140, `pnpm build` đạt 39 module, `git diff --check` sạch. `three-vendor` vẫn 502,73 kB (gzip 126,86 kB), nên cảnh báo bundle chưa đóng.
- Nguồn: `src/incense-effect.js`, `src/main.js`, `tests/incense-effect.test.js`; profile lấy `isCoarsePointer`, `deviceMemoryGb`, `saveData` từ cấu hình renderer đang dùng.

## 28/11/2026 - P4 smoke hai client qua OnlineRoom

- Thêm `poc/multiplayer/check-online-room-local.mjs`, dùng WebSocket client có Origin chính xác để kiểm tra entrypoint online cùng Durable Object thật trong Wrangler local. Hai client xác nhận profile/name và chat có `senderName` server; cửa xa bị từ chối, mở/đóng được broadcast, người mới nhận trạng thái cửa, lối qua cửa mở được đi, và không đóng khi có người chắn; nghi lễ hương tới client thứ hai với actor ID server cấp.
- Thêm bước CI chạy Wrangler online local sau build, kèm smoke route/origin và OnlineRoom hai client. Smoke local trên state mới đạt; `pnpm test` 140/140, build 39 module và dry-run online đạt trước bước CI. Kết quả CI cho commit mới sẽ do workflow xác nhận.
- Nguồn: `poc/multiplayer/check-online-room-local.mjs`, `.github/workflows/ci.yml`, `poc/multiplayer/online-worker.mjs`, `poc/multiplayer/game-room.mjs`; smoke Wrangler local ngày 28/11/2026.

## 28/11/2026 - Đính chính account Cloudflare và deploy P4

- Lượt kiểm tra trước dùng Cloudflare connector đang xác thực bằng `info@t2tvina.com`, không phải account chủ sở hữu Worker; danh sách 0 script từ connector đó không chứng minh Worker public không tồn tại. Ảnh dashboard do chủ sản phẩm cung cấp và `wrangler whoami` xác nhận đúng account `khaill22t89@gmail.com`; Wrangler có quyền ghi Worker.
- Trước deploy, Wrangler xác nhận deployment cũ của `tttemple-multiplayer-online` nhận 100% traffic, script có Durable Object `OnlineRoom`, migration tag `v1` và namespace hiện hữu. Không đổi migration hay namespace.
- Commit `2aa940ae38bf054a7043d656129d16150f4ae69f` được push; GitHub Actions run `46094199794` thành công: `pnpm test`, build, smoke online Worker với hai client, dry-run WebAuthn Worker và smoke persistence đều đạt. Có cảnh báo GitHub Actions về action Node.js 20 bị ép chạy Node.js 24; không làm job thất bại.
- Deploy production bằng Wrangler 4.164.0 với `--strict --keep-vars` lên đúng Worker. Version mới `a6540465-2f0c-41cc-87c7-05aac9dac0fd` nhận 100% traffic. Public `/` trả 200 và tham chiếu `assets/index-BCkkQYlr.js`; asset trả 200 (9.519 byte), `/api/health` trả 200, request thường tới `/api/room` trả 426.
- Không chạy smoke có gửi profile/chat/cửa/nghi lễ lên room production vì sẽ tạo sự kiện cho người đang chơi. Chưa xác minh gameplay bằng browser sau deploy, hai thiết bị/mạng riêng, tải 20 người, FPS thiết bị hoặc thực hành an toàn tài khoản; các cổng này vẫn mở. Đây là deploy pilot multiplayer, không đóng P1/P2 hoặc nghiệm thu nội bộ.
- Nguồn: dashboard do chủ sản phẩm cung cấp, `wrangler whoami`, `wrangler versions view`, `wrangler deployments list`, GitHub Actions run `46094199794`, Wrangler deploy output và HTTP kiểm tra public ngày 28/11/2026.

## 28/11/2026 - P4/P5/P6 sửa roof, chat, hương, loại nhân vật và chuông

- Roof seam hạ/điều chỉnh hình học eave; test mô hình xác nhận mép mái chạm và phủ đỉnh tường. Chat thêm unread badge chỉ cho tin từ người khác khi panel đóng. Nghi lễ hương dùng slot server riêng cho từng kết nối, bỏ giới hạn cooldown toàn phòng nhưng vẫn giữ cooldown từng người. Profile `thay`/`co` được xác thực, snapshot và broadcast; đổi nhân vật vẫn được phát nếu tên bị giới hạn tần suất. AudioContext resume theo thao tác người dùng; tổng hợp âm chuông có nhiều tone và echo.
- Nguồn: `src/temple-roof.js`, `src/chat-notifications.js`, `src/multiplayer-dev.js`, `src/room-roster.js`, `poc/multiplayer/game-room.mjs`, `poc/multiplayer/incense-slots.mjs`, `poc/multiplayer/player-kind.mjs`, `src/audio-unlock.js`, `src/main.js` và các test tương ứng.
- Kiểm tra local: `pnpm test` 151/151; `pnpm build` 44 module đạt, Three.js vendor 502,73 kB vẫn cảnh báo; Wrangler online dry-run đóng gói 18 asset và bindings `OnlineRoom`/`ASSETS`; route/origin smoke đạt; smoke hai client qua Wrangler local đạt tên/chat, cửa, nghi lễ nhiều người khác slot và đồng bộ loại nhân vật; `git diff --check` sạch.
- Lượt smoke hai client đầu tiên dùng kho local đã có cửa mở và assertion ban đầu dừng đúng tại fixture trạng thái đó; chạy lại với kho Durable Object mới xác nhận cửa đóng lúc bắt đầu và toàn bộ smoke đạt. Đây không phải lỗi production.
- Chưa chạy browser UI sau sửa do phiên Thorium khả dụng đang thu nhỏ trên một trang không liên quan; không điều khiển trang đó. Test audio là mock, chưa nghe âm thật. Chưa có test thiết bị/mạng riêng hoặc tải người thật. Tại thời điểm ghi, CI/deploy và xác nhận public chưa thực hiện; P4/P5/P6 vẫn mở. Nguồn/bằng chứng: output `pnpm test`, Vite build, Wrangler dry-run, route smoke và two-client smoke ngày 28/11/2026.

## 28/11/2026 - P5 bổ sung unit test cho slot hương

- Trong rà soát trước commit, phát hiện file `tests/incense-slots.test.js` được tạo nhưng rỗng; smoke hai-client trước đó vẫn xác nhận slot độc lập qua OnlineRoom nhưng chưa có unit test thuần cho thuật toán chọn slot/tọa độ.
- Bổ sung ba test cho gán slot chưa dùng, tái sử dụng slot được giải phóng và vị trí 20 slot không trùng nhau bên trong bát hương. Đây là bản đính chính số liệu cho mục sửa P4/P5/P6 ngay phía trên; không sửa nội dung lịch sử cũ.
- `pnpm test` hiện đạt 153/153. Nguồn: `tests/incense-slots.test.js`, output full suite ngày 28/11/2026.

## 28/11/2026 - P4 deploy bản sửa gameplay

- Commit `3e5b22906b073b9fe286b93a6839165a4821209f` đã qua GitHub Actions run `46100064058`: full test/build, smoke route/origin và hai client OnlineRoom, kiểm tra bundle WebAuthn và persistence smoke đều đạt. GitHub cảnh báo action dựa Node.js 20 bị ép dùng Node.js 24; workflow vẫn success.
- Wrangler CLI xác nhận account `khaill22t89@gmail.com`, đúng account trên dashboard chủ sản phẩm. Deploy bằng Wrangler 4.164.0 với `--strict --keep-vars` vào Worker `tttemple-multiplayer-online`, không đổi namespace/migration Durable Object. Version `84a9e48b-0d88-4684-ac8c-8f3f487f80f5` nhận 100% traffic.
- Kiểm tra public chỉ đọc: `/` trả 200 tham chiếu `assets/index-CiIyAwvh.js`, asset trả 200, `/api/health` trả 200, GET thường tới `/api/room` trả 426. Không gửi profile/chat/nghi lễ vào phòng production.
- Browser gameplay/audio sau deploy, hai thiết bị/mạng riêng, tải 20 người và hiệu năng thiết bị chưa được kiểm tra; P4/P6 còn mở.

## 28/11/2026 - P2 smoke cô lập hai tài khoản tổng hợp

- Cập nhật `poc/auth/webauthn/tests/durable-object-smoke.mjs`: hai account ID ngẫu nhiên có Durable Object state riêng. Account thứ hai enroll credential và tạo session; account thứ nhất trải qua recovery, revoke và lock; smoke xác nhận credential/session/lock state của account thứ hai không bị ảnh hưởng sau các lần restart.
- Một lượt đầu dừng trước khi khởi chạy Worker do smoke script dùng trùng tên biến `secondSession`; đổi thành `secondAccountSession`, chạy lại và smoke đạt.
- Bằng chứng: WebAuthn unit `npm test --prefix poc/auth/webauthn` 26/26; Durable Object local smoke đạt; `pnpm test` 153/153; `pnpm build` đạt 44 module, vendor chunk 502,73 kB vẫn cảnh báo; `git diff --check` sạch.
- Chỉ dùng ID/credential giả trên Wrangler local; không có tài khoản thật, không deploy Auth Worker. Chưa xác minh authenticator thật/iOS, admin/auth recovery vận hành, CPU Cloudflare có telemetry, review bảo mật hoặc nối passkey vào game. Nguồn: smoke script, test output và build ngày 28/11/2026.

## 28/11/2026 - P3 SQLite Durable Object catalog POC local

- Bổ sung catalog tài khoản tổng hợp trên SQLite-backed Durable Object tách khỏi Worker multiplayer và WebAuthn. Schema có unique username, company fixture, role/status constraint và audit event tự tăng; thao tác tạo/khóa/đổi công ty chỉ nhận role/status do server đặt.
- Worker thử chỉ cung cấp route dưới `/__smoke/`, kiểm tra Origin local chính xác, mã smoke tĩnh và JSON tối đa 4 KiB. Mã smoke không xác thực người quản trị vì actor ID vẫn do request cung cấp; cấu hình `workers_dev:false` và chỉ dùng Wrangler local. Không ghi roster hoặc thông tin người thật, không deploy, không nối catalog vào game.
- Smoke cục bộ đạt: hai request đồng thời tạo username canonical tương đương chỉ tạo một account; request thiếu quyền bị ghi audit rejected; tạo account, đổi công ty, khóa và audit còn sau khi restart Wrangler. `pnpm test` đạt 153/153; `pnpm build` đạt 44 module; `git diff --check` sạch. Build tiếp tục cảnh báo chunk `three-vendor` 502,73 kB.
- Lượt smoke ban đầu dùng compatibility date mới hơn workerd local hỗ trợ; cấu hình được hạ về `2026-11-24`. Lượt đầu trong sandbox không kết nối được loopback; lần chạy được phép trên loopback `127.0.0.1:8791` đạt và dọn state tạm. Đây là bằng chứng local, không phải Cloudflare production.
- Trạng thái: P3 chưa đạt. Còn P2 passkey trên thiết bị thật, session/admin đáng tin cậy, kênh onboarding/recovery, review bảo mật và tích hợp game/bảng điểm. Nguồn: `poc/accounts/account-catalog-do.mjs`, `poc/accounts/worker.mjs`, `poc/accounts/wrangler.local.jsonc`, `poc/accounts/tests/durable-object-smoke.mjs`, output test/build ngày 28/11/2026.

## 28/11/2026 - P3 CI xác nhận catalog persistence smoke

- Commit `566d0faa8bac3e5c42398f46d6b04e9d36a423e0` được đẩy lên `progress/2026-11-18`. GitHub Actions run [46102828166](https://github.com/lylamkhai218/tttemple/actions/runs/46102828166) hoàn tất success; full `pnpm test`, `pnpm build`, smoke multiplayer online local, WebAuthn bundle/persistence và account-catalog persistence đều đạt.
- CI cảnh báo ba GitHub Actions đang nhắm Node.js 20 bị ép chạy Node.js 24; warning không làm job thất bại. P3 vẫn là POC local, không deploy hoặc mở provisioning thật. Nguồn: GitHub Actions run 46102828166 ngày 28/11/2026.
