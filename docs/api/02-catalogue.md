# Catalogue công khai — M01 / chuyển thiết kế index PA02, checkpoint contract

Owner: Vinh — 24120157. Ngày 02/12/2026. **Draft chờ review; chưa baseline.**
Theo [quy ước chung](README.md). Mốc trước lượt này: `2fdd9f63d97dffef3c7d9d1b58b08afbc2d1a993`.
Auth/catalogue mock và client G1/G2/P07/P08 đã có. Phần presentation dùng trên mock và frontend tích hợp. Các ghi chú theo mốc cũ được giữ để đối chiếu lịch sử.
Dừng để Vinh commit contract, rồi mới có lượt mock/seed và commit riêng trước consumer.
Đề xuất một endpoint aggregate cho G1 để visitor đọc toàn bộ catalogue; không
thêm endpoint riêng cho reviews/ảnh/extras khi chưa có nhu cầu được chốt.

<a id="catalogue"></a>

## GET /api/catalogue

- Roles: public, không cần sign-in. Nếu client có gửi Bearer cũng không chặn
  catalogue vì token thiếu/sai; danh mục không chứa dữ liệu tài khoản/hội thoại.
- Path params/query/body: không. Không có filter/pagination P02; query lạ 400
  tại key `query.<tên>`, body GET không rỗng 400 tại `body`.
- Success 200: object chứa đúng `studio`, `services`, `shootTypes`, `extras`, `photos`, `reviews`, `presentation`.
  Arrays rỗng là response hợp lệ, không phải 404. Không HTML hoặc file nhị phân
  trong API; metadata trỏ file local/bundled.

## Schema success

Mọi field mô tả dưới đây bắt buộc có trong response; chỉ các field có ghi
`null` được nullable. Không bỏ field để biểu thị rỗng. Mảng có thể `[]`.
IDs là string 1–64 ký tự; ID trong cùng loại duy nhất, references tới đúng
resource trong normal seed. Đây là đề xuất ID/schema để hai gói review.

| Field | Kiểu | Quy tắc |
| --- | --- | --- |
| `studio` | object | Một studio; không chuyển thành null trong empty mode. |
| `studio.id`, `.name` | string | ID; name 1–100 ký tự. |
| `studio.headline`, `.description` | string | 1–200 và 1–2000 ký tự; nội dung giới thiệu lấy từ API. |
| `studio.heroPhotoId` | string hoặc null | Photo ID; khi không có photo để hiển thị có thể null. Client bỏ ảnh nếu reference không tìm thấy, không hardcode fallback asset. |
| `studio.processSteps` | array object | Mỗi item có id, title 1–100, description 1–500 ký tự; không hứa giữ slot trước deposit + resource recheck. |
| `services` | array Service | Loại dịch vụ + packages lồng nhau. |
| `shootTypes` | array object | Item id/name; IDs để G3 gửi shootTypeId, không gửi nhãn thay ID. Hiện chỉ graduation-individual có nguồn M02, loại khác chờ owner chốt. |
| `extras` | array Extra | Dịch vụ thêm dùng trong G3; IDs sẽ được Nguyên thống nhất với booking request/proposal. |
| `photos` | array Photo | Metadata ảnh mẫu; không hotlink src từ internet. |
| `presentation` | object | Video/slides/albums/styleFrames theo phần Presentation; object luôn có cả khi empty. |
| `reviews` | array Review | Đánh giá từ API; dữ liệu mẫu ghi isDemo để không trình bày như lời khách thật. |

### Service và Package

| Field | Kiểu / giới hạn |
| --- | --- |
| Service `id` | ID ổn định. |
| Service `name`, `description` | String 1–100 và 1–1000 ký tự. |
| Service `shootType` | String 1–100, nhãn hiển thị; không gửi nhãn này thay shootTypeId của G3. |
| Service `shootTypeId` | ID trong shootTypes hoặc null nếu loại chưa chốt ID; form không tự dựng ID khi null. |
| Service `coverPhotoId` | Photo ID hoặc null; không ảnh thì bỏ khung ảnh hoặc dùng placeholder thuần UI không gán ảnh nghiệp vụ khác. |
| Service `packages` | Array Package, có thể rỗng; client có empty state ngay khối gói. |
| Package `id`, `serviceId` | IDs; serviceId trùng service cha. |
| Package `name` | String 1–120 ký tự. |
| Package `coverPhotoId` | Photo ID hoặc null; ảnh 4:3 của thẻ gói, không tự chọn ảnh đầu services. |
| Package `eyebrow` | String 1–150, nhãn giới thiệu gói từ API. |
| Package `description` | String 1–1000, mô tả gói từ API. |
| Package `priceVnd` | Integer ≥0 hoặc null, giá cố định/giá khởi điểm theo isStartingPrice; null là chưa báo giá. |
| Package `priceUnit` | `booking` hoặc `person`; không nhân giá/người thành tổng booking khi thiếu số người/quy tắc báo giá. |
| Package `isStartingPrice` | boolean; true phải hiển thị “Từ”, không coi là tổng tiền booking đã chốt. |
| Package `durationMinutes` | Integer ≥1 hoặc null, thời lượng chụp, không gồm makeup. |
| Package `photoQuota` | Integer ≥1 hoặc null; null là chưa cung cấp, không suy ra vô hạn. |
| Package `includedExtraIds` | Array ID extras đã nằm trong giá gói; không cộng lại phí extra này. |
| Package `features` | Array string 1–200 ký tự; không dựng quyền lợi thiếu bằng copy hardcode. |

### Extra, Photo và Review

| Field | Kiểu / giới hạn |
| --- | --- |
| Extra `id`, `name`, `description` | ID; string 1–100 và 1–500 ký tự. |
| Extra `priceVnd` | Integer ≥0 hoặc null. Chưa có số tiền makeup riêng/thuê đồ được xác nhận nên example dùng null. |
| Extra `pricingNote` | String 1–300 ký tự giải thích giá chưa biết hoặc bao gồm trong gói. |
| Photo `id`, `serviceId` | ID và ID dịch vụ. |
| Photo `src` | String 1–500, path local bắt đầu `/shared/`, không scheme/domain, không `..`; client tải qua static build, không fetch JSON từ file seed. |
| Photo `alt`, `caption` | String 1–300 ký tự, mô tả và chú thích ảnh từ API. |
| Photo `width`, `height` | Integer ≥1, kích thước file thật; không lấy từ giả định layout. |
| Photo `author`, `sourceUrl`, `licenseName`, `licenseUrl` | String không rỗng (author/name ≤200; URLs ≤2000). URL nguồn/giấy phép chỉ để credit/link, không làm image src hoặc tải lúc render. Không tự coi credit là xác minh mọi quyền. |
| Review `id`, `packageId` | ID và ID package hoặc null (review toàn studio). |
| Review `authorName`, `text` | String 1–100 và 1–1000 ký tự. Không dùng thông tin cá nhân thật để tạo review. |
| Review `rating` | Integer 1–5. |
| Review `isDemo` | boolean; true cần nhãn đánh giá minh họa, không bịa nguồn/khách thật. |

Không có endpoint ghi catalogue ở P02. Các giới hạn schema success phục vụ mock
seed và consumer; form G3 phải dùng giới hạn request do Nguyên đặc tả riêng.

## Dữ liệu đã có nguồn và dữ liệu chỉ đề xuất

- Story/rubric: Premium 1.800.000đ, 2 giờ chụp, 30 ảnh chỉnh, makeup; Tốt nghiệp
  cá nhân là shoot type. 13:00 makeup khác 14:00 bắt đầu chụp.
- Giá khởi điểm Kỷ yếu lớp 350.000đ/người và Chân dung/CV 690.000đ có trong
  brief/HTML PA02. ID, tên gói khởi điểm, priceUnit booking cho Chân dung/CV,
  schema/text mới là dữ liệu đề xuất cần review; không giả duration/photo limit.
- Chưa có giá riêng extras, nên null + pricingNote. Không suy 30% cọc ở đây,
  không giữ slot, không trả booking availability. Quotes/booking/payment của
  Nguyên/Tân mới quyết định snapshot giá, status và phép tính ở bước tương ứng.
- Review ở example là dữ liệu kiểm thử được ghi rõ isDemo, không phải đánh giá
  đã xác minh. Nhóm cần cung cấp/chấp thuận seed review trước baseline.

## Asset metadata và file local

Chỉ metadata/contract được mở rộng trong checkpoint này. Không copy file vào
client, không sửa seed/mock/source. Ba file ảnh G1 cũ đã local/bundled;24ảnh
còn lại và video/poster có nguồn PA02 thật, target /shared/catalogue/ dự kiến
được copy nguyên byte ở lượt frontend sau hai commit contract và mock.
Không dùng một danh sách3ảnh làm album27ảnh hoặc lặp ảnh để lấp trang.

Nguồn: index.html, js/services.js, css/services.css và PROTOTYPE.md tại HEAD
2fdd9f63…, cùng bản render360/768/1280 trong
[đối chiếu](../design/services-pa03.md). Video thật:1280×720,10giây, poster1280×720;
27WebP có kích thước thật trong example, khớp bytes nguồn PA02. Font/OFL local,
không cần endpoint font. Hai SVG initials không dùng làm avatar người thật.

Ngày02/12/2026 đã mở27trang ảnh nguồn trong bảng PROTOTYPE và
[Pexels License](https://www.pexels.com/license/): ảnh tham khảo có nguồn được
ghi tên, có thể dùng/chỉnh sửa theo giấy phép; không ám chỉ người/nhãn hiệu
chứng thực studio, không tự nhận đây là ảnh khách/portfolio do GradStudio chụp.
Không nhận đã kiểm độc lập model release từng người. Nếu đối chiếu file/nguồn
hoặc phạm vi quyền còn thiếu ở lượt chuẩn bị asset, owner ghi file cần thay,
thay metadata trước consumer; giữ thiết kế/cơ chế album và không âm thầm bỏ mục.
Video/poster là bản ghép từ7ảnh được PROTOTYPE liệt kê; creator=null do không
có tên người xuất bản bản ghép được ghi nhận. Giấy phép ghi cho ảnh thành phần,
không tuyên bố có giấy phép riêng do Pexels cấp cho chính file MP4 của repo.

## Presentation — metadata để giữ nguyên bố cục và tương tác PA02

Đây là quyết định kỹ thuật tạm của Vinh theo yêu cầu trực tiếp chuyển index PA02,
không phải Nguyên/Tân đã duyệt. Giữ một GET aggregate, cùng ID gói/service/extra;
không thêm API ghi hoặc sửa schema chat/booking/payments/gallery của đồng đội.
Các field dưới bắt buộc có trong normal response. Null/[] được nêu riêng;
chuỗi plain text, không HTML/script/CSS trong metadata. Giới hạn M01 theo codepoints.

### presentation.heroVideo

Object hoặc null nếu không có video được cung cấp. Không tự chọn file mặc định.

| Field | Kiểu / giới hạn |
| --- | --- |
| id | ID string1–64 duy nhất trong video. |
| src, posterSrc | String1–500, path local /shared/, không scheme/domain/query/hash/backslash/dot-segment hoặc encoded slash/backslash. MP4/poster được bundle; URLs nguồn chỉ là credits. |
| mimeType | Chính xác video/mp4. |
| width,height,posterWidth,posterHeight | Integer1–16384, kích thước file thật. |
| durationSeconds | Number hữu hạn >0, ≤600; metadata đo từ file, không timer UI. |
| posterAlt | String1–300, mô tả fallback từ API; video nền decorative aria-hidden khi triển khai. |
| sourcePhotoIds | Mảng ID Photo duy nhất,1–50 ở normal khi có video, hoặc[] ở empty. Theo đúng thứ tự ảnh thành phần đã ghi nguồn. |
| creator | String1–200 hoặc null nếu tài liệu không ghi người tạo montage; không tự gán tên tác giả. |
| provenanceUrl | HTTPS URL1–2000, tài liệu nguồn của bản ghép; không tải làm media. |
| licenseName,licenseUrl | String1–200 và HTTPS URL1–2000; chỉ rõ phạm vi giấy phép ảnh thành phần. |

Playback/viewport/user pause/reduced motion/tab visibility/dialog là UI state;
không POST trạng thái video hoặc lưu vào booking. Lỗi media/blocked autoplay
vẫn có poster + CTA; thiếu video thì giữ bố cục và báo chưa có video, không lấy
ảnh/video nghiệp vụ hardcode. Nội dung text và nút không phụ thuộc media chạy được.

### presentation.slides

Mảng có thể[]. Thứ tự mảng là thứ tự chủ đề, thumbnail và previous/next.
Không tạo3slide mặc định khi API trả ít hoặc rỗng;1slide vẫn xem/lậtghi chú,
ẩn/vô hiệu previous/next theo khả năng thực; không tự nhân bản ảnh.

| Field mỗi Slide | Kiểu / giới hạn |
| --- | --- |
| id | ID1–64, duy nhất trong slides. |
| title | String1–120, chủ đề/nhãn thumbnail, không gửi nhãn thay packageId. |
| serviceId,packageId,albumId | ID tham chiếu Service, Package thuộc service đó, Album cùng service/package. |
| mainPhotoId,companionPhotoId | Hai ID Photo khác nhau, cùng service; cặp Polaroid đồng bộ. |
| note | Object có title1–120, body1–2000; ghi chú nghiệp vụ từ API, không data-* PA02. |

Chọn slide mới đưa card về mặt ảnh. Tư vấn giữ packageId; Xem bộ ảnh mở albumId
tương ứng rồi cuộn đúng đích. Không đoán album theo index/package name.

### presentation.styleFrames

Mảng theo thứ tự trưng bày. Mỗi phần tử gồm `photoId` tham chiếu `photos[].id` và `title` là tiêu đề hiển thị. Ảnh, alt và nguồn lấy từ bản ghi photo tương ứng. Mode empty trả `[]`.

### presentation.albums

Mảng có thể[]. Thứ tự mảng là thứ tự bìa/kệ; mở/đóng/đổi album vẫn giữ thứ tự
các bìa còn lại. Catalogue album là ảnh tham khảo công khai G1, **khác** gallery
riêng theo booking G9 do Tân sở hữu; không đưa quota/payment/selected flag vào đây.

| Field mỗi Album | Kiểu / giới hạn |
| --- | --- |
| id,title | ID1–64 duy nhất, title1–120. |
| serviceId,packageId | ID Service/Package liên quan, phải cùng service. |
| coverPhotoId | ID Photo thuộc service; được dùng lại làm featured photo đầu album có chủ đích. |
| spreads | Mảng0–100 Spread;[] hiện chưa có trang, không sách giả hoặc default photos. |

| Field mỗi Spread/Page | Kiểu / giới hạn |
| --- | --- |
| Spread.id | ID1–64 duy nhất trong album. |
| Spread.pages | Mảng[] hoặc đúng2 Page theo thứ tự trái/phải, trên/dưới khi mobile;[] báo thiếu nội dung lượt trang, không crash. |
| Page.id | ID1–64 duy nhất trong album. |
| Page.layout | intro, featured, pair-stacked hoặc pair-side-by-side. Enum này là bố cục được chọn từ bản PA02, không suy đoán từ3ảnh. |
| Page.title,body | String1–120,1–2000 hoặc null; intro có title, body có thểnull. Text từ API. |
| Page.photoIds | Mảng ID Photo duy nhất0–2; intro bắt buộc[], featured0–1, pair-stacked/pair-side-by-side0–2.[] hợp lệ để kiểm empty, không copy ảnh lấp chỗ. |

Thứ tự spreads/pages/photoIds quyết định thứ tự xem, caption/alt lấy từ Photo.
Normal sample có3album ×3spread ×2page, intro +1ảnh lớn ở lượt đầu, hai lượt sau
mỗi trang2ảnh;9ảnh khác nhau/album,27ảnh khác nhau toàn bộ. Không lặp ảnh giữa
các trang. Việc cùng ảnh xuất hiện ở slideshow/cover/card và một trang là tái sử
dụng metadata có chủ đích, không phải tạo thêm trang ảnh giả. Mã ID trang không
phải số trang; UI tính số1–2,3–4,5–6 từ thứ tự, không hardcode tổng6 cho mọi album.
Normal references phải resolve; trường hợp nested[]/empty làm reference không
resolve thì hiện empty/fallback có nhãn, không lấy Photo khác để thay. Khi API
lỗi: error+Retry; media file lỗi: fallback/Retry tại ảnh/video, giữ điều khiển.

### Ràng buộc tương thích và checkpoint

Không đổi ID hiện hữu graduation-premium/package-yearbook/package-portrait,
makeup/extra-costume/graduation-individual hoặc các field giá/quota. Có thêm3
field required cho Package và presentation object. P06/P07 hiện có chưa dùng
chúng; mock hiện tại chưa trả chúng. Checker/new-schema HTTP **NOT RUN** trước
lượt mock; không đổi code/seed để tránh checkpoint. File normal example dưới là
toàn response dự kiến sau mock commit, không claim đây là response đã chạy.
Tân/Nguyên không phải dùng Album public cho booking gallery, không đổi field
priceVnd/price, booking-transitions, token hay quyền Customer trong lượt này.

## Ví dụ normal — 200

Request không cần Authorization. Response dưới là seed/example draft đầy đủ,
không phải số liệu đã nhận từ một server đang chạy.

```http
GET /api/catalogue
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "studio": {
    "id": "gradstudio",
    "name": "GradStudio",
    "headline": "Giữ một thời, nhớ một đời.",
    "description": "Từ ngày nhận bằng đến những buổi gặp gỡ bạn bè. Cùng GradStudio giữ lại một phiên bản thật đẹp của bạn.",
    "heroPhotoId": "photo-graduation",
    "processSteps": [
      {
        "id": "ask",
        "title": "Gửi yêu cầu",
        "description": "Chọn dịch vụ và trao đổi với studio qua chat."
      },
      {
        "id": "agree",
        "title": "Thống nhất lịch",
        "description": "Studio kiểm tra tài nguyên và đề xuất lịch để bạn đồng ý hoặc từ chối."
      },
      {
        "id": "deposit",
        "title": "Cọc để đặt lịch",
        "description": "Chỉ giữ lịch sau khi cọc thành công và tài nguyên được kiểm tra lại."
      }
    ]
  },
  "services": [
    {
      "id": "service-graduation",
      "name": "Tốt nghiệp",
      "description": "Chụp tốt nghiệp cá nhân.",
      "shootType": "Tốt nghiệp cá nhân",
      "coverPhotoId": "photo-graduation",
      "packages": [
        {
          "id": "graduation-premium",
          "serviceId": "service-graduation",
          "name": "Tốt nghiệp Premium",
          "priceVnd": 1800000,
          "priceUnit": "booking",
          "isStartingPrice": false,
          "durationMinutes": 120,
          "photoQuota": 30,
          "includedExtraIds": [
            "makeup"
          ],
          "features": [
            "2 giờ chụp",
            "30 ảnh chỉnh",
            "Bao gồm makeup"
          ],
          "coverPhotoId": "photo-15005450",
          "eyebrow": "01 / Ngày mình trưởng thành",
          "description": "Một dấu mốc, một bộ ảnh để sau này nhìn lại vẫn thấy mình của ngày hôm ấy."
        }
      ],
      "shootTypeId": "graduation-individual"
    },
    {
      "id": "service-yearbook",
      "name": "Kỷ yếu lớp",
      "description": "Chụp kỷ yếu theo lớp.",
      "shootType": "Kỷ yếu lớp",
      "coverPhotoId": "photo-yearbook",
      "packages": [
        {
          "id": "package-yearbook",
          "serviceId": "service-yearbook",
          "name": "Kỷ yếu lớp",
          "priceVnd": 350000,
          "priceUnit": "person",
          "isStartingPrice": true,
          "durationMinutes": null,
          "photoQuota": null,
          "includedExtraIds": [],
          "features": [],
          "coverPhotoId": "photo-yearbook",
          "eyebrow": "02 / Những năm tháng bên nhau",
          "description": "Giữ những gương mặt thân quen trong cùng một khung hình."
        }
      ],
      "shootTypeId": null
    },
    {
      "id": "service-portrait",
      "name": "Chân dung/CV",
      "description": "Chụp chân dung hoặc ảnh dùng cho CV.",
      "shootType": "Chân dung/CV",
      "coverPhotoId": "photo-portrait",
      "packages": [
        {
          "id": "package-portrait",
          "serviceId": "service-portrait",
          "name": "Chân dung/CV",
          "priceVnd": 690000,
          "priceUnit": "booking",
          "isStartingPrice": true,
          "durationMinutes": null,
          "photoQuota": null,
          "includedExtraIds": [],
          "features": [],
          "coverPhotoId": "photo-20239591",
          "eyebrow": "03 / Một góc nhìn mới",
          "description": "Một bức ảnh gọn gàng để bắt đầu chương tiếp theo của bạn."
        }
      ],
      "shootTypeId": null
    }
  ],
  "extras": [
    {
      "id": "makeup",
      "name": "Makeup",
      "description": "Thống nhất thời gian makeup cùng studio.",
      "priceVnd": null,
      "pricingNote": "Báo giá khi tư vấn; đã bao gồm trong Gói Tốt nghiệp Premium."
    },
    {
      "id": "extra-costume",
      "name": "Thuê trang phục",
      "description": "Trao đổi loại trang phục cần dùng khi gửi yêu cầu.",
      "priceVnd": null,
      "pricingNote": "Chưa có giá mẫu, cần studio báo giá."
    }
  ],
  "photos": [
    {
      "id": "photo-15005450",
      "serviceId": "service-graduation",
      "src": "/shared/catalogue/pexels-15005450.webp",
      "alt": "Một người mặc áo tốt nghiệp giơ mũ, nhìn từ phía sau.",
      "caption": "Khoảnh khắc nâng mũ",
      "width": 853,
      "height": 1280,
      "author": "Prabin basnet",
      "sourceUrl": "https://www.pexels.com/photo/backview-of-a-female-graduate-in-academic-dress-holding-a-graduation-cap-15005450/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-1205651",
      "serviceId": "service-graduation",
      "src": "/shared/catalogue/pexels-1205651.webp",
      "alt": "Các tân cử nhân nhìn từ phía sau cùng tung mũ lên cao.",
      "caption": "Mũ bay ngày tốt nghiệp",
      "width": 1280,
      "height": 854,
      "author": "Emily Ranquist",
      "sourceUrl": "https://www.pexels.com/photo/photography-of-people-graduating-1205651/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-19501563",
      "serviceId": "service-graduation",
      "src": "/shared/catalogue/pexels-19501563.webp",
      "alt": "Các tân cử nhân đội mũ trong buổi lễ, nhìn từ phía sau.",
      "caption": "Cùng dự lễ tốt nghiệp",
      "width": 1280,
      "height": 852,
      "author": "Safari Consoler",
      "sourceUrl": "https://www.pexels.com/photo/back-view-of-woman-and-people-in-academic-hats-19501563/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-16479971",
      "serviceId": "service-graduation",
      "src": "/shared/catalogue/pexels-16479971.webp",
      "alt": "Một người mặc áo tốt nghiệp cầm bó hoa trước tường gạch, nhìn từ phía sau.",
      "caption": "Bó hoa ngày nhận bằng",
      "width": 900,
      "height": 1200,
      "author": "krar hb",
      "sourceUrl": "https://www.pexels.com/photo/back-view-of-graduate-in-gown-and-academic-hat-16479971/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-16132529",
      "serviceId": "service-graduation",
      "src": "/shared/catalogue/pexels-16132529.webp",
      "alt": "Một người mặc lễ phục cầm bằng bước đi, nhìn từ phía sau.",
      "caption": "Bước đi ngày nhận bằng",
      "width": 600,
      "height": 600,
      "author": "Thayná Barsan",
      "sourceUrl": "https://www.pexels.com/photo/back-view-of-a-woman-in-a-graduation-gown-16132529/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-7944064",
      "serviceId": "service-graduation",
      "src": "/shared/catalogue/pexels-7944064.webp",
      "alt": "Cận cảnh tay cầm mũ tốt nghiệp và tấm bằng buộc nơ đỏ.",
      "caption": "Tấm bằng thắt nơ đỏ",
      "width": 680,
      "height": 935,
      "author": "Pavel Danilyuk",
      "sourceUrl": "https://www.pexels.com/photo/photo-of-person-holding-graduation-cap-and-diploma-7944064/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-graduation",
      "serviceId": "service-graduation",
      "src": "/shared/catalogue/pexels-12794087.webp",
      "alt": "Mũ tốt nghiệp và bằng cuộn đặt trên nền bê tông.",
      "caption": "Mũ và bằng tốt nghiệp — ảnh tham khảo.",
      "width": 600,
      "height": 600,
      "author": "Feyza Tuğba",
      "sourceUrl": "https://www.pexels.com/photo/close-up-shot-of-square-academic-cap-and-diploma-on-concrete-surface-12794087/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-26987551",
      "serviceId": "service-graduation",
      "src": "/shared/catalogue/pexels-26987551.webp",
      "alt": "Một người nâng mũ tốt nghiệp trên lối đi có hàng cây, nhìn từ phía sau.",
      "caption": "Khoảnh khắc ngoài trời",
      "width": 600,
      "height": 600,
      "author": "Berna",
      "sourceUrl": "https://www.pexels.com/photo/a-woman-in-a-graduation-gown-and-cap-is-holding-her-graduation-hat-26987551/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-7944061",
      "serviceId": "service-graduation",
      "src": "/shared/catalogue/pexels-7944061.webp",
      "alt": "Cận cảnh tay cầm mũ đen và cuộn bằng.",
      "caption": "Cận cảnh lễ phục",
      "width": 600,
      "height": 600,
      "author": "Pavel Danilyuk",
      "sourceUrl": "https://www.pexels.com/photo/photo-of-person-holding-black-academic-hat-7944061/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-yearbook",
      "serviceId": "service-yearbook",
      "src": "/shared/catalogue/pexels-5905436.webp",
      "alt": "Sách vở trên bàn học và ba lô treo trên ghế.",
      "caption": "Bàn học và ba lô — ảnh tham khảo.",
      "width": 900,
      "height": 1200,
      "author": "Katerina Holmes",
      "sourceUrl": "https://www.pexels.com/photo/school-desk-with-stationery-and-backpacks-on-chairs-5905436/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-30520306",
      "serviceId": "service-yearbook",
      "src": "/shared/catalogue/pexels-30520306.webp",
      "alt": "Hành lang trường vắng với ánh sáng tự nhiên.",
      "caption": "Hành lang giờ tan lớp",
      "width": 1280,
      "height": 854,
      "author": "Pew Nguyen",
      "sourceUrl": "https://www.pexels.com/photo/empty-school-corridor-with-natural-light-30520306/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-35656174",
      "serviceId": "service-yearbook",
      "src": "/shared/catalogue/pexels-35656174.webp",
      "alt": "Lớp học vắng với cửa sổ lớn và những dãy bàn.",
      "caption": "Ánh sáng bên cửa sổ",
      "width": 1280,
      "height": 854,
      "author": "Yeşim Çolak",
      "sourceUrl": "https://www.pexels.com/photo/empty-classroom-with-large-windows-and-desks-35656174/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-5588404",
      "serviceId": "service-yearbook",
      "src": "/shared/catalogue/pexels-5588404.webp",
      "alt": "Góc nhìn từ trên cao của người đang viết bên bàn học.",
      "caption": "Một buổi tự học",
      "width": 600,
      "height": 600,
      "author": "Tony Schnagl",
      "sourceUrl": "https://www.pexels.com/photo/student-studying-on-a-wooden-table-5588404/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-9258380",
      "serviceId": "service-yearbook",
      "src": "/shared/catalogue/pexels-9258380.webp",
      "alt": "Những dãy bàn gỗ có sách trong lớp học vắng.",
      "caption": "Dãy bàn gỗ",
      "width": 600,
      "height": 600,
      "author": "Erik Mclean",
      "sourceUrl": "https://www.pexels.com/photo/vintage-classroom-with-rows-of-wooden-desks-and-chairs-9258380/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-5905618",
      "serviceId": "service-yearbook",
      "src": "/shared/catalogue/pexels-5905618.webp",
      "alt": "Bàn học và chiếc ghế có ba lô đặt trước bảng trắng.",
      "caption": "Góc bàn và bảng trắng",
      "width": 800,
      "height": 1100,
      "author": "Katerina Holmes",
      "sourceUrl": "https://www.pexels.com/photo/empty-desk-with-supplies-in-classroom-5905618/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-6981007",
      "serviceId": "service-yearbook",
      "src": "/shared/catalogue/pexels-6981007.webp",
      "alt": "Lớp học trống với kệ sách và các cụm bàn.",
      "caption": "Phòng học và kệ sách",
      "width": 600,
      "height": 600,
      "author": "Mikhail Nilov",
      "sourceUrl": "https://www.pexels.com/photo/an-empty-classroom-6981007/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-36650153",
      "serviceId": "service-yearbook",
      "src": "/shared/catalogue/pexels-36650153.webp",
      "alt": "Các dãy bàn gỗ hướng về bảng xanh trong lớp học trống.",
      "caption": "Bảng xanh cuối lớp",
      "width": 679,
      "height": 934,
      "author": "Valentin Ivantsov",
      "sourceUrl": "https://www.pexels.com/photo/empty-classroom-with-wooden-desks-and-chalkboard-36650153/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-6207367",
      "serviceId": "service-yearbook",
      "src": "/shared/catalogue/pexels-6207367.webp",
      "alt": "Giấy và bút trên bàn học bằng gỗ.",
      "caption": "Trang vở trên bàn",
      "width": 674,
      "height": 927,
      "author": "Skylar Kang",
      "sourceUrl": "https://www.pexels.com/photo/papers-with-pen-on-table-in-classroom-6207367/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-20239591",
      "serviceId": "service-portrait",
      "src": "/shared/catalogue/pexels-20239591.webp",
      "alt": "Cận cảnh tay chỉnh cà vạt trên áo sơ mi trắng.",
      "caption": "Chỉnh cà vạt trước khi chụp",
      "width": 900,
      "height": 1200,
      "author": "alirezamani wedding team",
      "sourceUrl": "https://www.pexels.com/photo/close-up-of-a-man-fixing-his-tie-20239591/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-portrait",
      "serviceId": "service-portrait",
      "src": "/shared/catalogue/pexels-16495457.webp",
      "alt": "Studio trống với các chân đèn và ánh sáng vàng.",
      "caption": "Ánh vàng trong studio — ảnh tham khảo.",
      "width": 854,
      "height": 1280,
      "author": "Margarita",
      "sourceUrl": "https://www.pexels.com/photo/an-empty-photography-studio-16495457/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-33365000",
      "serviceId": "service-portrait",
      "src": "/shared/catalogue/pexels-33365000.webp",
      "alt": "Ghế và đèn chụp ảnh trong studio trống.",
      "caption": "Chuẩn bị ánh sáng",
      "width": 854,
      "height": 1280,
      "author": "Darcy Lis | Photography & travels",
      "sourceUrl": "https://www.pexels.com/photo/professional-photography-studio-setup-with-equipment-33365000/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-20479949",
      "serviceId": "service-portrait",
      "src": "/shared/catalogue/pexels-20479949.webp",
      "alt": "Cận cảnh tay chỉnh cà vạt và hoa cài trên vest màu be.",
      "caption": "Chi tiết vest màu be",
      "width": 800,
      "height": 1100,
      "author": "Alexander Mass",
      "sourceUrl": "https://www.pexels.com/photo/close-up-of-groom-in-suit-20479949/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-26800055",
      "serviceId": "service-portrait",
      "src": "/shared/catalogue/pexels-26800055.webp",
      "alt": "Một ống kính máy ảnh đặt trên mặt bàn gỗ.",
      "caption": "Ống kính trên bàn",
      "width": 600,
      "height": 600,
      "author": "Eduardo Gorghetto",
      "sourceUrl": "https://www.pexels.com/photo/camera-lens-on-table-26800055/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-18981183",
      "serviceId": "service-portrait",
      "src": "/shared/catalogue/pexels-18981183.webp",
      "alt": "Máy ảnh cổ trên bàn gỗ với đèn chân máy phía sau.",
      "caption": "Máy ảnh dưới đèn vàng",
      "width": 800,
      "height": 1100,
      "author": "Olena Bohovyk",
      "sourceUrl": "https://www.pexels.com/photo/vintage-camera-on-table-18981183/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-10942081",
      "serviceId": "service-portrait",
      "src": "/shared/catalogue/pexels-10942081.webp",
      "alt": "Máy ảnh phim và hộp phim đặt trên bàn gỗ.",
      "caption": "Máy ảnh và cuộn phim",
      "width": 600,
      "height": 600,
      "author": "Son Pham",
      "sourceUrl": "https://www.pexels.com/photo/close-up-shot-of-a-camera-placed-on-a-wooden-table-10942081/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-4771446",
      "serviceId": "service-portrait",
      "src": "/shared/catalogue/pexels-4771446.webp",
      "alt": "Các ống kính đặt trên bàn gỗ có nắng chiếu.",
      "caption": "Bộ ống kính",
      "width": 600,
      "height": 600,
      "author": "Dương Nhân",
      "sourceUrl": "https://www.pexels.com/photo/camera-lenses-on-table-4771446/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    {
      "id": "photo-30359448",
      "serviceId": "service-portrait",
      "src": "/shared/catalogue/pexels-30359448.webp",
      "alt": "Máy ảnh phim và phụ kiện trên bàn gỗ.",
      "caption": "Dụng cụ chụp ảnh",
      "width": 600,
      "height": 600,
      "author": "Sema Nur",
      "sourceUrl": "https://www.pexels.com/photo/vintage-camera-and-accessories-on-wooden-table-30359448/",
      "licenseName": "Pexels License",
      "licenseUrl": "https://www.pexels.com/license/"
    }
  ],
  "reviews": [
    {
      "id": "review-demo-01",
      "packageId": "graduation-premium",
      "authorName": "Khách mẫu 01",
      "rating": 5,
      "text": "Đây là nội dung đánh giá mẫu dùng để kiểm thử giao diện.",
      "isDemo": true
    }
  ],
  "shootTypes": [
    {
      "id": "graduation-individual",
      "name": "Tốt nghiệp cá nhân"
    }
  ],
  "presentation": {
    "styleFrames": [
      {"photoId": "photo-16479971", "title": "Ngày nhận bằng"},
      {"photoId": "photo-19501563", "title": "Cùng nhau lớn lên"},
      {"photoId": "photo-9258380", "title": "Những ngày bên nhau"}
    ],
    "heroVideo": {
      "id": "hero-film-journal",
      "src": "/shared/catalogue/video/gradstudio-video-nen.mp4",
      "mimeType": "video/mp4",
      "width": 1280,
      "height": 720,
      "durationSeconds": 10,
      "posterSrc": "/shared/catalogue/video/gradstudio-video-nen-poster.jpg",
      "posterAlt": "Bố cục Polaroid hai mép, vùng giấy sáng ở giữa cho tiêu đề studio.",
      "posterWidth": 1280,
      "posterHeight": 720,
      "sourcePhotoIds": [
        "photo-1205651",
        "photo-15005450",
        "photo-portrait",
        "photo-5588404",
        "photo-20239591",
        "photo-9258380",
        "photo-yearbook"
      ],
      "creator": null,
      "provenanceUrl": "https://github.com/TLXT/gradstudio/blob/2fdd9f63d97dffef3c7d9d1b58b08afbc2d1a993/PROTOTYPE.md#nguồn-ảnh-và-video",
      "licenseName": "Pexels License — ảnh thành phần",
      "licenseUrl": "https://www.pexels.com/license/"
    },
    "slides": [
      {
        "id": "style-graduation",
        "title": "Tốt nghiệp",
        "serviceId": "service-graduation",
        "packageId": "graduation-premium",
        "albumId": "gallery-graduation",
        "mainPhotoId": "photo-16479971",
        "companionPhotoId": "photo-16132529",
        "note": {
          "title": "Tốt nghiệp",
          "body": "Thử áo tốt nghiệp và bó hoa. Chụp chân dung riêng trước, rồi chụp cùng bạn bè ở sân trường."
        }
      },
      {
        "id": "style-class",
        "title": "Kỷ yếu lớp",
        "serviceId": "service-yearbook",
        "packageId": "package-yearbook",
        "albumId": "gallery-class",
        "mainPhotoId": "photo-yearbook",
        "companionPhotoId": "photo-5588404",
        "note": {
          "title": "Kỷ yếu lớp",
          "body": "Chụp cả lớp trước, rồi chia nhóm nhỏ. Cầu thang, hành lang và sân trường là những góc dễ tạo dáng."
        }
      },
      {
        "id": "style-portrait",
        "title": "Chân dung",
        "serviceId": "service-portrait",
        "packageId": "package-portrait",
        "albumId": "gallery-portrait",
        "mainPhotoId": "photo-20239591",
        "companionPhotoId": "photo-20479949",
        "note": {
          "title": "Chân dung",
          "body": "Chọn vest cho ảnh CV hoặc áo dài cho ảnh lưu niệm. Nền gọn và ánh sáng dịu giúp gương mặt nổi bật."
        }
      }
    ],
    "albums": [
      {
        "id": "gallery-graduation",
        "title": "Tốt nghiệp",
        "serviceId": "service-graduation",
        "packageId": "graduation-premium",
        "coverPhotoId": "photo-15005450",
        "spreads": [
          {
            "id": "graduation-spread-1",
            "pages": [
              {
                "id": "graduation-page-1",
                "layout": "intro",
                "title": "Tốt nghiệp",
                "body": "9 ảnh tham khảo",
                "photoIds": []
              },
              {
                "id": "graduation-page-2",
                "layout": "featured",
                "title": null,
                "body": null,
                "photoIds": [
                  "photo-15005450"
                ]
              }
            ]
          },
          {
            "id": "graduation-spread-2",
            "pages": [
              {
                "id": "graduation-page-3",
                "layout": "pair-stacked",
                "title": null,
                "body": null,
                "photoIds": [
                  "photo-1205651",
                  "photo-19501563"
                ]
              },
              {
                "id": "graduation-page-4",
                "layout": "pair-side-by-side",
                "title": null,
                "body": null,
                "photoIds": [
                  "photo-16479971",
                  "photo-16132529"
                ]
              }
            ]
          },
          {
            "id": "graduation-spread-3",
            "pages": [
              {
                "id": "graduation-page-5",
                "layout": "pair-side-by-side",
                "title": null,
                "body": null,
                "photoIds": [
                  "photo-7944064",
                  "photo-graduation"
                ]
              },
              {
                "id": "graduation-page-6",
                "layout": "pair-side-by-side",
                "title": null,
                "body": null,
                "photoIds": [
                  "photo-26987551",
                  "photo-7944061"
                ]
              }
            ]
          }
        ]
      },
      {
        "id": "gallery-class",
        "title": "Kỷ yếu lớp",
        "serviceId": "service-yearbook",
        "packageId": "package-yearbook",
        "coverPhotoId": "photo-yearbook",
        "spreads": [
          {
            "id": "class-spread-1",
            "pages": [
              {
                "id": "class-page-1",
                "layout": "intro",
                "title": "Kỷ yếu lớp",
                "body": "9 ảnh tham khảo",
                "photoIds": []
              },
              {
                "id": "class-page-2",
                "layout": "featured",
                "title": null,
                "body": null,
                "photoIds": [
                  "photo-yearbook"
                ]
              }
            ]
          },
          {
            "id": "class-spread-2",
            "pages": [
              {
                "id": "class-page-3",
                "layout": "pair-stacked",
                "title": null,
                "body": null,
                "photoIds": [
                  "photo-30520306",
                  "photo-35656174"
                ]
              },
              {
                "id": "class-page-4",
                "layout": "pair-side-by-side",
                "title": null,
                "body": null,
                "photoIds": [
                  "photo-5588404",
                  "photo-9258380"
                ]
              }
            ]
          },
          {
            "id": "class-spread-3",
            "pages": [
              {
                "id": "class-page-5",
                "layout": "pair-side-by-side",
                "title": null,
                "body": null,
                "photoIds": [
                  "photo-5905618",
                  "photo-6981007"
                ]
              },
              {
                "id": "class-page-6",
                "layout": "pair-side-by-side",
                "title": null,
                "body": null,
                "photoIds": [
                  "photo-36650153",
                  "photo-6207367"
                ]
              }
            ]
          }
        ]
      },
      {
        "id": "gallery-portrait",
        "title": "Chân dung",
        "serviceId": "service-portrait",
        "packageId": "package-portrait",
        "coverPhotoId": "photo-20239591",
        "spreads": [
          {
            "id": "portrait-spread-1",
            "pages": [
              {
                "id": "portrait-page-1",
                "layout": "intro",
                "title": "Chân dung",
                "body": "9 ảnh tham khảo",
                "photoIds": []
              },
              {
                "id": "portrait-page-2",
                "layout": "featured",
                "title": null,
                "body": null,
                "photoIds": [
                  "photo-20239591"
                ]
              }
            ]
          },
          {
            "id": "portrait-spread-2",
            "pages": [
              {
                "id": "portrait-page-3",
                "layout": "pair-side-by-side",
                "title": null,
                "body": null,
                "photoIds": [
                  "photo-portrait",
                  "photo-33365000"
                ]
              },
              {
                "id": "portrait-page-4",
                "layout": "pair-side-by-side",
                "title": null,
                "body": null,
                "photoIds": [
                  "photo-20479949",
                  "photo-26800055"
                ]
              }
            ]
          },
          {
            "id": "portrait-spread-3",
            "pages": [
              {
                "id": "portrait-page-5",
                "layout": "pair-side-by-side",
                "title": null,
                "body": null,
                "photoIds": [
                  "photo-18981183",
                  "photo-10942081"
                ]
              },
              {
                "id": "portrait-page-6",
                "layout": "pair-side-by-side",
                "title": null,
                "body": null,
                "photoIds": [
                  "photo-4771446",
                  "photo-30359448"
                ]
              }
            ]
          }
        ]
      }
    ]
  }
}
```

## Ví dụ query không hỗ trợ — 400

```http
GET /api/catalogue?q=tot-nghiep
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu không hợp lệ.",
    "fieldErrors": {
      "query.q": "Tham số q không được hỗ trợ."
    }
  }
}
```

## Lỗi và trường hợp không áp dụng

| HTTP | Hành vi |
| --- | --- |
| 400 / VALIDATION_ERROR | Query/body không hỗ trợ theo quy ước, fieldErrors có key query.<tên> hoặc body. |
| 500 / INTERNAL_ERROR | Envelope chung, message `Không thể xử lý yêu cầu. Vui lòng thử lại.`, fieldErrors `{}`. |
| 500 / MOCK_ERROR | Error mode, message `Server giả đang ở chế độ lỗi.`, fieldErrors `{}`; UI có Retry. |

401/403 không áp dụng cho catalogue công khai; 404 không dùng cho list rỗng;
409 không áp dụng vì chỉ đọc. Sai path 404/sai method 405 theo README, Allow: GET.
Không báo catalogue đã tải khi request lỗi, không thay API rỗng bằng seed JSX.

## Loading, error và empty khi triển khai

Slow giữ success shape, UI phải loading. Error trả error envelope rồi Retry;
restart normal và Retry tải lại, không reload trang. Empty trả `studio` object,
nhưng `studio.processSteps`, `services`, `shootTypes`, `extras`, `photos`, `reviews` là `[]`.
Nếu một nested packages/features/includedExtraIds rỗng ở response hợp lệ thì
UI cũng xử lý tại khối tương ứng. heroPhotoId/covers có thể không resolve trong
empty mode: không crash hoặc tự hardcode ảnh dự phòng. Empty array không lỗi quyền.
Cả presentation.slides,albums,styleFrames,heroVideo.sourcePhotoIds và mọi nested spreads/pages/photoIds
đều[] khi modeempty; presentation và heroVideo object nếu có vẫn giữ object, heroVideo=null vẫnnull.
Không xóa seed/state để tạo empty. Lỗi không bị biến thành catalogue rỗng.

API không cam kết catalogue giá là booking quote; Customer accept proposal không
giữ lịch. G1 dùng process text từ API để không hứa giữ slot sớm.
HTTP/4 modes cho schema presentation mới, animation/focus sau sửa và W3C: **NOT RUN**.
Chỉ khảo sát baseline client/mock cũ đã có; không nhận được nghiệm thu UI mới.

## Cần Nguyên/Tân xác nhận

Service/package/extra IDs và shootType; cách proposal/booking tham chiếu/snapshot;
Premium đã gồm makeup; nullable duration/limit/giá ở gói khởi điểm; schema ảnh
để kế thừa album; review seed isDemo. Tân không tự đọc giá hardcode hoặc nhân
giá theo người khi chưa có contract booking. Owner assets phải kiểm nguồn/quyền
và target paths trước dùng, không dùng đường dẫn dự kiến làm evidence đã bundle.

<a id="p03-shared-catalogue"></a>

## Mapping P03 với chat/booking/gallery — draft cần review

Đọc PR `ad1405a4a3bd8a994aa6198415a6468e9e88a2da` và [bình luận cụ thể](https://github.com/TLXT/gradstudio/discussions/29#discussioncomment-20057601), Vinh sửa draft của mình:

| P02 | Draft P03 | Căn cứ và tác động |
| --- | --- | --- |
| package-graduation-premium | graduation-premium; name Tốt nghiệp Premium | [mock/data/conversations.json:5](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/data/conversations.json#L5), [mock/data/bookings.json:7](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/data/bookings.json#L7), [checks/pa3/nguyen/m02-test-fixture.mjs:30](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/checks/pa3/nguyen/m02-test-fixture.mjs#L30). Booking.package.id và catalogue cùng ID. |
| extra-makeup | makeup | [checks/pa3/nguyen/m02-test-fixture.mjs:32](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/checks/pa3/nguyen/m02-test-fixture.mjs#L32) và G3 example [docs/api/03-chat.md:488](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/03-chat.md#L488-L505). |
| Chỉ shootType nhãn | thêm shootTypes và Service.shootTypeId | Handler [mock/handlers/chat.mjs:42](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/chat.mjs#L42-L55) dùng shootTypeId; fixture có graduation-individual. Kỷ yếu/Chân dung chưa có ID được đối chiếu nên null, không tự đặt ID chung. |
| packages[].editedPhotoLimit | packages[].photoQuota | Tên theo hướng bình luận, cùng ý nghĩa tối đa ảnh chỉnh; Premium 30 từ rubric/P02. M02 chưa đọc field quota, không nói code đã hỗ trợ G9. |

Các IDs service/ảnh/gói khởi điểm/extra-costume khác vẫn là đề xuất M01 P02,
chưa nhận xác nhận gói khác. Không đổi quota thành field trên booking của Nguyên.

### Một catalogue chuẩn hóa cho core, API project ra danh mục G1

M02 đọc state.catalogue.packages, shootTypes, extras; handler không đọc
services[].packages và lấy giá ở package.price, xem
[mock/handlers/chat.mjs:37](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/chat.mjs#L37-L55) và [mock/lib/booking-transitions.mjs:29](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/lib/booking-transitions.mjs#L29-L42).
Đề xuất tổ chức **một nguồn catalogue chuẩn hóa**, API `/catalogue` project các
package theo serviceId để giữ response G1 lồng nhau; không lưu thêm bản packages
riêng cho từng gói hoặc import JSON thẳng vào component.

Core/seed sau baseline cần chốt mapping, chưa triển khai P03:

- state.catalogue.packages có cùng id/name/serviceId/photoQuota và metadata gói
  trong response API. `priceVnd` là số để hiển thị; `price` phục vụ M02 chỉ nhận
  số tiền chốt theo booking. Premium price = priceVnd = 1800000.
- Với giá khởi điểm/giá theo người/chưa báo giá: đề xuất price nội bộ là null,
  không lấy 350000/người hoặc giá “Từ” làm tổng booking. M02 đã chặn price không
  là safe integer nhưng quy tắc báo giá và UI cần Nguyên xác nhận, chưa tự sửa owner.
- state.catalogue.shootTypes và extras cùng ID với response. `loadPackages`
  tương lai trả danh sách id/name từ cùng nguồn; không tạo catalogue fixture mới
  thay dữ liệu thật. Thống nhất adapter/mapping trước khi viết mock/consumer.

### Quota và phần cần Tân/Nguyên xác nhận

Gallery dự kiến lấy photoQuota bằng booking.package.id → catalogue package,
giữ 30 ảnh ở Premium; quota null không mở chọn ảnh vô hạn. Booking hiện chỉ giữ
package.id/name, không có photoQuota; API catalogue có dữ liệu chứ chưa enforce G9.
Nguyên/Tân cần xác nhận dùng quota catalogue hiện tại hay snapshot khi tạo booking,
field/giới hạn selection, cho lưu [] nhưng không mở trả 70% khi chưa có ảnh hợp lệ.
Chưa có code/contract M03 để xác minh shoot-complete, balance hoặc edit/receive.
Đây là dependency chờ owner, không tự thêm endpoints hoặc sửa booking schema.

G3 consumer dùng contract Nguyên: mở hội thoại có packageId tùy chọn và
message.type text/booking_request; form gửi message.request.shootTypeId,
preferredDate (YYYY-MM-DD), preferredTime (HH:mm), extraIds duy nhất (có thể []).
Đọc JSON từ API để lấy IDs; không dùng nhãn hoặc ID cũ P02. Existing messages
endpoint chỉ nhận text; có gửi booking_request tiếp vào hội thoại cũ không là
điểm Vinh cần hỏi Nguyên, không tự mở payload mới.

## Changes

| Ngày Việt Nam | Người | Nội dung và lý do |
| --- | --- | --- |
| 02/12/2026 | Vinh — M01/P02 | Tạo draft catalogue public, schema/normal + 400 examples, metadata local và nguồn dữ liệu; đánh dấu giá/thông số chưa biết, review demo và IDs chờ xác nhận. Chưa mock/consumer/HTTP checks. |
| 02/12/2026 | Vinh — M01/P03 | Đối chiếu ad1405a4a3bd8a994aa6198415a6468e9e88a2da: graduation-premium/makeup/graduation-individual, thêm shootTypeId, chuẩn bị mapping catalogue chuẩn hóa (priceVnd API ↔ price M02). Đổi editedPhotoLimit thành photoQuota theo https://github.com/TLXT/gradstudio/discussions/29#discussioncomment-20057601, giữ Premium 30; chưa xác nhận M03/snapshot quota. Chỉ sửa draft M01, chưa mock/consumer. |
| 02/12/2026 | Vinh — M01/P04 | Triển khai normalized catalogue projection theo contract mốc 091f4a131e5c0ecb0a31db51659adb8c327fd0d6; chỉ ghi dấu vết mock/checks, không đổi endpoint/schema/example. Dùng mốc tạm theo ủy quyền tự quyết trước, chưa ghi nhận đồng đội duyệt; M02/M03 chưa checkout. Xem checks/pa3/vinh/p04-report.md và handoff P04. |
| 02/12/2026 | Vinh — M01/INDEX-PA02-C1 | Theo yêu cầu trực tiếp giữ toàn bộ index PA02: thêm presentation.heroVideo/slides/albums/spreads/pages và Package.coverPhotoId/eyebrow/description; normal example27ảnh,3album,3cặp ảnh,video/poster nguồn local. Giữ IDs/gía/quota/auth/error; không mock/consumer. Nguồn index/css/js/PROTOTYPE@2fdd9f63d97dffef3c7d9d1b58b08afbc2d1a993, bản render360/768/1280 trong docs/design/services-pa03.md; chờ Vinh commit trước giai đoạn mock. |
| 02/12/2026 | Vinh — M01/INDEX-PA02-M2 | Triển khai seed/projection catalogue presentation đúng contract đã commit61b508617b5d5102b662293050bfb77acaad2657;27ảnh tổng(24thêm),video/slides/albums. Chỉ dấu vết mock, không đổi endpoint/schema/example/IDs/gía/quota. HTTP7ca+unitnested1ca,checker9auth/2catalogue đạt; core/auth/users/modes giữ nguyên, frontend/peer NOT RUN. Xem checks/pa3/vinh/index-pa02-mock/report.md và handoff M2. |

- 02/12/2026 · Lượt sửa sau audit PA3. Thêm danh sách styleFrames lấy ba ảnh tham khảo từ catalogue và có trạng thái empty.
