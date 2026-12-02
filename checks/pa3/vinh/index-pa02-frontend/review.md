# Source review bằng agent — INDEX-PA02-F3

Skill requesting-code-review gọi agent index_pa02_frontend_review, chỉ đọc
source, không sửa file/chạy test/kiểm browser/Git mutation. Đây là công cụ hỗ
trợ review, không phải ý kiến hoặc xác nhận của Nguyên/Tân.

Hai findings P2 ban đầu:

1. AlbumBook.move đặt turn dù spread.pages rỗng, trong khi TurningLeaf không
   mount nên không complete: nút pagination bị khóa.
2. CSS bìa cũ yêu cầu cover là con trực tiếp của leaf; React thêm face wrapper
   nên mất board background/border/color/centering khi mở bìa.

Đã sửa immediate completion nếu source hoặc target không đủ hai trang; thêm
selector scoped theo descendant qua face wrappers. empty-turn RED/GREEN và
animation-audit/background assertions là kiểm browser của agent chính, không
phải phép thử reviewer chạy. Ghi chú cấp heading inline cũng đã xử lý bằng
props: h3→h4→h5→h6; direct-route defaults giữ nguyên.

Agent đã đọc lại các sửa và xác nhận hai finding được xử lý, không finding mới
trong các phần đó. Không dùng việc này để tuyên bố mọi source đã hoàn hảo,
baseline nhóm đã chốt, peer đã duyệt hoặc issue Done.
