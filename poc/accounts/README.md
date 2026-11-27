# POC quản trị tài khoản - chỉ dữ liệu giả

`account-catalog.mjs` là mô hình miền P3 trong bộ nhớ để chuẩn bị tạo tài khoản người chơi, khóa tài khoản, đổi công ty và ghi event `admin_action`. `createPlayer()` cho phép bỏ `companyId`; tài khoản mới khi đó có `companyId: null`, phù hợp với nhóm tài khoản chưa gắn công ty.

Giới hạn:

- Tài khoản, công ty và role đều là fixture giả trong `synthetic-fixture.mjs`.
- Role check nhận `actorAccountId` từ bên gọi; vì không có phiên xác thực, đây không phải ranh giới phân quyền hay bảo vệ endpoint.
- Dữ liệu và audit chỉ nằm trong bộ nhớ, mất khi tiến trình kết thúc; chưa có transaction, database hoặc xử lý đồng thời.
- Catalog chuẩn hóa username về chữ thường ASCII, bỏ dấu tiếng Việt và đổi `đ` thành `d` theo quy tắc username đã chốt; chỉ giữ chữ cái, số và dấu gạch nối. Username trùng sau chuẩn hóa bị từ chối. Đây là hành vi của catalog giả, chưa phải unique constraint trong database.
- Audit giả tạo correlation ID nội bộ khi request thiếu ID hợp lệ hoặc chứa ký tự không an toàn. Giá trị này chỉ phục vụ POC; production phải tạo correlation ID ở trusted server ingress.
- Tài khoản mới ở trạng thái `pending` trong POC vì chưa có onboarding; đây chưa phải chính sách trạng thái đã duyệt.
- Không có thao tác đặt lại mật khẩu hoặc credential vì cơ chế P2, onboarding và khôi phục chưa được duyệt.
- Không import module này vào game, Worker deploy hoặc cấu hình production.

Catalog cố ý chỉ tạo tài khoản `synthetic-player`. Tài khoản admin chỉ có trong fixture ban đầu, không thể tạo qua luồng này.
