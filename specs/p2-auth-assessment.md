# P2 - đánh giá phương án xác thực

Đánh giá kỹ thuật ban đầu ngày 19/11/2026; quyết định sản phẩm cập nhật ngày 27/11/2026. Dữ liệu dùng trong POC vẫn phải là dữ liệu tổng hợp. Passkey được chọn cho luồng tài khoản; chưa nối vào game hoặc triển khai tài khoản thật.

## Quyết định sản phẩm ngày 27/11/2026

- Chủ sản phẩm chọn passkey/WebAuthn thay cho mật khẩu mặc định dùng chung và yêu cầu đổi mật khẩu tạm. Không triển khai mật khẩu mặc định dùng chung.
- Tài khoản được quản trị viên tạo trước. Mỗi người nhận mã đăng ký passkey riêng, ngẫu nhiên, ngắn hạn, dùng một lần qua kênh riêng đã duyệt. Đăng ký và đăng nhập đều yêu cầu user verification.
- Việc chọn hướng không đóng P2. P2 vẫn cần xác minh cấp lại và khôi phục passkey, authenticator thật, thiết bị iOS, phép đo Cloudflare có telemetry, review bảo mật và cổng vận hành.

## Yêu cầu và ràng buộc hiện có

- AP baseline ban đầu yêu cầu đổi mật khẩu tạm lần đầu; quyết định ngày 27/11 thay bước đó bằng đăng ký passkey riêng, giữ một phiên trên mỗi tài khoản. Quản trị có thể tạo, khóa và cấp lại enrollment passkey. Server phải gắn công ty và quyền, không tin tên tự nhập.
- Tài khoản Cloudflare hiện được xác nhận là Workers Free; theo giới hạn Cloudflare, CPU tối đa là 10 ms cho mỗi HTTP request hoặc Cron Trigger. Tài liệu giới hạn có thể thay đổi theo plan.
- Người dùng đã yêu cầu bỏ qua thao tác thêm thẻ/billing trong lúc tiếp tục phase. Không nâng cấp plan, kích hoạt Zero Trust hoặc sửa cấu hình xác thực từ xa trong lần đánh giá này.
- P1 là cổng triển khai và kiểm tra vùng IP. P1 không chặn đánh giá/POC bảo mật P2 trên tài nguyên riêng; P3 vẫn phải chờ P2 và đầu vào tài khoản được duyệt.

## Bằng chứng kỹ thuật

- PBKDF2-HMAC-SHA-256 ở 600.000 vòng bị Web Crypto trong Workers từ chối với `NotSupportedError`; không phải phép đo thời gian hoàn tất.
- Một mẫu scrypt `N=32768, r=8, p=3` trên Worker riêng thành công với CPU 250 ms và wall 251 ms. Đây là một trong các cấu hình scrypt OWASP liệt kê, nhưng CPU của nó cao gấp 25 lần mức 10 ms của Workers Free. Một mẫu không chứng minh độ ổn định hoặc quota.
- OWASP khuyến nghị Argon2id; nếu không dùng được thì scrypt với cấu hình tối thiểu tương đương các bộ thông số nêu trong cheat sheet. Không hạ cấu hình để vừa giới hạn Free.
- POC passkey/WebAuthn cục bộ có luồng thử đăng ký/đăng nhập với dữ liệu giả, challenge một lần, kiểm tra origin, giới hạn thử sai và session. State adapter nhận storage transactional; config local riêng nối Worker tới một Durable Object SQLite theo tài khoản tổng hợp. Challenge, credential công khai, counter, giới hạn thử sai, khóa và hash phiên được lưu trong storage. GitHub Actions run [44553204486](https://github.com/lylamkhai218/tttemple/actions/runs/44553204486), commit `469161b`, đạt 61/61 test, build, Wrangler dry-run và smoke test Wrangler local: challenge tồn tại qua restart, replay bị từ chối, session mới thay session cũ, session còn sau restart rồi bị thu hồi và trạng thái khóa còn sau restart tiếp theo. Bộ đọc JSON streaming giới hạn 64 KiB ở endpoint xác thực và 1 KiB ở endpoint smoke local; MIME type được so sánh chính xác; lượt xác minh được đặt chỗ nguyên tử trước khi kiểm tra chữ ký. Transaction cấp session từ chối khi tài khoản đã khóa. Test race dùng 20 yêu cầu, chỉ 5 lượt được phép trong cửa sổ. Đây là runtime Wrangler local trên runner, không phải Cloudflare remote. Checkout này vẫn thiếu package WebAuthn vì npm registry `ECONNRESET`; CI cài từ lockfile thành công. Chưa dùng authenticator thật hoặc kiểm tra trên iOS.
- Phép đo Cloudflare ngày 19/11 chỉ chạy benchmark chữ ký ECDSA tổng hợp trên Worker riêng, không phải WebAuthn đầu-cuối. Query telemetry lọc theo service không trả event; CPU time, wall time và số lần trigger chưa xác định. Cron đã xóa; API xác nhận Worker trở lại idle, không URL/route/binding, Observability vẫn bật.
- Cloudflare Access hiện chưa được bật cho account: API GET danh sách Access applications ngày 19/11 trả `access.api.error.not_enabled`. Chưa bật Access hoặc cấu hình Zero Trust. Access có thể cung cấp identity email/groups qua `ctx.access`, nhưng cần danh tính email/IdP và mapping tới tài khoản/công ty đã duyệt.

## So sánh các hướng

| Hướng | Tương thích yêu cầu | Hợp Workers Free | Việc cần xác minh |
|---|---|---|---|
| Username + mật khẩu, tự băm bằng PBKDF2/scrypt | Giữ nguyên yêu cầu AP | Không đạt theo bằng chứng hiện tại | Chọn runtime/quota có CPU phù hợp, đo thêm, chấp nhận chi phí. Không giảm độ mạnh. |
| Cloudflare Access hoặc IdP tổ chức | Cần đổi từ mật khẩu riêng sang email/SSO; vẫn map identity sang username/công ty | Có khả năng phù hợp vì danh tính được quản lý ngoài Worker | Zero Trust chưa bật; cần xác nhận IdP/email, onboarding và tác động tới đường chơi thử công khai theo IP VN. |
| Passkey/WebAuthn | Username vẫn có thể là mã tài khoản; phải thay mật khẩu tạm/đổi mật khẩu bằng quy trình đăng ký và khôi phục passkey | Có khả năng phù hợp vì server xác minh chữ ký thay vì băm mật khẩu chậm | Durable Object SQLite đã qua smoke test local về persistence/restart, challenge một lần, session rotation và revoke; cần enrollment an toàn, khôi phục/thu hồi passkey, authenticator thật, iOS Safari, CPU Cloudflare và review bảo mật. |

## Đề xuất CTO

Trong giới hạn hiện tại - không thêm billing và giữ Workers Free - hướng sản phẩm đã chọn là passkey/WebAuthn với tài khoản do quản trị tạo trước. Username là định danh; passkey thay mật khẩu tạm. Mã enrollment riêng phải cấp qua kênh được duyệt. Phép đo trước đây về scrypt vẫn là bằng chứng loại trừ xác thực mật khẩu tự băm trên Workers Free, không phải phép đo passkey.

Cloudflare Access/IdP là hướng thay thế tốt nếu người dùng có email hoặc tài khoản tổ chức phù hợp, nhưng hiện Access chưa bật và yêu cầu danh tính email; không thể coi đây là cài đặt sẵn hoặc tự bật trong POC.

## Cổng P2 còn lại

1. Hoàn thiện POC bằng tài khoản giả: kiểm tra enrollment riêng từng tài khoản, challenge dùng một lần, sai origin, user verification, đăng nhập, khóa, thu hồi/thay phiên và storage sau khi DO được tái tạo.
2. Kiểm tra authenticator thật theo user gesture trên desktop và iPhone Safari với hostname HTTPS/RP ID phù hợp; vận hành thử quy trình khôi phục đã duyệt. POC local nay mô phỏng thu hồi mọi passkey/session/challenge và đăng ký lại bằng invitation recovery một lần, nhưng chưa xác minh danh tính, ghi audit admin hoặc thay thế quy trình vận hành.
3. Đo CPU, wall, lỗi runtime và quota bằng request HTTP hoặc trigger có telemetry truy xuất được trên Cloudflare; lần thử 19/11 không trả event nên không có số đo. Báo nhiều mẫu và cấu hình. Worker thử nghiệm phải được đưa về idle sau phép đo.
4. P2 chỉ đạt khi có review bảo mật, bằng chứng thực thi Cloudflare và quy trình onboarding/khôi phục được vận hành thử. Khi chưa đạt, không tạo tài khoản thật hoặc nối identity vào P4/P5.

## Bằng chứng browser local ngày 27/11/2026

- Edge InPrivate mở POC tại `http://localhost:5178`; WebAuthn DevTools dùng authenticator ảo CTAP2/USB với resident key và user verification bật.
- Luồng local dùng user và invitation tổng hợp: phát hành invitation, chuẩn bị registration, tạo credential, chuẩn bị authentication, đăng nhập, kiểm tra session hợp lệ, revoke và xác nhận session không còn hợp lệ. DevTools hiển thị một credential trên authenticator ảo.
- Worker Durable Object và Vite chỉ chạy local. Không restart Worker sau khi tạo credential; không thử khóa vật lý, Windows Hello thật, iPhone/iCloud Keychain, Android hoặc Cloudflare remote. Đây là browser simulation, không phải nghiệm thu thiết bị hay production.
- `pnpm test` hiện đạt 85/85 (gồm ba test catalog P3 dùng fixture giả), `npm test --prefix poc/auth/webauthn` đạt 22/22, Durable Object local smoke đạt qua restart; `pnpm build` thành công với main chunk 544,95 kB và cảnh báo chunk trên 500 kB. Registry npm không phản hồi khi thử lấy Playwright, nên thao tác browser được thực hiện thủ công bằng Edge DevTools, không phải Playwright.

Hướng dẫn chạy lại authenticator ảo trong Edge và cổng HTTPS hostname cho iPhone nằm ở `poc/auth/README.md` và `specs/p2-webauthn-device-test.md`.

## Cập nhật P2 ngày 27/11/2026 - nhiều passkey tổng hợp trên một tài khoản

- State chuyển từ một credential sang danh sách credential và nâng version 1 lên version 2 khi ghi lần kế tiếp; credential cũ được giữ lại. Mỗi credential có counter riêng.
- Một invitation thông thường chỉ dùng cho enrollment đầu tiên. Luồng admin giả local có thể phát hành invitation mới để thêm thiết bị dự phòng; token cũ bị thay thế, token mới chỉ dùng một lần và ID credential trùng bị từ chối. Authentication options chỉ đưa các ID đã lưu vào `allowCredentials`; khi xác minh, Worker chọn credential từ danh sách server theo ID rồi so sánh/cập nhật counter nguyên tử.
- POC UI hiển thị số passkey; smoke Durable Object local đã lưu hai credential fixture tổng hợp, restart Worker cùng persistence, kiểm tra cả hai còn và thấy cả hai trong options đăng ký/đăng nhập.
- `npm test --prefix poc/auth/webauthn` đạt 25/25; full `pnpm test` đạt 125/125; Durable Object local smoke đạt; `pnpm build` đạt 35 module, cảnh báo `three-vendor` 502,73 kB vẫn còn. Đây không phải passkey browser được đăng ký thật hoặc Cloudflare remote.
- P2 vẫn mở: còn quy trình khôi phục khi mất tất cả thiết bị, authenticator thật/iOS, CPU/quota Cloudflare có telemetry và review bảo mật. Không tạo tài khoản thật, nối passkey vào game hoặc deploy.

## Nguồn kỹ thuật

- [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
- [Cloudflare Access trong Workers và `ctx.access`](https://developers.cloudflare.com/workers/configuration/cloudflare-access/)
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [WebAuthn Level 3](https://www.w3.org/TR/webauthn-3/)

## Credential fixture qua Durable Object restart - 27/11/2026

- Local-only Durable Object smoke consume invitation tổng hợp bằng một credential fixture được định nghĩa phía server. Sau khi restart Wrangler cùng persistence tạm, Durable Object xác minh ID, public key bytes, counter và metadata trong storage; API smoke chỉ trả boolean và kết quả là `persisted: true`.
- Method smoke bypass xác minh WebAuthn response và không nhận hoặc trả credential do client gửi. Đây chỉ là bằng chứng serialization/storage của state giả qua restart, không phải đăng ký passkey hoàn chỉnh hoặc credential do authenticator tạo qua browser.
- `npm test --prefix poc/auth/webauthn` đạt 22/22; Durable Object smoke đạt qua restart. P2 vẫn cần khóa vật lý/iOS, recovery drill, CPU Cloudflare có telemetry và review bảo mật.

## Cập nhật P2 ngày 27/11/2026 - recovery giả lập khi mất mọi thiết bị

- POC local có nút recovery với xác nhận. Khi admin giả local phát hành invite, state transaction thu hồi toàn bộ credential cũ, session và challenge ngay; người dùng không đăng nhập được trong lúc chưa có credential. Invitation dùng một lần, chỉ lưu hash, hết hạn sau 24 giờ; có thể phát hành lại nếu bị thất lạc.
- WebAuthn test đạt 26/26, full test 126/126, Durable Object local smoke kiểm tra thu hồi/re-enrollment và persistence qua restart; build đạt. Đã thử recovery UI trên Thorium nhưng không tải được localhost (`ERR_CONNECTION_TIMED_OUT`); chưa có xác minh UI.
- Đây không phải quy trình vận hành: admin chưa được xác thực/phân quyền, không kiểm tra danh tính người yêu cầu và không có audit trail. P2 vẫn chờ policy/owner review, authenticator thật và iOS, Cloudflare telemetry/CPU, security review và drill quy trình đã duyệt. Không có account thật hay deploy.

## Cập nhật P2 ngày 28/11/2026 - cô lập state nhiều account

- Smoke `poc/auth/webauthn/tests/durable-object-smoke.mjs` tạo hai account ID tổng hợp riêng; account thứ hai enroll credential và tạo session trước khi account thứ nhất đi qua enroll/recovery/lock.
- Qua nhiều lần restart cùng storage, credential và session thứ hai còn nguyên; account thứ nhất bị recovery thu hồi credential/session và lock, nhưng không đổi credential/session hoặc lock state của account thứ hai.
- Bằng chứng: `npm test --prefix poc/auth/webauthn` đạt 26/26; Durable Object Wrangler local smoke đạt; `pnpm test` đạt 153/153; `pnpm build` đạt 44 module; còn cảnh báo vendor 502,73 kB.
- Đây chỉ là kiểm tra cô lập trên Durable Object local với fixture giả và smoke-only admin code. Không chứng minh quản trị an toàn, enrollment thật, xác thực danh tính, Cloudflare CPU/quota, thiết bị thật hoặc production. P2 vẫn chưa đạt.
