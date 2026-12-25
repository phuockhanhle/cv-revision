# CV Revision

App Android trắc nghiệm, ôn kiến thức phỏng vấn Machine Learning Engineer theo các kỹ năng trong CV.

**Tải APK:** https://github.com/phuockhanhle/cv-revision/releases/latest/download/cv-revision.apk

- Ôn theo chủ đề và từng mục kiến thức. Mỗi lựa chọn đều có lý do đúng hoặc sai.
- Thi thử với câu hỏi ngẫu nhiên.
- Tab Câu sai: làm tới khi danh sách trống.
- Chạy được khi không có mạng. Có mạng thì tự tải câu hỏi mới.

## Dữ liệu nằm ở đâu

- Câu hỏi: file text trong `questions/`, đóng gói sẵn trong APK.
- Tiến độ: lưu trong app trên điện thoại. Sao lưu và khôi phục bằng file trong tab Cài đặt.

Không có server hay database.

## Phát triển

```
python3 -m http.server 8000      # chạy thử trên máy tính, mở http://localhost:8000
node tools/check.mjs             # kiểm tra bộ câu hỏi
android/build.sh                 # build APK (cần Android SDK)
```

Cách thêm câu hỏi: xem `CLAUDE.md`.
