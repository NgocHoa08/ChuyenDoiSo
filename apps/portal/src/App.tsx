import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  CalendarCheck,
  Megaphone,
  Bell,
  Shield,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  Send,
  Eye,
  Star,
} from 'lucide-react';
import {
  ANNOUNCEMENT_CATEGORY_LABELS,
  AnnouncementCategory,
  AnnouncementDto,
  AppointmentDto,
  AppointmentStatus,
  DOSSIER_STATUS_LABELS,
  DashboardSummaryDto,
  DossierDto,
  DossierStatus,
  FIELD_REPORT_CATEGORY_LABELS,
  FIELD_REPORT_STATUS_LABELS,
  FieldReportDto,
  FieldReportStatus,
  NeighborhoodDto,
  OfficialUserDto,
  PaymentStatus,
  ROLE_LABELS,
} from '@xp/shared';
import { DEMO_OFFICIALS, portalApi, setPortalToken } from './services/api';

type SectionKey = 'dashboard' | 'dossiers' | 'appointments' | 'reports' | 'announcements' | 'admin';

export function App() {
  const [user, setUser] = useState<OfficialUserDto | null>(null);
  const [isOfflineDemo, setIsOfflineDemo] = useState(false);
  const [username, setUsername] = useState('lanhdao');
  const [password, setPassword] = useState('123456');
  const [section, setSection] = useState<SectionKey>('dashboard');

  const [neighborhoods, setNeighborhoods] = useState<NeighborhoodDto[]>([]);
  const [dashboard, setDashboard] = useState<DashboardSummaryDto | null>(null);
  const [dossiers, setDossiers] = useState<DossierDto[]>([]);
  const [appointments, setAppointments] = useState<AppointmentDto[]>([]);
  const [reports, setReports] = useState<FieldReportDto[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementDto[]>([]);
  const [officials, setOfficials] = useState<OfficialUserDto[]>([]);
  const [auditLogs, setAuditLogs] = useState<Array<{ id: string; actorName: string; action: string; entityType: string; createdAt: string }>>([]);

  // Quick interactive inputs
  const [qrInput, setQrInput] = useState('');
  const [qrMessage, setQrMessage] = useState<string | null>(null);
  const [newNoticeTitle, setNewNoticeTitle] = useState('');
  const [newNoticeSummary, setNewNoticeSummary] = useState('');
  const [newNoticeContent, setNewNoticeContent] = useState('');
  const [newNoticeCat, setNewNoticeCat] = useState<AnnouncementCategory>(AnnouncementCategory.NOTICE);
  const [newNoticeEmergency, setNewNoticeEmergency] = useState(false);
  const [newNoticeAreas, setNewNoticeAreas] = useState<string[]>([]);

  const loadAllData = async () => {
    const [nbs, dash, dos, apts, reps, anns, offs, logs] = await Promise.all([
      portalApi.getNeighborhoods(),
      portalApi.getDashboard(),
      portalApi.getDossiers(),
      portalApi.getAppointments(),
      portalApi.getFieldReports(),
      portalApi.getAnnouncements(),
      portalApi.getOfficials(),
      portalApi.getAuditLogs(),
    ]);
    setNeighborhoods(nbs);
    setDashboard(dash);
    setDossiers(dos);
    setAppointments(apts);
    setReports(reps);
    setAnnouncements(anns);
    setOfficials(offs);
    setAuditLogs(logs);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await portalApi.login(username, password);
    setUser(res.user);
    setIsOfflineDemo(res.isOfflineDemo);
  };

  useEffect(() => {
    if (user) {
      loadAllData();
    }
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#EBF5FF] via-[#F3F6FA] to-white flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 max-w-md w-full p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#1A73E8] text-white flex items-center justify-center font-bold text-xl shadow-md">
              XP
            </div>
            <h1 className="text-xl font-bold text-slate-900">Cổng Điều hành Chính quyền số</h1>
            <p className="text-sm text-slate-500">UBND Phường Xuân Phương · 20 Tổ dân phố</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tên đăng nhập cán bộ</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#1A73E8]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mật khẩu</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#1A73E8]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#1A73E8] text-white font-semibold text-sm hover:bg-blue-700 shadow-sm"
            >
              Đăng nhập hệ thống
            </button>
          </form>

          <div className="border-t border-slate-100 pt-4">
            <div className="text-xs font-semibold text-slate-500 mb-2">Chọn nhanh vai trò thử nghiệm (mật khẩu: 123456):</div>
            <div className="flex flex-wrap gap-1.5">
              {DEMO_OFFICIALS.map((o) => (
                <button
                  key={o.username}
                  type="button"
                  onClick={() => setUsername(o.username)}
                  className={`text-xs px-2.5 py-1.5 rounded-lg border transition ${
                    username === o.username
                      ? 'bg-[#E8F3FF] border-[#1A73E8] text-[#1A73E8] font-semibold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {o.username} ({ROLE_LABELS[o.role].split(' ')[0]})
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{ key: SectionKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { key: 'dashboard', label: 'Dashboard IOC', icon: LayoutDashboard },
    { key: 'dossiers', label: 'Hồ sơ Một cửa', icon: FileText },
    { key: 'appointments', label: 'Lịch hẹn & QR', icon: CalendarCheck },
    { key: 'reports', label: 'Phản ánh hiện trường', icon: Megaphone },
    { key: 'announcements', label: 'Thông báo & Cảnh báo', icon: Bell },
    { key: 'admin', label: 'Phân quyền & Nhật ký', icon: Shield },
  ];

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qrInput.trim()) return;
    await portalApi.checkInAppointment(qrInput.trim());
    setAppointments((prev) =>
      prev.map((a) =>
        a.qrCodeToken === qrInput.trim() || a.bookingCode === qrInput.trim()
          ? { ...a, status: AppointmentStatus.CHECKED_IN }
          : a,
      ),
    );
    setQrMessage(`Đã check-in thành công mã: ${qrInput.trim()}`);
    setQrInput('');
  };

  const handlePublishNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoticeTitle.trim() || !newNoticeContent.trim()) return;
    const created = await portalApi.createAnnouncement({
      title: newNoticeTitle.trim(),
      summary: newNoticeSummary.trim() || newNoticeContent.slice(0, 100),
      content: newNoticeContent.trim(),
      category: newNoticeCat,
      isEmergency: newNoticeEmergency,
      targetNeighborhoodIds: newNoticeAreas,
      publishImmediately: true,
    });
    setAnnouncements((prev) => [created, ...prev]);
    setNewNoticeTitle('');
    setNewNoticeSummary('');
    setNewNoticeContent('');
    setNewNoticeEmergency(false);
    setNewNoticeAreas([]);
  };

  return (
    <div className="min-h-screen flex bg-[#F3F6FA]">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between p-4 shrink-0">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 rounded-xl bg-[#1A73E8] text-white flex items-center justify-center font-bold">
              XP
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">UBND P. Xuân Phương</div>
              <div className="text-[11px] text-slate-500">Chính quyền số MVP</div>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setSection(item.key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                    active ? 'bg-[#E8F3FF] text-[#1A73E8] font-semibold' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-100 pt-4 space-y-2">
          <div className="px-2">
            <div className="text-xs font-bold text-slate-900 truncate">{user.fullName}</div>
            <div className="text-[11px] text-[#1A73E8] font-medium">{ROLE_LABELS[user.role]}</div>
          </div>
          <button
            onClick={() => {
              setPortalToken(null);
              setUser(null);
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            <LogOut className="w-4 h-4" /> Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-6">
          <header className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {navItems.find((n) => n.key === section)?.label}
              </h1>
              <p className="text-sm text-slate-500">
                Liên thông hai chiều với Zalo Mini App UBND Phường Xuân Phương
              </p>
            </div>
            {isOfflineDemo && (
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                Chế độ Demo (chưa kết nối Supabase)
              </span>
            )}
          </header>

          {/* 1. DASHBOARD IOC */}
          {section === 'dashboard' && dashboard && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                  <div className="text-xs font-semibold text-slate-500">Tổng hồ sơ TTHC</div>
                  <div className="text-3xl font-bold text-slate-900 mt-1">{dashboard.totalDossiers}</div>
                  <div className="text-xs text-emerald-600 mt-2 font-medium">
                    Đúng hạn SLA: {dashboard.onTimeRate}%
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                  <div className="text-xs font-semibold text-slate-500">Hồ sơ quá hạn SLA</div>
                  <div className="text-3xl font-bold text-red-600 mt-1">{dashboard.overdueDossiers}</div>
                  <div className="text-xs text-slate-500 mt-2">Cần đôn đốc giải quyết ngay</div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                  <div className="text-xs font-semibold text-slate-500">Phản ánh hiện trường</div>
                  <div className="text-3xl font-bold text-[#1A73E8] mt-1">
                    {dashboard.resolvedFieldReports}/{dashboard.totalFieldReports}
                  </div>
                  <div className="text-xs text-slate-500 mt-2">Đã xử lý & phản hồi công dân</div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                  <div className="text-xs font-semibold text-slate-500">Mức độ hài lòng (CQ-08)</div>
                  <div className="text-3xl font-bold text-amber-500 mt-1 flex items-center gap-1.5">
                    {dashboard.averageSatisfaction} <Star className="w-6 h-6 fill-amber-400 text-amber-400" />
                  </div>
                  <div className="text-xs text-slate-500 mt-2">Trên {dashboard.totalRatings} lượt đánh giá</div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                <h2 className="text-base font-bold text-slate-900 mb-3">
                  Phạm vi địa bàn quản lý — 20 Tổ dân phố Phường Xuân Phương
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                  {neighborhoods.map((nb) => (
                    <div
                      key={nb.id}
                      className="text-xs bg-[#F3F6FA] border border-slate-200 rounded-xl px-3 py-2 font-medium text-slate-700"
                    >
                      {nb.displayName}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. HỒ SƠ MỘT CỬA (CQ-05..07) */}
          {section === 'dossiers' && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-100">
                  <tr>
                    <th className="px-4 py-3">Mã hồ sơ</th>
                    <th className="px-4 py-3">Thủ tục / Công dân</th>
                    <th className="px-4 py-3">Trạng thái & SLA</th>
                    <th className="px-4 py-3">Phí VietQR</th>
                    <th className="px-4 py-3">Thao tác nghiệp vụ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dossiers.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#1A73E8]">{d.dossierCode}</td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900">{d.procedureName}</div>
                        <div className="text-xs text-slate-500">
                          {d.citizenName} · {d.citizenPhone}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-[#E8F3FF] text-[#1A73E8]">
                          {DOSSIER_STATUS_LABELS[d.status]}
                        </span>
                        {d.isOverdue && (
                          <div className="text-[11px] text-red-600 font-semibold flex items-center gap-1 mt-1">
                            <AlertTriangle className="w-3 h-3" /> Quá hạn SLA
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        {d.feeAmount > 0 ? (
                          <div>
                            <div className="font-semibold">{d.feeAmount.toLocaleString('vi-VN')} đ</div>
                            <div className={d.paymentStatus === PaymentStatus.PAID ? 'text-emerald-600' : 'text-amber-600'}>
                              {d.paymentStatus === PaymentStatus.PAID ? 'Đã thanh toán' : 'Chưa thanh toán'}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">Miễn phí</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {d.status === DossierStatus.SUBMITTED && (
                            <button
                              onClick={async () => {
                                await portalApi.updateDossierStatus(d.id, DossierStatus.PROCESSING, 'Đã tiếp nhận và phân luồng xử lý');
                                setDossiers((prev) => prev.map((x) => (x.id === d.id ? { ...x, status: DossierStatus.PROCESSING } : x)));
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-[#1A73E8] text-white text-xs font-semibold"
                            >
                              Tiếp nhận
                            </button>
                          )}
                          {d.feeAmount > 0 && d.paymentStatus !== PaymentStatus.PAID && (
                            <button
                              onClick={async () => {
                                await portalApi.confirmPayment(d.id);
                                setDossiers((prev) => prev.map((x) => (x.id === d.id ? { ...x, paymentStatus: PaymentStatus.PAID } : x)));
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-semibold"
                            >
                              Xác nhận thu phí
                            </button>
                          )}
                          {d.status !== DossierStatus.COMPLETED && (
                            <button
                              onClick={async () => {
                                await portalApi.issueResult(
                                  d.id,
                                  'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                                  'Đã ký số và phát hành kết quả điện tử vào Ví kết quả công dân',
                                );
                                setDossiers((prev) => prev.map((x) => (x.id === d.id ? { ...x, status: DossierStatus.COMPLETED } : x)));
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                            >
                              Trả kết quả PDF
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 3. LỊCH HẸN & QR CHECK-IN */}
          {section === 'appointments' && (
            <div className="space-y-4">
              <form onSubmit={handleCheckIn} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex gap-3 items-center">
                <QrCode className="w-6 h-6 text-[#1A73E8] shrink-0" />
                <input
                  value={qrInput}
                  onChange={(e) => setQrInput(e.target.value)}
                  placeholder="Nhập hoặc quét mã QR Check-in (VD: XP-QR-A1B2C3D4 hoặc LH-XP-0001)..."
                  className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#1A73E8] text-white text-sm font-semibold">
                  Check-in Quầy Một cửa
                </button>
              </form>
              {qrMessage && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> {qrMessage}
                </div>
              )}

              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-100">
                    <tr>
                      <th className="px-4 py-3">Mã hẹn / QR Token</th>
                      <th className="px-4 py-3">Công dân</th>
                      <th className="px-4 py-3">Thủ tục</th>
                      <th className="px-4 py-3">Khung giờ</th>
                      <th className="px-4 py-3">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {appointments.map((a) => (
                      <tr key={a.id}>
                        <td className="px-4 py-3 font-mono text-xs">
                          <div className="font-bold text-[#1A73E8]">{a.bookingCode}</div>
                          <div className="text-slate-400">{a.qrCodeToken}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold">{a.citizenName}</div>
                          <div className="text-xs text-slate-500">{a.citizenPhone}</div>
                        </td>
                        <td className="px-4 py-3 text-xs">{a.procedureName}</td>
                        <td className="px-4 py-3 text-xs font-semibold">
                          {a.slotTime} · {a.slotDate}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                              a.status === AppointmentStatus.CHECKED_IN
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-[#E8F3FF] text-[#1A73E8]'
                            }`}
                          >
                            {a.status === AppointmentStatus.CHECKED_IN ? 'Đã Check-in' : 'Đã đặt lịch'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. PHẢN ÁNH HIỆN TRƯỜNG (KIỂM DUYỆT & XỬ LÝ) */}
          {section === 'reports' && (
            <div className="space-y-3">
              {reports.map((rep) => (
                <div key={rep.id} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#1A73E8]">{rep.reportCode}</span>
                        <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {FIELD_REPORT_CATEGORY_LABELS[rep.category]}
                        </span>
                        {rep.neighborhoodName && (
                          <span className="text-xs px-2 py-0.5 rounded bg-[#E8F3FF] text-[#1A73E8]">
                            {rep.neighborhoodName}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-1">{rep.title}</h3>
                      <p className="text-sm text-slate-600 mt-1">{rep.description}</p>
                    </div>
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-50 text-amber-800 shrink-0">
                      {FIELD_REPORT_STATUS_LABELS[rep.status]}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                    <div className="text-xs text-slate-500">
                      Công dân gửi: <strong>{rep.reporterDisplayName}</strong>{' '}
                      {rep.isAnonymousToPublic && '(Yêu cầu ẩn danh công khai)'}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={async () => {
                          const next = !rep.isPublicApproved;
                          await portalApi.updateFieldReport(rep.id, { isPublicApproved: next });
                          setReports((prev) => prev.map((r) => (r.id === rep.id ? { ...r, isPublicApproved: next } : r)));
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 border ${
                          rep.isPublicApproved
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {rep.isPublicApproved ? 'Đang công khai Mini App' : 'Duyệt công khai'}
                      </button>

                      {rep.status !== FieldReportStatus.RESOLVED && (
                        <button
                          onClick={async () => {
                            const note = 'UBND Phường Xuân Phương đã kiểm tra hiện trường và khắc phục hoàn chỉnh.';
                            await portalApi.updateFieldReport(rep.id, {
                              status: FieldReportStatus.RESOLVED,
                              isPublicApproved: true,
                              responseNote: note,
                            });
                            setReports((prev) =>
                              prev.map((r) =>
                                r.id === rep.id
                                  ? { ...r, status: FieldReportStatus.RESOLVED, isPublicApproved: true, responseNote: note }
                                  : r,
                              ),
                            );
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#1A73E8] text-white text-xs font-semibold"
                        >
                          Hoàn thành & Phản hồi Zalo
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 5. THÔNG BÁO & CẢNH BÁO KHẨN (CQ-10) */}
          {section === 'announcements' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form onSubmit={handlePublishNotice} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-3.5">
                <h2 className="text-base font-bold text-slate-900">Soạn & Phát thông báo lên Zalo Mini App</h2>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tiêu đề *</label>
                  <input
                    required
                    value={newNoticeTitle}
                    onChange={(e) => setNewNoticeTitle(e.target.value)}
                    placeholder="VD: Lịch tiêm chủng mở rộng tại Trạm Y tế Phường..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Danh mục</label>
                    <select
                      value={newNoticeCat}
                      onChange={(e) => setNewNoticeCat(e.target.value as AnnouncementCategory)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                    >
                      {Object.entries(ANNOUNCEMENT_CATEGORY_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <label className="flex items-center gap-2 pt-5 cursor-pointer text-xs font-semibold text-red-600">
                    <input
                      type="checkbox"
                      checked={newNoticeEmergency}
                      onChange={(e) => setNewNoticeEmergency(e.target.checked)}
                    />
                    Ghim Cảnh báo khẩn cấp (ZNS)
                  </label>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tóm tắt ngắn</label>
                  <input
                    value={newNoticeSummary}
                    onChange={(e) => setNewNoticeSummary(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nội dung chi tiết *</label>
                  <textarea
                    required
                    rows={4}
                    value={newNoticeContent}
                    onChange={(e) => setNewNoticeContent(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#1A73E8] text-white font-semibold text-sm flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" /> Phát hành ngay tới Công dân
                </button>
              </form>

              <div className="space-y-3">
                <h2 className="text-base font-bold text-slate-900">Bản tin đã phát hành ({announcements.length})</h2>
                {announcements.map((a) => (
                  <div key={a.id} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                          a.isEmergency ? 'bg-red-50 text-red-600' : 'bg-[#E8F3FF] text-[#1A73E8]'
                        }`}
                      >
                        {ANNOUNCEMENT_CATEGORY_LABELS[a.category]}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {new Date(a.publishedAt || a.createdAt).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-slate-900">{a.title}</div>
                    <div className="text-xs text-slate-600">{a.summary}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. PHÂN QUYỀN & NHẬT KÝ (CQ-11) */}
          {section === 'admin' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-3">
                <h2 className="text-base font-bold text-slate-900">Tài khoản cán bộ & Phân quyền RBAC (5 vai trò)</h2>
                <div className="divide-y divide-slate-100">
                  {officials.map((o) => (
                    <div key={o.id} className="py-3 flex items-center justify-between">
                      <div>
                        <div className="text-sm font-bold text-slate-900">{o.fullName}</div>
                        <div className="text-xs text-slate-500">
                          @{o.username} · {o.department}
                        </div>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#E8F3FF] text-[#1A73E8]">
                        {ROLE_LABELS[o.role]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-3">
                <h2 className="text-base font-bold text-slate-900">Nhật ký truy cập & thao tác (Audit Logs)</h2>
                <div className="divide-y divide-slate-100">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="py-2.5 text-xs flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-900">{log.actorName}</span> ·{' '}
                        <span className="font-mono text-[#1A73E8]">{log.action}</span> ({log.entityType})
                      </div>
                      <span className="text-slate-400">{new Date(log.createdAt).toLocaleTimeString('vi-VN')}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
