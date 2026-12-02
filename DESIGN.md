# Quy ước thiết kế GradStudio

Cập nhật ngày 02/12/2026 theo yêu cầu bổ sung của Vinh sau P01.
Phần PA03 dưới đây quy định thiết kế được kế thừa; phần PA02 giữ nguyên
để tra cứu các giá trị gốc và lịch sử. Các giới hạn công nghệ PA02 không
áp dụng cho ứng dụng React trong `client/`.

## PA03 — kế thừa thiết kế PA02

Theo yêu cầu trực tiếp của Lê Thái Vinh (24120157), PA03 giữ diện mạo,
bố cục và cách trình bày PA02 làm cơ sở triển khai, không thiết kế lại từ đầu.
Đây là yêu cầu thiết kế của Vinh, thay trạng thái chưa chọn thiết kế ở P01;
chưa có ghi nhận Nguyên/Tân đã review hoặc xác nhận toàn bộ lựa chọn kỹ thuật.

### 1. Những phần giữ lại

- Phong cách nhật ký ảnh phim: nền giấy ngà, xanh rêu, đỏ rượu, ảnh có
  chú thích, đường nét mảnh và cách trình bày Polaroid.
- Bảng màu, font Merriweather và Be Vietnam Pro, spacing, bo góc, nút,
  ô nhập, focus, cách thể hiện trạng thái, ảnh/icon và chuyển động phù hợp.
  Các giá trị cụ thể dùng theo mục 3–7 trong phần PA02 của chính file này;
  không tạo bảng màu/font khác hoặc chép thành nhiều bộ quy ước.
- Bố cục các màn đang có trong `index.html`, `admin-scheduling.html`,
  `my-appointments.html` và đặc tả tương ứng trong `docs/design/` làm cơ sở.
  Giữ các tương tác trình bày như xem ảnh/album khi phù hợp yêu cầu PA03.
  Nếu code cuối và mô tả cũ khác nhau, kiểm code thực tế và ghi rõ chỗ điều chỉnh.
- Responsive mobile first, bàn phím, focus, tương phản trên nền thực tế,
  vùng bấm và giảm chuyển động; kiểm lại khi chuyển sang React.

Tài nguyên kế thừa vẫn phải có nguồn/quyền dùng phù hợp, nằm local/bundled
trong bản build. Không coi mọi ảnh PA02 mặc nhiên đã đáp ứng quyền sử dụng.

### 2. Những phần phải bổ sung hoặc điều chỉnh cho PA03

- Viết ứng dụng React/Vite/React Router trong `client/`, lấy dữ liệu nghiệp vụ
  từ API. Việc giữ giao diện không buộc sao chép nguyên HTML/CSS/JS cũ.
  Có thể tái sử dụng CSS/asset phù hợp sau khi kiểm đường dẫn, phạm vi và bản build.
- Chuyển các khối dùng lại thành component; thống nhất styles/thành phần chung
  để tránh mỗi gói có một bộ nút, form hoặc theme riêng.
- Bổ sung đăng nhập, home theo role, Forbidden, NotFound và các màn còn thiếu
  cùng phong cách PA02; không giới hạn ứng dụng ở ba màn.
- Mỗi màn tải dữ liệu và nested list có loading, error + Retry, empty.
  Form có label, field errors, giữ nội dung khi lỗi và chống gửi đôi.
- Thao tác chính hoạt động qua API theo rubric PA03. Bỏ link đổi vai,
  mô phỏng phản hồi khách và điều khiển demo không còn phù hợp. Đổi vai
  bằng logout/login; test gateway của PA03 vẫn ghi rõ là thanh toán thử nghiệm.
- Điều chỉnh menu, bố cục hoặc tương tác khi cần cho chức năng mới,
  phân quyền hoặc khả năng sử dụng; giữ nhận diện PA02 và ghi lý do thay đổi.
  Không hứa giữ lịch trước deposit success và resource recheck.

Các quy tắc PA02 về HTML có sẵn toàn bộ dữ liệu, JS chỉ nâng cấp DOM,
mở `file://`, tắt JavaScript để nghiệm thu, điều hướng giữa file HTML và
state demo riêng từng trang không áp dụng cho ứng dụng PA03.

### 3. Những lựa chọn kỹ thuật còn cần thống nhất

| Nội dung cần chốt | Phạm vi còn mở |
| --- | --- |
| Cách viết CSS | CSS thuần hoặc một framework bundle; vị trí styles chung và scope theo feature. Giữ thiết kế PA02 chưa có nghĩa đã chọn công cụ viết CSS. |
| Trang và bố cục mới | Routes thực theo role/G, home/sign-in/Forbidden/NotFound, điểm nối gói và bố cục chi tiết màn chưa có trong PA02; cùng phong cách kế thừa. |
| Cách chuyển trang | React Router bắt buộc; BrowserRouter hay HashRouter, route exports/layouts, returnTo, direct routes/F5/Back. |
| Thư viện và phiên bản | React/Vite/React Router tương thích môi trường; form/CSS/icon libs nếu cần, lý do và xác nhận trước khi cài. |
| Tài nguyên và tích hợp styles | Asset thực sự dùng, quyền dùng/đường dẫn build, cách chia component và tác động của shared changes. Không chọn lại palette/font mặc định. |

Vinh điều phối phần dùng chung; Nguyên/Tân gửi nhu cầu gói mình và review
các thay đổi liên quan. Ghi xác nhận và link review/commit thật khi có;
không ghi lời duyệt của đồng đội hoặc quyết định PO chưa xảy ra.
Semantic/responsive/accessibility và dữ liệu API tiếp tục theo `AGENTS.md`
và rubric PA03. Lượt bổ sung này chỉ sửa tài liệu, chưa triển khai giao diện.

### 4. Lựa chọn triển khai P05 của Vinh (02/12/2026)

Vinh đã chọn CSS thuần + BrowserRouter và cho phép cài bộ phiên bản trong
client/package.json qua [phản hồi P05](brief.md#pa3-m01-p05), thời gian 2026-12-02T11:33:00.495+07:00.
Đây là quyết định của Vinh để triển khai trước, không ghi Nguyên/Tân đã duyệt.
Các lựa chọn “cần thống nhất” ở bảng P01/P03 phía trên được cụ thể hóa cho P05:

- CSS chung trong client/src/styles/, foundation kế thừa css/common.css của
  PA02; font local/bundled. App CSS bổ sung login/home/error/focus/responsive,
  không sửa palette hoặc code PA02. Feature tiếp theo scope styles riêng.
- BrowserRouter với /, /sign-in, /customer, /admin, /staff, /superadmin,
  /forbidden và wildcard NotFound; chỉ gắn trang có source thật. Dev/preview
  có SPA fallback và proxy; consumer chỉ relative /api.
- React/React DOM19.3.1, Router DOM7.18.7, Vite8.4.1, plugin React6.3.0;
  không form/CSS/icon library bổ sung. Versions khóa trong package/lockfile.
- Login/home là màn mới cùng nền giấy/ngà/xanh rêu/đỏ rượu và form của PA02.
  Public catalogue P05 chỉ nền services/packages, chưa thay thế G1 đầy đủ ở bước sau.

Nguyên/Tân cần review route exports, shared components/auth/API và nhu cầu
dependency trước tích hợp. Các quyết định còn lại vẫn ghi tạm trong handoff.

### 5. Yêu cầu trực tiếp chuyển toàn bộ index PA02 — 02/12/2026

“Giữ toàn bộ bố cục và các tương tác trình bày của index PA02 theo yêu cầu
trực tiếp của Vinh”, kèm các thay đổi bắt buộc bởi auth/API. Không chỉ kế thừa
màu/font rồi thay hero hai cột hoặc lưới ảnh đơn. Giữ header/hero/video hai mép,
slideshow Polaroid/ghi chú, ba thẻ gói, kệ album/mở bìa/lật sách/dialog,
tư vấn/footer/chat cuối trang. Giữ extras/reviews và các chức năng PA03 đã có.
Nhãn/account/menu dùng auth thật, bỏ link đổi vai demo; metadata nghiệp vụ qua
API, giữ slot chỉ sau deposit success và resource recheck.

[Đặc tả PA03 và bảng đối chiếu đã render](docs/design/services-pa03.md) ghi
nguồn/source differences/ảnh360–768–1280/filemap/checklist. Contract catalogue
mở rộng presentation trước; chờ Vinh commit rồi mới mock/seed, commitmock rồi
mới consumer. Checkpoint frontend INDEX-PA02-F3 đã chuyển UI và sửa focus theo
contract61b5086/mock10a6f1a có commit riêng; [report và giới hạn kiểm](checks/pa3/vinh/index-pa02-frontend/report.md).
Focus initial/F5/authrestore/APIready không tự về hero; route thật/skip/hash và
formerror/dialog/album/note vẫn quản lý focus có chủ đích, không che bằng CSS.
Đây là yêu cầu Vinh, không ghi đồng đội đã duyệt hoặc tự nhận PO quyết định.

### 6. Triển khai frontend INDEX-PA02-F3 — 02/12/2026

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

<a id="lich-su-pa02"></a>

## PA02 — lịch sử thiết kế

Quy ước gốc PA02 được giữ bên dưới, chỉ hạ cấp heading để nằm trong phần này.
Các mô tả "hiện hành", "phải giữ", HTML có sẵn nội dung hoặc JS chỉ nâng cấp DOM
ở phần lịch sử nói về PA02, không điều khiển ứng dụng React PA03.

### Thiết kế chung — GradStudio PA02

Phiên bản 1.0, ngày 06/11/2026. Áp dụng cho cả ba màn hình.
Được tổng hợp từ thiết kế màn Lịch chụp của tôi do thành viên nhóm cung cấp.

#### 1. Phạm vi và nguồn quy ước

- File này lưu các quyết định thiết kế dùng chung: nhận diện, màu,
  typography, khoảng cách, thành phần tái sử dụng và nguyên tắc tương tác.
- `AGENTS.md` lưu công nghệ, dữ liệu xuyên suốt, phân công và cách kiểm tra.
- `docs/design/<page>.md` lưu bố cục, nội dung và tương tác riêng từng màn.
  Đặc tả màn 3 nằm tại [my-appointments.md](docs/design/my-appointments.md).
- `css/common.css` thực hiện nền tảng chung; CSS riêng triển khai từng trang.
- Yêu cầu hiện hành của người dùng và yêu cầu kỹ thuật của đề bài được ưu tiên.
  Đặc tả trang tuân theo phần chung; thay phần chung cần cập nhật file này
  và CSS tương ứng, rồi kiểm tra các trang bị ảnh hưởng.

Nhóm tự thiết kế giao diện. `docs/pa1/` cung cấp chức năng, vai trò và
câu chuyện nghiệp vụ; bố cục, màu, font và hiệu ứng trong đó không phải
quy chuẩn giao diện PA02. Prompt/log trước ngày đổi hướng chỉ ghi lịch sử,
không dùng để khôi phục quy ước đã thay thế.

#### 2. Hướng thị giác chung và quyền tự thiết kế

Nhật ký ảnh phim hoài niệm nhẹ: giấy ngà, mực xanh rêu, đỏ rượu cho ghi chú
và trạng thái, ảnh có chú thích, đường nét mảnh. Ưu tiên đọc thông tin,
nhận biết thao tác và hoàn thành công việc.

| Dùng chung | Thành viên tự quyết trong từng trang |
| --- | --- |
| Logo chữ GradStudio, bảng màu, hai họ font | Bố cục hero và thứ tự các khối |
| Kiểu nút, input, focus, cách thể hiện trạng thái | Component riêng: gói dịch vụ, lịch tài nguyên, vé hẹn |
| Khung nội dung, spacing, ngôn ngữ icon | Ảnh, minh họa, trang trí và cách bố trí |
| Tên menu và đường dẫn nhất quán theo vai trò | Tương tác riêng, trạng thái và bố cục responsive |

Dây treo ảnh, kéo/thả Polaroid, máy ảnh nhả ảnh, vé hẹn và nhật ký buổi
chụp thuộc màn 3; không bắt buộc xuất hiện ở các màn khác. Màn Admin có
thể dùng bố cục nhiều dữ liệu, nhưng giữ nhận diện và thành phần chung.

#### 3. Bảng màu và design tokens

Định nghĩa trong `:root` của `css/common.css`. CSS riêng dùng `var(...)`,
không chép mã màu hoặc tự thay palette cho từng trang.

| Token | Giá trị | Vai trò |
| --- | --- | --- |
| `--color-background` | `#F5F0E6` | Nền giấy |
| `--color-surface` | `#FFFCF5` | Thẻ, form, popup |
| `--color-surface-soft` | `var(--color-background)` | Bề mặt phụ trên thẻ |
| `--color-text` | `#262B28` | Chữ chính |
| `--color-text-muted` | `#62655B` | Chữ phụ trên nền sáng |
| `--color-brand` | `#284C3F` | Nút chính, liên kết, mục được chọn |
| `--color-brand-hover` | `#1B392F` | Hover thao tác chính |
| `--color-on-brand` | `var(--color-surface)` | Chữ trên nền brand |
| `--color-wine` | `#7A3734` | Đỏ rượu cho ghi chú, dấu trạng thái |
| `--color-accent` | `#B59157` | Vàng trang trí |
| `--color-border` | `#D3C9B9` | Viền và đường kẻ trang trí |
| `--color-control-border` | `#8A8171` | Viền input và điều khiển |
| `--color-focus` | `#175E92` | Focus bàn phím |
| `--color-success` | `var(--color-brand)` | Đã đặt lịch, thành công |
| `--color-warning` | `var(--color-wine)` | Chờ cọc, cần chú ý |
| `--color-danger` | `var(--color-wine)` | Lỗi, trùng lịch; kèm chữ/icon riêng |
| `--color-disabled-background` | `var(--color-border)` | Nền điều khiển bị khóa |
| `--color-disabled-text` | `var(--color-text)` | Chữ điều khiển bị khóa |

Các vai trò success/warning/danger được ánh xạ từ palette màn 3 để dùng
toàn website. Trạng thái luôn kèm chữ, có thể thêm icon; không phân biệt
chờ cọc và lỗi chỉ bằng màu. Màu trạng thái dùng làm chữ/icon trên nền
sáng; không tự đổi thành màu nền khi chưa kiểm tra.

Vàng và viền trang trí không dùng làm chữ nhỏ, focus hoặc dấu hiệu duy
nhất nhận biết input. Chữ nội dung/nút cần tương phản 4.5:1 trên nền thực
tế, kể cả hover và chữ trên ảnh. Kiểm tra cặp token không thay thế kiểm
tra giao diện đã triển khai.

#### 4. Typography và tài nguyên font

| Vai trò | Font / weight | Kích thước | Line-height |
| --- | --- | --- | --- |
| H1 | Merriweather 400 hoặc 500 | 32–56 px, dùng clamp | 1.18 |
| H2 | Merriweather 400 hoặc 500 | 24–32 px | 1.25 |
| Tiêu đề cấp dưới | Merriweather 400 hoặc 500 | Theo nội dung, phân cấp rõ | 1.25 |
| Nội dung, label, chú thích | Be Vietnam Pro 400 | Tối thiểu 16 px | 1.6 |
| Nút, giá, thông tin nhấn mạnh | Be Vietnam Pro 600 | Tối thiểu 16 px | 1.4–1.6 |

Tối đa hai họ font; không font viết tay cho dữ liệu, giá hoặc hướng dẫn.
HTML UTF-8, `lang="vi"`; không tách dấu tiếng Việt thành span hoặc dùng
chiều cao cố định làm mất dấu. Nhãn trang trí in hoa có letter-spacing
tối đa 0.06em; không dùng letter-spacing âm cho đoạn tiếng Việt.

Font dùng chung lưu một lần trong `assets/fonts/shared/`:

- `Merriweather-Variable.ttf`: đầy đủ tiếng Việt, đúng range weight.
- `BeVietnamPro-Regular.ttf`: weight 400.
- `BeVietnamPro-SemiBold.ttf`: weight 600.
- `Merriweather-OFL.txt` và `BeVietnamPro-OFL.txt`: giấy phép đi kèm.

Nguồn: [Merriweather](https://github.com/google/fonts/tree/main/ofl/merriweather)
và [Be Vietnam Pro](https://github.com/google/fonts/tree/main/ofl/bevietnampro).
Không tải font từ CDN khi mở trang. Sau khi có file thực, khai báo
`@font-face` trong `css/common.css`, tên `GS Merriweather` và `GS Be Vietnam`,
`font-display: swap`; không nhân bản font theo màn.

Biến font dùng stack `"GS Merriweather", "Times New Roman", serif` và
`"GS Be Vietnam", "Segoe UI", Arial, sans-serif`. Ba file font cục bộ đã
được khai báo trong `css/common.css`. Khi triển khai phải kiểm tra font
thật nạp qua `file://`,
Rendered Fonts, dấu tiếng Việt và xuống dòng trên Windows. Không đổi bảo mật
trình duyệt để làm kiểm tra có vẻ đạt.

#### 5. Khung trang, khoảng cách và responsive

| Thuộc tính | Quy ước chung |
| --- | --- |
| Spacing `--space-1` đến `--space-9` | 4, 8, 12, 16, 24, 32, 48, 64, 96 px ở root 16 px |
| Container | Linh hoạt, tối đa 74rem tính cả padding, căn giữa |
| Lề ngang | 16 px mặc định; 24 px từ 48rem; 48 px từ 64rem |
| Khoảng giữa khối chính | 24–32 px mobile; 32–64 px desktop |
| Bo góc | 6 px ảnh; 10 px điều khiển; 16 px thẻ; component vé có thể 18 px |
| Vùng bấm | Tối thiểu 44 px; nút chính tối thiểu 48 px |
| Breakpoint khởi đầu | Mobile first, 48rem và 64rem; bố cục riêng theo nội dung |
| Độ rộng kiểm tra | 360, 768, 1280 px; thêm zoom 200% |

Root giữ `100%` để tôn trọng cỡ chữ người xem. Nội dung dài xuống dòng,
ảnh giữ tỉ lệ, grid/flex cho phép co bằng `minmax(0, ...)` hoặc
`min-inline-size: 0`. Không cuộn ngang toàn trang, cắt chữ hoặc dùng
`overflow-x: hidden` để che lỗi. Bảng rộng có thể cuộn trong wrapper riêng.

#### 6. Thành phần dùng chung

| Thành phần | Quy ước |
| --- | --- |
| Header / nav | Logo chữ GradStudio nhất quán; trang hiện tại có `aria-current="page"`; nav xuống dòng khi cần |
| Vai trò | Màn khách có Dịch vụ và Lịch chụp của tôi; lối demo sang Admin ghi rõ chuyển vai trò; Admin có nav phù hợp công việc |
| Footer | Cùng tên studio và cách trình bày thông tin; link có đích thật; không bịa địa chỉ |
| `.container` | Khung nội dung theo mục 5 |
| `.button` | Nền xanh rêu, chữ surface, Be Vietnam Pro 600, bo góc 10 px, cao tối thiểu 48 px |
| `.button.button--secondary` | Nền surface, viền và chữ xanh rêu; không nổi ngang CTA chính |
| `.form-label` / `.form-control` | Label hiện rõ; input dùng viền control-border, cao tối thiểu 44 px; checkbox/radio native |
| Trạng thái | Nhãn chữ rõ, màu theo vai trò; có thể kiểu con dấu, không nghiêng chữ đọc chính |
| Dialog | Tên rõ, Đóng/Hủy, Escape, quản lý focus; một dialog mỗi lúc; vừa viewport và cuộn nội dung khi cần |
| Focus / disabled | Outline 3 px có khoảng cách; dùng `disabled` thật; `aria-disabled` không tự chặn link |

Giữ tên và đích liên kết thống nhất; không bắt màn khách và Admin có cùng
toàn bộ menu. Header/footer là quy ước cần thực hiện khi xây trang, chưa
có component HTML dùng chung trong lần cập nhật nền tảng này.

#### 7. Ảnh, icon và chuyển động

- Ảnh có chú thích đúng ngữ cảnh; ảnh tham khảo không trình bày như ảnh
  đã chụp của khách. Dùng ảnh cục bộ, ghi nguồn; không dùng screenshot UI
  làm nền hoặc component.
- Có thể dùng khung Polaroid, ảnh nghiêng tĩnh 1–2 độ, viền mảnh và bóng
  giấy nhẹ. Không nghiêng nội dung chính hoặc để ảnh vượt viewport.
- Texture tùy chọn, độ mờ tối đa 0.03. Hai mức bóng: thường và nổi.
- Icon SVG thống nhất nét khoảng 1.75 px; không dùng emoji làm icon UI.
- Hover/nhấn 120–220 ms, nhấc tối đa 2 px; mở popup tối đa khoảng 180 ms.
  Không autoplay slideshow hoặc parallax toàn trang.
- Chuyển động lặp nếu có nằm trong vùng phụ được đặc tả riêng, có nút
  dừng; dừng khi tab ẩn, vùng ra ngoài viewport hoặc dialog mở.
- Tôn trọng `prefers-reduced-motion`; thao tác vẫn dùng được bằng thay
  đổi trạng thái tức thời. Không tự phát âm thanh hoặc chớp trắng màn hình.

#### 8. CSS, tương tác và tích hợp

Nạp `css/common.css` trước CSS riêng. Component chung dùng token toàn cục;
biến riêng dành cho hình học/trang trí đặc thù. Nếu cần `--ap-*` ở màn 3,
ánh xạ tới token chung, không định nghĩa lại palette.

Class riêng scope theo body và tiền tố `services-`, `admin-`, `appointments-`.
Không `!important`, không sửa selector chung để giải quyết riêng một màn.
Tài nguyên dùng chung đặt trong thư mục chung; assets riêng chia theo màn
khi thực sự cần.

HTML có sẵn nội dung chính. JS chỉ nâng cấp DOM có sẵn; điều hướng dùng
`a href` tương đối, không phụ thuộc JS. Dùng native radio, checkbox,
`details/summary` khi phù hợp. Điều khiển cần JS hiện sau khi gắn handler;
khi tắt JS vẫn đọc nội dung và dùng link thật. Kéo/thả có nút thay thế;
chức năng mô phỏng ghi rõ tại đúng nơi.

Đặc tả từng trang ghi bố cục, nội dung, trạng thái, hành vi bật/tắt JS,
responsive và nghiệm thu. Không sao chép bảng màu/font chung thành bộ quy
định độc lập. Thay phần chung cần cập nhật tài liệu, CSS và kiểm tra tích hợp.
