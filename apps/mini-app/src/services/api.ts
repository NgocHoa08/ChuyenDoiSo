import {
  AnnouncementDto,
  AppointmentDto,
  CitizenProfileDto,
  DossierDto,
  FieldReportCategory,
  FieldReportDto,
  NeighborhoodDto,
  ProcedureDto,
  TenantPublicConfig,
} from '@xp/shared';
import {
  FALLBACK_ANNOUNCEMENTS,
  FALLBACK_MY_APPOINTMENTS,
  FALLBACK_MY_DOSSIERS,
  FALLBACK_NEIGHBORHOODS,
  FALLBACK_PROCEDURES,
  FALLBACK_PUBLIC_REPORTS,
  FALLBACK_TENANT,
} from './mockData';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';
const TENANT_SLUG = import.meta.env.VITE_TENANT_SLUG || 'xuan-phuong';

let authToken: string | null = localStorage.getItem('xp_citizen_token');

export function setCitizenToken(token: string | null) {
  authToken = token;
  if (token) localStorage.setItem('xp_citizen_token', token);
  else localStorage.removeItem('xp_citizen_token');
}

export function getCitizenToken(): string | null {
  return authToken;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-tenant-slug': TENANT_SLUG,
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    ...(options.headers as Record<string, string>),
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    throw new Error(`API error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const citizenApi = {
  async getTenantConfig(): Promise<{ tenant: TenantPublicConfig; neighborhoods: NeighborhoodDto[]; isOfflineDemo: boolean }> {
    try {
      const data = await request<{ tenant: TenantPublicConfig; neighborhoods: NeighborhoodDto[] }>('/auth/tenant/config');
      return { ...data, isOfflineDemo: false };
    } catch {
      return { tenant: FALLBACK_TENANT, neighborhoods: FALLBACK_NEIGHBORHOODS, isOfflineDemo: true };
    }
  },

  async zaloLogin(payload: { zaloUserId: string; fullName?: string; avatarUrl?: string; phone?: string }): Promise<{
    accessToken: string;
    profile: CitizenProfileDto;
  }> {
    try {
      const res = await request<{ accessToken: string; profile: CitizenProfileDto }>('/auth/citizen/zalo-login', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setCitizenToken(res.accessToken);
      return res;
    } catch {
      const demoProfile: CitizenProfileDto = {
        id: 'citizen-demo-1',
        zaloUserId: payload.zaloUserId,
        fullName: payload.fullName || 'Nguyễn Thị Lan Anh',
        phone: payload.phone || '0987654321',
        cccdNumber: '001195012345',
        addressDetail: 'Số 18 ngõ 42 Thị Cấm',
        neighborhoodId: 'nb-TDP-01',
        neighborhoodName: 'Tổ dân phố số 1 - Thị Cấm',
        isIdentityLinked: true,
      };
      setCitizenToken('demo-offline-token');
      return { accessToken: 'demo-offline-token', profile: demoProfile };
    }
  },

  async linkIdentity(payload: {
    fullName: string;
    phone: string;
    cccdNumber?: string;
    neighborhoodId?: string;
    addressDetail?: string;
  }): Promise<CitizenProfileDto> {
    try {
      return await request<CitizenProfileDto>('/auth/citizen/link-identity', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
    } catch {
      const nb = FALLBACK_NEIGHBORHOODS.find((n) => n.id === payload.neighborhoodId);
      return {
        id: 'citizen-demo-1',
        zaloUserId: 'zalo-demo-xuan-phuong-01',
        fullName: payload.fullName,
        phone: payload.phone,
        cccdNumber: payload.cccdNumber || null,
        addressDetail: payload.addressDetail || null,
        neighborhoodId: payload.neighborhoodId || null,
        neighborhoodName: nb?.displayName || null,
        isIdentityLinked: true,
      };
    }
  },

  async getProcedures(): Promise<ProcedureDto[]> {
    try {
      return await request<ProcedureDto[]>('/procedures');
    } catch {
      return FALLBACK_PROCEDURES;
    }
  },

  async getAnnouncements(neighborhoodId?: string): Promise<AnnouncementDto[]> {
    try {
      const qs = neighborhoodId ? `?neighborhoodId=${encodeURIComponent(neighborhoodId)}` : '';
      return await request<AnnouncementDto[]>(`/announcements/public${qs}`);
    } catch {
      if (!neighborhoodId) return FALLBACK_ANNOUNCEMENTS;
      return FALLBACK_ANNOUNCEMENTS.filter(
        (a) => a.targetNeighborhoodIds.length === 0 || a.targetNeighborhoodIds.includes(neighborhoodId),
      );
    }
  },

  async getPublicReports(): Promise<FieldReportDto[]> {
    try {
      return await request<FieldReportDto[]>('/field-reports/public');
    } catch {
      return FALLBACK_PUBLIC_REPORTS;
    }
  },

  async getMyReports(): Promise<FieldReportDto[]> {
    try {
      return await request<FieldReportDto[]>('/field-reports/my');
    } catch {
      return FALLBACK_PUBLIC_REPORTS.slice(0, 1);
    }
  },

  async submitReport(payload: {
    title: string;
    description: string;
    category: FieldReportCategory;
    neighborhoodId?: string;
    addressText?: string;
    lat?: number;
    lng?: number;
    mediaUrls?: string[];
    isAnonymousToPublic?: boolean;
  }): Promise<FieldReportDto> {
    try {
      return await request<FieldReportDto>('/field-reports', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch {
      const nb = FALLBACK_NEIGHBORHOODS.find((n) => n.id === payload.neighborhoodId);
      return {
        id: `rep-${Date.now()}`,
        reportCode: `PA-XP-${Math.floor(100000 + Math.random() * 900000)}`,
        title: payload.title,
        description: payload.description,
        category: payload.category,
        status: 'SUBMITTED' as FieldReportDto['status'],
        neighborhoodId: payload.neighborhoodId || null,
        neighborhoodName: nb?.displayName || null,
        addressText: payload.addressText || null,
        lat: payload.lat || null,
        lng: payload.lng || null,
        mediaUrls: payload.mediaUrls || [],
        isAnonymousToPublic: Boolean(payload.isAnonymousToPublic),
        isPublicApproved: false,
        reporterDisplayName: payload.isAnonymousToPublic ? 'Công dân ẩn danh' : 'Nguyễn Thị Lan Anh',
        responseNote: null,
        responseMediaUrls: [],
        assignedOfficialName: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }
  },

  async getMyDossiers(): Promise<DossierDto[]> {
    try {
      return await request<DossierDto[]>('/dossiers/my');
    } catch {
      return FALLBACK_MY_DOSSIERS;
    }
  },

  async submitDossier(payload: {
    procedureId: string;
    formData: Record<string, unknown>;
    attachmentUrls?: string[];
  }): Promise<DossierDto> {
    try {
      return await request<DossierDto>('/dossiers', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch {
      const proc = FALLBACK_PROCEDURES.find((p) => p.id === payload.procedureId) || FALLBACK_PROCEDURES[0];
      const code = `HS-XP-${Math.floor(100000 + Math.random() * 900000)}`;
      return {
        id: `dos-${Date.now()}`,
        dossierCode: code,
        procedureId: proc.id,
        procedureName: proc.name,
        procedureCode: proc.code,
        citizenName: 'Nguyễn Thị Lan Anh',
        citizenPhone: '0987654321',
        status: 'SUBMITTED' as DossierDto['status'],
        paymentStatus: (proc.feeAmount > 0 ? 'UNPAID' : 'WAIVED') as DossierDto['paymentStatus'],
        feeAmount: proc.feeAmount,
        vietQrUrl:
          proc.feeAmount > 0
            ? `https://img.vietqr.io/image/970436-0123456789-compact2.png?amount=${proc.feeAmount}&addInfo=PHI%20${code}&accountName=UBND%20PHUONG%20XUAN%20PHUONG`
            : null,
        submittedAt: new Date().toISOString(),
        dueAt: new Date(Date.now() + proc.slaWorkingDays * 86400000).toISOString(),
        isOverdue: false,
        formData: payload.formData,
        attachmentUrls: payload.attachmentUrls || [],
        resultPdfUrl: null,
        resultNote: null,
        ratingScore: null,
        assignedOfficialName: null,
        history: [
          {
            id: `h-${Date.now()}`,
            status: 'SUBMITTED' as DossierDto['status'],
            note: 'Công dân nộp hồ sơ trực tuyến qua Zalo Mini App',
            actorName: 'Nguyễn Thị Lan Anh',
            createdAt: new Date().toISOString(),
          },
        ],
      };
    }
  },

  async rateDossier(id: string, score: number, comment?: string): Promise<void> {
    try {
      await request(`/dossiers/${id}/rate`, {
        method: 'POST',
        body: JSON.stringify({ score, comment }),
      });
    } catch {
      // Handled optimistically in offline demo
    }
  },

  async getMyAppointments(): Promise<AppointmentDto[]> {
    try {
      return await request<AppointmentDto[]>('/appointments/my');
    } catch {
      return FALLBACK_MY_APPOINTMENTS;
    }
  },

  async bookAppointment(payload: {
    procedureId: string;
    slotDate: string;
    slotTime: string;
    note?: string;
  }): Promise<AppointmentDto> {
    try {
      return await request<AppointmentDto>('/appointments', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch {
      const proc = FALLBACK_PROCEDURES.find((p) => p.id === payload.procedureId) || FALLBACK_PROCEDURES[0];
      return {
        id: `apt-${Date.now()}`,
        bookingCode: `LH-XP-${Math.floor(1000 + Math.random() * 9000)}`,
        qrCodeToken: `XP-QR-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
        procedureName: proc.name,
        citizenName: 'Nguyễn Thị Lan Anh',
        citizenPhone: '0987654321',
        slotDate: payload.slotDate,
        slotTime: payload.slotTime,
        status: 'SCHEDULED' as AppointmentDto['status'],
        note: payload.note || null,
        createdAt: new Date().toISOString(),
      };
    }
  },
};
