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
