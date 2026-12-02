# Catalogue công khai — M01 / P03 (draft sau đối chiếu)

Owner: Vinh — 24120157. Ngày 02/12/2026. **Draft chờ review; chưa baseline.**
Theo [quy ước chung](README.md). Chưa có mock/client/asset đích PA03.
Đề xuất một endpoint aggregate cho G1 để visitor đọc toàn bộ catalogue; không
thêm endpoint riêng cho reviews/ảnh/extras khi chưa có nhu cầu được chốt.

<a id="catalogue"></a>

## GET /api/catalogue

- Roles: public, không cần sign-in. Nếu client có gửi Bearer cũng không chặn
  catalogue vì token thiếu/sai; danh mục không chứa dữ liệu tài khoản/hội thoại.
- Path params/query/body: không. Không có filter/pagination P02; query lạ 400
  tại key `query.<tên>`, body GET không rỗng 400 tại `body`.
- Success 200: object chứa đúng `studio`, `services`, `shootTypes`, `extras`, `photos`, `reviews`.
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

File nguồn đã tồn tại trong repo. P02 chỉ ghi target path dự kiến để P05/P06 copy
asset được duyệt vào `client/public/shared/catalogue/`; **chưa có file target/build**.
Metadata credit dựa bảng nguồn `PROTOTYPE.md`, chưa kiểm lại giấy phép trên web
trong P02. Chọn ba ảnh vật thể/bối cảnh, không dựa ảnh người chưa rõ quyền.

| ID | File nguồn PA02 thực tế | src đích PA03 dự kiến |
| --- | --- | --- |
| photo-graduation | `assets/images/pexels-12794087.webp` | `/shared/catalogue/pexels-12794087.webp` |
| photo-yearbook | `assets/images/pexels-5905436.webp` | `/shared/catalogue/pexels-5905436.webp` |
| photo-portrait | `assets/images/pexels-16495457.webp` | `/shared/catalogue/pexels-16495457.webp` |

Font kế thừa theo DESIGN, file/license nằm local/bundled khi triển khai; không
cần endpoint font. Tên gói/giá/extras/ảnh/alt/caption/reviews lấy từ API, không
nhập JSON seed thẳng vào component. Bổ sung album/slideshow/video metadata nếu
giao diện kế thừa cần thêm dữ liệu thì owner mở Changes trước mock/consumer;
consumer không tự hardcode nội dung ảnh hoặc tự sửa contract cho chạy.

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
    "description": "Dịch vụ chụp tốt nghiệp, kỷ yếu lớp và chân dung/CV.",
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
          ]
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
          "features": []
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
          "features": []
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
  ]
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

API không cam kết catalogue giá là booking quote; Customer accept proposal không
giữ lịch. G1 dùng process text từ API để không hứa giữ slot sớm.
HTTP/4 modes/rendered HTML/browser checks: **NOT RUN**, chưa có mock/client.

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
