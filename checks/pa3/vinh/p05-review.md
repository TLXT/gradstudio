# Review nội bộ P05

Agent /root/p05_code_review, read-only, theo skill requesting-code-review.
Không phải Nguyên/Tân review và không là approval merge/baseline.

P2: late401 trước logout/login lại cùng tài khoản có token mock ổn định khiến
onUnauthorized chỉ so token và xóa phiên mới. Coordinator viết test tái hiện:
p05-regression-red.tap 9pass/1fail; sau đó chụp generation tại API request và so
token+generation tại session handler. p05-core.tap 10/10; reviewer chạy lại10/10,
đọc cả JSON401 và parse-error401 paths, xác nhận P2 fixed, không thấy vấn đề
hệ quả khác. Browser cuối cũng rerun sau fix.

Review không chạy browser suite hoặc sửa evidence/source. Phần chưa có source
M02/M03/G11/fullG1 và zoom/screen reader không được coi đã kiểm bởi review này.
