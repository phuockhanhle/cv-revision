# CV Revision

App trắc nghiệm ôn kiến thức phỏng vấn Machine Learning Engineer, theo các kỹ năng trong CV.

Dùng tại: https://phuockhanhle.github.io/cv-revision/

- Ôn theo 16 chủ đề, từ cơ bản tới sâu. Mỗi lựa chọn đều có lý do đúng hoặc sai.
- Thi thử với câu hỏi ngẫu nhiên.
- Tab Câu sai: làm tới khi danh sách trống.
- Cài được trên Android, chạy được khi không có mạng.

## Cài trên Android

Mở link trên bằng Chrome, vào tab Cài đặt, bấm "Cài đặt CV Revision". Hoặc bấm menu ⋮ rồi chọn "Thêm vào màn hình chính".

## Dữ liệu nằm ở đâu

- Câu hỏi: file text trong `questions/`, được lưu sẵn trên máy sau lần mở đầu tiên.
- Tiến độ: `localStorage` trên điện thoại. Sao lưu và khôi phục bằng file trong tab Cài đặt.

Không có server hay database.

## Phát triển

```
python3 -m http.server 8000      # chạy thử, mở http://localhost:8000
node tools/check.mjs             # kiểm tra bộ câu hỏi
node tools/bundle.mjs out.html   # gộp thành một file HTML
```

Push lên `main` là tự kiểm tra và deploy lên GitHub Pages. Cách thêm câu hỏi: xem `CLAUDE.md`.
