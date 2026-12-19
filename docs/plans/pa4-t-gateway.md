# PA4 · #35 · Cổng thanh toán sandbox (R8): VNPay

- **Cổng:** VNPay sandbox, API 2.1.0
- **Sandbox host:** `https://sandbox.vnpayment.vn/paymentv2/vpcpay.html`
- **Xác nhận kết quả:** VNPay chuyển trình duyệt về `VNP_RETURN_URL/{paymentId}` kèm tham số `vnp_*` đã ký. Trang gửi nguyên các tham số lên `POST /api/payments/{paymentId}/gateway-result`. Server tính lại `vnp_SecureHash` (HMAC-SHA512), đối chiếu mã phiên, số tiền, mã merchant rồi mới đổi trạng thái. Không dùng IPN/webhook.
- **Thẻ test thành công:** NCB `9704198526191432198`, `NGUYEN VAN A`, ngày phát hành `07/15`, OTP `123456`
- **Thẻ test không đủ số dư:** NCB `9704195798459170488`, cùng tên và ngày phát hành
- **Nguồn thẻ test:** https://sandbox.vnpayment.vn/apis/vnpay-demo/
- **Biến môi trường:** `VNP_TMN_CODE`, `VNP_HASH_SECRET`, `VNP_URL`, `VNP_RETURN_URL` (mẫu ở `server/.env.example`; giá trị thật chỉ trong `marking.env`, không commit)
- **Contract:** `docs/api/06-payments.md`, mục `## Changes`

## Kết quả test đỏ (19/12/2026, Postgres tạm PGlite)

- Test nền (auth, boot, errors, helpers, seed, uploads, vnpay): 46/46 đạt.
- Test #35: 21 test, 20 đỏ, 1 xanh. Test xanh là kiểm `UPLOAD_DIR` nằm ngoài `server/src`, vốn đã đúng từ trước.
- 20 test đỏ vì route payments, jobs, gallery, reminders chưa có (404). Cần chạy lại sau khi #34 có bảng bookings và seed.
