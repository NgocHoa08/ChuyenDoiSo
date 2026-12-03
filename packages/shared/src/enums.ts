export enum OfficialRole {
  WARD_ADMIN = 'WARD_ADMIN',
  LEADER = 'LEADER',
  ONE_STOP_OFFICER = 'ONE_STOP_OFFICER',
  SPECIALIST = 'SPECIALIST',
  AREA_OFFICER = 'AREA_OFFICER',
}

export enum SubmissionMode {
  ONLINE = 'ONLINE',
  APPOINTMENT_ONLY = 'APPOINTMENT_ONLY',
  EXTERNAL_PORTAL = 'EXTERNAL_PORTAL',
}

export enum DossierStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  RECEIVED = 'RECEIVED',
  SUPPLEMENT_REQUIRED = 'SUPPLEMENT_REQUIRED',
  PROCESSING = 'PROCESSING',
  PENDING_PAYMENT = 'PENDING_PAYMENT',
  COMPLETED = 'COMPLETED',
  REJECTED = 'REJECTED',
}

export enum AppointmentStatus {
  SCHEDULED = 'SCHEDULED',
  CHECKED_IN = 'CHECKED_IN',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW',
}

export enum PaymentStatus {
  UNPAID = 'UNPAID',
  PENDING = 'PENDING',
  PAID = 'PAID',
  WAIVED = 'WAIVED',
}

export enum FieldReportCategory {
  INFRASTRUCTURE = 'INFRASTRUCTURE',
  SANITATION = 'SANITATION',
  SECURITY_ORDER = 'SECURITY_ORDER',
  CONSTRUCTION = 'CONSTRUCTION',
  PUBLIC_SERVICE = 'PUBLIC_SERVICE',
  OTHER = 'OTHER',
}

export enum FieldReportStatus {
  SUBMITTED = 'SUBMITTED',
  VERIFIED = 'VERIFIED',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  REJECTED = 'REJECTED',
}

export enum AnnouncementCategory {
  NOTICE = 'NOTICE',
  EMERGENCY = 'EMERGENCY',
  EVENT = 'EVENT',
  GUIDE = 'GUIDE',
}

export enum AnnouncementStatus {
  DRAFT = 'DRAFT',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export const ROLE_LABELS: Record<OfficialRole, string> = {
  [OfficialRole.WARD_ADMIN]: 'Quản trị hệ thống Phường',
  [OfficialRole.LEADER]: 'Lãnh đạo UBND Phường',
  [OfficialRole.ONE_STOP_OFFICER]: 'Cán bộ Bộ phận Một cửa',
  [OfficialRole.SPECIALIST]: 'Chuyên viên chuyên môn',
  [OfficialRole.AREA_OFFICER]: 'Cán bộ thông tin / Tổ trưởng TDP',
};

export const DOSSIER_STATUS_LABELS: Record<DossierStatus, string> = {
  [DossierStatus.DRAFT]: 'Bản nháp',
  [DossierStatus.SUBMITTED]: 'Mới nộp trực tuyến',
  [DossierStatus.RECEIVED]: 'Đã tiếp nhận',
  [DossierStatus.SUPPLEMENT_REQUIRED]: 'Yêu cầu bổ sung',
  [DossierStatus.PROCESSING]: 'Đang giải quyết',
  [DossierStatus.PENDING_PAYMENT]: 'Chờ thanh toán phí',
  [DossierStatus.COMPLETED]: 'Đã trả kết quả',
  [DossierStatus.REJECTED]: 'Từ chối giải quyết',
};

export const FIELD_REPORT_STATUS_LABELS: Record<FieldReportStatus, string> = {
  [FieldReportStatus.SUBMITTED]: 'Mới tiếp nhận',
  [FieldReportStatus.VERIFIED]: 'Đã xác minh & phân công',
  [FieldReportStatus.IN_PROGRESS]: 'Đang xử lý hiện trường',
  [FieldReportStatus.RESOLVED]: 'Đã hoàn thành',
  [FieldReportStatus.REJECTED]: 'Không thuộc thẩm quyền',
};

export const FIELD_REPORT_CATEGORY_LABELS: Record<FieldReportCategory, string> = {
  [FieldReportCategory.INFRASTRUCTURE]: 'Hạ tầng giao thông & chiếu sáng',
  [FieldReportCategory.SANITATION]: 'Vệ sinh môi trường & thoát nước',
  [FieldReportCategory.SECURITY_ORDER]: 'An ninh trật tự & lấn chiếm vỉa hè',
  [FieldReportCategory.CONSTRUCTION]: 'Trật tự xây dựng & đất đai',
  [FieldReportCategory.PUBLIC_SERVICE]: 'Thái độ phục vụ & thủ tục hành chính',
  [FieldReportCategory.OTHER]: 'Kiến nghị khác',
};

export const ANNOUNCEMENT_CATEGORY_LABELS: Record<AnnouncementCategory, string> = {
  [AnnouncementCategory.NOTICE]: 'Thông báo',
  [AnnouncementCategory.EMERGENCY]: 'Cảnh báo khẩn',
  [AnnouncementCategory.EVENT]: 'Sự kiện',
  [AnnouncementCategory.GUIDE]: 'Hướng dẫn',
};
