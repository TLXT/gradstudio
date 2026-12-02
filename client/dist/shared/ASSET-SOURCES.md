# Tài nguyên dùng trong P05

Kế thừa file thật của PA02; không tải ảnh/font từ URL khi chạy app.
Font được Vite bundle từ src/assets/fonts/shared; license được giữ ở đây
và trong source. Ảnh có metadata/alt/caption từ GET /api/catalogue.

| File | Nguồn / giấy phép |
| --- | --- |
| catalogue/pexels-12794087.webp | Feyza Tuğba, https://www.pexels.com/photo/close-up-shot-of-square-academic-cap-and-diploma-on-concrete-surface-12794087/ — Pexels License https://www.pexels.com/license/; 600×600. Bản gốc trong assets/images. |
| Merriweather-Variable.ttf | https://github.com/google/fonts/tree/main/ofl/merriweather — SIL OFL, xem fonts/Merriweather-OFL.txt. |
| BeVietnamPro-Regular.ttf, BeVietnamPro-SemiBold.ttf | https://github.com/google/fonts/tree/main/ofl/bevietnampro — SIL OFL, xem fonts/BeVietnamPro-OFL.txt. |

Chỉ ảnh hero đang dùng được copy vào public/shared/catalogue trong P05.
Các ảnh khác của catalogue chưa render/bundle; cần bổ sung ở bước G1 đầy đủ.
