# TTTemple — bàn giao tiếp tục phát triển

Ngày cập nhật: 28/11/2026. Đã có pilot multiplayer công khai ẩn danh; P1/P2 vẫn là cổng chưa đạt cho tài khoản và sử dụng như sản phẩm nội bộ.

## Cập nhật P3 ngày 28/11/2026 - persistence POC chỉ chạy local

- Thêm `poc/accounts/account-catalog-do.mjs`: catalog fixture tổng hợp trong SQLite-backed Durable Object; hỗ trợ tạo player `pending`, khóa, đổi công ty và audit accepted/rejected/no-change.
- Worker/config local giới hạn route smoke, Origin `127.0.0.1` chính xác và body 4 KiB. Đây không phải đăng nhập: mã admin là giá trị tĩnh trong mã, actor ID đến từ request. Không deploy hoặc dùng roster, mật khẩu hay dữ liệu nhân sự thật.
- Bằng chứng: `node poc/accounts/tests/durable-object-smoke.mjs` đạt; concurrent create với username khác hoa/thường/dấu chỉ tạo một account; audit và trạng thái khóa/công ty còn sau restart Wrangler. `pnpm test` 153/153; `pnpm build` đạt 44 module; `git diff --check` sạch. `three-vendor` 502,73 kB vẫn cảnh báo chunk.
- Commit `566d0faa8bac3e5c42398f46d6b04e9d36a423e0` đã push nhánh `progress/2026-11-18`; GitHub Actions run [46102828166](https://github.com/lylamkhai218/tttemple/actions/runs/46102828166) thành công, gồm pnpm test/build, smoke multiplayer, WebAuthn bundle/persistence và catalog persistence.
- P3 còn mở, P2 vẫn là cổng: chưa có session admin tin cậy, provisioning/enrollment/recovery thật, nối game hoặc bảng điểm. Runtime Wrangler local hỗ trợ compatibility date tối đa 24/11/2026 nên cấu hình smoke dùng ngày này; không ảnh hưởng Worker production.

## Cập nhật P2 ngày 28/11/2026 - cô lập nhiều tài khoản trong POC

- Mở rộng Durable Object local smoke để tạo hai account ID tổng hợp, enroll credential ở cả hai, tạo session cho account thứ hai, restart Worker nhiều lần, rồi recovery/lock account thứ nhất.
- Sau các restart, account thứ hai vẫn giữ credential và session; recovery/lock account thứ nhất không làm đổi trạng thái của account thứ hai. Đây là kiểm tra namespace/storage POC với dữ liệu giả.
- Kiểm tra: WebAuthn unit 26/26; Durable Object local smoke đạt; `pnpm test` 153/153; build đạt 44 module. `three-vendor` 502,73 kB còn cảnh báo.
- P2/P3 chưa đạt: chưa tạo tài khoản thật, chưa nối passkey vào game, chưa kiểm tra authenticator/iPhone thật, Cloudflare CPU telemetry hoặc review bảo mật. Không deploy POC auth.
## Cập nhật sửa lỗi multiplayer và hoàn tất cổng local ngày 28/11/2026

- Mái: hạ eave để chồng mép lên đỉnh tường và chỉ áp dụng độ vểnh ở phần đầu đao ngoài cùng; test xác nhận seam không còn khe ở cao độ tường.
- Chat: thêm số tin chưa đọc trên nút chat; chỉ đếm tin của người khác khi panel đóng, mở panel thì xóa badge.
- Hương: bỏ cooldown toàn phòng; giữ cooldown từng người và cấp slot bát hương riêng. Smoke OnlineRoom hai client xác nhận slot khác nhau, nghi lễ được broadcast.
- Nhân vật: `thay`/`co` được server kiểm tra, đưa vào snapshot/profile; client đổi màu/khăn/veil của avatar từ xa và roster ghi rõ sư thầy/sư cô. Test kiểm tra kind vẫn phát khi tên gặp rate limit.
- Chuông: resume AudioContext từ thao tác người dùng và thay tổ hợp tone/echo; test chỉ xác nhận AudioContext resume trong mock, chưa nghe âm thanh thực.
- Bằng chứng local ngày 28/11: `pnpm test` 153/153; `pnpm build` đạt 44 module; `git diff --check` sạch; Wrangler dry-run đọc 18 asset, bindings `OnlineRoom`/`ASSETS`; route/origin smoke đạt; smoke hai client đạt roster/profile, chat có tên, cửa/snapshot, đi cửa, slot hương riêng và đồng bộ kind.
- Chưa chạy browser UI sau sửa: browser có sẵn đang thu nhỏ trên trang không liên quan nên không chiếm quyền điều khiển. Chưa có nghiệm thu âm thanh, hai thiết bị/mạng riêng hoặc tải người thật. GitHub Actions run `46100064058` đạt; deploy lên đúng account đã xác minh, Worker version `84a9e48b-0d88-4684-ac8c-8f3f487f80f5` nhận 100% traffic. Public `/` và asset `assets/index-CiIyAwvh.js` trả 200, `/api/health` trả 200, GET thường `/api/room` trả 426. Không gửi dữ liệu thử tới room production. Build còn cảnh báo chunk `three-vendor` 502,73 kB.

## Multiplayer online công khai

- URL: https://tttemple-multiplayer-online.khaill22t89.workers.dev. Worker `tttemple-multiplayer-online` dùng Durable Object `OnlineRoom`, một phòng chung cố định tối đa 20 kết nối. Bản build production tự kết nối; Worker này tách biệt `tttemple-vite-test` và POC local.
- Bản checkout `2aa940a` được deploy ngày 28/11/2026 lên Worker public, version `a6540465-2f0c-41cc-87c7-05aac9dac0fd`. Build có name tag, broadcast tên hiển thị, spawn không chồng, tương tác cửa/nghi lễ đồng bộ và hiệu ứng góc nhìn thứ nhất. CI trên commit này đạt; public trả bundle mới và health 200. Chưa kiểm tra gameplay bằng browser sau deploy.
- Cập nhật sửa lỗi 27/11: thao tác mở cửa và nghi lễ của build public nay gửi qua room server; worker broadcast hương và chat kèm tên do server quản lý; mái được hạ để mép mái chạm đỉnh tường. `pnpm test` đạt 134/134, build 37 module, và bốn smoke hai-client local đạt (room/cửa/chat/nghi lễ). Chưa thử browser sau sửa, chưa deploy; link public vẫn chạy bản cũ.
- Alias ngắn `tttemple` đã được chọn; `wrangler.alias.jsonc` đặt Worker `tttemple` và service binding tới `tttemple-multiplayer-online`. Dry-run cấu hình đạt, nhưng URL `https://tttemple.khaill22t89.workers.dev` chưa được deploy/xác nhận. URL dài trên vẫn là địa chỉ đang chạy.
- Cập nhật 27/11: `/api/room` hiện chỉ nhận WebSocket có `Origin` trùng chính xác origin của request; thiếu Origin hoặc khác origin trả 403 trước khi vào Durable Object. Unit suite đạt 127/127; smoke Wrangler local xác nhận same-origin 101, cross-origin/missing-Origin 403; build và dry-run online/alias đạt. Bản sửa chưa deploy. Cổng phát hành vẫn NO-GO vì account Cloudflare đang kết nối không có Worker scripts và Wrangler auth đã hết hạn; cần xác minh namespace/migration của Worker đang chạy trước khi đổi.
- Chủ sản phẩm đã gửi roster 9 người trong hội thoại và chốt công thức username cùng quy tắc điểm. Không ghi tên/username cá nhân vào repo; đã chọn passkey nhưng chưa tạo tài khoản hoặc điểm thật vì P2 còn chờ enrollment/khôi phục, kiểm tra Cloudflare và review bảo mật. Xem `specs/p3-account-management-prep.md`.
- Kiểm tra checkout ngày 27/11: `pnpm test` đạt 85/85; `npm test --prefix poc/auth/webauthn` đạt 22/22; `node poc/multiplayer/check-local.mjs` đạt profile, spawn, movement, reconnect và capacity 20; Wrangler dry-run cho alias `ttt` và Worker online đều đạt. `pnpm build` đạt, chunk chính 544,95 kB còn cảnh báo >500 kB. Không deploy.
- Ngày 27/11/2026, deploy Wrangler thành công, version `60e1c91d-14ad-41fa-a279-077a45836097`. Hai tab browser độc lập cùng báo 2/20; đã giữ nút đi lên và xác nhận avatar của người thứ nhất chuyển động ở tab thứ hai; chat cũng tới tab thứ hai. Local suite đạt 67/67, build và Wrangler dry-run đạt.
- Đây là pilot mở, không có đăng nhập, phân quyền hoặc kiểm duyệt; chat công khai, không lưu server; giới hạn phòng là 20. Browser dùng hai tab trên cùng máy, chưa phải thử trên hai thiết bị/mạng riêng hoặc tải 20 người. Không coi là nghiệm thu an toàn, tải hay production.

## Cập nhật P4/P6 ngày 28/11/2026

- P6: khói hương client có budget tối đa theo thiết bị: 90 sprite desktop thường, 54 touch, 36 khi tiết kiệm dữ liệu hoặc RAM tối đa 4 GB; vượt budget thì loại sprite cũ nhất. Đây là heuristic, chưa có số đo FPS trên thiết bị. Hoạt ảnh mõ/chuông góc nhìn thứ nhất kéo dài 900 ms và có cung vung rõ hơn; khói tĩnh vẫn hiện khi bật reduced motion.
- Bằng chứng local: `pnpm test` đạt 140/140; `pnpm build` đạt 39 module. `three-vendor` còn 502,73 kB và cảnh báo chunk >500 kB. `git diff --check` sạch. Smoke Worker online local xác nhận assets/health và Origin same-origin 101/cross-origin, thiếu Origin 403. Smoke hai client qua `OnlineRoom` xác nhận tên/chat, cửa có thẩm quyền và snapshot, đi qua cửa đang mở, từ chối đóng khi bị chắn, và broadcast hương. TestRoom local với kho Durable Object mới cũng đạt room 20 người và reconnect.
- P4 sau deploy ngày 28/11: CI run `46094199794` đạt toàn bộ bước; public `/` trả 200 và trỏ `assets/index-BCkkQYlr.js` (asset trả 200, 9.519 byte), `/api/health` trả 200, GET thường tới `/api/room` trả 426. Wrangler xác nhận version mới nhận 100% traffic. Chưa xem gameplay public bằng browser, chưa thử hai thiết bị/mạng riêng hoặc tải người thật; không gửi event ghi dữ liệu vào room production trong bước smoke này. P4/P6 vẫn mở theo các cổng nghiệm thu còn lại.

## Chạy và kiểm tra

- Cài Node.js 24 và pnpm 11.15.1, chạy `pnpm install --frozen-lockfile`.
- `pnpm dev` để chạy local; `pnpm test` kiểm tra tự động; `pnpm build` tạo bản build trong `dist/`.
- AP và cổng kiểm: `docs/AP-TTTemple.html`, `specs/tasks-and-gates.md` và `specs/traceability.md`.

## Hiện trạng

- Cập nhật P2/P4/P5/P6/P8 ngày 27/11: `pnpm test` đạt 101/101; `npm test --prefix poc/auth/webauthn` đạt 22/22; Durable Object local smoke đạt. P4 online Worker local và room POC đạt health/routes, join/profile/movement/reconnect/capacity, cửa/va chạm và chat. P5 D1 local đạt body stream quá cỡ bị từ chối trước khi ghi, replay idempotent và scheduled smoke; lỗi khởi tạo D1 giữ nguyên là lỗi hạ tầng. P8 20 client x 20 vòng nhận 7.600/7.600 broadcast; client 21 bị từ chối, corrections/disconnect 0; 8 payload lỗi không đổi snapshot. P6 có cap render theo thiết bị và 60 FPS; browser local game chạy, không có console error/warning. Build 33 module, game chunk 545,62 kB (gzip 144,42 kB), cảnh báo >500 kB còn. Kết quả đều local; không deploy, không đo thiết bị hoặc mạng thật. Các phase vẫn mở.
- P6 cập nhật ngày 27/11: `src/renderer-quality.js` giảm backing resolution theo thiết bị: cap 1.25 cho pointer cảm ứng và 1.0 khi bật tiết kiệm dữ liệu hoặc máy báo RAM tối đa 4 GB; desktop giữ cap 1.5. `pnpm test` đạt 88/88, build đạt 33 module với game chunk 545,29 kB (gzip 144,28 kB), còn cảnh báo trên 500 kB. Browser local mở được game, không có console error/warning; viewport giả lập 390x844 tạo canvas đúng 390x844 nhưng không giả lập DPR cao hoặc cảm ứng. Chưa đo GPU/FPS/battery, chưa thử thiết bị thật và không deploy. P6 vẫn mở.
- Có sân chung với hai khu công ty, chùa, cảnh quan, nghi lễ, hai góc nhìn, va chạm và lối vào chính điện. Bản online kết nối phòng chung; POC `worker.mjs` trên localhost vẫn là môi trường thử riêng.
- P4 ngày 27/11: client dừng socket/nhịp gửi khi `pagehide`, nối lại từ snapshot `welcome` sau BFCache, và tạm dừng nhịp gửi/retry khi tab nền. Browser online đã xác minh roster, chuyển động và chat giữa hai tab; chưa kiểm tra riêng BFCache hoặc tab suspension. Phiên chơi vẫn ẩn danh.
- Giao diện mobile đã sửa ô tên lên 16px để tránh Safari iOS tự zoom khi focus, vùng chạm tối thiểu 44px và bố cục màn hình ngang có safe area/joystick. HUD màn chơi mới được thu gọn: hướng dẫn mặc định ẩn sau nút `?`, thao tác đầu trang dùng biểu tượng có nhãn trợ năng, bỏ chỉ đường và các nhãn lặp. `pnpm build` đạt; chưa xem được bản localhost sau sửa trong browser, chưa thử iPhone/Android thật.
- P6 đang hoàn thiện: mái chính điện chuyển sang mặt low-poly cong có đầu đao vút; ảnh Phật có viền nổi. Ba texture PNG được giữ làm nguồn, bản build dùng WebP, tổng giảm từ 1.348.003 xuống 148.302 byte (89%). WAV tiếng mõ 322.320 byte được giữ làm nguồn; game dùng MP3 192 kbit/s 45.182 byte, giảm 277.138 byte (86%). Audio mõ đặt `preload=none` từ 25/11 để gợi ý trình duyệt chờ tới khi cần; chưa đo request trên browser. Ảnh Phật WebP 57.164 byte nay chỉ yêu cầu texture khi mở cửa chính điện; chưa đo request thực tế. Vòng render dừng khi tab ẩn và tiếp tục khi hiện lại; chưa đo pin/FPS nền. Build mới nhất đạt, 29 module; JavaScript game 539,30 kB (gzip 141,29 kB), vẫn cảnh báo chunk trên 500 kB. 23 cụm trúc giảm từ 184 mesh xuống 46 InstancedMesh, tương ứng 138 draw call ít hơn theo cấu trúc mã. Chưa đo Lighthouse/FPS hoặc nghiệm thu thiết bị thật.
- Ngày 27/11: thêm hỗ trợ `prefers-reduced-motion` cho chuyển động môi trường và pulse nghi lễ; tắt chuyển tiếp thông báo và không tạo khói động khi cài đặt này bật. Giữ nguyên di chuyển/camera do người chơi điều khiển. Chưa kiểm tra browser, build, test hay thiết bị; P6 vẫn mở.
- P6 tiếp tục ngày 27/11: 32 lá rơi được gom thành bốn `InstancedMesh`, mỗi cụm cây giữ tám lá và bounding sphere riêng. Cấu trúc giảm tối đa 28 draw call nếu cả 32 lá đều nằm trong khung nhìn; vẫn cho phép culling theo cụm. Mỗi frame cập nhật ma trận instance; biên x được giới hạn quanh cây. Chưa đo draw call/FPS thực tế, chưa chạy build/test hoặc thử thiết bị.
- P6 tiếp tục ngày 27/11: 35 trụ tường lặp được gom thành bốn `InstancedMesh` tĩnh, mỗi bức tường một batch để giữ culling theo cạnh sân. Ước lượng cấu trúc giảm tối đa 31 draw call khi mọi trụ đều hiển thị; chưa đo draw call/FPS hoặc kiểm tra hình ảnh.
- P6 tiếp tục ngày 27/11: bảy lá súng và bảy bông hoa quanh hồ được gom thành ba batch theo vật liệu (một batch lá, hai batch hoa). Tối đa 11 draw call ít hơn khi cụm hồ hiển thị; bounding sphere được tính riêng cho mỗi batch. Chưa đo renderer hoặc kiểm tra hình ảnh sau đổi.
- P6 tiếp tục ngày 27/11: bốn đèn đá được gom từ 28 mesh thành tám batch `InstancedMesh`, tách theo vật liệu và hàng trước/sau để giữ culling. Tối đa 20 draw call ít hơn khi toàn bộ đèn hiển thị; chưa đo renderer hoặc kiểm tra hình ảnh sau đổi.
- Ngày 19/11, thêm theme ngày - đêm theo `Asia/Ho_Chi_Minh`: hoàng hôn 18:00-19:00, đêm 19:00-04:00, bình minh 04:00-05:00. Cảnh 3D chuyển màu trời/sương/ánh sáng liên tục, trăng sao và hai đèn vàng ở chính điện; không thêm chữ hoặc điều khiển HUD. Đã xem local qua browser desktop và viewport giả lập dọc/ngang; không có console error/warning. Hạ trăng và sửa phân bố sao để bầu trời rõ khi camera ngẩng lên; góc mặc định vẫn tập trung vào sân. `pnpm test` đạt 52/52. Thiết kế và mốc kiểm tra ở `specs/night-mode-design.md`; chưa deploy, P6 vẫn mở.
- Có một báo cáo iPhone Safari rơi vào fallback tải game lúc 23:00 ngày 18/11. Mã cho thấy dynamic import game bị reject; Worker metrics không ghi lỗi thực thi. Observability đã tắt vào lúc incident, sau đó được bật ngày 19/11 cho Worker thử game và POC xác thực. WebGL 2 là giả thuyết cần xác minh trên đúng model/iOS; log bật sau sự kiện không thể khôi phục dữ liệu cũ, chưa có kết luận hoặc bản sửa/deploy cho incident.
- Cloudflare Workers Logs và Traces bật trên `tttemple-vite-test` và `tttemple-auth-poc`; log lưu bền vững, sample 100%, trace sample 10%, query string được che. Ngày 19/11, query `view=traces` lọc đúng service `tttemple-vite-test` từng trả 2 trace summaries trong 24 giờ. Lượt đối chiếu hẹp 2 giờ lúc 08:30 UTC có 6 invocation groups với trace ID nhưng 0 trace summaries; không lưu ID thô. Trace sampling vẫn 10%; không tăng sampling. Runbook dự thảo ở `docs/observability-runbook.md`; chưa chỉ định owner vận hành hoặc xử lý sự cố. Logpush vẫn tắt vì Workers Trace Events Logpush yêu cầu Workers Paid; account hiện Free và chưa có destination.
- Phòng local có chat tổng hợp, đồng bộ cửa, handler kiểm tra nghi lễ và luồng ghi hạt D1 local. Ngày 19/11, hai tab trên cùng máy cùng đọc D1 local; một lần bấm hoặc vuốt tăng đúng một hạt, tab kia đọc tổng mới khi mở lại tràng. D1 chỉ dùng danh tính giả chung trong POC. Chưa có tài khoản thật, D1 production hoặc hệ thống log production. Hình Phật hiện là ảnh 2D; âm thanh chuông là tổng hợp.
- Có hợp đồng event và POC PBKDF2 với dữ liệu giả; POC chỉ đo thời gian trên máy, không phải kết quả Cloudflare hoặc giải pháp đăng nhập hoàn chỉnh.
- Repo GitHub được kết nối Cloudflare production, nhưng cấu hình triển khai cần được kiểm tra lại trước khi đưa mã game lên nhánh production: build hiện có thể không phù hợp với dự án Vite. Không đưa bản một người này lên làm sản phẩm nội bộ hoàn chỉnh.
- Repo công khai: không commit bảng chấm công, danh sách nhân viên, mật khẩu, token, `.env`, `.dev.vars` hoặc dữ liệu riêng tư. Hai logo và ảnh Phật do người dùng cung cấp đã có trong tài nguyên nguyên mẫu.

## Việc tiếp theo

1. Hoàn thiện P1: đã thêm workflow deploy thủ công có xác nhận vào `poc/vite-preview/README.md` và `.github/workflows/deploy-preview.yml`; chạy test/build, Wrangler dry-run rồi deploy Worker thử. Commit `45f2ddd` đã push sau khi CI run `44499048283` phát hiện thiếu `@simplewebauthn/server` của package riêng `poc/auth/webauthn`. GitHub Actions run [44500261192](https://github.com/lylamkhai218/tttemple/actions/runs/44500261192) đã qua: `npm ci` package riêng, 52/52 test và build thành công. GitHub Settings đã kiểm tra read-only: chưa có repository hoặc environment Actions secrets; deploy cần `CLOUDFLARE_API_TOKEN` và `CLOUDFLARE_ACCOUNT_ID`. Ngày 27/11, `npm ci --prefix poc/auth/webauthn` khôi phục dependencies local từ lockfile; full `pnpm test` hiện đạt 67/67. Worker thử đang nhận 100% traffic ở version `d31f763e-ccb5-42b0-95dd-e9736cc9de00`, bản trước `b8bdbac0-119f-4c81-89fb-b00a1aedadf6`; lệnh deploy sẽ thay 100% traffic của Worker thử. Runbook rollback có sẵn nhưng chưa diễn tập. Còn cấu hình Actions secrets, chạy deploy workflow, kiểm tra IP ngoài Việt Nam và diễn tập rollback. Không coi lọc IP là đăng nhập.
2. Hoàn thiện P2: xem `specs/p2-auth-assessment.md`, `poc/auth/README.md` và checklist [kiểm thử passkey trên thiết bị](specs/p2-webauthn-device-test.md). POC passkey/WebAuthn vẫn dùng dữ liệu giả; Durable Object SQLite local lưu challenge, public credential, bộ đếm lỗi, khóa, session hash và invitation token hash. Invitation 256 bit chỉ hiện một lần, hết hạn 24 giờ, chỉ lưu SHA-256 và bị consume nguyên tử khi lưu credential. Bộ đọc JSON streaming giới hạn endpoint xác thực 64 KiB và endpoint smoke local 1 KiB; MIME type phải là `application/json` chính xác. Lượt verify được đặt chỗ nguyên tử trước bước xác minh chữ ký; transaction cấp session từ chối nếu tài khoản đã khóa. Transaction ghi credential giờ cũng kiểm tra trạng thái chưa khóa để đóng race giữa xác minh đăng ký và thao tác khóa; thay đổi ngày 25/11 đã được kiểm tra local ngày 27/11. GitHub Actions run [44559409512](https://github.com/lylamkhai218/tttemple/actions/runs/44559409512) trên commit `fcabbe1` đạt 67/67 test, build, Wrangler dry-run và smoke SQLite Durable Object local; run trước [44553204486](https://github.com/lylamkhai218/tttemple/actions/runs/44553204486) đạt 61/61. Thay đổi hiện tại cho phép cấu hình RP ID/origin HTTPS và chứng thư local Vite; mặc định vẫn là localhost. Test bộ cấu hình đạt 5/5; nhóm test độc lập state/body/config đạt 14/14. `npm ci --prefix poc/auth/webauthn` ngày 27/11 khôi phục dependencies theo lockfile; sau khi bổ sung URL HTTPS vào fixture geo-access, `pnpm test` đạt 67/67 local. Kiểm tra mới nhất: `pnpm test` 85/85 (gồm test catalog P3 và Worker telemetry P7 dùng fixture giả), `npm test --prefix poc/auth/webauthn` 22/22, Durable Object local smoke qua restart và `pnpm build` đạt. Build có main chunk 544,95 kB, vẫn cảnh báo trên 500 kB. Edge InPrivate local dùng WebAuthn virtual authenticator CTAP2/USB, resident key và user verification; đăng ký credential, đăng nhập, kiểm tra session và revoke đều thành công. Đây là giả lập thủ công; chưa restart Worker sau đăng ký, chưa thử authenticator vật lý/Windows Hello thật hoặc iPhone. Chưa có hostname/chứng thư thật. Smoke xác nhận challenge replay bị từ chối, session/revoke và trạng thái khóa còn sau restart; chỉ Wrangler local, không phải Cloudflare remote. Worker Cloudflare trước đó chỉ đo primitive ECDSA nhưng query telemetry không trả event nên không có CPU/wall; đã xóa lịch và khôi phục idle version `44843bd1-b78d-4a09-814f-cd0a36e3b8b0`, không URL/route/binding. Cần hostname/chứng thư tin cậy để thử iOS, thử authenticator vật lý/Windows Hello thật, đo CPU với telemetry truy xuất được và review bảo mật. Workers Free chỉ cho 10 ms CPU/request, thấp hơn mẫu scrypt 250 ms; không hạ độ mạnh. Đã chọn passkey thay mật khẩu tạm dùng chung; Access chưa bật. Không thêm billing hoặc bật Zero Trust. P2 tiếp tục song song P1; chưa triển khai Worker/auth game. P3 và phần tích hợp P4-P5 dùng tài khoản, vai trò hoặc dữ liệu thật vẫn chờ cổng P2. Pilot P4 ẩn danh công khai là Worker riêng theo yêu cầu ngày 27/11 và không thay đổi cổng này.
3. P3 hiện có catalog fixture giả và helper username generic; catalog tạo player `pending` không gắn công ty và ghi audit giả, ba test P3 trong bộ `pnpm test` 85/85. Chưa có phiên xác thực, database hoặc tích hợp game. Username theo tên gọi cuối + chữ cái đầu họ/đệm; điểm theo +1 nghi lễ được chấp nhận và +1 hạt được xác nhận. Chủ sản phẩm xác nhận roster đã nhận ngoài repo không gắn công ty (`company_id = null`). Chờ P2 đạt và chốt provisioning/onboarding passkey riêng, quyền quản trị, khôi phục và lưu điểm trước khi tạo tài khoản thật.
4. Điều tra incident Safari: fallback phân biệt WebGL 2 không tạo được với lỗi tải/khởi tạo khác, hiện mã lỗi và mã hỗ trợ ngẫu nhiên phía client; console ghi JSON `client_error` theo schema; client POST và Worker collector đã có, đều tắt qua cờ riêng theo mặc định. Worker chỉ nhận event cùng origin, schema allowlist và body tối đa 4 KiB. Chưa bật hoặc deploy; binding rate limit đã cấu hình thử 60 request/phút/location; API read-only ngày 25/11 không thấy binding trùng ID 992511251 trong 3 Worker hiện liệt kê; cần kiểm tra lại trước deploy. Owner cần duyệt ngưỡng cùng quota/retention. Collector chưa có kho event chuyên dụng hoặc chống trùng event ID. Thay đổi 25/11 chưa thử trên Safari thật, không kết luận nguyên nhân incident cũ. Cần model/iOS version, console/network status khi tái hiện; sau đó tiếp tục P6 với Safari iOS dọc/ngang và Android thật, gồm keyboard, safe area, xoay màn hình và joystick. Logs và Traces đã quan sát; truy vấn 2 giờ chưa ghép được trace với 6 invocation groups. Còn thiếu owner dashboard/incident response. Không thể lấy lại log của incident trước thời điểm bật.
5. Multiplayer public pilot đang ở `https://tttemple-multiplayer-online.khaill22t89.workers.dev`, tối đa 20 người trong một phòng ẩn danh. Mã name tag/spawn/first-person ritual đã qua local browser nhưng chưa deploy. Alias `tttemple` đã dry-run, chưa deploy; account và credential hiện tại không cho phép phát hành đúng đích. Giữ cổng P1/P2 cho tài khoản và vai trò; P4 cần thiết bị/mạng riêng, BFCache, tải, quota và review an toàn. P5 chưa có bảng điểm/D1 production; retry operation ID cần xác nhận bằng test/CI.
6. Trước UAT, kiểm thử iPhone/Android, Lighthouse/Core Web Vitals, âm thanh, va chạm, tải và khôi phục. Build gần nhất còn cảnh báo bundle chính 544,95 kB.

## Review liên phòng 19/11/2026

- Hai agent review theo vai trò senior tech và game artist; đây là review nội bộ bằng agent AI, chưa phải đánh giá của chuyên gia người thật 30 năm hoặc nghiệm thu mỹ thuật.
- P1-P2 còn là cổng trước tài khoản, đồng bộ và dữ liệu thật. P4-P5 hiện chỉ được kiểm tra local; P6 tiếp tục độc lập.
- Chi tiết kết luận, bằng chứng và giới hạn ở `specs/reviews/2026-11-19-cross-discipline.md`.

Các con số và giai đoạn nghiệm thu phải gắn với bằng chứng thực tế; không coi kiểm thử hình thức trên máy là kiểm thử 20 người hoặc kết quả Cloudflare.


- Kiểm tra local P4/P5/P7/P8 ngày 27/11: assets/health/origin của Worker online đạt; movement/cửa/chat đạt; D1 API và scheduled smoke đạt; 5 test collector telemetry đạt; 20 client giả nhận đủ 1.900/1.900 broadcast, p95 35,68 ms, client 21 bị từ chối. Đây đều là mô phỏng cùng máy. Cloudflare MCP đang ở account/subdomain không có pilot hoặc alias; deployment public giữ nguyên. Chưa thử iOS/Android, 20 người thật, quota remote hoặc review bảo mật production.

## Cập nhật bàn giao 27/11/2026

- P3 catalog tổng hợp: 8 test riêng, full pnpm test 107/107, WebAuthn unit 22/22. Username giả được canonical hóa theo quy tắc tên đã chốt; role/status của caller bị bỏ qua; lock, repeated-lock, company-change/no-op và audit fallback có hồi quy.
- P6: renderer chỉ tắt MSAA cho pointer cảm ứng, RAM báo tối đa 4 GB hoặc save-data. Build đạt, 33 module; chunk chính 545,75 kB (gzip 144,47 kB), cảnh báo trên 500 kB còn.
- Browser local tại 127.0.0.1:5173 không kết nối được từ in-app browser; không có xác minh hiển thị mới trong lượt này. Không deploy, không tạo tài khoản thật, và không đánh dấu phase hoàn tất. P2 cùng cổng ngoài máy vẫn cần xử lý trước P3 production.
## Cập nhật bàn giao P7 ngày 27/11/2026

- Thêm cache khử log lặp event ID trong Worker isolate: TTL 5 phút, giới hạn 1.024 ID, response trùng vẫn 204. Đây là best-effort; isolate restart/thay thế, nhiều isolate hoặc eviction có thể cho phép log lặp lại. Không có kho bền vững hoặc exactly-once.
- Kiểm tra: P7 route/deduplicator tests đạt 10/10; full pnpm test 112/112; WebAuthn unit 22/22; build đạt; Wrangler dry-run đóng gói 10,02 KiB trước gzip. Dry-run không deploy; telemetry vẫn tắt.
- Còn chờ owner vận hành, quyết định threshold/quota/retention, xác minh binding hiện hành và trace correlation. Không có log event production mới.
## Cập nhật bàn giao P2 ngày 27/11/2026

- Durable Object local smoke nay tạo một credential fixture tổng hợp bằng method nội bộ chỉ có ở SMOKE_MODE local, restart Worker với cùng persistence, rồi xác minh boolean của record còn nguyên. Method bypass xác minh WebAuthn assertion và không trả ID/public key ra HTTP.
- node poc/auth/webauthn/tests/durable-object-smoke.mjs đạt; WebAuthn unit 22/22; full pnpm test 112/112. Smoke còn bao phủ challenge replay, session rotation/revoke và trạng thái khóa qua restart.
- Đây chỉ là persistence test với credential giả. Credential do browser authenticator tạo chưa được kiểm tra qua restart; khóa vật lý, iOS, Cloudflare CPU/recovery/review còn thiếu. Không triển khai auth hoặc tạo account thật.

## Cập nhật P6 ngày 27/11/2026 - tách chunk runtime

- `vite.config.js` đưa Three.js vào chunk cache riêng `three-vendor`; logic game còn 42,84 kB gzip 17,27 kB. Vendor là 502,73 kB gzip 126,86 kB. Tổng gzip 144,13 kB, gần như bằng trước khi tách 144,47 kB; thay đổi chủ yếu tạo cache boundary cho cập nhật app, không chứng minh tải lần đầu nhanh hơn.
- `pnpm test` đạt 112/112 và `pnpm build` đạt. Cảnh báo 500 kB vẫn còn do vendor 502,73 kB; không tăng ngưỡng để che cảnh báo. Chưa kiểm tra browser sau thay đổi hoặc đo trên thiết bị.
- Không deploy. P6 và các cổng P1/P2/P4/P5/P7/P8/P9/P10 vẫn mở theo bằng chứng hiện có.

## Cập nhật P4 ngày 27/11/2026 - vòng đời kết nối client

- `src/room-lifecycle.js` gom xử lý pagehide, trang được khôi phục từ BFCache và ẩn/hiện tab. Client bỏ qua event message từ socket cũ để không cập nhật presence/UI stale sau khi kết nối thay thế.
- Bốn unit test vòng đời đạt; `pnpm test` đạt 116/116; `pnpm build` đạt 34 module. Build vẫn cảnh báo vendor Three.js 502,73 kB.
- Chưa có xác minh BFCache/throttling trong browser thật, hai thiết bị/mạng riêng, load Cloudflare hoặc review production. Không deploy; P4 vẫn mở.

## Cập nhật P8 ngày 27/11/2026 - stress smoke 20 x 50

- Wrangler 4.164.0 dùng binding Durable Object local và persistence tạm riêng. 20 client giả x 50 vòng nhận đủ 19.000/19.000 broadcast; client 21 bị từ chối, corrections 0, unexpected closes 0; p50/p95/max 16,59/29,31/36,40 ms.
- Chạy tiếp 8 payload abuse: snapshot không đổi, không có broadcast sai và movement hợp lệ vẫn hoạt động. Dừng Wrangler, đã dọn persistence local.
- Đây là smoke localhost khoảng 16 giây. Không đại diện 20 người thật, Cloudflare/quota, tải Internet dài, security review hay backup/rollback. P8 vẫn mở.

## Cập nhật P5 ngày 27/11/2026 - retry queue không bỏ đói ID

- `src/beads-local.js` nay nhận storage/fetch dependency để test client store. Hàng đợi giữ từng operation ID chưa xác nhận, retry cùng ID và chỉ xóa sau phản hồi hợp lệ.
- Sửa fairness cho hàng đợi trên 10 mục: cursor local xoay batch để ID phía sau không bị bỏ đói. Bốn test client store đạt; full `pnpm test` đạt 118/118; `pnpm build` đạt 34 module.
- Chỉ local với danh tính tổng hợp; chưa thử browser storage trên thiết bị, mạng thật, D1 hoặc tài khoản production. Không deploy; P5 vẫn mở.

## Cập nhật bàn giao P6 ngày 27/11/2026 - phục hồi WebGL context

- Thêm listener `webglcontextlost` / `webglcontextrestored`: khi mất context, game dừng render và xóa phím di chuyển; khi browser phục hồi context, vòng render chạy lại. Hành vi phục hồi của GPU thật chưa được kích hoạt trong test.
- Bốn unit test mới đạt; full `pnpm test` đạt 122/122; `pnpm build` đạt 35 module. Chunk `three-vendor` còn 502,73 kB và cảnh báo trên 500 kB vẫn còn.
- Browser in-app thử vào `http://127.0.0.1:5173/` nhưng timeout do môi trường browser không truy cập được localhost. Chưa xác minh giao diện sau thay đổi, FPS, thiết bị thật hoặc context loss thực. Không deploy; P6 vẫn mở.

## Cập nhật bàn giao P2 ngày 27/11/2026 - thêm passkey dự phòng trong POC

- POC state hỗ trợ nhiều credential cho tài khoản giả; state version 1 được migrate sang version 2 khi ghi, giữ credential cũ. Mỗi passkey có counter riêng.
- Invitation thêm thiết bị được phát hành riêng và dùng một lần; registration options loại ID đã có, authentication options liệt kê ID server đã lưu và Worker từ chối ID không nhận diện.
- `npm test --prefix poc/auth/webauthn` đạt 25/25; full `pnpm test` đạt 125/125; Durable Object local smoke xác nhận hai fixture passkey còn sau restart và xuất hiện trong options; build đạt 35 module.
- Chỉ là fixture tổng hợp local. Khôi phục khi mất tất cả passkey, thiết bị thật/iOS, Cloudflare CPU/quota/review và cổng P2 vẫn còn; không tạo account thật, nối game hoặc deploy.

## Cập nhật bàn giao P2 ngày 27/11/2026 - recovery khi mất mọi thiết bị

- POC recovery local thu hồi ngay toàn bộ passkey, session và challenge khi phát hành invitation; người dùng cần đăng ký lại trước khi login. Invite một lần, lưu hash, TTL 24 giờ; nếu thất lạc có thể reissue ở trạng thái recovery.
- WebAuthn 26/26, full `pnpm test` 126/126, Durable Object local smoke recovery/restart đạt; build 35 module, cảnh báo `three-vendor` 502,73 kB còn.
- Chỉ synthetic local; đã thử recovery UI trên Thorium nhưng `127.0.0.1:5178` không truy cập được từ browser session (`ERR_CONNECTION_TIMED_OUT`), nên chưa xác minh giao diện. Chưa thử thiết bị thật/iOS hoặc Cloudflare remote. Không có xác minh danh tính, admin thật/audit hoặc recovery policy đã duyệt; P2 vẫn mở. Không tạo tài khoản thật, nối game hay deploy.
- Deployment recheck after reconnect: Cloudflare MCP now authenticates, but its accessible account lists zero Worker scripts; local `wrangler whoami` reports unauthenticated. No deployment was attempted. Need connect the account that owns `tttemple-multiplayer-online`, then inspect its live version/DO namespace before deploy.
