import {
  AnnouncementCategory,
  AnnouncementDto,
  AnnouncementStatus,
  AppointmentDto,
  AppointmentStatus,
  DashboardSummaryDto,
  DossierDto,
  DossierStatus,
  FieldReportCategory,
  FieldReportDto,
  FieldReportStatus,
  NeighborhoodDto,
  OfficialRole,
  OfficialUserDto,
  PaymentStatus,
  XUAN_PHUONG_NEIGHBORHOODS,
} from '@xp/shared';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';
const TENANT_SLUG = import.meta.env.VITE_TENANT_SLUG || 'xuan-phuong';

let portalToken: string | null = localStorage.getItem('xp_portal_token');

export function setPortalToken(token: string | null) {
  portalToken = token;
  if (token) localStorage.setItem('xp_portal_token', token);
  else localStorage.removeItem('xp_portal_token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-tenant-slug': TENANT_SLUG,
    ...(portalToken ? { Authorization: `Bearer ${portalToken}` } : {}),
    ...(options.headers as Record<string, string>),
  };
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json() as Promise<T>;
}

export const DEMO_OFFICIALS: OfficialUserDto[] = [
  { id: 'off-1', username: 'admin', fullName: 'Nguyễn Minh Quân', role: OfficialRole.WARD_ADMIN, department: 'Văn phòng UBND Phường', neighborhoodIds: [], isActive: true },
  { id: 'off-2', username: 'lanhdao', fullName: 'Trần Văn Hùng (Chủ tịch UBND)', role: OfficialRole.LEADER, department: 'Lãnh đạo UBND Phường', neighborhoodIds: [], isActive: true },
  { id: 'off-3', username: 'motcua', fullName: 'Lê Thị Thu Hà', role: OfficialRole.ONE_STOP_OFFICER, department: 'Bộ phận Một cửa', neighborhoodIds: [], isActive: true },
  { id: 'off-4', username: 'chuyenvien', fullName: 'Phạm Đức Anh', role: OfficialRole.SPECIALIST, department: 'Địa chính - Đô thị - Xây dựng', neighborhoodIds: [], isActive: true },
  { id: 'off-5', username: 'totruong01', fullName: 'Đỗ Văn Thành (Tổ trưởng TDP 1-2)', role: OfficialRole.AREA_OFFICER, department: 'TDP Thị Cấm', neighborhoodIds: ['nb-TDP-01', 'nb-TDP-02'], isActive: true },
];

export const DEMO_NEIGHBORHOODS: NeighborhoodDto[] = XUAN_PHUONG_NEIGHBORHOODS.map((n) => ({
  id: `nb-${n.code}`,
  ...n,
}));

const DEMO_DASHBOARD: DashboardSummaryDto = {
  totalDossiers: 28,
  onTimeRate: 96,
  onlineSubmissionRate: 100,
  overdueDossiers: 1,
  pendingAppointmentsToday: 6,
  totalFieldReports: 19,
  resolvedFieldReports: 15,
  averageSatisfaction: 4.9,
  totalRatings: 22,
  dossiersByStatus: { SUBMITTED: 4, RECEIVED: 5, PROCESSING: 6, COMPLETED: 13 },
  reportsByCategory: { INFRASTRUCTURE: 7, SANITATION: 6, SECURITY_ORDER: 4, CONSTRUCTION: 2 },
};

const DEMO_DOSSIERS: DossierDto[] = [
  {
    id: 'dos-1',
    dossierCode: 'HS-XP-20260001',
    procedureId: 'proc-ht-01',
    procedureName: 'Cấp bản sao trích lục hộ tịch (Khai sinh)',
    procedureCode: 'TTHC-HT-01',
    citizenName: 'Nguyễn Thị Lan Anh',
    citizenPhone: '0987654321',
    status: DossierStatus.SUBMITTED,
    paymentStatus: PaymentStatus.UNPAID,
    feeAmount: 8000,
    vietQrUrl: null,
    submittedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    dueAt: new Date(Date.now() + 86400000).toISOString(),
    isOverdue: false,
    formData: { loaiTrichLuc: 'Trích lục khai sinh', hoTenDuongSu: 'Nguyễn Minh Khang' },
    attachmentUrls: [],
    resultPdfUrl: null,
    resultNote: null,
    ratingScore: null,
    assignedOfficialName: 'Lê Thị Thu Hà',
    history: [],
  },
  {
    id: 'dos-2',
    dossierCode: 'HS-XP-20260002',
    procedureId: 'proc-ht-02',
    procedureName: 'Xác nhận tình trạng hôn nhân',
    procedureCode: 'TTHC-HT-02',
    citizenName: 'Trần Quốc Bảo',
    citizenPhone: '0912345678',
    status: DossierStatus.PROCESSING,
    paymentStatus: PaymentStatus.WAIVED,
    feeAmount: 0,
    vietQrUrl: null,
    submittedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    dueAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    isOverdue: true,
    formData: { mucDich: 'Đăng ký kết hôn' },
    attachmentUrls: [],
    resultPdfUrl: null,
    resultNote: null,
    ratingScore: null,
    assignedOfficialName: 'Phạm Đức Anh',
    history: [],
  },
];

const DEMO_APPOINTMENTS: AppointmentDto[] = [
  {
    id: 'apt-1',
    bookingCode: 'LH-XP-0001',
    qrCodeToken: 'XP-QR-A1B2C3D4',
    procedureName: 'Chứng thực bản sao từ bản chính giấy tờ, văn bản',
    citizenName: 'Nguyễn Thị Lan Anh',
    citizenPhone: '0987654321',
    slotDate: new Date().toISOString().slice(0, 10),
    slotTime: '08:30 - 09:00',
    status: AppointmentStatus.SCHEDULED,
    note: 'Chứng thực 3 bản sao bằng tốt nghiệp',
    createdAt: new Date().toISOString(),
  },
];

const DEMO_REPORTS: FieldReportDto[] = [
  {
    id: 'rep-1',
    reportCode: 'PA-XP-2026001',
    title: 'Đèn chiếu sáng công cộng ngõ 12 Hòe Thị bị hỏng 3 ngày',
    description: 'Cột đèn số 04 đầu ngõ 12 Hòe Thị bị tắt vào buổi tối.',
    category: FieldReportCategory.INFRASTRUCTURE,
    status: FieldReportStatus.RESOLVED,
    neighborhoodId: 'nb-TDP-06',
    neighborhoodName: 'Tổ dân phố số 6 - Hòe Thị',
    addressText: 'Ngõ 12 Hòe Thị',
    lat: 21.0368,
    lng: 105.7412,
    mediaUrls: [],
    isAnonymousToPublic: false,
    isPublicApproved: true,
    reporterDisplayName: 'Nguyễn Thị Lan Anh',
    responseNote: 'Đã thay bóng đèn LED mới và nghiệm thu chiếu sáng.',
    responseMediaUrls: [],
    assignedOfficialName: 'Phạm Đức Anh',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 10).toISOString(),
  },
  {
    id: 'rep-2',
    reportCode: 'PA-XP-2026002',
    title: 'Nắp hố ga thoát nước gần nhà văn hóa Tu Hoàng bị xô lệch',
    description: 'Đề nghị phường kiểm tra cố định lại nắp hố ga để đảm bảo an toàn.',
    category: FieldReportCategory.SANITATION,
    status: FieldReportStatus.SUBMITTED,
    neighborhoodId: 'nb-TDP-10',
    neighborhoodName: 'Tổ dân phố số 10 - Tu Hoàng',
    addressText: 'Nhà văn hóa TDP số 10 Tu Hoàng',
    lat: 21.0445,
    lng: 105.7365,
    mediaUrls: [],
    isAnonymousToPublic: true,
    isPublicApproved: false,
    reporterDisplayName: 'Lê Minh Tuấn',
    responseNote: null,
    responseMediaUrls: [],
    assignedOfficialName: null,
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
];

const DEMO_ANNOUNCEMENTS: AnnouncementDto[] = [
  {
    id: 'ann-1',
    title: 'CẢNH BÁO KHẨN: Tạm ngừng cấp nước đấu nối đường ống Thị Cấm & Ngọc Mạch',
    summary: 'Từ 22h00 tối nay đến 05h00 sáng mai tại TDP 1-5.',
    content: 'Đề nghị các hộ dân thuộc TDP 1-5 chủ động tích trữ nước sinh hoạt.',
    category: AnnouncementCategory.EMERGENCY,
    status: AnnouncementStatus.PUBLISHED,
    isEmergency: true,
    targetNeighborhoodIds: ['nb-TDP-01', 'nb-TDP-02', 'nb-TDP-03', 'nb-TDP-04', 'nb-TDP-05'],
    publishedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: 'ann-2',
    title: 'Lịch tiếp công dân và hỗ trợ chuyển đổi số tại Bộ phận Một cửa Phường Xuân Phương',
    summary: 'Hỗ trợ nộp hồ sơ trực tuyến và kích hoạt VNeID mức 2.',
    content: 'Phục vụ từ Thứ Hai đến sáng Thứ Bảy hàng tuần.',
    category: AnnouncementCategory.NOTICE,
    status: AnnouncementStatus.PUBLISHED,
    isEmergency: false,
    targetNeighborhoodIds: [],
    publishedAt: new Date(Date.now() - 86400000).toISOString(),
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

export const portalApi = {
  async login(username: string, password: string): Promise<{ user: OfficialUserDto; isOfflineDemo: boolean }> {
    try {
      const res = await request<{ accessToken: string; user: OfficialUserDto }>('/auth/official/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      setPortalToken(res.accessToken);
      return { user: res.user, isOfflineDemo: false };
    } catch {
      const found = DEMO_OFFICIALS.find((o) => o.username === username) || DEMO_OFFICIALS[0];
      setPortalToken('portal-demo-token');
      return { user: found, isOfflineDemo: true };
    }
  },

  async getNeighborhoods(): Promise<NeighborhoodDto[]> {
    try {
      const res = await request<{ neighborhoods: NeighborhoodDto[] }>('/auth/tenant/config');
      return res.neighborhoods;
    } catch {
      return DEMO_NEIGHBORHOODS;
    }
  },

  async getDashboard(): Promise<DashboardSummaryDto> {
    try {
      return await request<DashboardSummaryDto>('/admin/dashboard');
    } catch {
      return DEMO_DASHBOARD;
    }
  },

  async getDossiers(): Promise<DossierDto[]> {
    try {
      return await request<DossierDto[]>('/dossiers');
    } catch {
      return DEMO_DOSSIERS;
    }
  },

  async updateDossierStatus(id: string, status: DossierStatus, note: string) {
    try {
      return await request<DossierDto>(`/dossiers/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, note }),
      });
    } catch {
      return null;
    }
  },

  async confirmPayment(id: string) {
    try {
      return await request(`/dossiers/${id}/confirm-payment`, { method: 'PATCH', body: JSON.stringify({}) });
    } catch {
      return { ok: true };
    }
  },

  async issueResult(id: string, resultPdfUrl: string, resultNote: string) {
    try {
      return await request<DossierDto>(`/dossiers/${id}/issue-result`, {
        method: 'POST',
        body: JSON.stringify({ resultPdfUrl, resultNote }),
      });
    } catch {
      return null;
    }
  },

  async getAppointments(): Promise<AppointmentDto[]> {
    try {
      return await request<AppointmentDto[]>('/appointments');
    } catch {
      return DEMO_APPOINTMENTS;
    }
  },

  async checkInAppointment(qrCodeToken: string): Promise<AppointmentDto | null> {
    try {
      return await request<AppointmentDto>('/appointments/check-in', {
        method: 'POST',
        body: JSON.stringify({ qrCodeToken }),
      });
    } catch {
      return null;
    }
  },

  async getFieldReports(): Promise<FieldReportDto[]> {
    try {
      return await request<FieldReportDto[]>('/field-reports');
    } catch {
      return DEMO_REPORTS;
    }
  },

  async updateFieldReport(
    id: string,
    payload: { status?: FieldReportStatus; isPublicApproved?: boolean; responseNote?: string },
  ) {
    try {
      return await request<FieldReportDto>(`/field-reports/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
    } catch {
      return null;
    }
  },

  async getAnnouncements(): Promise<AnnouncementDto[]> {
    try {
      return await request<AnnouncementDto[]>('/announcements');
    } catch {
      return DEMO_ANNOUNCEMENTS;
    }
  },

  async createAnnouncement(payload: {
    title: string;
    summary: string;
    content: string;
    category: AnnouncementCategory;
    isEmergency: boolean;
    targetNeighborhoodIds: string[];
    publishImmediately: boolean;
  }): Promise<AnnouncementDto> {
    try {
      return await request<AnnouncementDto>('/announcements', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch {
      return {
        id: `ann-${Date.now()}`,
        title: payload.title,
        summary: payload.summary,
        content: payload.content,
        category: payload.category,
        status: payload.publishImmediately ? AnnouncementStatus.PUBLISHED : AnnouncementStatus.PENDING_APPROVAL,
        isEmergency: payload.isEmergency,
        targetNeighborhoodIds: payload.targetNeighborhoodIds,
        publishedAt: payload.publishImmediately ? new Date().toISOString() : null,
        createdAt: new Date().toISOString(),
      };
    }
  },

  async getOfficials(): Promise<OfficialUserDto[]> {
    try {
      return await request<OfficialUserDto[]>('/admin/officials');
    } catch {
      return DEMO_OFFICIALS;
    }
  },

  async getAuditLogs(): Promise<Array<{ id: string; actorName: string; action: string; entityType: string; createdAt: string }>> {
    try {
      return await request('/admin/audit-logs');
    } catch {
      return [
        { id: 'a1', actorName: 'Lê Thị Thu Hà', action: 'CONFIRM_DOSSIER_PAYMENT', entityType: 'Dossier', createdAt: new Date(Date.now() - 1800000).toISOString() },
        { id: 'a2', actorName: 'Phạm Đức Anh', action: 'UPDATE_FIELD_REPORT', entityType: 'FieldReport', createdAt: new Date(Date.now() - 3600000).toISOString() },
        { id: 'a3', actorName: 'Trần Văn Hùng', action: 'APPROVE_ANNOUNCEMENT', entityType: 'Announcement', createdAt: new Date(Date.now() - 7200000).toISOString() },
      ];
    }
  },
};
