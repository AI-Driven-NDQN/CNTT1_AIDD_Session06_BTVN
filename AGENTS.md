# Quy ước sản phẩm & giao diện (AGENTS.md)

Tài liệu này tổng hợp các quyết định bổ sung từ trao đổi nhóm và thiết kế mẫu (`docs/design/rooms.png`, `docs/design/my-bookings.png`) mà mã nguồn hiện tại chưa thể hiện. Mọi quyết định dưới đây đều phải kiểm chứng trực tiếp được trên giao diện web.

1. **Thanh điều hướng 3 màn hình, không đăng nhập:** Thanh trên cùng hiển thị tên ứng dụng `Đặt phòng họp` và 3 mục `Đặt phòng`, `Phòng họp`, `Lịch của tôi`; người dùng chuyển qua lại giữa 3 màn trên web mà không qua màn hình đăng nhập.
2. **Màu thương hiệu `#b3121b`:** Tên ứng dụng `Đặt phòng họp`, mục điều hướng đang chọn (chữ và gạch chân) và các nút hành động chính (`Đặt phòng`, `Đặt phòng này`) dùng màu `#b3121b`; nút viền `Hủy lịch` dùng viền và chữ `#b3121b`.
3. **Danh sách trình bày bằng thẻ, không dùng bảng:** Tất cả danh sách trên web (`Phòng họp`, `Lịch của tôi`) hiển thị bằng thẻ (`card`), tuyệt đối không dùng `<table>`, tự sắp xếp/xuống dòng đọc được trên màn hình điện thoại.
4. **Hiển thị ngày dạng `DD/MM/YYYY`:** Mọi ngày hiển thị cho người dùng trên giao diện (ví dụ `Ngày: 14/12/2026` ở `Phòng họp`, `14/12/2026 · 09:00–10:00` ở `Lịch của tôi`) dùng định dạng `ngày/tháng/năm` (`DD/MM/YYYY`), trong khi dữ liệu gửi/nhận qua API giữ `YYYY-MM-DD`.
5. **Màn `Phòng họp` xem tình trạng theo ngày:** Cho phép chọn ngày để xem tình trạng phòng và hiển thị nhãn `Ngày: DD/MM/YYYY`; mỗi thẻ phòng gồm tên phòng, `Sức chứa: X người`, các khung giờ đang có hiệu lực trong ngày (`HH:MM–HH:MM đã đặt`) hoặc `Còn trống cả ngày`, cùng nút `Đặt phòng này`.
6. **Chuyển nhanh từ thẻ phòng sang `Đặt phòng`:** Bấm `Đặt phòng này` trên một thẻ phòng sẽ mở màn `Đặt phòng` với đúng phòng đó (và ngày đang xem) được chọn sẵn trong biểu mẫu.
7. **Không thêm, sửa, xóa phòng họp:** Trên giao diện web không có nút, biểu mẫu hay chức năng thêm, sửa, xóa phòng họp.
8. **Màn `Lịch của tôi` chỉ dùng dữ liệu thật của `Nam`:** `Lịch của tôi` mặc định chỉ hiển thị các lịch có chủ sở hữu là `Nam` từ cơ sở dữ liệu thật; không hiển thị lịch của người khác (như `Hà`) và không chép tên, ảnh hay dữ liệu giả từ mockup (như `Ôn tập sprint`, `11/12/2026`) vào ứng dụng.
9. **Thẻ lịch trên `Lịch của tôi` và trạng thái `Đã đặt` / `Đã hủy`:** Mỗi thẻ hiển thị tiêu đề cuộc họp, tên phòng, `DD/MM/YYYY · HH:MM–HH:MM` và nhãn trạng thái; lịch `Đã đặt` (nhãn xanh nhạt) có nút `Hủy lịch`, còn lịch `Đã hủy` (nhãn xám nhạt) vẫn được giữ lại trong danh sách và ẩn nút `Hủy lịch`.
10. **Hỏi xác nhận trước khi hủy lịch:** Khi bấm `Hủy lịch`, web phải hiện bước xác nhận hỏi lại người dùng; chỉ đổi trạng thái sang `Đã hủy` khi người dùng đồng ý, nếu bỏ qua thì lịch giữ nguyên `Đã đặt`.
11. **Hủy lịch giải phóng khung giờ phòng:** Lịch đã chuyển sang `Đã hủy` không còn hiển thị là `đã đặt` trên màn `Phòng họp` và không còn chặn việc đặt lại khung giờ đó trên màn `Đặt phòng`.
12. **Thông báo người dùng bằng tiếng Việt:** Toàn bộ thông báo kết quả, cảnh báo lỗi, hộp thoại xác nhận và trạng thái trống trên mọi màn hình đều hiển thị bằng tiếng Việt.
