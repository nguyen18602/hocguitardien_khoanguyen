# Học guitar điện mỗi ngày

Web tự học guitar điện bằng tiếng Việt, chạy hoàn toàn trong trình duyệt.

Mở web: https://nguyen18602.github.io/hocguitardien_khoanguyen/

- 65 bài nhạc lý: nền tảng, hòa âm, ngũ cung, guitar điện, sáng tác, hát
- Cần đàn tương tác, từ điển hợp âm, trò tìm nốt và nghe quãng
- 34 bài tập và 11 bản nhạc công cộng có khuông nhạc kèm tab
- Chấm cao độ và nhịp qua micro hoặc file ghi âm
- 79 vòng hợp âm K-pop, US-UK, V-pop, kèm đường dẫn tới sheet công khai
- Phòng sáng tác: ghép hợp âm, nghe thử, ghi lời
- Luyện hát: đo quãng giọng, tập cao độ, chọn tông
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
| `theory2.js` | Nhạc lý nâng cao |
| `tools.js` | Dữ liệu phòng sáng tác và luyện hát |
| `app.js` | Điều hướng, trình luyện tập, báo cáo lỗi |

Tiến độ lưu trong trình duyệt (localStorage), không đồng bộ giữa các máy.
