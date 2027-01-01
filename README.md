# Học guitar điện mỗi ngày

Web tự học guitar điện bằng tiếng Việt, chạy hoàn toàn trong trình duyệt.

Mở web: https://nguyen18602.github.io/hocguitardien_khoanguyen/

- 29 bài nhạc lý từ cơ bản đến nâng cao
- Cần đàn tương tác, từ điển hợp âm, trò tìm nốt và nghe quãng
- 17 bài tập và 11 bản nhạc công cộng có khuông nhạc kèm tab
- Chấm cao độ và nhịp qua micro hoặc file ghi âm
- 26 vòng hợp âm K-pop, US-UK, V-pop, kèm đường dẫn tới sheet công khai
- Lên dây: chuẩn, Drop D, hạ nửa cung, DADGAD

## Chạy trên máy

```
python3 -m http.server 8000
```

Mở http://localhost:8000. Micro chỉ hoạt động trên `https` hoặc `localhost`, nên đừng mở thẳng file `index.html`.

## Cấu trúc

| File | Nội dung |
| --- | --- |
| `index.html` | Khung trang và giao diện |
| `audio.js` | Tổng hợp tiếng đàn, nhận cao độ, chấm điểm |
| `theory.js` | Nội dung các bài nhạc lý |
| `songs.js` | Bài tập, bài hát, hợp âm, bộ đọc tab dán vào |
| `app.js` | Điều hướng, trình luyện tập, báo cáo lỗi |

Tiến độ lưu trong trình duyệt (localStorage), không đồng bộ giữa các máy.
