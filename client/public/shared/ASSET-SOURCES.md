# Tài nguyên dùng trong P05–P06

Kế thừa file thật của PA02; không tải ảnh/font từ URL khi chạy app.
Font được Vite bundle từ src/assets/fonts/shared; license được giữ ở đây
và trong source. Ảnh có metadata/alt/caption từ GET /api/catalogue.

| File | Nguồn / giấy phép |
| --- | --- |
| catalogue/pexels-12794087.webp | Feyza Tuğba, https://www.pexels.com/photo/close-up-shot-of-square-academic-cap-and-diploma-on-concrete-surface-12794087/ — Pexels License https://www.pexels.com/license/; 600×600. Bản gốc trong assets/images. |
| catalogue/pexels-5905436.webp | Katerina Holmes, https://www.pexels.com/photo/school-desk-with-stationery-and-backpacks-on-chairs-5905436/ — Pexels License; bản local PA02 900×1200. |
| catalogue/pexels-16495457.webp | Margarita, https://www.pexels.com/photo/an-empty-photography-studio-16495457/ — Pexels License; bản local PA02 854×1280. |
| Merriweather-Variable.ttf | https://github.com/google/fonts/tree/main/ofl/merriweather — SIL OFL, xem fonts/Merriweather-OFL.txt. |
| BeVietnamPro-Regular.ttf, BeVietnamPro-SemiBold.ttf | https://github.com/google/fonts/tree/main/ofl/bevietnampro — SIL OFL, xem fonts/BeVietnamPro-OFL.txt. |

P05 copy ảnh hero; P06 copy nguyên byte hai ảnh vật thể/bối cảnh còn lại từ
assets/images để render đủ metadata API. Không dùng ảnh người chưa rõ quyền.
Ngày 02/12/2026 đã đọc cả ba trang nguồn và Pexels License: cho sử dụng/chỉnh sửa
miễn phí, không ám chỉ tác giả/người trong ảnh chứng thực sản phẩm hoặc bán lại
ảnh nguyên bản. App chỉ ghi ảnh tham khảo, không tự nhận đây là ảnh studio chụp.
Credit/link chỉ là liên kết tham khảo, không fetch/hotlink lúc chạy ứng dụng.


## INDEX-PA02-F3 — album/slideshow/video PA02

Copy nguyên byte từ assets/images và assets/videos; nguồn/giấy phép theo PROTOTYPE và contract61b5086. Chỉ ảnh tham khảo, không nhận ảnh studio chụp/chứng thực. Không xác minh model release riêng.

| File | Tác giả | Nguồn / giấy phép |
| --- | --- | --- |
| catalogue/pexels-15005450.webp | Prabin basnet | [Nguồn](https://www.pexels.com/photo/backview-of-a-female-graduate-in-academic-dress-holding-a-graduation-cap-15005450/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-1205651.webp | Emily Ranquist | [Nguồn](https://www.pexels.com/photo/photography-of-people-graduating-1205651/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-19501563.webp | Safari Consoler | [Nguồn](https://www.pexels.com/photo/back-view-of-woman-and-people-in-academic-hats-19501563/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-16479971.webp | krar hb | [Nguồn](https://www.pexels.com/photo/back-view-of-graduate-in-gown-and-academic-hat-16479971/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-16132529.webp | Thayná Barsan | [Nguồn](https://www.pexels.com/photo/back-view-of-a-woman-in-a-graduation-gown-16132529/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-7944064.webp | Pavel Danilyuk | [Nguồn](https://www.pexels.com/photo/photo-of-person-holding-graduation-cap-and-diploma-7944064/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-12794087.webp | Feyza Tuğba | [Nguồn](https://www.pexels.com/photo/close-up-shot-of-square-academic-cap-and-diploma-on-concrete-surface-12794087/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-26987551.webp | Berna | [Nguồn](https://www.pexels.com/photo/a-woman-in-a-graduation-gown-and-cap-is-holding-her-graduation-hat-26987551/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-7944061.webp | Pavel Danilyuk | [Nguồn](https://www.pexels.com/photo/photo-of-person-holding-black-academic-hat-7944061/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-5905436.webp | Katerina Holmes | [Nguồn](https://www.pexels.com/photo/school-desk-with-stationery-and-backpacks-on-chairs-5905436/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-30520306.webp | Pew Nguyen | [Nguồn](https://www.pexels.com/photo/empty-school-corridor-with-natural-light-30520306/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-35656174.webp | Yeşim Çolak | [Nguồn](https://www.pexels.com/photo/empty-classroom-with-large-windows-and-desks-35656174/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-5588404.webp | Tony Schnagl | [Nguồn](https://www.pexels.com/photo/student-studying-on-a-wooden-table-5588404/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-9258380.webp | Erik Mclean | [Nguồn](https://www.pexels.com/photo/vintage-classroom-with-rows-of-wooden-desks-and-chairs-9258380/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-5905618.webp | Katerina Holmes | [Nguồn](https://www.pexels.com/photo/empty-desk-with-supplies-in-classroom-5905618/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-6981007.webp | Mikhail Nilov | [Nguồn](https://www.pexels.com/photo/an-empty-classroom-6981007/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-36650153.webp | Valentin Ivantsov | [Nguồn](https://www.pexels.com/photo/empty-classroom-with-wooden-desks-and-chalkboard-36650153/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-6207367.webp | Skylar Kang | [Nguồn](https://www.pexels.com/photo/papers-with-pen-on-table-in-classroom-6207367/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-20239591.webp | alirezamani wedding team | [Nguồn](https://www.pexels.com/photo/close-up-of-a-man-fixing-his-tie-20239591/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-16495457.webp | Margarita | [Nguồn](https://www.pexels.com/photo/an-empty-photography-studio-16495457/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-33365000.webp | Darcy Lis &#124; Photography & travels | [Nguồn](https://www.pexels.com/photo/professional-photography-studio-setup-with-equipment-33365000/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-20479949.webp | Alexander Mass | [Nguồn](https://www.pexels.com/photo/close-up-of-groom-in-suit-20479949/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-26800055.webp | Eduardo Gorghetto | [Nguồn](https://www.pexels.com/photo/camera-lens-on-table-26800055/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-18981183.webp | Olena Bohovyk | [Nguồn](https://www.pexels.com/photo/vintage-camera-on-table-18981183/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-10942081.webp | Son Pham | [Nguồn](https://www.pexels.com/photo/close-up-shot-of-a-camera-placed-on-a-wooden-table-10942081/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-4771446.webp | Dương Nhân | [Nguồn](https://www.pexels.com/photo/camera-lenses-on-table-4771446/) · [Pexels License](https://www.pexels.com/license/) |
| catalogue/pexels-30359448.webp | Sema Nur | [Nguồn](https://www.pexels.com/photo/vintage-camera-and-accessories-on-wooden-table-30359448/) · [Pexels License](https://www.pexels.com/license/) |

Video/poster trong catalogue/video là montage7ảnh nêu trong PROTOTYPE.md; creator chưa ghi tên, giữnull theoAPI. SourcePhotoIds/credit/video dimensions từAPI. Giấy phépPexels áp dụngảnh thànhphần; không nhận MP4 riêng doPexels cấp. Fonts/OFL giữ nguyên.
