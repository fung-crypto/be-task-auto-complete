[繁體中文](README.md) ｜ [简体中文](README.zh-CN.md) ｜ [日本語](README.ja.md) ｜ [English](README.en.md) ｜ **Tiếng Việt**

## [⬇ Tải tiện ích (ZIP)](https://github.com/fung-crypto/be-task-auto-complete/archive/refs/heads/main.zip)

https://github.com/fung-crypto/be-task-auto-complete/archive/refs/heads/main.zip

# Tự động hoàn thành nhiệm vụ BE

Tiện ích Chrome tự động đánh dấu nhiệm vụ là đã xử lý trong danh sách nhiệm vụ của Best-Estate (`agent.best-estate.jp`). Mặc định màn hình hiển thị tiếng Trung; bạn có thể chọn **Tiếng Việt** ở thanh bên.

> **Đọc trước khi cài:** tính năng tự động hoàn thành được BẬT sẵn cho cả bốn mức (HIGHEST / HIGH / MEDIUM / LOW). Vừa mở danh sách nhiệm vụ là tiện ích bắt đầu hoàn thành ngay. Muốn dừng, bỏ chọn **Tự động hoàn thành** ở thanh bên.

## Cài đặt từng bước

**Bước 1: Tải về.** Trên trang GitHub này, bấm nút xanh **Code** → **Download ZIP**.

**[⬇ Tải ZIP trực tiếp](https://github.com/fung-crypto/be-task-auto-complete/archive/refs/heads/main.zip)** (không cần đăng nhập)

<img src="images/download.png" alt="Bấm 1 Code → 2 Download ZIP" width="480">

**Bước 2: Giải nén.** Bấm chuột phải vào tệp ZIP → **Extract All** → **Extract**. (Mac: bấm đúp vào tệp ZIP.) Để thư mục ở chỗ cố định, không xóa hay di chuyển vì Chrome đọc trực tiếp từ đó.

![Trang tiện ích: 1 Chế độ nhà phát triển, 2 Tải tiện ích đã giải nén, 3 tiện ích đã cài](images/extensions.png)

**Bước 3:** Gõ `chrome://extensions` vào thanh địa chỉ rồi nhấn Enter.

**Bước 4:** Bật **Chế độ dành cho nhà phát triển** (Developer mode) ở góc trên bên phải.

**Bước 5:** Bấm **Tải tiện ích đã giải nén** (Load unpacked) ở góc trên bên trái → chọn thư mục chứa trực tiếp tệp `manifest.json`.

**Bước 6:** Thấy **BE任務 MEDIUM 自動完成** trên trang tiện ích là xong.

## Cách dùng

**Bước 1:** Đăng nhập Best-Estate và mở danh sách nhiệm vụ (`/tasks`). Nếu đang mở sẵn, nhấn F5 (Mac: ⌘R).

**Bước 2:** Bấm biểu tượng tiện ích trên thanh công cụ để mở thanh bên, chọn **Tiếng Việt**.

**Bước 3:** Ở **Mức ưu tiên cần xử lý**, bỏ chọn mức bạn không muốn tự động hoàn thành.

**Bước 4:** Chọn chế độ:
- Chọn **Tự động hoàn thành khi tải / chuyển trang** để xử lý trang hiện tại.
- Bấm **Hoàn thành tất cả** để xử lý từ trang 1 đến trang cuối.

**Bước 5:** Xem thông báo dưới nút **Hoàn thành tất cả** để biết số nhiệm vụ đã hoàn thành hoặc thất bại.

## Thanh bên

- Đổi ngôn ngữ: 繁體中文 / 简体中文 / 日本語 / English / Tiếng Việt
- **Mở nhiệm vụ chưa xử lý:** chuyển đến `/tasks?status=pending`
- Ẩn hoặc hiện nút trên trang ngay tại thanh bên

![Thanh bên](images/sidebar.png)

## Khắc phục sự cố

**Không thấy nút:** kiểm tra địa chỉ là `agent.best-estate.jp/tasks` rồi tải lại trang.

**Muốn dừng:** bấm nút đỏ **■ Dừng** ở thanh bên. Tiện ích dừng xử lý và tắt tự động hoàn thành (nhiệm vụ đang làm vẫn hoàn tất).

## Cập nhật và quyền

Chép đè tệp mới vào cùng thư mục; tiện ích tự tải lại. Chỉ chạy trên `agent.best-estate.jp`, dùng quyền `alarms`, `storage`, `sidePanel`, không gửi dữ liệu ra ngoài.
