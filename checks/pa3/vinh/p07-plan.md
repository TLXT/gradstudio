# P07 — customer chat/request frontend, integration pending

Vinh /24120157/M01/#25; HEAD f884221677093c8ac28cdb1e60185ef680956a91,
Vinh_issue, status/diff/index sạch trước sửa. Không thao tác Git.

Contract thật đã đọc qua HTTP: docs/api/03-chat.md tại commit
ad1405a4a3bd8a994aa6198415a6468e9e88a2da, PR28 open/unmerged. Đây là mốc tạm
từ nguồn Nguyên, chưa được nhóm duyệt; không tạo/sửa bản docs/api hoặc mock local.
Checkout thiếu contract03/handler/seed M02. Báo Nguyên qua handoff cần bàn giao
commit/files/registration/users thật. HTTP chat/Admin/shared state/fullG3: NOT RUN.
Không lấy cache/source ngoài checkout để dựng handler hoặc mock tích hợp giả.

## Phần có thể làm độc lập

- Routes customer-only /customer/chat và /customer/chat/:conversationId,
  customerChatRoutes export; đăng ký với RequireAuth hiện có và returnTo registry.
  Home khách/nút catalogue trỏ vào feature có source thật.
- API module gọi singleton /api/conversations list/create/detail và messages.
  Create nhận text hoặc booking_request, follow-up trong conversation chỉ {text};
  không gửi booking_request vào endpoint messages chưa hỗ trợ.
- Form mở chat và booking request riêng, dùng cùng mutation lock; package tùy
  chọn, shootTypes/extras/packages từ GET /api/catalogue. Date không tự coi story
  quá hạn. Giới hạn text3000 theo UTF16 của handler owner, ghi điểm cần xác nhận.
- List/detail/catalogue và messages/nested selections có loading/error Retry/
  empty. Không polling; Làm mới thủ công. Có route direct/F5/Back, labels/errors/
  drafts/double-submit/AbortSignal. Không optimistic message hoặc tự retryPOST.
- POST201 mới clear draft; create dùng response.id để vào detail. Gửi tiếp dùng
  response/refetch detail; không dùng array cứng trong component. Proposals chỉ
  đọc, accept/decline thuộc bước CustomerG6 sau, không dùng cờ mở khóa Admin.
- CSS scoped customer-chat, font/assets local hiện có. Không thêm dependency.

## Kiểm có thể chạy

1. Unit trước implementation: payload/validation/date/extras/Unicode/API routes,
   returnTo mới, danh sách response empty. RED trước modules rồi GREEN.
2. Build; HTTP thật xác nhận catalogue có và chat404 do thiếu handler, không nhận
   lỗi đó là chat đạt. Browser thật kiểm lỗi/Retry/no request spam và auth guards.
3. Browser UI dùng response fixtures tối thiểu, tách rõ khỏi server thật; không
   viết backend giả/state Admin thay owner. Kiểm form400/500/draft/no doublePOST,
   normal/slow/empty/nested lists/manual refresh, 360/768/1280/keyboard/rendered HTML.
4. Review read-only, sửa/retest; W3C/manifest; FRONTEND/handoff/log thật. Không
   nhận G3 hai phía hoạt động khi chưa có source tích hợp. Dừng P07.

## Kết quả phần độc lập

Đã tạo frontend/routes/links/forms đúng contract pin; P07unit7/7, common22/22,
buildexit0, browser9nhóm/24UIfixture measurements, Nu10DOM0errors/0warnings;
Back/F5/guards kiểm với M01 thật nhưng chat404. Review tìm và xác nhận sửa
package-intent slow path và extras falseempty. Static8nhóm/hash70file đạt.
Nguyên cần bàn giao contract03/handler/seed/registration thật; HTTP chat/Admin/
sharedstate/fullG3 vẫn NOT RUN, không copy hoặc viết thay owner. Dừng P07.
