# Sửa và kiểm lại GradStudio PA3

Ngày 02/12/2026. Bản chạy lấy test/pa3-full tại 1b6f907a1e6f2ba22933231417fbfd6a67b9b7ea, gồm diff trước audit và lượt sửa này. Source và bundle được đối chiếu theo SHA-256 khi bàn giao. [Manifest bàn giao](fixes-1b6f907-published.txt)

## Trước và sau

| Phần | Kết quả xác minh |
| --- | --- |
| Câu chuyện GS-1024 | Trước sửa, đề xuất của Linh chỉ hiện mã tài nguyên và phần nổi bật ở /bookings chọn GS-1030. Contract nay trả tên Mai, Tuấn, Phòng B. Bản sửa ưu tiên booking vừa cập nhật theo updatedAt. Khi Thảo tạo GS-1024, Linh thấy vé này đầu tiên, có mặt 12:50, makeup từ 13:00. [Tên tài nguyên](screens/fixes-1b6f907-g6-linh-ten-tai-nguyen.png) · [Vé ưu tiên](screens/fixes-1b6f907-g7-gs-1024-uu-tien.png) |
| Gallery và giao ảnh | Sau Nhận ảnh, gallery hiện Hoàn thành và nội dung chỉ đọc. Chú thích nằm dưới vùng ảnh tại cả ba chiều rộng. Link HTTPS hợp lệ theo contract cũng được hiển thị cho khách. [Trước](screens/audit-1b6f907-g9-gs-1024-received-flow4.png) · [Sau 360](screens/fixes-1b6f907-g9-gs-1024-nhan-anh-360.png) · [Sau 768](screens/fixes-1b6f907-g9-gs-1024-nhan-anh-768.png) · [Sau 1280](screens/fixes-1b6f907-g9-gs-1024-nhan-anh-1280.png) |
| Contract và API | Error body luôn có code, message và fieldErrors. Có conflicts khi áp dụng. Bảy ví dụ M02 kiểm body, và ví dụ jobs ghi rõ thứ tự phụ thuộc fixture. Control client đọc cùng một trường fieldErrors. [Strict checker](fixes-1b6f907-checker.txt) |
| Empty | Catalogue và bảng ghim đọc styleFrames từ API. Empty không còn các thẻ ảnh mẫu được viết sẵn. Staff edit với mảng MIME rỗng hiện lý do và ẩn form upload. [Catalogue](screens/fixes-1b6f907-empty-catalogue.png) · [Staff](screens/fixes-1b6f907-empty-staff-upload.png) |
| HTML Góc studio | Nu trước sửa có chín lỗi thiếu src/srcset ở /bookings và bốn warnings list. Ảnh hiện được tạo khi bấm máy và gỡ khi reset. [Nu trước](audit-1b6f907-w3c.txt) · [Nu sau](fixes-1b6f907-w3c.txt) · [Reset bằng UI](screens/fixes-1b6f907-studio-reset-360.png) |

## Kiểm thực tế

- npm.cmd ci và npm.cmd run build exit 0. Vite preview đã phục vụ bundle client/dist. App vẫn có cảnh báo chunk JS lớn hơn 500 kB. [CI](fixes-1b6f907-npm-ci.txt) · [Build](fixes-1b6f907-build.txt) · [Preview](fixes-1b6f907-preview.txt)
- Checker nguyên bản chạy strict-values trên seed normal riêng. 81/81 ví dụ, 32/32 endpoint, 0 FAIL, exit 0. Lượt đầu phát hiện ví dụ 403 thừa một từ. Sau khi đối chiếu đúng response, checker chạy lại thành công. [Lượt đầu](fixes-1b6f907-checker-first.txt) · [Sau sửa](fixes-1b6f907-checker.txt) · [JSON](fixes-1b6f907-checker.json)
- Unit và tích hợp HTTP của ba gói có 87 pass, 0 fail. [Test output](fixes-1b6f907-tests.txt)
- Edge 158 qua Playwright đi G1–G11 trên Vite preview. GS-1024 dùng cùng một mock normal từ mở chat, đồng ý, tạo booking đến cọc fail/success, upload preview, trả 70%, chỉnh ảnh, lưu link và nhận. Luồng qua các link/nút của app. Hai fixture riêng kiểm clash GS-1030 và 30/31 ảnh GS-1033. [Edge stdout](fixes-1b6f907-browser.txt) · [Browser JSON](fixes-1b6f907-browser.json) · [Mock luồng](fixes-1b6f907-mock-flow.txt)
- 105 ca direct/F5 tại 360, 768, 1280 px có một h1/main, không cuộn ngang và không có img thiếu nguồn. Các nút/link độc lập đo ở 360 px đạt chiều cao 44 px. Thêm hai trang test/result của một phiên thật để kiểm direct/F5 và Nu. Edge ghi 0 JavaScript pageerror. Browser chặn HTTP ngoài origin preview. [Responsive JSON](fixes-1b6f907-browser.json) · [Route thanh toán](fixes-1b6f907-forms.txt)
- Nu Checker chính thức 26.11.28 trên 22 HTML render, 0 errors/0 warnings. Các mốc đầu và sau bấm máy ở Góc studio đều có DOM. [Nu output và hash](fixes-1b6f907-w3c.txt)
- Slow cho thấy loading của Nhắc lịch với đúng một GET. Error → normal dùng nút Thử lại của danh sách booking, giữ document trong cùng tab. Empty được xác minh trên catalogue, bảng ghim và Staff. [Slow](screens/fixes-1b6f907-slow-nhac-lich.png) · [Trước Retry](screens/fixes-1b6f907-error-before-retry.png) · [Sau Retry](screens/fixes-1b6f907-error-after-retry.png)
- HTTP 400 được tái hiện cho auth, hai form chat/yêu cầu, tư vấn lịch, tiến độ staff, multipart, lưu link, lựa chọn ảnh và settings. Kiểm 400 dùng body lỗi có chủ đích gửi tới mock thật, không thay seed. Kiểm giữ giá trị và liên kết lỗi theo field. Double-click tạo Admin chỉ gửi một POST. Upload sai MIME và 6 MiB chặn ngay trên UI. [Form log](fixes-1b6f907-forms.txt) · [Form JSON](fixes-1b6f907-forms.json) · [Mock forms](fixes-1b6f907-mock-forms.txt)

[Danh mục ảnh có route, vai trò và mode](fixes-1b6f907-screens.md). Lệnh chạy lại trong [tài liệu frontend](../../../FRONTEND.md). Script browser nhận URL preview và đường dẫn Playwright đã cài. Preview phải proxy đến đúng PORT mock tương ứng với đối số cuối của script. Checker và browser dùng seed riêng.

## Việc nhóm cần làm

1. Ba thành viên review thay đổi chung, tạo commit thật theo người thực hiện và chốt bản nộp. M02 ad1405a đã ghi mock và frontend cùng commit, các lượt chỉnh UI trước đây cũng thiếu checkpoint riêng. Hai điều kiện lịch sử này được ghi đúng theo Git hiện có.
2. Sau khi nhóm chọn commit nộp, kiểm lại client/dist và gói ZIP theo đề. Native zoom 200% và điện thoại thật chưa được kiểm trong lượt Edge headless này.
