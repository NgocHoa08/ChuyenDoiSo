import {
  AnnouncementCategory,
  AnnouncementStatus,
  AppointmentStatus,
  DossierStatus,
  FieldReportCategory,
  FieldReportStatus,
  OfficialRole,
  PaymentStatus,
  SubmissionMode,
} from './enums';

export interface ProcedureFormField {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'date' | 'select' | 'file';
  required: boolean;
  placeholder?: string;
  options?: string[];
}

export interface TenantPublicConfig {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  subtitle: string;
  hotlineUbnd: string;
  hotlinePolice: string;
  address: string;
  primaryColor: string;
  zaloOaId: string;
  logoUrl?: string | null;
}

export interface NeighborhoodDto {
  id: string;
  orderNumber: number;
  code: string;
  areaName: string;
  displayName: string;
}

export interface CitizenProfileDto {
  id: string;
  zaloUserId: string;
  fullName: string;
  phone?: string | null;
  cccdNumber?: string | null;
  addressDetail?: string | null;
  neighborhoodId?: string | null;
  neighborhoodName?: string | null;
  isIdentityLinked: boolean;
  avatarUrl?: string | null;
}

export interface ProcedureDto {
  id: string;
  code: string;
  name: string;
  sector: string;
  description: string;
  requiredDocs: string[];
  submissionMode: SubmissionMode;
  slaWorkingDays: number;
  feeAmount: number;
  externalPortalUrl?: string | null;
  formSchema: ProcedureFormField[];
}

export interface DossierDto {
  id: string;
  dossierCode: string;
  procedureId: string;
  procedureName: string;
  procedureCode: string;
  citizenName: string;
  citizenPhone?: string | null;
  status: DossierStatus;
  paymentStatus: PaymentStatus;
  feeAmount: number;
  vietQrUrl?: string | null;
  submittedAt: string;
  dueAt: string;
  isOverdue: boolean;
  formData: Record<string, unknown>;
  attachmentUrls: string[];
  resultPdfUrl?: string | null;
  resultNote?: string | null;
  ratingScore?: number | null;
  assignedOfficialName?: string | null;
  history: Array<{
    id: string;
    status: DossierStatus;
    note: string;
    actorName: string;
    createdAt: string;
  }>;
}

export interface AppointmentDto {
  id: string;
  bookingCode: string;
  qrCodeToken: string;
  procedureName: string;
  citizenName: string;
  citizenPhone: string;
  slotDate: string;
  slotTime: string;
  status: AppointmentStatus;
  note?: string | null;
  createdAt: string;
}

export interface FieldReportDto {
  id: string;
  reportCode: string;
  title: string;
  description: string;
  category: FieldReportCategory;
  status: FieldReportStatus;
  neighborhoodId?: string | null;
  neighborhoodName?: string | null;
  addressText?: string | null;
  lat?: number | null;
  lng?: number | null;
  mediaUrls: string[];
  isAnonymousToPublic: boolean;
  isPublicApproved: boolean;
  reporterDisplayName: string;
  responseNote?: string | null;
  responseMediaUrls: string[];
  assignedOfficialName?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AnnouncementDto {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: AnnouncementCategory;
  status: AnnouncementStatus;
  isEmergency: boolean;
  coverImageUrl?: string | null;
  targetNeighborhoodIds: string[];
  publishedAt?: string | null;
  createdAt: string;
}

export interface DashboardSummaryDto {
  totalDossiers: number;
  onTimeRate: number;
  onlineSubmissionRate: number;
  overdueDossiers: number;
  pendingAppointmentsToday: number;
  totalFieldReports: number;
  resolvedFieldReports: number;
  averageSatisfaction: number;
  totalRatings: number;
  dossiersByStatus: Record<string, number>;
  reportsByCategory: Record<string, number>;
}

export interface OfficialUserDto {
  id: string;
  username: string;
  fullName: string;
  role: OfficialRole;
  department?: string | null;
  neighborhoodIds: string[];
  isActive: boolean;
}
