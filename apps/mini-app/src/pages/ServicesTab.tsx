import React, { useState } from 'react';
import {
  Search,
  Clock,
  ExternalLink,
  Calendar,
  FileCheck2,
  QrCode,
  Star,
  Download,
  CheckCircle2,
  X,
  ChevronLeft,
} from 'lucide-react';
import {
  AppointmentDto,
  DOSSIER_STATUS_LABELS,
  DossierDto,
  DossierStatus,
  PaymentStatus,
  ProcedureDto,
  SubmissionMode,
} from '@xp/shared';
import { openExternalPortalSafe } from '../services/zalo';

interface ServicesTabProps {
  initialSubTab?: 'procedures' | 'dossiers' | 'appointments';
  onBack?: () => void;
  procedures: ProcedureDto[];
  dossiers: DossierDto[];
  appointments: AppointmentDto[];
  requireIdentity: (reason: string, action: () => void) => void;
  onSubmitDossier: (procedureId: string, formData: Record<string, unknown>) => Promise<DossierDto>;
  onBookAppointment: (procedureId: string, slotDate: string, slotTime: string, note: string) => Promise<AppointmentDto>;
  onRateDossier: (dossierId: string, score: number, comment: string) => Promise<void>;
}

const TIME_SLOTS = ['08:00 - 08:30', '08:30 - 09:00', '09:30 - 10:00', '10:00 - 10:30', '14:00 - 14:30', '15:00 - 15:30'];

export const ServicesTab: React.FC<ServicesTabProps> = ({
  initialSubTab = 'procedures',
  onBack,
  procedures,
  dossiers,
  appointments,
  requireIdentity,
  onSubmitDossier,
  onBookAppointment,
  onRateDossier,
}) => {
  const [subTab, setSubTab] = useState<'procedures' | 'dossiers' | 'appointments'>(initialSubTab);
  const [search, setSearch] = useState('');
  const [selectedProc, setSelectedProc] = useState<ProcedureDto | null>(null);
  const [modalMode, setModalMode] = useState<'ONLINE' | 'APPOINTMENT' | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [slotDate, setSlotDate] = useState(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [slotTime, setSlotTime] = useState(TIME_SLOTS[0]);
  const [slotNote, setSlotNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [qrDossier, setQrDossier] = useState<DossierDto | null>(null);
  const [ratingDossier, setRatingDossier] = useState<DossierDto | null>(null);
  const [ratingScore, setRatingScore] = useState(5);
  const [ratingComment, setRatingComment] = useState('');

  const filteredProcedures = procedures.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sector.toLowerCase().includes(search.toLowerCase()) ||
      p.code.toLowerCase().includes(search.toLowerCase()),
  );

  const startOnlineSubmission = (proc: ProcedureDto) => {
    requireIdentity('Vui lòng xác thực số điện thoại và thông tin công dân để nộp hồ sơ trực tuyến.', () => {
      setSelectedProc(proc);
      setFormValues({});
      setModalMode('ONLINE');
    });
  };

  const startAppointment = (proc: ProcedureDto) => {
    requireIdentity('Vui lòng liên kết số điện thoại để nhận mã QR đặt lịch hẹn Bộ phận Một cửa.', () => {
      setSelectedProc(proc);
      setSlotNote('');
      setModalMode('APPOINTMENT');
    });
  };

  const handleOnlineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProc) return;
    setSubmitting(true);
    try {
      await onSubmitDossier(selectedProc.id, formValues);
      setModalMode(null);
      setSelectedProc(null);
      setSubTab('dossiers');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProc) return;
    setSubmitting(true);
    try {
      await onBookAppointment(selectedProc.id, slotDate, slotTime, slotNote);
      setModalMode(null);
      setSelectedProc(null);
      setSubTab('appointments');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRatingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ratingDossier) return;
    await onRateDossier(ratingDossier.id, ratingScore, ratingComment);
    setRatingDossier(null);
    setRatingComment('');
  };

  return (
    <div className="pb-24 min-h-screen bg-[#F3F6FA]">
      <div className="bg-white px-4 pt-4 pb-3 border-b border-slate-100 sticky top-0 z-20">
        <div className="flex items-center gap-2">
          {onBack && (
            <button onClick={onBack} className="p-1 -ml-1 rounded-full hover:bg-slate-100 text-slate-700">
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          <h1 className="text-lg font-bold text-slate-900">Dịch vụ công Một cửa</h1>
        </div>
        <div className="grid grid-cols-3 gap-1.5 mt-3 bg-[#F3F6FA] p-1 rounded-xl">
          {[
            { id: 'procedures', label: 'Thủ tục (TTHC)' },
            { id: 'dossiers', label: `Hồ sơ (${dossiers.length})` },
            { id: 'appointments', label: `Lịch hẹn (${appointments.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id as typeof subTab)}
              className={`py-2 rounded-lg text-xs font-semibold transition ${
                subTab === tab.id ? 'bg-white text-[#1A73E8] shadow-sm' : 'text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-3">
        {subTab === 'procedures' && (
          <>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm thủ tục (khai sinh, chứng thực, hôn nhân...)"
                className="w-full bg-white rounded-xl pl-10 pr-4 py-2.5 text-sm border border-slate-200 focus:outline-none focus:border-[#1A73E8]"
              />
            </div>

            {filteredProcedures.map((proc) => (
              <div key={proc.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E8F3FF] text-[#1A73E8]">
                    {proc.sector}
                  </span>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {proc.slaWorkingDays} ngày làm việc
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 leading-snug">{proc.name}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{proc.description}</p>

                <div className="text-xs text-slate-500 bg-slate-50 rounded-xl p-2.5">
                  <div className="font-semibold text-slate-700 mb-1">Giấy tờ cần chuẩn bị:</div>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {proc.requiredDocs.map((doc, idx) => (
                      <li key={idx}>{doc}</li>
                    ))}
                  </ul>
                  <div className="mt-1.5 font-semibold text-[#1A73E8]">
                    Lệ phí: {proc.feeAmount > 0 ? `${proc.feeAmount.toLocaleString('vi-VN')} đ` : 'Miễn phí'}
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  {proc.submissionMode === SubmissionMode.ONLINE && (
                    <button
                      onClick={() => startOnlineSubmission(proc)}
                      className="flex-1 py-2.5 rounded-xl bg-[#1A73E8] text-white text-xs font-semibold shadow-sm"
                    >
                      Nộp hồ sơ trực tuyến
                    </button>
                  )}
                  {proc.submissionMode === SubmissionMode.EXTERNAL_PORTAL && proc.externalPortalUrl && (
                    <button
                      onClick={() => openExternalPortalSafe(proc.externalPortalUrl!)}
                      className="flex-1 py-2.5 rounded-xl bg-[#1A73E8] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      Mở Cổng DVC Quốc gia <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    onClick={() => startAppointment(proc)}
                    className={`${
                      proc.submissionMode === SubmissionMode.APPOINTMENT_ONLY
                        ? 'flex-1 bg-[#1A73E8] text-white'
                        : 'px-3.5 bg-[#E8F3FF] text-[#1A73E8]'
                    } py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1`}
                  >
                    <Calendar className="w-3.5 h-3.5" /> Đặt lịch Một cửa
                  </button>
                </div>
              </div>
            ))}
          </>
        )}

        {subTab === 'dossiers' && (
          <div className="space-y-3">
            {dossiers.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">
                Bạn chưa nộp hồ sơ nào. Chọn mục Thủ tục để bắt đầu.
              </div>
            ) : (
              dossiers.map((d) => (
                <div key={d.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold text-[#1A73E8]">{d.dossierCode}</span>
                      <h3 className="text-sm font-bold text-slate-900 mt-0.5">{d.procedureName}</h3>
                    </div>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                        d.status === DossierStatus.COMPLETED
                          ? 'bg-emerald-50 text-emerald-700'
                          : d.isOverdue
                          ? 'bg-red-50 text-red-700'
                          : 'bg-[#E8F3FF] text-[#1A73E8]'
                      }`}
                    >
                      {DOSSIER_STATUS_LABELS[d.status]}
                    </span>
                  </div>

                  <div className="text-xs text-slate-500 flex justify-between">
                    <span>Nộp ngày: {new Date(d.submittedAt).toLocaleDateString('vi-VN')}</span>
                    <span>Hạn trả: {new Date(d.dueAt).toLocaleDateString('vi-VN')}</span>
                  </div>

                  {/* Timeline */}
                  <div className="border-l-2 border-blue-100 pl-3 space-y-2">
                    {d.history.slice(0, 3).map((h) => (
                      <div key={h.id} className="text-xs">
                        <div className="font-semibold text-slate-800">{h.note}</div>
                        <div className="text-[11px] text-slate-400">
                          {h.actorName} · {new Date(h.createdAt).toLocaleString('vi-VN')}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Actions: VietQR payment, PDF Result Wallet, Satisfaction Rating */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {d.feeAmount > 0 && d.paymentStatus !== PaymentStatus.PAID && d.vietQrUrl && (
                      <button
                        onClick={() => setQrDossier(d)}
                        className="flex-1 py-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        <QrCode className="w-4 h-4" /> Thanh toán VietQR ({d.feeAmount.toLocaleString('vi-VN')}đ)
                      </button>
                    )}

                    {d.resultPdfUrl && (
                      <a
                        href={d.resultPdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        <Download className="w-4 h-4" /> Tải kết quả PDF
                      </a>
                    )}

                    {d.status === DossierStatus.COMPLETED && !d.ratingScore && (
                      <button
                        onClick={() => setRatingDossier(d)}
                        className="flex-1 py-2 rounded-xl bg-[#E8F3FF] text-[#1A73E8] text-xs font-semibold flex items-center justify-center gap-1"
                      >
                        <Star className="w-4 h-4" /> Đánh giá hài lòng
                      </button>
                    )}

                    {d.ratingScore && (
                      <div className="w-full text-xs text-emerald-700 bg-emerald-50 rounded-xl px-3 py-2 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Đã đánh giá {d.ratingScore}/5 sao — Cảm ơn ý kiến của bạn!
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {subTab === 'appointments' && (
          <div className="space-y-3">
            {appointments.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">
                Chưa có lịch hẹn tại Bộ phận Một cửa.
              </div>
            ) : (
              appointments.map((apt) => (
                <div key={apt.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1A73E8]">{apt.bookingCode}</span>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E8F3FF] text-[#1A73E8]">
                      {apt.status === 'CHECKED_IN' ? 'Đã check-in' : 'Đã đặt lịch'}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-slate-900">{apt.procedureName}</div>
                  <div className="text-xs text-slate-600">
                    Thời gian: <strong>{apt.slotTime}</strong> · Ngày <strong>{apt.slotDate}</strong>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3 flex items-center justify-between border border-dashed border-slate-300">
                    <div>
                      <div className="text-[11px] text-slate-500">Mã QR Check-in tại Quầy Một cửa</div>
                      <div className="text-sm font-mono font-bold text-slate-900 mt-0.5">{apt.qrCodeToken}</div>
                    </div>
                    <QrCode className="w-10 h-10 text-[#1A73E8]" />
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Modal: Online Dossier Submission */}
      {modalMode === 'ONLINE' && selectedProc && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-[#1A73E8]" />
                <h3 className="font-bold text-slate-900 text-sm">Nộp hồ sơ trực tuyến</h3>
              </div>
              <button onClick={() => setModalMode(null)} className="p-1 text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs font-semibold text-[#1A73E8] mb-3">{selectedProc.name}</p>

            <form onSubmit={handleOnlineSubmit} className="space-y-3">
              {selectedProc.formSchema.map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {field.label} {field.required && '*'}
                  </label>
                  {field.type === 'select' ? (
                    <select
                      required={field.required}
                      value={formValues[field.key] || ''}
                      onChange={(e) => setFormValues((v) => ({ ...v, [field.key]: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
                    >
                      <option value="">-- Chọn --</option>
                      {(field.options || []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <textarea
                      rows={3}
                      required={field.required}
                      placeholder={field.placeholder}
                      value={formValues[field.key] || ''}
                      onChange={(e) => setFormValues((v) => ({ ...v, [field.key]: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  ) : (
                    <input
                      type={field.type === 'date' ? 'date' : 'text'}
                      required={field.required}
                      placeholder={field.placeholder}
                      value={formValues[field.key] || ''}
                      onChange={(e) => setFormValues((v) => ({ ...v, [field.key]: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                    />
                  )}
                </div>
              ))}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#1A73E8] text-white font-semibold text-sm"
              >
                {submitting ? 'Đang gửi hồ sơ...' : 'Gửi hồ sơ đến Bộ phận Một cửa'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Appointment Booking */}
      {modalMode === 'APPOINTMENT' && selectedProc && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-900 text-sm">Đặt lịch hẹn Bộ phận Một cửa</h3>
              <button onClick={() => setModalMode(null)} className="p-1 text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs font-semibold text-[#1A73E8] mb-3">{selectedProc.name}</p>
            <form onSubmit={handleBookSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Ngày hẹn</label>
                <input
                  type="date"
                  required
                  value={slotDate}
                  onChange={(e) => setSlotDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Khung giờ phục vụ</label>
                <div className="grid grid-cols-2 gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      type="button"
                      key={slot}
                      onClick={() => setSlotTime(slot)}
                      className={`py-2 rounded-xl text-xs font-semibold border ${
                        slotTime === slot
                          ? 'bg-[#E8F3FF] border-[#1A73E8] text-[#1A73E8]'
                          : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Ghi chú (tùy chọn)</label>
                <input
                  value={slotNote}
                  onChange={(e) => setSlotNote(e.target.value)}
                  placeholder="VD: Chứng thực 03 bản sao..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#1A73E8] text-white font-semibold text-sm"
              >
                {submitting ? 'Đang tạo lịch hẹn...' : 'Xác nhận đặt lịch & Nhận mã QR'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: VietQR Payment */}
      {qrDossier && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full text-center space-y-3">
            <h3 className="font-bold text-slate-900">Thanh toán phí / lệ phí VietQR</h3>
            <p className="text-xs text-slate-500">
              Mã hồ sơ: <strong>{qrDossier.dossierCode}</strong> · Số tiền:{' '}
              <strong>{qrDossier.feeAmount.toLocaleString('vi-VN')} đ</strong>
            </p>
            {qrDossier.vietQrUrl && (
              <img src={qrDossier.vietQrUrl} alt="VietQR" className="w-56 mx-auto rounded-xl border border-slate-100" />
            )}
            <p className="text-[11px] text-slate-500">
              Quét mã bằng ứng dụng ngân hàng bất kỳ. Sau khi chuyển khoản, Bộ phận Một cửa sẽ xác nhận tự động.
            </p>
            <button
              onClick={() => setQrDossier(null)}
              className="w-full py-2.5 rounded-xl bg-[#1A73E8] text-white text-sm font-semibold"
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      {/* Modal: Satisfaction Rating */}
      {ratingDossier && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form onSubmit={handleRatingSubmit} className="bg-white rounded-3xl p-5 max-w-sm w-full space-y-3">
            <h3 className="font-bold text-slate-900 text-center">Đánh giá mức độ hài lòng</h3>
            <p className="text-xs text-slate-500 text-center">{ratingDossier.procedureName}</p>
            <div className="flex justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button type="button" key={star} onClick={() => setRatingScore(star)}>
                  <Star
                    className={`w-8 h-8 ${
                      star <= ratingScore ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={ratingComment}
              onChange={(e) => setRatingComment(e.target.value)}
              placeholder="Góp ý thêm về thái độ phục vụ, thời gian giải quyết..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRatingDossier(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold"
              >
                Để sau
              </button>
              <button type="submit" className="flex-1 py-2.5 rounded-xl bg-[#1A73E8] text-white text-sm font-semibold">
                Gửi đánh giá
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
