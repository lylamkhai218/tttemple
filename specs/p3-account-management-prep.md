# P3 - chuẩn bị quản trị tài khoản

Ngày cập nhật: 27/11/2026. Trạng thái: chuẩn bị thiết kế bằng dữ liệu giả; passkey đã được chọn, chưa triển khai quản trị hoặc đăng nhập thật.

## Mục tiêu và giới hạn

Chuẩn bị hợp đồng dữ liệu và luồng UF11 để có thể bắt đầu P3 sau khi P2 đạt. Tài liệu nối FR03/FR08, UF01/UF02/UF09/UF11, KR08 và event `admin_action` trong AP.

P2 vẫn là cổng trước khi tạo tài khoản thật, nối xác thực vào game hoặc dùng dữ liệu thật. Passkey/WebAuthn đã được chọn làm hướng xác thực. Chủ sản phẩm xác nhận nhóm nhân sự đã gửi không thuộc công ty nào trong hệ thống; tạo account với `company_id = null`, không cần ánh xạ công ty. P3 vẫn cần P2 đạt và kênh cấp mã đăng ký riêng an toàn.

## Quyết định sản phẩm nhận ngày 27/11/2026

- Chủ sản phẩm xác nhận username lấy tên gọi cuối cùng viết thường, nối với chữ cái đầu của từng phần họ/đệm đứng trước theo thứ tự tên đầy đủ; bỏ dấu tiếng Việt trước khi tạo username. Đã nhận danh sách 9 nhân sự trong hội thoại nhưng không lưu họ tên hoặc username cá nhân vào repository.
- Chủ sản phẩm xác nhận quy tắc bảng điểm: mỗi nghi lễ được server chấp nhận cộng 1 điểm; mỗi hạt tràng được server xác nhận cộng 1 điểm. Chưa có kho điểm bền vững, tài khoản xác thực hoặc bảng vàng nối với game.
- Chủ sản phẩm ban đầu đề nghị mật khẩu mặc định dùng chung rồi buộc đổi, sau đó chọn passkey/WebAuthn. Mật khẩu mặc định không được kích hoạt; mã onboarding phải ngẫu nhiên, riêng từng tài khoản, ngắn hạn, dùng một lần và gửi qua kênh riêng được duyệt.
- Mọi tên do khách tự nhập hiện chỉ là tên hiển thị công khai, không chứng minh danh tính và không được dùng làm khóa tài khoản hay khóa điểm.

## Mô hình dữ liệu đề xuất

Đây là hợp đồng khái niệm để review, chưa chọn database hoặc schema triển khai.

| Bản ghi | Trường dự kiến | Quy tắc |
|---|---|---|
| Account | `account_id`, `username`, `company_id` (nullable), `role`, `status`, `created_at`, `updated_at` | `account_id` ổn định do server cấp. `role` và `status` lấy từ nguồn quản trị đáng tin cậy. Với roster hiện tại, `company_id` luôn `null`; không tạo công ty giả. Username và chuẩn hóa của nó cần được duyệt. |
| Credential | tham chiếu `account_id`, loại passkey, credential ID, public key, counter và metadata tối thiểu | Tách khỏi hồ sơ tài khoản; chỉ lưu public key và dữ liệu cần cho xác minh. Không ghi private key, mã onboarding hay token phiên vào audit. |
| Audit action | `event_id`, actor ID, target ID, action, result, server timestamp, `correlation_id` | Ghi ở server cho mọi thao tác quản trị, gồm kết quả từ chối. Không lưu bí mật hoặc dữ liệu nhân viên không cần thiết. |

Chỉ có vai trò người chơi và quản trị viên trong phạm vi AP hiện tại. Không nhận `role`, `company_id` hoặc actor ID do client tự khai làm quyền có hiệu lực.

## Luồng quản trị cần hỗ trợ

- Tạo tài khoản từ danh sách được duyệt; kiểm tra username trùng và trạng thái hợp lệ trước khi ghi. Công ty không bắt buộc; nhóm tài khoản đã gửi được tạo với `company_id = null`.
- Khóa tài khoản; từ chối phiên và lệnh game tiếp theo, thu hồi phiên đang hoạt động theo yêu cầu AP.
- Cấp lại mã đăng ký passkey sau khi xác minh người yêu cầu qua quy trình quản trị; vô hiệu mã cũ và thu hồi phiên cũ. Chính sách khôi phục khi mất mọi passkey cần được duyệt và kiểm thử.
- Hiển thị trạng thái tài khoản và kết quả thao tác. AP yêu cầu quản trị chỉ xem thống kê lỗi tổng hợp, không xem log chi tiết.

Mọi thao tác phải được ủy quyền phía server từ phiên quản trị đã xác thực. Giao diện chỉ hỗ trợ thao tác; ẩn hoặc khóa nút trên client không phải kiểm soát quyền.

## Hợp đồng kiểm tra chấp nhận

Các tình huống dưới đây là checklist thiết kế dùng tài khoản giả, chưa phải test đã chạy.

| Luồng | Kết quả cần chứng minh |
|---|---|
| UF11 tạo tài khoản | Tạo mới được ghi đúng một lần với `company_id = null`; username trùng hoặc dữ liệu bắt buộc thiếu bị từ chối; không phát sinh credential mặc định. |
| UF11 phân quyền | Người chơi không thể gọi thao tác quản trị; vai trò do client gửi không làm thay đổi quyền. |
| UF11 khóa tài khoản | Tài khoản bị khóa không vào được route được bảo vệ; phiên cũ không dùng được; có audit thành công. |
| UF11 đặt lại credential | Từ chối khi chưa có cơ chế onboarding/khôi phục được duyệt; khi được duyệt phải thu hồi phiên theo chính sách. Không để lộ credential cũ hoặc token. |
| UF11 audit | Mỗi thao tác thành công hoặc bị từ chối có actor, target, action, result, timestamp và correlation ID; không có mật khẩu, token hoặc payload credential. |
| UF01/UF09 | Tài khoản khóa không đăng nhập; phiên mới thay phiên cũ theo chính sách P2; event kết quả không chứa bí mật. |
| UF12 quyền dữ liệu | Quản trị chỉ thấy số liệu tổng hợp lỗi, không thấy log kỹ thuật chi tiết. |

## Dữ liệu giả cho thiết kế

Fixture khái niệm ở `poc/accounts/synthetic-fixture.mjs` có hai công ty giả, hai người chơi đang hoạt động, một tài khoản bị khóa và một vai trò admin giả. `poc/accounts/account-catalog.mjs` mô phỏng tạo player, khóa, đổi công ty và audit trong bộ nhớ. Đây không phải backend hay ranh giới phân quyền; giới hạn ghi trong `poc/accounts/README.md`. Username và role trong file chỉ là placeholder, không phải chuẩn đã duyệt. Không dùng họ tên, email, mã nhân viên, bảng chấm công, thông tin xác thực hoặc ánh xạ công ty thật. Fixture không được đóng gói vào bản game hoặc cấu hình deploy.

Catalog tạo tài khoản mới với trạng thái `pending` để tránh ngụ ý đã hoàn tất onboarding. Đây chỉ là lựa chọn cục bộ cho POC; trạng thái tạo mới chính thức vẫn cần duyệt.

Ngày 27/11/2026, thêm ba test POC: admin tạo player `pending` với `companyId: null` và audit accepted; username trùng và company ID lạ bị từ chối; player không thể tạo tài khoản và thao tác bị audit rejected. `pnpm test` đạt 85/85. Đây chỉ là test miền trong bộ nhớ với fixture tổng hợp, không phải kiểm soát phân quyền server hoặc acceptance của tài khoản thật.

Ngày 27/11/2026, mở rộng catalog giả: username được canonical hóa về chữ thường ASCII, bỏ dấu tiếng Việt và đổi `đ` thành `d`, sau đó mới kiểm tra trùng; role/status gửi kèm từ caller không cấp thêm quyền. Audit sinh correlation ID giả an toàn khi đầu vào thiếu/sai; bổ sung hồi quy khóa tài khoản, từ chối lặp khóa, đổi công ty/no-op và không ghi trường credential vào audit. `node --test tests/account-catalog.test.js` đạt 8/8 và full suite đạt 107/107. Đây vẫn chỉ là logic trong bộ nhớ, chưa có database unique constraint, phiên admin hay provisioning thật.

## Quyết định còn mở trước triển khai

1. P2 hoàn tất review passkey, enrollment, phục hồi, thu hồi credential và quota.
2. Danh sách nhân sự đã được cung cấp ngoài repository và không gắn công ty; cần xử lý username trùng sau chuẩn hóa và trạng thái tạo mới.
3. Duyệt việc username bất biến sau cấp và cơ chế chống trùng sau khi chuẩn hóa dấu/hoa thường.
4. Duyệt ai được làm quản trị, cách cấp/thu hồi quyền quản trị và chính sách thao tác tự khóa.
5. Duyệt ảnh hưởng của khóa và đặt lại credential tới phiên đang mở.
6. Duyệt nguồn lưu, thời gian lưu audit, quyền xem và quy trình khôi phục.
7. Duyệt kênh cấp onboarding hoặc khôi phục; không gửi thông tin xác thực qua log/chat hay lưu trong repo.

## Cổng bắt đầu P3

- P2 đạt các cổng trong `specs/p2-auth-assessment.md`.
- Danh sách username và quyền quản trị được duyệt; nhóm hiện tại có `company_id = null`.
- Cơ chế onboarding/đặt lại, thu hồi phiên và audit được chốt.
- Sau đó mới triển khai backend và chạy acceptance test; hiện chưa tạo tài khoản thật, chưa nối game và chưa chọn database.
