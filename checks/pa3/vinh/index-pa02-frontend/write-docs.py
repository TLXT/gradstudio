"""Record this actual frontend request once; preserve prior root-log bytes."""
from pathlib import Path
from datetime import datetime, timezone, timedelta
import json, hashlib

root=Path(__file__).resolve().parents[4]
out=Path(__file__).resolve().parent
prompt=json.loads((out/'prompt-source.json').read_text(encoding='utf-8'))
vn=datetime.fromisoformat(prompt['timestampUtc'].replace('Z','+00:00')).astimezone(timezone(timedelta(hours=7)))
stamp=vn.isoformat(timespec='milliseconds')
anchor='pa3-m01-index-pa02-f3'

def append(path,text):
    with (root/path).open('ab') as f:f.write(('\n\n'+text.strip()+'\n').encode('utf-8'))

assert anchor not in (root/'brief.md').read_text(encoding='utf-8'), 'Do not duplicate the prompt entry'
assert '## PA#3' in (root/'AI-LOG.md').read_text(encoding='utf-8')
append('brief.md',f'<a id="{anchor}"></a>\n\n### INDEX-PA02-F3 — Lê Thái Vinh — 24120157 — M01 / #25\n\nThời gian message thực tế: {stamp} (UTC+07:00, Việt Nam), lấy từ session event.\nHEAD trước sửa: `10a6f1af5e79d01c890f8782712edb3fdb495dc6`, status/diff sạch.\n\n```text\n'+prompt['text']+'\n```')
append('AI-LOG.md',f'''<a id="{anchor}"></a>

### INDEX-PA02-F3 — Lê Thái Vinh — 24120157 — M01 / #25

- **Thời gian yêu cầu:** {stamp}, Việt Nam; thời điểm thực hiện và kiểm thật có trong các artifact UTC. Không suy đoán thời điểm gửi.
- **Tool:** Codex, PowerShell, apply_patch, Node built-ins, npm build đã được phép, Playwright/Chrome ngoài repo, Python stdlib/W3C Nu; agent review chỉ đọc. Không cài dependency hoặc thao tác Git ghi.
- **Asked:** [Nguyên văn toàn message thực tế](brief.md#{anchor}), frontend giữ UI/tương tác index PA02 theo đặc tả; sửa focus, dùng API đã commit và giữ phạm vi ownership.
- **Kept:** PA02/source/assets gốc và log cũ; một AuthContext/API client; contract `61b508617b5d5102b662293050bfb77acaad2657`, mock `10a6f1af5e79d01c890f8782712edb3fdb495dc6` đã có commit riêng trước consumer. Không sửa docs/api/, mock/, dependency/lockfile/router registry/auth hoặc resource đồng đội.
- **Changed:** Home shell PA02, hero/video local, slideshow hai Polaroid/ghi chú, shelf/cover/book/leaf/dialog, cards/tư vấn/footer, extras/reviews và inline chat tái dùng P07/P08. Tách route focus khỏi auth/data. Copy đúng byte 24 ảnh + video/poster mới; 3 ảnh cũ giữ nguyên; build lại dist. Handoff/FRONTEND/DESIGN/đặc tả/README và evidence cập nhật thật.
- **Rejected:** Chưa có phản hồi từ chối của đồng đội được ghi nhận. Không fake role/chat, fallback business data, consumer sửa mock/contract, điểm/Done/PO hoặc peer approval giả. Agent review không thay review Nguyên/Tân.
- **Checks:** Unit 30/30, build exit0; browser 9 nhóm, 76 phép đo tại360/768/1024/1280, 36 album/spread states, 4 mode API thật/G2 5accounts4roles/F5/Back/Forbidden/hash/skip/draft/Retry. Extended6 nhóm phân rõ nested/chat fixtures và real auth/catalogue; không pageerror hoặc external request ở hai suite cuối. Regression empty-spread RED→GREEN; 12 ảnh lấy mẫu timeline WAAPI thật, không gọi đó là phát liên tục. Đã sửa loading ảnh làm đổi chiều cao sách, ref cha chưa mount khi mở, empty-spread khóa nút, selector bìa qua wrapper và heading inline. Header dành trước vùng account để auth restore không đổi chiều cao. [Report/lệnh](checks/pa3/vinh/index-pa02-frontend/report.md).
- **Giới hạn:** W3C rendered DOM NOT RUN do HTTP429 ngay request đầu, dừng phần còn lại. Native tab-hidden headless NOT RUN; kiểm visibility event fixture được ghi riêng. Native zoom200%, screen reader, browser khác Chrome NOT RUN. M02/M03 không có handler/source local: chat/proposal HTTP hai phía/G11/booking/payment/jobs/gallery/full checker NOT RUN; chat fixture không thay tích hợp. Customer G6 tên nhân sự/phòng vẫn chờ owner.
- **Quyết định tạm:** Home có shell riêng ngoài main để giữ vị trí header/footer/chat; route khác dùng shell cũ. Embedded/direct chat cùng component, không store thứ hai. Giữ hai link auth đủ44px nên reserve account88px; điều chỉnh khoảng Polaroid tránh đè caption; rỗng giữ empty-state thay nội dung PA02 hardcode. Cần Vinh/Nguyên/Tân review sau, chưa nói đồng đội đã duyệt.
- **Review:** Agent chỉ đọc tìm2P2 (empty spread/selector bìa), đã sửa và retest; ghi chú heading inline đã sửa. Dừng sau frontend để Vinh tự kiểm và tự commit qua Desktop; không commit/push/merge/đổi nhánh/Gitconfig.
''')

append('docs/handoffs/vinh.md',f'''<a id="{anchor}"></a>

## INDEX-PA02-F3 — frontend dịch vụ PA02 trong React — 02/12/2026

Vinh —24120157—M01/#25. Message thật {stamp}. Clean HEAD `10a6f1af5e79d01c890f8782712edb3fdb495dc6` trước sửa; contract metadata `61b508617b5d5102b662293050bfb77acaad2657`, mock `10a6f1af5e79d01c890f8782712edb3fdb495dc6` đã commit riêng. Không thay Git, docs/api/, mock/, dependency hoặc PA02 gốc. Các đoạn C1/M2/P01–P08 bên trên là lịch sử từng checkpoint; trạng thái hiện tại nằm ở mục này.

### File và interface bàn giao thật

Danh sách từng file thêm/sửa/xóa và hash cuối ở [manifest](../../checks/pa3/vinh/index-pa02-frontend/manifest.json); [report](../../checks/pa3/vinh/index-pa02-frontend/report.md) chứa lệnh/evidence và giới hạn. Không bàn giao bằng copy project.

| File thực tế | Trách nhiệm / exports, props |
| --- | --- |
| client/src/app/layouts/AppLayout.jsx | Shell chung; pathname / dùng Outlet để CataloguePage sở hữu landmarks PA02. Các route khác giữ shell hiện có. |
| client/src/app/useRouteFocus.js | Default hook: title riêng; initial/F5 no hash không focus; chỉ route/hash thật mới chuyển focus. Không phụ thuộc auth/data; cleanup observer/frame. |
| client/src/features/catalogue/CataloguePage.jsx | Một GET catalogue resource; header/main/footer/chat/dialog. |
| client/src/features/catalogue/model.js | validateCatalogue thêm presentation đã contract, không tự thêm schema vào component. |
| client/src/features/catalogue/ServiceCards.jsx | API package/card/photo, props data/onOpen; Router CTA giữ packageId. |
| client/src/features/catalogue/services/Symbols.jsx | BrandMark và Icon, SVG gốc PA02. |
| client/src/features/catalogue/services/ServicesHeader.jsx | Brand/header/menu AuthContext, ResizeObserver; chỉ link route thật, lịch chụp có nhãn chưa tích hợp. |
| client/src/features/catalogue/services/Hero.jsx | resource/dialogOpen, copy API, hero 2 CTA và video. |
| client/src/features/catalogue/services/HeroVideo.jsx | media/dialogOpen; intersection/visibility/dialog/user pause/reduced/error cleanup. |
| client/src/features/catalogue/services/useReducedMotion.js | Media-query hook dùng chung trong feature. |
| client/src/features/catalogue/services/Photo.jsx | photo/onOpen/className/captions/eager; local image loading/error Retry. |
| client/src/features/catalogue/services/PhotoDialog.jsx | selection/onClose; native dialog và focus return, credit từ API. |
| client/src/features/catalogue/services/StyleSlideshow.jsx | slides/photos/onOpen; topic/thumb/arrow/note, đúng album hash. |
| client/src/features/catalogue/services/AlbumShelf.jsx | albums/photos/onOpen; cover lift, last-selection-wins, hash/Back/close focus. |
| client/src/features/catalogue/services/AlbumBook.jsx | album/photos/onOpen/onClose/reduced/focusOnOpen/volume; stable spreads, pagination, empty-safe. |
| client/src/features/catalogue/services/AlbumPage.jsx | page/photos/onOpen/mirror/volume; layout từ API, không lặp ảnh để lấp trang. |
| client/src/features/catalogue/services/TurningLeaf.jsx | spread/direction/opening/front/back/revealed/onFinished; React hai mặt, WAAPI rotateX/Y, cancel/resize cleanup. |
| client/src/features/catalogue/services/ServicesFooter.jsx | Footer PA02, link thật/chưa tích hợp. |
| client/src/features/catalogue/services/pa02-services.css | Copy byte CSS gốc; không sửa css/services.css PA02. |
| client/src/features/catalogue/services/services.css | Scope PA03: media states, face wrappers, account reserve, cards/inline chat và responsive. |
| client/src/features/customer-chat/ChatPage.jsx | Thêm exports ChatHomeContent(catalogue,onSelect,headingLevel), ConversationContent(id,catalogue,embedded); direct pages vẫn dùng chung nội dung/API. |
| client/src/features/customer-chat/OpeningForms.jsx | onCreated/headingLevel tùy chọn; giữ package intent, bản nháp, validation và API P07. |
| client/src/features/customer-chat/InlineCustomerChat.jsx | Props catalogue; AuthContext role gate, query conversationId, reuse content; visitor login state.from giữ gói/#chat. |
| client/src/features/customer-chat/MessageComposer.jsx | headingLevel tùy chọn cho semantic inline; hành vi P07 giữ nguyên. |
| client/src/features/customer-chat/ProposalDecision.jsx | headingLevel tùy chọn, phản hồi API P08 giữ nguyên. |
| client/src/features/customer-chat/ProposalSummary.jsx | headingLevel tùy chọn; không invent tên nhân viên/phòng. |
| client/public/shared/ASSET-SOURCES.md | Append nguồn27ảnh và nguồn dựng video/poster; không coi license là model release. |
| client/public/shared/catalogue/* (26 file mới) | Tên từng file trong asset-copies.json/manifest; 24WebP + MP4 + poster byte-identical PA02. Ba ảnh đã có không đổi. |
| client/dist/index.html, assets/index-*.js/css, shared/* | Build lại source hiện tại; tên bundle cũ bị thay bởi Vite, không ghép dist các nhánh. |
| DESIGN.md, docs/design/services-pa03.md, FRONTEND.md, README.md | Cập nhật hiện trạng frontend và giới hạn, giữ nội dung lịch sử PA02. |
| brief.md, AI-LOG.md | Append đúng một prompt toàn văn/entry thật, giữ prefix cũ. |
| checks/pa3/vinh/index-pa02-frontend/* | Từng file kiểm/evidence trong manifest, không thay evidence P04–P08/C1/M2. |

### Routes, endpoints, dữ liệu và điều kiện

- `/` public → G1, GET `/api/catalogue`; auth `/api/auth/me` khi có token. Hero/video/slides3/albums3/spreads9/pages18/photos27 từ API. Album IDs gallery-graduation/gallery-class/gallery-portrait; package graduation-premium/package-yearbook/package-portrait theo seed đã commit, không business arrays trong JSX.
- `/#gallery-…` mở trực tiếp album; UI hash/Back, không endpoint album mới. `/?packageId=graduation-premium#chat` giữ lựa chọn qua login. `/?packageId=graduation-premium&conversationId=conv-linh-01#chat` chỉ Customer thấy nội dung; visitor được mời login, role khác về home thật. Lấy conversationId/proposalId từ API sau bước tạo/gửi proposal, không dùng ID fixture làm seed.
- `/customer/chat` và `/customer/chat/:conversationId` vẫn là routes độc lập direct/F5. Embedded dùng cùng chatApi/useResource/forms/Transcript/ProposalDecision; không hội thoại/store/client thứ hai. Theo contract M02 đã đọc tại PR28 `ad1405a4a3bd8a994aa6198415a6468e9e88a2da`: GET/POST `/api/conversations`, GET detail, POST messages, POST proposals/id/decision. Checkout vẫn thiếu M02 contract/handler/seed, HTTP thật hiện404. Không tự viết resource Nguyên.
- `/sign-in`, `/customer`, `/admin`, `/staff`, `/superadmin`, `/forbidden`, wildcard giữ role/API cũ. Không API/exports/dependency mới cần peer implement để G1 chạy; không sửa central registry. Request relative /api, Bearer/error do client cũ. HTTP four modes ở mock M01 thực, error không buộc logout vì500.

### Kết quả kiểm, quyết định tạm và phần chờ review

Unit30/30/build exit0, browser9 nhóm/76measurements4widths và36book states; extended6 nhóm, empty-spread regression RED→GREEN, sampled12WAAPIframes. Không pageerror/external request ở suite cuối. Kiểm initial/F5 trước input, auth restore giữ focus và scroll200, delayed catalogue giữ textarea/draft trong viewport (native anchoring có thể đổi scrollY); không có handler tự focus theo auth/data. Mọi lệnh/evidence ở report; fixture chat/nested/browser media faults được phân biệt với API thật.

W3C rendered HTML **NOT RUN** do429 request đầu, native tab hidden headless **NOT RUN** (visibility event fixture có chạy); native zoom200%, screen reader/browser khácChrome **NOT RUN**. G3/G6 hai phía, booking/payment/jobs/gallery/G11/full API checker **NOT RUN** vì thiếu gói; staff/room display names G6 còn chờ Nguyên. Không nhận ba gói tích hợp/Done/peer approval.

Quyết định tạm Vinh điều phối: shell `/` riêng để đúng vị trí header/footer/chat; route khác giữ shell. CSS thuần và bản CSS PA02 copy, override scope rõ. Reserve account88px cho hai hành động44px, tránh auth restore làm cao header; mobile Polaroid thêm khoảng trống tránh caption đè; các quyền lợi thiếu trả empty-state, không giữ danh sách PA02 hardcode. API package name chưa có đánh dấu chữ Premium nên hiển thị đúng chuỗi API; không tự đổi contract. Tác động/layout khác PA02 được nêu trong report, không tuyên bố pixel-perfect.

Vinh cần xem ảnh/animation/keyboards trực tiếp, tự upload DOM W3C và kiểm tab thật/zoom200%; gửi Nguyên review layout/focus và exports chat, nhờ bổ sung handler/metadata G6, Tân review tác động shell/route integration sau. Agent review chỉ là công cụ,2P2 đã sửa và retest. Tên commit đề nghị `feat(catalogue): preserve PA02 service layout and interactions`. Không tự commit/push/merge/đổi nhánh; dừng sau F3.

[Prompt](../../brief.md#{anchor}) · [AI-LOG](../../AI-LOG.md#{anchor}).
''')

# Update current documentation; preserve all PA02 history sections verbatim.
p=root/'FRONTEND.md';s=p.read_text(encoding='utf-8')
s=s.replace('P08 ngày02/12/2026:', 'INDEX-PA02-F3 ngày02/12/2026: G1 đã chuyển header/hero/video, Polaroid, kệ album/lật sách/dialog/tư vấn/footer và inline chat theo PA02; metadata từ API đã commit. Initial/F5 không tự focus hero. [Report hiện tại](checks/pa3/vinh/index-pa02-frontend/report.md).\n\nP08 (lịch sử) ngày02/12/2026:',1)
s=s.replace('| / | Public, mọi role | G1/P06 |', '| / | Public, mọi role | G1/INDEX-PA02-F3 |',1)
needle='| /sign-in | Public |'
row='| /?packageId=graduation-premium&conversationId=conv-linh-01#chat | Public shell; nội dung chat chỉ customer sở hữu | G1/G3/CustomerG6 frontend | GET catalogue, GET conversations/detail, POST messages/decision theo cùng chatApi | package API qua login; conversationId sau mở/tạo thật hoặc conv-linh-01 sau M02 bàn giao. Hiện HTTP404+Retry, draft giữ; không lấy IDs fixture làm seed. |\n'
s=s.replace(needle,row+needle,1)
a=s.index('- INDEX-PA02-M2:',s.index('## 7. Not done'));b=s.index('- Home G2',a)
s=s[:a]+'''- INDEX-PA02-F3: contract61b5086 và mock10a6f1a đã commit trước frontend. Source UI/tương tác PA02 và26asset copies mới đã có; build/preview, unit30/30, browser9 nhóm/76measurements tại360/768/1024/1280, extended6 nhóm và empty-spread regression đạt. Ảnh/evidence ở [report F3](checks/pa3/vinh/index-pa02-frontend/report.md). Chưa có commit frontend: Vinh tự review/commit Desktop.
- W3C Nu cho DOM hiện tại NOT RUN do HTTP429; chưa nhận0errors. Native tab-hidden headless không tạo được document.hidden=true, kiểm event fixture riêng; cần kiểm tab thật. Native zoom200%, screen reader/browser khácChrome NOT RUN.
- G1 đọc metadata API cho video/27ảnh/3slideshow/3album, extras/reviews/process. CTA tư vấn hiện inline ở /#chat, giữ packageId qua sign-in; routes /customer/chat vẫn hoạt động trực tiếp. G3/G6 frontend dùng chung, nhưng thiếu M02 handler; CustomerG6 vẫn thiếu tên nhân sự/phòng từ API. Không nghiệm thu chat hai phía hoặc ba gói tích hợp từ UI fixtures.
''' +s[b:]
p.write_text(s,encoding='utf-8')
p=root/'DESIGN.md';s=p.read_text(encoding='utf-8')
s=s.replace('mới consumer. Giai đoạn hiện tại chỉ tài liệu; chưa chuyển UI hoặc sửa focus.', 'mới consumer. Checkpoint frontend INDEX-PA02-F3 đã chuyển UI và sửa focus theo\ncontract61b5086/mock10a6f1a có commit riêng; [report và giới hạn kiểm](checks/pa3/vinh/index-pa02-frontend/report.md).',1)
s=s.replace('<a id="lich-su-pa02"></a>', '''### 6. Triển khai frontend INDEX-PA02-F3 — 02/12/2026

Home dùng header/main/footer/chat riêng để giữ bố cục index PA02; các route
khác giữ shell chung, auth/API/router không nhân bản. Slideshow/album/ảnh/video
nhận metadata qua API; state React chỉ quản lý trình bày. Hai mặt lá sách là
component React, WAAPI chỉ biến đổi hình học; cleanup animation/listener/observer.
Inline chat tái dùng source P07/P08 và direct routes, không business store mới.

Điều chỉnh có lý do: vùng account dành88px cho hai hành động44px tránh layout
shift khi restore auth; Polaroid thêm khoảng tránh caption chồng nhau; extras/
reviews và empty-state quyền lợi thiếu giữ yêu cầu G1/API. Tên gói/caption/note
giữ đúng API, không dùng nội dung PA02 hardcode để lấp dữ liệu. Không pixel-perfect
do auth/API/states bổ sung; giữ bố cục và cơ chế tương tác theo yêu cầu Vinh.

Initial/F5 không hash không tự focus hero. Route thật/hash/skip/error/dialog/
note/album close có focus chủ đích, auth/data refresh không chạy lại focus.
Native tab-hidden/zoom200% và W3C (429) còn cần kiểm; source review bằng agent
không thay đồng đội review hoặc PO quyết định. Chi tiết hiện trạng trong đặc tả/handoff.

<a id="lich-su-pa02"></a>''',1)
p.write_text(s,encoding='utf-8')
p=root/'README.md';s=p.read_text(encoding='utf-8')
s=s.replace('P06 đã có G1 công khai:', 'INDEX-PA02-F3 đã đưa bố cục/tương tác index PA02 vào React: hero/video local,\nPolaroid, kệ album/lật trang/dialog, tư vấn/footer và inline chat; sửa initial/F5\nkhông tự focus hero. [Report/ảnh/giới hạn kiểm](checks/pa3/vinh/index-pa02-frontend/report.md).\n\nP06 đã có G1 công khai:',1)
s=s.replace('CTA tư vấn mở /customer/chat,\ngiữ gói qua đăng nhập rồi quay lại.', 'CTA tư vấn hiện mở /?packageId=…#chat,\ngiữ gói qua đăng nhập rồi quay lại; /customer/chat vẫn có để mở trực tiếp.',1)
p.write_text(s,encoding='utf-8')
append('docs/design/services-pa03.md','''## Checkpoint hiện tại INDEX-PA02-F3 — frontend — 02/12/2026

Các mục C1 ở trên là baseline trước sửa, không phải trạng thái giao diện hiện tại.
Contract61b508617b5d5102b662293050bfb77acaad2657 và mock10a6f1af5e79d01c890f8782712edb3fdb495dc6 đã commit riêng trước consumer.

| Phần trong bảng chuyển UI | Triển khai thực tế | Kiểm/evidence hiện tại |
| --- | --- | --- |
| Header/hero/video | Symbols/ServicesHeader/Hero/HeroVideo, local MP4/poster; React observer và control | 4widths, initial/F5 screenshots trước input, video real playback/userpause/viewport/dialog/reduced/error. Native tab hidden NOT RUN, event fixture ghi riêng. |
| Slideshow/gói | StyleSlideshow/ServiceCards, API pairs/thumbs/notes/3gói; keyboard/Escape/albumhash | Browser thật3topics và4widths; empty/single-slide/missingrefs fixtures riêng, không fallback data. |
| Kệ/sách | AlbumShelf/AlbumBook/AlbumPage/TurningLeaf, lift/cover/2faces/hướng X-Y/stableheight/rapidselection | 3albums×3spreads×4widths=36states;6live motionframes+12paused timeline samples; empty-spread regression RED→GREEN. |
| Dialog/focus | PhotoDialog native modal/credit/close/Escape/focusreturn; useRouteFocus tách title/route/auth | keyboard/hash/skip/loginerror/restore/draft, delayed catalogue focus giữ. Không outline:none toàn cục. |
| Tư vấn/footer/chat | Process API, ServicesFooter; InlineCustomerChat tái dùng P07/P08, route trực tiếp giữ | API M01 thật; M02 HTTP404/draft thật; chatcreate/message/accept fixtures không thay backend hai phía. |
| Extras/reviews/states/assets | DataState/ResourceState cũ, recursive empty từ API,26copies mới hash giữ nguyên nguồn |4mode thật16width-measurements, Retry1GET/no polling; unit30/build75modules. |

[Report/lệnh/evidence](../../checks/pa3/vinh/index-pa02-frontend/report.md) ·
[Manifest từng file](../../checks/pa3/vinh/index-pa02-frontend/manifest.json) ·
[Handoff và interface](../handoffs/vinh.md#pa3-m01-index-pa02-f3).

Khác biệt đã ghi: header reserve88px cho auth44px×2, khoảng Polaroid tránh caption
đè, empty quyền lợi thiếu/nội dung API, extras/reviews và login/chat thật thay demo.
Không sửa PA02 gốc; không coi mục lịch sử C1/M2 là việc chưa làm của F3.
W3C Nu rendered DOM NOT RUN do429, không nhận0errors. Native tab/zoom200%,
screenreader/browser khác Chrome và G3/G6 hai phía cần kiểm tiếp. Chưa có peer
approval/baseline ba gói/Done; Vinh tự kiểm/commit frontend, không tự thao tácGit.
''')
(out/'prompt-record.json').write_text(json.dumps({'timestampVietnam':stamp,'characters':len(prompt['text']),'sha256':hashlib.sha256(prompt['text'].encode()).hexdigest(),'anchor':anchor},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Recorded one actual3107-character prompt and updated owned documentation; old root-log byte prefixes retained.')
