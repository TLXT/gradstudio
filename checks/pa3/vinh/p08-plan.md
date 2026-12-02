# P08 — Customer proposal decisions; integration/metadata pending

Vinh/24120157/M01/#25. HEAD f884221677093c8ac28cdb1e60185ef680956a91,
Vinh_issue; P07 còn88 paths chưa commit, staging sạch. Snapshot/hash ban đầu
p08-initial-state.json; bản sao source/docs/build trước P08 giữ ngoài repo trong
workspace visualizations/p08-before. Không ghi đè artifact/log P07, không Git mutation.

Nguồn thật đã đọc: docs/api/03-chat.md,04-schedule.md và handler chat tại
ad1405a4a3bd8a994aa6198415a6468e9e88a2da; PR28 vẫn open/unmerged. Contract/mocks
M02 chưa checkout. Mốc dùng tạm, không phải nhóm đã review. API03 có decision;
API04 resource names chỉ Admin. Không gọi endpoint Admin để điền tên cho Customer,
không suy Mai/Tuấn/Phòng B từ IDs, không tự thêm field/schema/resource owner.

## Phạm vi độc lập

- customer-chat/api.js bổ sung POST /api/conversations/{conversationId}/proposals/
  {proposalId}/decision với body{decision:accept|decline}, Bearer client chung.
- Proposal panel dùng activeProposal từ GET detail, độc lập với messages[] để
  empty mode vẫn giữ object đúng contract. History proposal luôn read-only;
  chỉ active pending cho phép phản hồi. Status/gói/lịch/giá đọc API, không local flag.
- Lịch chuẩn hiển thị ngày/giờ Việt Nam từ timestamps; nhân sự/phòng hiện ID được
  cung cấp và nêu chưa có tên, không fake metadata. Gói/giá catalogue không giả quote.
- Mutation lock đồng bộ chặn cả hai buttons đến POST và refetch kết thúc.200 mới
  có receipt; refetch detail lấy trạng thái conversation/proposal.409/404 báo lỗi
  và tải lại, không retryPOST;400fieldErrors.decision,401auth chung,403/500/error
  không giả xác nhận. Không tạo booking/giữ slot/Admin demo control hoặc G6flag.
- Resource state/Retry/empty, focus feedback, abort khi đổi route/logout. Không
  thay shared auth/API/route/config/deps hoặc docs/api/mock. Build/dist là generated
  output từ cả P07+P08 đang có, giữ hash baseline để phân biệt.

## Kiểm

Unit trước source: payload/IDs/status/old proposal/date and catalogue lookup,
RED→GREEN. Browser fixtures tách từng pending proposal cho accept/decline;
409 replacement/400/401/403/404/500/no optimistic/double click/empty messages,
direct/F5/Back,360/768/1280 và renderedHTML. Live checkout chỉ xác minh handler
thiếu, không nhận HTTPG6/Admin/slot giữ thật PASS. Không viết peer handler thay.
Review read-only, sửa/retest, W3C/hash/dirty-baseline preservation, logs/handoff
và report owner blockers. Dừng P08, không tự commit hoặc nhận fullG6 Done.
