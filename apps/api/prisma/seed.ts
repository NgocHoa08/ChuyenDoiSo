import { PrismaClient, OfficialRole, SubmissionMode, AnnouncementCategory, AnnouncementStatus, FieldReportCategory, FieldReportStatus, DossierStatus, PaymentStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { XUAN_PHUONG_NEIGHBORHOODS, XUAN_PHUONG_TENANT } from '@xp/shared';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Phường Xuân Phương digital ward data...');

  // 1. Tenant: UBND Phường Xuân Phương
  const tenant = await prisma.tenant.upsert({
    where: { slug: XUAN_PHUONG_TENANT.slug },
    update: {
      name: XUAN_PHUONG_TENANT.name,
      shortName: XUAN_PHUONG_TENANT.shortName,
      subtitle: XUAN_PHUONG_TENANT.subtitle,
      hotlineUbnd: XUAN_PHUONG_TENANT.hotlineUbnd,
      hotlinePolice: XUAN_PHUONG_TENANT.hotlinePolice,
      address: XUAN_PHUONG_TENANT.address,
      primaryColor: XUAN_PHUONG_TENANT.primaryColor,
      zaloOaId: XUAN_PHUONG_TENANT.zaloOaId,
    },
    create: {
      slug: XUAN_PHUONG_TENANT.slug,
      name: XUAN_PHUONG_TENANT.name,
      shortName: XUAN_PHUONG_TENANT.shortName,
      subtitle: XUAN_PHUONG_TENANT.subtitle,
      hotlineUbnd: XUAN_PHUONG_TENANT.hotlineUbnd,
      hotlinePolice: XUAN_PHUONG_TENANT.hotlinePolice,
      address: XUAN_PHUONG_TENANT.address,
      primaryColor: XUAN_PHUONG_TENANT.primaryColor,
      zaloOaId: XUAN_PHUONG_TENANT.zaloOaId,
    },
  });

  // 2. 20 Tổ dân phố Phường Xuân Phương
  const neighborhoodMap = new Map<string, string>();
  for (const item of XUAN_PHUONG_NEIGHBORHOODS) {
    const nb = await prisma.neighborhood.upsert({
      where: { tenantId_code: { tenantId: tenant.id, code: item.code } },
      update: {
        orderNumber: item.orderNumber,
        areaName: item.areaName,
        displayName: item.displayName,
      },
      create: {
        tenantId: tenant.id,
        orderNumber: item.orderNumber,
        code: item.code,
        areaName: item.areaName,
        displayName: item.displayName,
      },
    });
    neighborhoodMap.set(item.code, nb.id);
  }

  // 3. 5 tài khoản Cán bộ mẫu (mật khẩu mặc định: 123456)
  const defaultPass = await bcrypt.hash('123456', 10);
  const officialsSeed = [
    {
      username: 'admin',
      fullName: 'Nguyễn Minh Quân',
      role: OfficialRole.WARD_ADMIN,
      department: 'Văn phòng UBND Phường',
      neighborhoodIds: [] as string[],
    },
    {
      username: 'lanhdao',
      fullName: 'Trần Văn Hùng (Chủ tịch UBND)',
      role: OfficialRole.LEADER,
      department: 'Lãnh đạo UBND Phường',
      neighborhoodIds: [] as string[],
    },
    {
      username: 'motcua',
      fullName: 'Lê Thị Thu Hà',
      role: OfficialRole.ONE_STOP_OFFICER,
      department: 'Bộ phận Tiếp nhận & Trả kết quả',
      neighborhoodIds: [] as string[],
    },
    {
      username: 'chuyenvien',
      fullName: 'Phạm Đức Anh',
      role: OfficialRole.SPECIALIST,
      department: 'Địa chính - Đô thị - Xây dựng',
      neighborhoodIds: [] as string[],
    },
    {
      username: 'totruong01',
      fullName: 'Đỗ Văn Thành (Tổ trưởng TDP 1-2 Thị Cấm)',
      role: OfficialRole.AREA_OFFICER,
      department: 'Tổ dân phố Thị Cấm',
      neighborhoodIds: [
        neighborhoodMap.get('TDP-01')!,
        neighborhoodMap.get('TDP-02')!,
      ].filter(Boolean),
    },
  ];

  const officialIds = new Map<string, string>();
  for (const off of officialsSeed) {
    const user = await prisma.officialUser.upsert({
      where: { tenantId_username: { tenantId: tenant.id, username: off.username } },
      update: {
        fullName: off.fullName,
        role: off.role,
        department: off.department,
        neighborhoodIds: off.neighborhoodIds,
      },
      create: {
        tenantId: tenant.id,
        username: off.username,
        passwordHash: defaultPass,
        fullName: off.fullName,
        role: off.role,
        department: off.department,
        neighborhoodIds: off.neighborhoodIds,
      },
    });
    officialIds.set(off.username, user.id);
  }

  // 4. Danh mục TTHC tiêu biểu cấp Phường (đủ 3 chế độ)
  const proceduresSeed = [
    {
      code: 'TTHC-HT-01',
      name: 'Cấp bản sao trích lục hộ tịch (Khai sinh, Kết hôn, Khai tử)',
      sector: 'Tư pháp - Hộ tịch',
      description: 'Cấp bản sao trích lục hộ tịch từ sổ hộ tịch/Cơ sở dữ liệu hộ tịch điện tử tại UBND Phường Xuân Phương.',
      requiredDocs: ['CCCD gắn chip của người yêu cầu', 'Thông tin số/năm đăng ký hộ tịch (nếu có)'],
      submissionMode: SubmissionMode.ONLINE,
      slaWorkingDays: 1,
      feeAmount: 8000,
      formSchemaJson: [
        { key: 'loaiTrichLuc', label: 'Loại trích lục cần cấp', type: 'select', required: true, options: ['Trích lục khai sinh', 'Trích lục kết hôn', 'Trích lục khai tử'] },
        { key: 'hoTenDuongSu', label: 'Họ và tên người được cấp trích lục', type: 'text', required: true, placeholder: 'VD: Nguyễn Văn A' },
        { key: 'ngaySinh', label: 'Ngày tháng năm sinh', type: 'date', required: true },
        { key: 'soBan', label: 'Số lượng bản sao yêu cầu', type: 'select', required: true, options: ['1 bản', '2 bản', '3 bản', '5 bản'] },
        { key: 'ghiChu', label: 'Thông tin bổ sung (năm đăng ký, nơi đăng ký)', type: 'textarea', required: false, placeholder: 'Nhập ghi chú nếu có...' },
      ],
    },
    {
      code: 'TTHC-HT-02',
      name: 'Xác nhận tình trạng hôn nhân',
      sector: 'Tư pháp - Hộ tịch',
      description: 'Cấp Giấy xác nhận tình trạng hôn nhân cho công dân cư trú trên địa bàn Phường Xuân Phương.',
      requiredDocs: ['CCCD gắn chip', 'Giấy tờ chứng minh tình trạng hôn nhân trước đó (nếu đã ly hôn/vợ chồng mất)'],
      submissionMode: SubmissionMode.ONLINE,
      slaWorkingDays: 3,
      feeAmount: 0,
      formSchemaJson: [
        { key: 'mucDich', label: 'Mục đích sử dụng', type: 'select', required: true, options: ['Đăng ký kết hôn', 'Giao dịch dân sự / Mua bán nhà đất', 'Bổ sung hồ sơ vay vốn / Khác'] },
        { key: 'thoiGianCuTru', label: 'Thời gian cư trú tại Phường Xuân Phương', type: 'text', required: true, placeholder: 'VD: Từ năm 2018 đến nay' },
        { key: 'ghiChu', label: 'Ghi chú thêm', type: 'textarea', required: false },
      ],
    },
    {
      code: 'TTHC-CT-01',
      name: 'Chứng thực bản sao từ bản chính giấy tờ, văn bản',
      sector: 'Chứng thực',
      description: 'Đặt lịch hẹn mang bản chính đến Bộ phận Một cửa UBND Phường Xuân Phương để chứng thực lấy ngay.',
      requiredDocs: ['Bản chính giấy tờ, văn bản cần chứng thực', 'CCCD của người đi chứng thực'],
      submissionMode: SubmissionMode.APPOINTMENT_ONLY,
      slaWorkingDays: 1,
      feeAmount: 2000,
      formSchemaJson: [],
    },
    {
      code: 'TTHC-AS-01',
      name: 'Đăng ký hưởng trợ cấp xã hội hàng tháng tại cộng đồng',
      sector: 'Lao động - An sinh xã hội',
      description: 'Tiếp nhận hồ sơ đề nghị hưởng trợ cấp xã hội đối với người cao tuổi, người khuyết tật, hộ khó khăn.',
      requiredDocs: ['Tờ khai đề nghị trợ cấp xã hội', 'CCCD và giấy tờ xác nhận đối tượng'],
      submissionMode: SubmissionMode.ONLINE,
      slaWorkingDays: 5,
      feeAmount: 0,
      formSchemaJson: [
        { key: 'nhomDoiTuong', label: 'Nhóm đối tượng an sinh', type: 'select', required: true, options: ['Người cao tuổi từ đủ 80 tuổi', 'Người khuyết tật nặng/đặc biệt nặng', 'Trẻ em mồ côi / hoàn cảnh đặc biệt'] },
        { key: 'hoTenNguoiHuong', label: 'Họ tên người hưởng trợ cấp', type: 'text', required: true },
        { key: 'moTaHoanCanh', label: 'Mô tả hoàn cảnh / thông tin liên hệ', type: 'textarea', required: true },
      ],
    },
    {
      code: 'TTHC-DVC-01',
      name: 'Liên thông Đăng ký khai sinh - Đăng ký thường trú - Cấp thẻ BHYT trẻ em dưới 6 tuổi',
      sector: 'Liên thông Dịch vụ công',
      description: 'Thủ tục liên thông 3 trong 1 thực hiện trực tiếp trên Cổng Dịch vụ công Quốc gia bằng tài khoản VNeID.',
      requiredDocs: ['Tài khoản định danh điện tử VNeID mức độ 2', 'Giấy chứng sinh bản điện tử hoặc bản chụp'],
      submissionMode: SubmissionMode.EXTERNAL_PORTAL,
      slaWorkingDays: 5,
      feeAmount: 0,
      externalPortalUrl: 'https://dichvucong.gov.vn',
      formSchemaJson: [],
    },
  ];

  const procedureIds = new Map<string, string>();
  for (const proc of proceduresSeed) {
    const p = await prisma.procedure.upsert({
      where: { tenantId_code: { tenantId: tenant.id, code: proc.code } },
      update: {
        name: proc.name,
        sector: proc.sector,
        description: proc.description,
        requiredDocs: proc.requiredDocs,
        submissionMode: proc.submissionMode,
        slaWorkingDays: proc.slaWorkingDays,
        feeAmount: proc.feeAmount,
        externalPortalUrl: proc.externalPortalUrl ?? null,
        formSchemaJson: proc.formSchemaJson,
      },
      create: {
        tenantId: tenant.id,
        code: proc.code,
        name: proc.name,
        sector: proc.sector,
        description: proc.description,
        requiredDocs: proc.requiredDocs,
        submissionMode: proc.submissionMode,
        slaWorkingDays: proc.slaWorkingDays,
        feeAmount: proc.feeAmount,
        externalPortalUrl: proc.externalPortalUrl ?? null,
        formSchemaJson: proc.formSchemaJson,
      },
    });
    procedureIds.set(proc.code, p.id);
  }

  // 5. Công dân mẫu
  const demoCitizen = await prisma.citizenUser.upsert({
    where: { tenantId_zaloUserId: { tenantId: tenant.id, zaloUserId: 'zalo-demo-xuan-phuong-01' } },
    update: {},
    create: {
      tenantId: tenant.id,
      zaloUserId: 'zalo-demo-xuan-phuong-01',
      fullName: 'Nguyễn Thị Lan Anh',
      phone: '0987654321',
      cccdNumber: '001195012345',
      addressDetail: 'Số 18 ngõ 42 đường Thị Cấm',
      neighborhoodId: neighborhoodMap.get('TDP-01'),
      isIdentityLinked: true,
    },
  });

  // 6. Thông báo & Cảnh báo mẫu (CD-06 / CQ-10)
  const existingNotices = await prisma.announcement.count({ where: { tenantId: tenant.id } });
  if (existingNotices === 0) {
    await prisma.announcement.createMany({
      data: [
        {
          tenantId: tenant.id,
          title: 'Lịch tiếp công dân và hỗ trợ chuyển đổi số tại Bộ phận Một cửa Phường Xuân Phương',
          summary: 'UBND Phường Xuân Phương thông báo khung giờ tiếp nhận hồ sơ trực tuyến và hỗ trợ kích hoạt VNeID mức 2 cho nhân dân 20 tổ dân phố.',
          content: 'UBND Phường Xuân Phương thông báo lịch làm việc Bộ phận Tiếp nhận và Trả kết quả: Sáng 07h30 - 11h30, Chiều 13h30 - 17h00 từ thứ Hai đến thứ Sáu và sáng thứ Bảy. Người dân có thể đặt lịch hẹn trước ngay trên Zalo Mini App để không phải chờ đợi.',
          category: AnnouncementCategory.NOTICE,
          status: AnnouncementStatus.PUBLISHED,
          isEmergency: false,
          coverImageUrl: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=800&q=80',
          targetNeighborhoodIds: [],
          authorId: officialIds.get('motcua'),
          approvedById: officialIds.get('lanhdao'),
          publishedAt: new Date(Date.now() - 86400000 * 1),
        },
        {
          tenantId: tenant.id,
          title: 'CẢNH BÁO KHẨN: Tạm ngừng cấp nước phục vụ đấu nối đường ống khu vực Thị Cấm & Ngọc Mạch',
          summary: 'Thời gian tạm ngừng cấp nước từ 22h00 tối nay đến 05h00 sáng mai tại các Tổ dân phố số 1, 2, 3, 4, 5.',
          content: 'Công ty Nước sạch phối hợp UBND Phường Xuân Phương thông báo tạm ngừng cấp nước để đấu nối tuyến ống D300. Đề nghị các hộ dân thuộc Tổ dân phố số 1, 2 (Thị Cấm) và số 3, 4, 5 (Ngọc Mạch) chủ động tích trữ nước sinh hoạt.',
          category: AnnouncementCategory.EMERGENCY,
          status: AnnouncementStatus.PUBLISHED,
          isEmergency: true,
          coverImageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
          targetNeighborhoodIds: [
            neighborhoodMap.get('TDP-01')!,
            neighborhoodMap.get('TDP-02')!,
            neighborhoodMap.get('TDP-03')!,
            neighborhoodMap.get('TDP-04')!,
            neighborhoodMap.get('TDP-05')!,
          ].filter(Boolean),
          authorId: officialIds.get('totruong01'),
          approvedById: officialIds.get('lanhdao'),
          publishedAt: new Date(Date.now() - 3600000 * 5),
        },
        {
          tenantId: tenant.id,
          title: 'Hướng dẫn nộp hồ sơ trực tuyến và nhận kết quả điện tử trên Zalo Mini App Phường Xuân Phương',
          summary: 'Chỉ với 4 bước đơn giản ngay trên Zalo, người dân có thể tra cứu thủ tục, nộp hồ sơ, thanh toán VietQR và lưu kết quả PDF.',
          content: 'Bước 1: Chọn mục Dịch vụ công trên trang chủ. Bước 2: Chọn thủ tục cần làm và điền thông tin. Bước 3: Chụp ảnh giấy tờ đính kèm và gửi hồ sơ. Bước 4: Nhận thông báo tiến độ qua Zalo và tải kết quả điện tử trong Ví kết quả.',
          category: AnnouncementCategory.GUIDE,
          status: AnnouncementStatus.PUBLISHED,
          isEmergency: false,
          coverImageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
          targetNeighborhoodIds: [],
          authorId: officialIds.get('admin'),
          approvedById: officialIds.get('lanhdao'),
          publishedAt: new Date(Date.now() - 86400000 * 3),
        },
        {
          tenantId: tenant.id,
          title: 'Chiến dịch tổng vệ sinh môi trường cuối tuần tại khu vực Hòe Thị, Tu Hoàng và Phúc Diễn',
          summary: 'Mời toàn thể nhân dân các tổ dân phố tham gia ra quân vệ sinh ngõ xóm, khơi thông cống rãnh sáng Chủ nhật.',
          content: 'Hưởng ứng phong trào Sáng - Xanh - Sạch - Đẹp, UBND Phường Xuân Phương phát động tổng vệ sinh môi trường từ 07h00 sáng Chủ nhật tuần này tại tất cả 20 tổ dân phố.',
          category: AnnouncementCategory.EVENT,
          status: AnnouncementStatus.PUBLISHED,
          isEmergency: false,
          coverImageUrl: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=800&q=80',
          targetNeighborhoodIds: [],
          authorId: officialIds.get('motcua'),
          approvedById: officialIds.get('lanhdao'),
          publishedAt: new Date(Date.now() - 86400000 * 5),
        },
      ],
    });
  }

  // 7. Phản ánh hiện trường mẫu (đã kiểm duyệt công khai)
  const existingReports = await prisma.fieldReport.count({ where: { tenantId: tenant.id } });
  if (existingReports === 0) {
    await prisma.fieldReport.create({
      data: {
        tenantId: tenant.id,
        reportCode: 'PA-XP-2026001',
        citizenId: demoCitizen.id,
        neighborhoodId: neighborhoodMap.get('TDP-06'),
        assignedOfficialId: officialIds.get('chuyenvien'),
        title: 'Đèn chiếu sáng công cộng ngõ 12 Hòe Thị bị hỏng 3 ngày',
        description: 'Khu vực cột đèn số 04 đầu ngõ 12 Hòe Thị bị tắt hoàn toàn vào buổi tối gây mất an toàn giao thông cho người dân đi lại.',
        category: FieldReportCategory.INFRASTRUCTURE,
        status: FieldReportStatus.RESOLVED,
        addressText: 'Ngõ 12 Hòe Thị, TDP số 6, Phường Xuân Phương',
        lat: 21.0368,
        lng: 105.7412,
        mediaUrls: ['https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=600&q=80'],
        isAnonymousToPublic: false,
        isPublicApproved: true,
        responseNote: 'Bộ phận Địa chính - Đô thị đã phối hợp Công ty Chiếu sáng thay mới bóng LED và kiểm tra toàn tuyến ngõ 12 Hòe Thị. Đèn đã sáng ổn định trở lại.',
        responseMediaUrls: [],
        resolvedAt: new Date(Date.now() - 3600000 * 12),
        history: {
          create: [
            { status: FieldReportStatus.SUBMITTED, note: 'Công dân gửi phản ánh hiện trường', actorName: 'Nguyễn Thị Lan Anh' },
            { status: FieldReportStatus.VERIFIED, note: 'Đã xác minh và chuyển chuyên viên Đô thị xử lý', actorName: 'Lê Thị Thu Hà' },
            { status: FieldReportStatus.RESOLVED, note: 'Đã thay bóng đèn LED mới và nghiệm thu chiếu sáng', actorName: 'Phạm Đức Anh' },
          ],
        },
      },
    });

    await prisma.fieldReport.create({
      data: {
        tenantId: tenant.id,
        reportCode: 'PA-XP-2026002',
        citizenId: demoCitizen.id,
        neighborhoodId: neighborhoodMap.get('TDP-10'),
        assignedOfficialId: officialIds.get('chuyenvien'),
        title: 'Nắp hố ga thoát nước gần nhà văn hóa Tu Hoàng bị xô lệch',
        description: 'Sau trận mưa lớn, nắp hố ga đầu đường vào nhà văn hóa TDP số 10 bị lệch khoảng 10cm, đề nghị phường cho kiểm tra khắc phục sớm.',
        category: FieldReportCategory.SANITATION,
        status: FieldReportStatus.IN_PROGRESS,
        addressText: 'Gần nhà văn hóa Tu Hoàng, TDP số 10',
        lat: 21.0445,
        lng: 105.7365,
        mediaUrls: ['https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80'],
        isAnonymousToPublic: true,
        isPublicApproved: true,
        responseNote: 'Đội thoát nước đang xuống hiện trường cố định lại nắp hố ga, dự kiến hoàn thành trong ngày.',
        history: {
          create: [
            { status: FieldReportStatus.SUBMITTED, note: 'Công dân gửi phản ánh hiện trường (ẩn danh công khai)', actorName: 'Công dân' },
            { status: FieldReportStatus.IN_PROGRESS, note: 'Đã cử đội kỹ thuật kiểm tra và xử lý tại chỗ', actorName: 'Phạm Đức Anh' },
          ],
        },
      },
    });
  }

  // 8. Hồ sơ TTHC mẫu
  const existingDossiers = await prisma.dossier.count({ where: { tenantId: tenant.id } });
  if (existingDossiers === 0 && procedureIds.get('TTHC-HT-01')) {
    await prisma.dossier.create({
      data: {
        tenantId: tenant.id,
        dossierCode: 'HS-XP-20260001',
        procedureId: procedureIds.get('TTHC-HT-01')!,
        citizenId: demoCitizen.id,
        assignedOfficialId: officialIds.get('motcua'),
        status: DossierStatus.COMPLETED,
        formDataJson: {
          loaiTrichLuc: 'Trích lục khai sinh',
          hoTenDuongSu: 'Nguyễn Minh Khang',
          ngaySinh: '2021-05-12',
          soBan: '2 bản',
        },
        attachmentUrls: [],
        submittedAt: new Date(Date.now() - 86400000 * 2),
        dueAt: new Date(Date.now() - 86400000 * 1),
        completedAt: new Date(Date.now() - 86400000 * 1),
        payment: {
          create: {
            amount: 8000,
            status: PaymentStatus.PAID,
            transactionNo: 'VQR-XP-882910',
            paidAt: new Date(Date.now() - 86400000 * 2),
          },
        },
        result: {
          create: {
            resultPdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            resultNote: 'Bản sao trích lục khai sinh điện tử đã ký số bởi UBND Phường Xuân Phương.',
            issuedByName: 'Lê Thị Thu Hà',
          },
        },
        history: {
          create: [
            { status: DossierStatus.SUBMITTED, note: 'Công dân nộp hồ sơ trực tuyến qua Zalo Mini App', actorName: 'Nguyễn Thị Lan Anh' },
            { status: DossierStatus.RECEIVED, note: 'Bộ phận Một cửa tiếp nhận và kiểm tra thành phần hồ sơ hợp lệ', actorName: 'Lê Thị Thu Hà' },
            { status: DossierStatus.COMPLETED, note: 'Đã phát hành bản sao trích lục điện tử vào Ví kết quả', actorName: 'Lê Thị Thu Hà' },
          ],
        },
      },
    });
  }

  console.log('Seed completed successfully for UBND Phường Xuân Phương (20 Tổ dân phố).');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
