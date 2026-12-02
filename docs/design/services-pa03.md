# Dịch vụ PA03 — giữ thiết kế index PA02

Lê Thái Vinh —24120157—M01/#25,02/12/2026. **INDEX-PA02-C1: khảo sát + contract**.
Mốc Git thực sự đọc: `2fdd9f63d97dffef3c7d9d1b58b08afbc2d1a993`, Vinh_issue,
working tree/staging sạch trước lượt này. Không Git mutation/đổi dependency.

“Giữ toàn bộ bố cục và các tương tác trình bày của index PA02 theo yêu cầu
trực tiếp của Vinh”, kèm các thay đổi bắt buộc bởi auth/API. Đây là yêu cầu
của Vinh, không phải quyết định PO hoặc xác nhận Nguyên/Tân. Nội dung PA02 trong
DESIGN, docs/design/services.md, index/css/js/PROTOTYPE giữ nguyên để đối chiếu.

## Đã đọc và mở trước sửa

- AGENTS, DESIGN phần PA03, README, FRONTEND, handoffVinh/P07/P08, source
  index.html/css/common.css/css/services.css/js/services.js và đặc tả PA02;
  PROTOTYPE nguồn27ảnh/7ảnh dựng video/poster, fonts/OFL, asset files thực.
- Source React catalogue/customer-chat/P08, router/navigation/AppLayout,
  AuthContext/session/sharedAPI. Contractauth/catalogue local; contractchat
  đã đọc ở PR28@ad1405a4a3bd8a994aa6198415a6468e9e88a2da, chưa local.
- PA3-rubric-react-front-end.pdf và GradStudio-final-project-brief.pdf trong
  thư mục đề: G1API/public/extras/reviews, React/router/states, contract trước
  mock/consumer,4roles, localassets/semantic/360/768/1280. Rubric cho chọn thiết
  kế; quyền chọn đó không thay yêu cầu trực tiếp giữ thiết kế PA02 của Vinh.

Chrome thực mở PA02 bằngfile:// và buildpreview PA03/mockM01 trên cổng riêng,
không sửa/rebuild source trước ảnh. Cùng viewport360/768/1280×850, cùng vùng
ngữ nghĩa trong trang; tọa độ cuộn khác vì bản hiện tại có bố cục/chiều cao
khác, không nói pixelparity. [Số đo/requests](../../checks/pa3/vinh/index-pa02-contract/baseline-browser.json).

Ảnh initial chụp trước thao tác chuột/bàn phím: PA03 focus H1#catalogue-title,
outline auto đen, cả3widths; F5 lặp lại. Đây là lỗi đã tái hiện, **chưa sửa**.
AppLayout.jsx:10–17 effect phụ thuộc pathname và auth.status, focusH1/scrolltop
cả mount/restore; auth thay đổi không chứng minh có chuyển trang. Hash baseline
được đo riêng; không nhận mọi hash/auth case đã đúng chỉ từ source.

## Ảnh đối chiếu thật

| Width | PA02 trước sửa | PA03 trước sửa |
| --- | --- | --- |
|360|[Hero](../../checks/pa3/vinh/index-pa02-contract/pa02-360-initial.png) · [Gói](../../checks/pa3/vinh/index-pa02-contract/pa02-360-offers.png) · [Kệ](../../checks/pa3/vinh/index-pa02-contract/pa02-360-shelf.png)|[Hero/focus](../../checks/pa3/vinh/index-pa02-contract/pa03-360-initial.png) · [Gói](../../checks/pa3/vinh/index-pa02-contract/pa03-360-offers.png) · [Ảnh](../../checks/pa3/vinh/index-pa02-contract/pa03-360-photos.png)|
|768|[Hero](../../checks/pa3/vinh/index-pa02-contract/pa02-768-initial.png) · [Gói](../../checks/pa3/vinh/index-pa02-contract/pa02-768-offers.png) · [Kệ](../../checks/pa3/vinh/index-pa02-contract/pa02-768-shelf.png)|[Hero/focus](../../checks/pa3/vinh/index-pa02-contract/pa03-768-initial.png) · [Gói](../../checks/pa3/vinh/index-pa02-contract/pa03-768-offers.png) · [Ảnh](../../checks/pa3/vinh/index-pa02-contract/pa03-768-photos.png)|
|1280|[Hero](../../checks/pa3/vinh/index-pa02-contract/pa02-1280-initial.png) · [Gói](../../checks/pa3/vinh/index-pa02-contract/pa02-1280-offers.png) · [Kệ](../../checks/pa3/vinh/index-pa02-contract/pa02-1280-shelf.png)|[Hero/focus](../../checks/pa3/vinh/index-pa02-contract/pa03-1280-initial.png) · [Gói](../../checks/pa3/vinh/index-pa02-contract/pa03-1280-offers.png) · [Ảnh](../../checks/pa3/vinh/index-pa02-contract/pa03-1280-photos.png)|

Thư mục evidence còn có book-1/2/3,dialog,note,chat/consultation tại3widths.
39PNG được chụp, không thay bằng ảnh lịch sử. Hero dùng no-preference, đo được
MP4 1280×720/10s đang phát. Khi chụp sách dùng reduced motion để ổn định trạng
thái; **không** coi đó là kiểm animation/gáy/hướng lật thật. Chỉ albumTốtnghiệp
được mở/lật trong khảo sát này; hai album khác đọc cấu trúc DOM/source9ảnh mỗi
album. Hai lần harness đầu chọn ảnh ẩn/timing animation không hoàn tất, giữ
baseline-first-attempt/second-attempt.json; không sửa PA02 để ép audit chạy.

## UI/tương tác PA02 → hiện trạng PA03 → chuyển và kiểm

Đường dẫn ở cột file là **dự kiến ở giai đoạn frontend**, không file đã tạo.
GET/api/catalogue vẫn một aggregate; objectpresentation được viết trong contract
lượt này, chưa có response thật từ mock. Nhãn UI/heading được viết source;
ảnh/gói/caption/ghi chú/thứ tự/group dữ liệu phải đến từ API.

| UI/tương tác PA02 | Hiện trạng PA03 đã đối chiếu | Việc phải chuyển | Dữ liệu API | File dự kiến sửa/thêm | Cách kiểm sau frontend |
| --- | --- | --- | --- | --- | --- |
| LogoSVG mũ/máyảnh, menu/tài khoản | ▣ thay SVG, chỉ Dịch vụ/login, khác khoảng cách | SVG/spacing/nav PA02; visitor/login/role thật, lịchchụp chưa tích hợp có nhãn chưa sẵn sàng | AuthContext user/status; không thêm API | AppLayout.jsx,sharedstyles,ServicesHeader.jsx nếu dùng |3widths/1024,longname,5accounts/4roles/keyboard; không fake role hoặc link chết |
| Header+hero ≥viewport; titlegiữa2dòng,nét trang trí,2CTA | Hero2cột,ảnhmũ một bên; title tựfocus đen | Khối mở đầu/copy/decor/CTA đúngPA02; mobile video dưới chữ | studio.headline/description; catalogue packages IDs cho CTA | CataloguePage.jsx,catalogue.css,Hero.jsx |initialscreens/F5 trước click ở3widths; ≥100svh/không tràn |
| Video hai mép/vùng giấy giữa | Không cóvideo | Dùng MP4/posterlocal, controls/pause nhớlựa chọn, viewport/tab/dialog/reducedmotion | presentation.heroVideo metadata+sourcePhotoIds | HeroVideo.jsx/hook/styles,public/shared/catalogue/video | play/pause/scrollout-in/tabhidden/dialog/blockplay/error/reducedmotion; text/CTA vẫn dùng |
| “Mỗi kỷ niệm, một cách giữ.”, slide trái/gói phải ≥1024 | Tiêu đề Danh mục dịch vụ + grid thông tin | Typography/tỉlệ/khung2cột, slideshow trên màn nhỏ | services/packages; presentation.slides | StyleSlideshow.jsx,ServiceCards.jsx,CataloguePage.jsx,CSS |1023/1024/1280; 360/768, hàngthẻ cùngcao/CTAcuối |
| HaiPolaroid đồngbộ/thumb/mũitên/selected | Không slideshow | prev/next/thumb/Arrow keys;1/0slides đúngstates | slides.mainPhotoId/companionPhotoId/title; Photo | StyleSlideshow.jsx |3chủđề,selected,keyboard/noautoGET/poll; nestedempty/missingphoto |
| Lật Polaroid nhỏ vềghichú/Escape/focus | Chưa có | Flip UIstate,returnfocus; đổi chủđề vềmặtảnh | slides.note,packageId | StyleSlideshow.jsx |button/Escape/focusreturn/topicchange/reducedmotion |
| Xem bộ ảnh → đúng album; CTA theo gói | Chỉ linkchat theo packageId | Mở album từalbumId,scroll/hash có chủđích; giữ gói qua login | slides.albumId/packageId; albums | StyleSlideshow.jsx,AlbumShelf.jsx,chatbridge |3mappings;Back/hash; visitor→login→đúngcontext/gói |
| Ba bìa/kệ,nhấc/mở bìa/gáy | Ba ảnh riêng, không bìa hoặc sách | Kệ/board/spine/edges/corners; reorder theo API; last-selection wins | albums.id/title/coverPhotoId; thứtựmảng | AlbumShelf.jsx,AlbumBook.jsx,hooks/CSS |close/switch/quickpick0→1→2/endlast,focus; reduceimmediate |
| 3lượt×2trang/album,9ảnhkhácnhau |3ảnh toàncatalogue | Intro+featured,stacked/sidepairs,hai trangcùngcao,bookheight ổnđịnh | albums.spreads.pages layout/title/body/photoIds; photos width/height/alt/caption | AlbumBook.jsx,AlbumSpread.jsx |từnglượt/từngalbum/3widths/đầucuối/status/không méo hoặc lấp ảnhlặp |
| Tờ2mặt lật180° quanhgáy | Chưa có | animationReact/hook,cleanup/cancel; mobile rotateX,desktoprotateY,đúng trước/sau | Chỉ thứtự pages từAPI; animation làUI | useAlbumMotion.js,AlbumBook.jsx,CSS |video/frames thật,rapidnavigate/unmount/reducedmotion,không chỉ checkCSS |
| Dialogxemlớn/Đóng/Escape/focusreturn | ReferencePhoto xem ảnh tĩnh; chưa dialog lớn | Một dialog có tên/trapfocus, không chồngdialog/video pause | Photo.src/alt/caption | PhotoDialog.jsx,ReferencePhoto.jsx,hooks |keyboard/Escape/click close/returnopener; khi đổi album opener mất phải vềcontrolhợplệ |
| Tư vấn/3bước/footer/chat saufooter | Tư vấn đơn giản/footer khác/chat route riêng | Giữ vịtrí/bố cục; chat tách component dùng chung logic/API/P07/P08, không store thứ2 | studio.processSteps,GETcatalogue,conversations/detail/messages/proposaldecision03 | CataloguePage.jsx,AppLayout.jsx,customer-chat sharedview/hook nếu cần |inline/directroute/F5/draft/error400500/refresh/manual/noncustomer guard |
| Hội thoại mẫu/gửidisabled/linkAdmin demo | PA03 đã auth/API, M02 thiếuhandler | Dùng luồng thật, visitorlogin/backcontext; bỏ sample/hardcoded/rolefake |03-chat@ad1405a4…; AuthContext | InlineCustomerChat.jsx,OpeningForms/ChatPage refactor tốithiểu khi dùng |handlerthiếu→404/error+Retry/draft; NOTRUNsendreceiveAdmin; không invent messages |
| Extras/reviews G1 không có trongPA02 | Có API/states | Giữ và sắp phùhợp layoutPA02, không bỏ |extras/reviews + isDemo |CatalogueDetails.jsx,CSS |4modes/nested[],Retry; demo label/price/null |
| Focus/skip/hash | Effect mount/authfocusH1; initial/F5 táihiện | Nhận biết route thật, không focus lúc initial/restore/datafinish; skip/hash giữ đích | Không cần endpoint/schema mới |AppLayout.jsx,focus hook nếu cần |initial/F5 visitor+token,typing/authfinish,keyboardrouter/mouse/Back/hash/skip,dialog/errors |

## Có đủ dữ liệu phần nào, còn thiếu gì

**Đã đủ trước lượt này:** studioheadline/description,services/packages/giá/quyền
lợi/extras/reviews/processSteps; login/returnTo/Bearer/sharedAPI; cấu trúc chat
P07/P08 và directroutes. Focus/SVG/header/CSS/CTA không cần thêm API. Chưa sửa
độc lập các phần đó ở lượt này vì người dùng yêu cầu checkpoint đầu chỉ tài liệu
nếu có thiếu metadata; việc không có code mới không có nghĩa loại bỏ phần đó.

**Thiếu đã bổ sung contract:** Video/poster/source metadata;3cặp ảnh/ghi chú/
IDs liên kết chủđề→album→service/package; cover và mô tả/kicker từnggói;3album/
3spread/2page có layout và thứ tự9ảnhmỗi album; photos mở rộng27 thay vì3.
Phương án Vinh: mở rộng responseGETcatalogue bằng presentation, giữ mọi API
method/path/role/error và ID gói/giá/quota cũ. Không thêmendpointghi hoặc galleryG9.

**Peer blocker còn nguyên:** checkout thiếu03/handler/seedM02. Inlinechat phải
reuse đúng module/context hiện có, không làmbackend thayNguyên; HTTP hai phía
NOT RUN. Proposal vẫn chỉ IDsnhânsự/phòng theo findingP08; không giải quyết
bằng APIcatalogue hoặc cấp quyềnAdmin. Không link appointments chưa có route.

## Khác biệt mô tả/code/render và quyết định triển khai

- docs/design/services.md nói không giữ giao diện cũ là nội dung lịch sửPA02
  trước thiết kế hiện tại, không lý do bỏ slideshow. Source/renderindex hiện có
  và message trực tiếp lần này là cơ sở giữ thiết kế choPA03.
- PA02 book hidden spreads vẫn display:grid +visibility:hidden trongCSS để
  tính chiều cao cao nhất; không dùng hidden=display:none giản đơn rồi để nút
  lật nhảy. React triển khai phải giữ nguyên mục tiêu này và tránh invisiblefocus.
- Bản renderPA02 768 cho thấy caption/nhãn “Ảnh tham khảo phong cách” sát/chồng
  Polaroid tại ranh giới player. Không chủ động tái tạo lỗi chồng chữ; được sửa
  khoảng cách tốithiểu khi chuyển, ghi ảnh khác biệt, giữ cả layout/chữ/tươngtác.
- Tên/giá/auth/API khác nội dungtĩnh được ghi rõ; không đem Linh account tĩnh,
  cờdemo hoặc dữ liệu DOM PA02 sang consumer. Video creator chưa có nguồn tên;
  giữnull, không tựghi Vinh/nhóm là tácgiả bản ghép. Font/OFL giữ nguyên.

## Kế hoạch theo checkpoint — chưa thực thi giai đoạn sau

- [x] C1 khảo sát render/source/metadata, bảngđốichiếu, contractfullnormalexample,
  design/handoff/log; kiểm JSON/IDs/references/localfiledims/scope; dừng cho Vinh
  tựcommit: `docs(api): define PA02 service presentation metadata`.
- [ ] Sau Vinh xácnhậnSHAcontract và giao tiếp tục: M01mock/seed normalized
  catalogue projection thêmfields, coreempty toànnestedarray/keepobject; Node
  builtins/noinstall; HTTPexamples/checkerM01/4mode/log thật +Changes. Không peer
  handler. Dừng commit `feat(mock): serve PA02 catalogue presentation metadata`.
- [ ] Sau mốccontract/mock đãcommit: frontendfilemap theo bảng, dùng Reacthook
  cleanup/abort, CSSthuần đãduyệt; source chung Vinh chỉnh cóchủđích. Không sửa
  docs/api/mock trong lượtfrontend. Localassetcopy đúng metadata/quyền nguồn.
- [ ] Tái dùng CustomerChat hiệncó cho inline/directroute thay vì copyform/API/
  state. Contextgói/section qua sign-in returnTo phải trongapp, khôngURLngoài.
  Draft local chỉ làdraft; businessstate chỉAPI, không tự mởkhóaAdmin/giữslot.
- [ ] Kiểm và sửa từngtươngtác A–F theo yêu cầu gốc; so PA02/PA03 cùngviewport/
  vùngscroll, cả1024breakpoint; snapshotinitialtrướcmouse/keyboard; 5account/
  4role/G2/P07/P08 regressions,4mode/Retry/requestcounts/localassets/buildpreview/
  W3CrenderedHTML. Tách API thật/UIfixture/đọccode, chưachạyghiNOTRUN.

### Focus cần thực hiện ở lượt frontend

Không chỉ ẩnoutline. Lưu navigation trước đó, chỉ xửlý khi location thực sự
thay đổi theo điềuhướng, tách document.title khỏi focus. Initialvisit/F5 khônghash
giữ focus trìnhduyệt, khôngscroll/focusH1 kểcả Authchecking→authenticated hoặc
APIready. Hashinitial/hashlink đưa tớiđích hợp lệ sauDOMready, không kéo vềhero.
RouteReactRouter thật cófocus nội dung mới khi cầnbànphím/trìnhđọcmàn hình,
không giữ focus ởnode đãunmount; giữ skiplink#main vàfocusvisible thật. Refresh
API/authstatus không phải navigation. Field-error/dialog/flipnote/albumclose
vẫn làfocus cóchủđích. Kiểm rolehome/signin/logout/F5/Back bị ảnhhưởngsharedlayout.

## Trạng thái kết thúc C1

**Chưa chuyển UI/tương tác nào vào React trong lượt này.** Vẫn còn blackoutline
initialfocus. Chưa seed/mock/consumer mới; contract đang chờcommit củaVinh.
Build/checker4mode schema mới/W3C/animation/taberror/role-regression sau sửa:
**NOT RUN**. Khảo sát39PNG/source/metadata không chứng minh frontend đã giốngPA02.


## Checkpoint hiện tại INDEX-PA02-F3 — frontend — 02/12/2026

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
