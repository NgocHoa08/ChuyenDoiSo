# Đặc tả Hệ thống Chuyển đổi số Cấp Phường, Xã — UBND Phường Xuân Phương

## 1. Tổng quan & Phạm vi MVP

Hệ thống gồm 3 thành phần chạy trên một Monorepo TypeScript đồng nhất, kiến trúc **Multi-tenant nhẹ** (`tenant_id` xuyên suốt CSDL và phân quyền), mặc định triển khai cho **UBND Phường Xuân Phương** (20 Tổ dân phố):

| Thành phần | Thư mục | Công nghệ | Đối tượng |
| :--- | :--- | :--- | :--- |
| **Zalo Mini App** | `apps/mini-app` | React 18, Vite, TypeScript, `zmp-sdk`, Tailwind CSS | Công dân Phường Xuân Phương |
| **Web Portal** | `apps/portal` | React 18, Vite, TypeScript, Tailwind CSS, Lucide Icons | Cán bộ, Chuyên viên, Tổ trưởng TDP, Lãnh đạo UBND |
| **Backend API** | `apps/api` | NestJS, Prisma ORM, PostgreSQL (Supabase), S3 SDK (Cloudflare R2) | API lõi, phân quyền RBAC/ABAC, SLA Scheduler, Adapters |
| **Shared Package** | `packages/shared` | TypeScript | Enums, DTO types, Constants, 20 Tổ dân phố Phường Xuân Phương |

### Chức năng MVP (Giai đoạn 1 liên thông Công dân ↔ Chính quyền)
- **Công dân số (Zalo Mini App)**:
  - `CD-01`: Progressive Onboarding — xem tin tức & tra cứu TTHC tự do; xin quyền SĐT (`zmp-sdk`) + liên kết hồ sơ công dân (CCCD, Tổ dân phố cư trú) khi nộp hồ sơ, đặt lịch hẹn, hoặc gửi phản ánh.
  - `CD-02`: Tra cứu TTHC, nộp hồ sơ trực tuyến (form động + đính kèm giấy tờ), đặt lịch hẹn tại Bộ phận Một cửa (chọn khung giờ + mã QR check-in), hoặc chuyển tiếp link Cổng Dịch vụ công quốc gia.
  - `CD-03`: Theo dõi tiến độ xử lý hồ sơ, thanh toán phí/lệ phí (VietQR), Ví kết quả điện tử (PDF) & Đánh giá mức độ hài lòng.
  - `CD-04`: Phản ánh kiến nghị hiện trường (ảnh/video + định vị GPS + tùy chọn ẩn danh với cộng đồng); bảng tin **Phản ánh cộng đồng** (hiển thị công khai có kiểm duyệt, đã ẩn thông tin cá nhân).
  - `CD-06`: Thông báo & cảnh báo địa phương (lọc theo danh mục và Tổ dân phố cư trú), theo dõi Zalo OA, Hotline UBND & Công an Phường.
- **Chính quyền số (Web Portal)**:
  - `CQ-05` & `CQ-06`: Tiếp nhận, số hóa, phân luồng xử lý hồ sơ theo SLA, check-in lịch hẹn Một cửa bằng mã QR.
  - `CQ-07`: Tạo/xác nhận thanh toán phí/lệ phí VietQR và phát hành kết quả điện tử (PDF).
  - `CQ-08`: Tổng hợp & phân tích mức độ hài lòng theo hồ sơ, thủ tục và cán bộ.
  - `CQ-10`: Biên tập, phê duyệt và phát thông báo/cảnh báo khẩn cấp tới Mini App & Zalo OA/ZNS.
  - `CQ-11`: Quản lý tài khoản, 5 vai trò RBAC + phạm vi Tổ dân phố (ABAC) và Nhật ký thao tác (Audit Logs).
  - Quản lý Phản ánh hiện trường (duyệt công khai, phân công chuyên viên/Tổ trưởng TDP, cập nhật kết quả kèm ảnh minh chứng) & Dashboard Lãnh đạo (IOC cơ bản).

---

## 2. Nhận diện & Dữ liệu mặc định — Phường Xuân Phương

- **Tên đơn vị**: `UBND Phường Xuân Phương` — `Chính quyền số - Phục vụ Nhân dân`
- **Mã Tenant mặc định**: `xuan-phuong`
- **Bảng màu tham chiếu (từ thiết kế trong `image/`)**:
  - Primary Blue: `#1A73E8` (Hover `#1557B0`, Zalo Accent `#0068FF`)
  - Soft Sky Highlight: `#E8F3FF`
  - Page Background: `#F3F6FA`
  - Card Surface: `#FFFFFF` (Radius `16px`)
  - Semantic Accent: Red `#EF4444` (Khẩn cấp/Phản ánh), Emerald `#10B981` (Hoàn thành/Đúng hạn), Amber `#F59E0B` (Sắp quá hạn/Chờ bổ sung)
- **Hỗ trợ tiếp cận**: Nút bật/tắt **Chế độ chữ lớn** cho người cao tuổi trong tab Cá nhân.
- **20 Tổ dân phố Phường Xuân Phương**:
  1–2: Thị Cấm · 3–5: Ngọc Mạch · 6–9: Hòe Thị · 10–12: Tu Hoàng · 13–14: Kiều Mai · 15–17: Phúc Diễn · 18: Tổ dân phố số 18 · 19: Miêu Nha · 20: Miếu Nha.

---

## 3. Phân quyền RBAC & Phạm vi địa bàn ABAC (`CQ-11`)

| Vai trò (`Role`) | Phạm vi chính |
| :--- | :--- |
| `WARD_ADMIN` | Cấu hình tenant, danh mục TTHC, quản lý tài khoản, xem Audit Logs |
| `LEADER` | Dashboard IOC, giám sát SLA quá hạn, phê duyệt cảnh báo khẩn cấp, xem báo cáo hài lòng |
| `ONE_STOP_OFFICER` | Tiếp nhận hồ sơ, check-in lịch hẹn QR, xác nhận thu phí VietQR, phát hành kết quả PDF |
| `SPECIALIST` | Xử lý hồ sơ được phân luồng và phản ánh hiện trường theo lĩnh vực chuyên môn |
| `AREA_OFFICER` | Cán bộ thông tin cơ sở / Tổ trưởng TDP: soạn thông báo & xử lý phản ánh thuộc Tổ dân phố được phân công |

---

## 4. Kiến trúc Adapter (Tích hợp ngoài hệ thống)

Mọi tích hợp ngoài đều đi qua interface chuẩn trong `apps/api/src/adapters/`:
- **Zalo Auth & SDK**: Mini App gọi `zmp-sdk` (`getAccessToken`, `getPhoneNumber`, `getLocation`, `followOA`) với fallback dev-mode khi chạy trên trình duyệt thường.
- **Notification Adapter (`ZaloOaZnsAdapter`)**: Mặc định log + lưu bảng `NotificationLog` (mock/sandbox); cắm OA Access Token & ZNS Template ID thật qua biến môi trường.
- **Payment Adapter (`VietQrPaymentAdapter`)**: Sinh mã VietQR chuẩn NAPAS (URL ảnh VietQR hoặc payload mô phỏng) + webhook/nút xác nhận thanh toán.
- **Storage Adapter (`S3StorageAdapter`)**: Dùng `@aws-sdk/client-s3` kết nối **Cloudflare R2** (hoặc S3 bất kỳ); tự động fallback về lưu thư mục `uploads/` local nếu chưa khai báo biến môi trường R2.

---

## 5. Mô hình dữ liệu lõi (PostgreSQL / Supabase via Prisma)

Các bảng chính (đều gắn `tenantId` cho multi-tenant):
- `Tenant`, `Neighborhood` (20 Tổ dân phố)
- `OfficialUser` (Cán bộ/Lãnh đạo, `role`, `neighborhoodIds`), `CitizenUser` (Công dân, `zaloUserId`, `phone`, `cccdNumber`, `neighborhoodId`)
- `Procedure` (Danh mục TTHC: `submissionMode`: `ONLINE | APPOINTMENT_ONLY | EXTERNAL_PORTAL`, `slaWorkingDays`, `feeAmount`, `formSchemaJson`, `externalPortalUrl`)
- `Dossier`, `DossierHistory`, `DossierPayment`, `DossierResult`, `SatisfactionRating`
- `Appointment` (Đặt lịch hẹn Một cửa, `qrCodeToken`, `slotDate`, `slotTime`)
- `FieldReport`, `FieldReportHistory` (Phản ánh hiện trường, `isAnonymousToPublic`, `isPublicApproved`, `lat`, `lng`, `mediaUrls`, `responseMediaUrls`)
- `Announcement` (Tin tức/Thông báo/Cảnh báo khẩn, `category`, `isEmergency`, `targetNeighborhoodIds`, `status`)
- `AuditLog`, `NotificationLog`
