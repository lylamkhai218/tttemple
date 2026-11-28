# POC quản trị tài khoản - chỉ dữ liệu giả

`account-catalog.mjs` là mô hình miền P3 trong bộ nhớ để chuẩn bị tạo tài khoản người chơi, khóa tài khoản, đổi công ty và ghi event `admin_action`. `createPlayer()` cho phép bỏ `companyId`; tài khoản mới khi đó có `companyId: null`, phù hợp với nhóm tài khoản chưa gắn công ty.

## Durable Object SQLite POC chỉ chạy local

`account-catalog-do.mjs`, `worker.mjs` và `wrangler.local.jsonc` thử cùng các thao tác trên SQLite-backed Durable Object. Cấu hình có `workers_dev: false`, route chỉ mở dưới `/__smoke/`, yêu cầu Origin local chính xác và mã smoke tĩnh. Chạy `node poc/accounts/tests/durable-object-smoke.mjs` để kiểm tra fixture, tạo tài khoản tổng hợp, username duy nhất dưới yêu cầu đồng thời, khóa/đổi công ty, audit và giữ state sau khi restart Wrangler.

Đây vẫn là POC local, không phải hệ thống tài khoản. Mã smoke tĩnh và `actorAccountId` từ request không xác thực người quản trị; không deploy cấu hình này và không thay bằng roster, mật khẩu hay dữ liệu thật. P2 passkey, định danh/quyền admin, quy trình cấp và thu hồi tài khoản, review bảo mật và nối danh tính vào game vẫn là cổng trước khi P3 có thể đạt.

Giới hạn:

- Tài khoản, công ty và role đều là fixture giả trong `synthetic-fixture.mjs`.
- Role check nhận `actorAccountId` từ bên gọi; vì không có phiên xác thực, đây không phải ranh giới phân quyền hay bảo vệ endpoint.
- Catalog miền trong bộ nhớ và SQLite POC là hai lớp thử riêng. SQLite POC giữ state qua restart Wrangler local; chưa xác minh Cloudflare production, backup/restore hoặc yêu cầu transaction/race dưới tải ngoài smoke.
- Catalog chuẩn hóa username về chữ thường ASCII, bỏ dấu tiếng Việt và đổi `đ` thành `d` theo quy tắc username đã chốt; chỉ giữ chữ cái, số và dấu gạch nối. Username trùng sau chuẩn hóa bị từ chối. Đây là hành vi của catalog giả, chưa phải unique constraint trong database.
- Audit giả tạo correlation ID nội bộ khi request thiếu ID hợp lệ hoặc chứa ký tự không an toàn. Giá trị này chỉ phục vụ POC; production phải tạo correlation ID ở trusted server ingress.
- Tài khoản mới ở trạng thái `pending` trong POC vì chưa có onboarding; đây chưa phải chính sách trạng thái đã duyệt.
- Không có thao tác đặt lại mật khẩu hoặc credential vì cơ chế P2, onboarding và khôi phục chưa được duyệt.
- Không import module này vào game, Worker deploy hoặc cấu hình production.

Catalog cố ý chỉ tạo tài khoản `synthetic-player`. Tài khoản admin chỉ có trong fixture ban đầu, không thể tạo qua luồng này.
