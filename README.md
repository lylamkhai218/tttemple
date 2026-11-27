# TTTemple

Nguyên mẫu game đi chùa nội bộ, hiện có pilot multiplayer online ẩn danh tại [tttemple-multiplayer-online.khaill22t89.workers.dev](https://tttemple-multiplayer-online.khaill22t89.workers.dev) với một phòng chung tối đa 20 người. Chưa có đăng nhập, phân quyền hoặc kiểm duyệt chat; P1/P2 vẫn là cổng trước khi dùng như sản phẩm nội bộ. Xem `poc/multiplayer/README.md` để biết cách chạy và các giới hạn.

Bản thử: https://tttemple-vite-test.khaill22t89.workers.dev/ — chỉ cho kết nối được Cloudflare nhận diện có IP tại Việt Nam. Lọc theo IP không thay thế đăng nhập và có thể nhận diện sai khi dùng VPN hoặc mạng di động. Số hạt chỉ lưu cục bộ trên từng trình duyệt.

Nếu mở trong Zalo, Facebook hoặc một số trình duyệt trong ứng dụng được nhận diện, game hướng dẫn mở bằng Safari hoặc trình duyệt của máy và cho phép sao chép liên kết. Android có thêm nút thử mở trình duyệt; khả năng hoạt động tùy ứng dụng. Trên iPhone cần dùng menu ứng dụng hoặc sao chép liên kết, vì trang web không thể đảm bảo tự mở Safari. Một số trình duyệt nhúng có thể không được nhận diện.

## Chạy trên máy

Cần Node.js 20.19+ hoặc 22.12+ và pnpm. Chạy `pnpm install`, sau đó `pnpm dev` và mở địa chỉ Vite hiển thị. `pnpm build` tạo bản build.

Chạy `pnpm test` để kiểm tra hợp đồng event. Hợp đồng này chưa gửi hoặc lưu dữ liệu, chưa phải hệ thống theo dõi hay log hoàn chỉnh.

Di chuyển bằng WASD/phím mũi tên trên máy tính hoặc kéo cần điều khiển tròn trên điện thoại; kéo nền cảnh để xoay góc nhìn. Nhả cần để dừng. Đến gần một điểm nghi lễ và chọn nút tương ứng. Chuỗi hạt lưu trên trình duyệt hiện tại, không đồng bộ và có thể mất nếu xóa dữ liệu trình duyệt.

Hai sân TTPC và T&T Vina nằm hai bên sân chùa chung. Biển khu dùng logo được cung cấp; bản thử hiện chưa có tài khoản hay người chơi khác.

Dùng nút **Góc nhìn** để chuyển giữa thứ ba và thứ nhất; kéo nền cảnh để xoay hướng nhìn. Khi ở trong chùa, có thể đi lùi bằng phím mũi tên xuống hoặc xoay hướng nhìn để đi ra. Mở cửa trước khi đi qua; đứng tránh ngưỡng cửa để đóng.

Gợi ý trên màn hình cho biết điểm nghi lễ gần nhất. Chuông và mõ có âm thanh tổng hợp khi tương tác; cần bật âm thanh trên thiết bị. Nếu trình duyệt chặn lưu trữ, số hạt chỉ được giữ trong phiên hiện tại.

## Các bước tiếp theo

Kế hoạch triển khai và cổng kiểm chi tiết: [AP TTTemple](docs/AP-TTTemple.html) và [hồ sơ đặc tả](specs/README.md). Trạng thái trong AP phân biệt mục tiêu với kết quả đã kiểm chứng.

1. Kiểm thử thực tế trên iPhone và Android, thay cảnh mẫu bằng tài nguyên có giấy phép phù hợp.
2. Xây dựng Worker, xác thực và quản lý tài khoản; không đưa khóa hay mật khẩu vào repository.
3. Triển khai Durable Objects/WebSocket, kiểm thử 20 người và đo hạn mức trước khi cam kết chi phí.
4. Kết nối GitHub và Cloudflare sau khi xác minh quyền truy cập, môi trường và cấu hình.

Không đưa bản nguyên mẫu này lên sử dụng nội bộ như sản phẩm hoàn thiện: hiện không có xác thực hoặc đồng bộ dữ liệu.
