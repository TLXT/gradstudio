# P06 — G1 catalogue công khai

Vinh /24120157/M01/#25; 02/12/2026. Mốc sạch trước sửa:
590a36dda159b1d044461b479c3dafdae84c6f8e, Vinh_issue. Không thao tác Git.
Áp dụng brainstorming/writing-plans/executing-plans/TDD theo phạm vi người dùng
đã cho Vinh tự quyết trước và review sau; không thêm vòng duyệt hoặc dependency.

## Thiết kế tạm và giới hạn contract

- Giữ route /, export catalogueRoutes; api.js gọi singleton relative /api/catalogue.
  Một request aggregate/mount, AbortSignal khi rời trang, chỉ refetch khi Retry.
- Hero/giới thiệu, process steps, services/packages, extras, gallery, reviews đều
  từ API. Phong cách/bố cục PA02: hero chữ serif, giấy ngà, Polaroid, thẻ gói,
  thư viện ảnh và tư vấn cuối trang; không copy HTML/data/demo controls PA02.
- Contract chỉ có photos[].serviceId, không có package.photos; ảnh trong gói
  được ghi rõ ảnh tham khảo của dịch vụ tương ứng. Không tự thêm trường/schema.
  Included extras resolve theo ID, không cộng phí; quota/duration null không suy đoán.
- Loading/error+Retry cho từng section dựa cùng aggregate state, empty cho mọi
  list/nested list; ảnh có trạng thái lỗi/Retry riêng, không fallback ảnh nghiệp vụ.
- CTA dùng Router Link tới /customer thực sự có; guard hiện có đưa sign-in rồi
  quay lại. Chưa chat source/G3, không giả gửi request hoặc hứa giữ slot. Chỉ nói
  trang khách có thật; ghi rõ chat chưa sẵn sàng. Không đổi route/auth/shared code.
- Dùng ba ảnh vật thể đã có local; copy hai ảnh còn thiếu vào public/shared/catalogue,
  cập nhật credit local. Không thêm font/lib/CDN; contract/mock không sửa.

## Thực thi và kiểm

1. Unit test model/contract projection/nullable price/ref resolution/local paths
   trước code: chạy RED do module chưa có, rồi implement tối thiểu.
2. Tách components/gallery/packages/sections và CSS scope catalogue-g1; dùng
   states chung P05, keyboard/focus/link thật; không dialog cần quản lý thêm.
3. Build; browser thật dev/preview normal/slow/error/empty, Retry sau restart
   không reload, API log một request khi chờ, CTA returnTo/role; nested-empty và
   image-error fixtures phải phân biệt với mock mode thật.
4. Đo360/768/1280, semantic/h1/labels/tap targets, nguồn local, contrast thực;
   lưu screenshot và rendered HTML, W3C Nu; kiểm lại G2 bị tác động bởi catalogue.
5. Review nội bộ read-only, xử lý finding/retest; cập nhật README/FRONTEND,
   handoff, brief nguyên văn và AI-LOG, hash/scope checks; dừng P06.

Owner cần review: mapping ảnh service→package, CTA bridge /customer trước G3,
metadata ảnh và nguồn. Không coi quyết định tạm là Nguyên/Tân đã đồng ý.

## Thực thi

Đã thực hiện scope P06: unit5/5, G2 regression10/10, build/browser8nhóm đạt,
12 phép đo4mode×3widths và Nu4rendered states0errors/0warnings. Lỗi matcher test
và lỗi ARIA do Nu phát hiện đã ghi/sửa/retest. Static8nhóm đạt, hash56file trong
manifest; không thay contract/mock/shared source/dependency hoặc Git.
Chat/G3/peer/nativezoom200/AT ngoài phần kiểm hiện tại, ghi NOT RUN trong report.
