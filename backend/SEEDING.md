# Hướng Dẫn Khởi Tạo và Seed Dữ Liệu Prisma

Tài liệu này hướng dẫn cách thiết lập cơ sở dữ liệu và nạp dữ liệu mẫu (seeding) cho dự án Backend sử dụng Prisma ORM.

## 1. Yêu cầu Cần thiết

Đảm bảo bạn đã cài đặt các công cụ sau:

- [Node.js](https://nodejs.org/) (phiên bản 18+ khuyến nghị)
- [Docker](https://www.docker.com/) và Docker Compose (nếu chạy DB qua Docker)

## 2. Cấu hình Biến Môi trường

Kiểm tra file `.env` trong thư mục `backend/` và đảm bảo biến `DATABASE_URL` đã được cấu hình chính xác để kết nối tới MySQL.

Ví dụ:

```env
# Nếu chạy local hoặc từ máy host kết nối tới Docker DB qua port 3306
DATABASE_URL="mysql://root:root@localhost:3306/cocleu_db"
```

_Lưu ý: Nếu bạn chạy lệnh seed bên trong container Docker của backend, bạn có thể cần đổi `localhost` thành tên service database (ví dụ: `db` hoặc `mysql`)._

## 3. Khởi tạo Database (Migration)

Trước khi seed, bạn cần đồng bộ schema Prisma với cơ sở dữ liệu thực tế bằng lệnh migrate.

Mở terminal tại thư mục `backend` và chạy:

```bash
# Cài đặt dependencies nếu chưa có
npm install

# Chạy migration để tạo bảng
npx prisma migrate dev --name init
```

_Lệnh này sẽ tạo các bảng (Floors, Zones, Units, Users...) trong database dựa trên file `prisma/schema.prisma`._

## 4. Chạy Seed Dữ Liệu

File seed nằm tại `prisma/seed.ts`. Nó chứa logic để xóa dữ liệu cũ và tạo mới các Tầng (Floors) và Khu vực (Zones) mẫu.

Để chạy seed, thực hiện lệnh sau tại thư mục `backend`:

```bash
npx prisma db seed
```

Hoặc nếu bạn muốn reset toàn bộ database và seed lại từ đầu:

```bash
npx prisma migrate reset
```

_(Lưu ý: Lệnh `migrate reset` sẽ xóa sạch dữ liệu cũ và chạy lại seed)_

## 5. Kiểm tra Dữ liệu

Sau khi seed thành công, bạn có thể kiểm tra dữ liệu bằng **Prisma Studio** (giao diện GUI):

```bash
npx prisma studio
```

Truy cập `http://localhost:5555` trên trình duyệt để xem và chỉnh sửa dữ liệu.

## 6. (Tùy chọn) Chỉnh sửa Dữ liệu Seed

Để thay đổi dữ liệu mẫu, hãy chỉnh sửa file `prisma/seed.ts`.
Sau khi sửa, lưu file và chạy lại lệnh `npx prisma db seed`.

---

### Khắc phục sự cố thường gặp

**Lỗi kết nối (Connection refused):**

- Đảm bảo MySQL container đang chạy (`docker-compose up -d`).
- Kiểm tra lại `DATABASE_URL` trong `.env`.

**Lỗi Client chưa được generate:**

- Chạy lệnh `npx prisma generate` để cập nhật Prisma Client.

**Lỗi TypeScript khi seed:**

- Đảm bảo cấu hình trong `package.json` có đoạn:
  ```json
  "prisma": {
    "seed": "ts-node prisma/seed.ts"
  }
  ```
