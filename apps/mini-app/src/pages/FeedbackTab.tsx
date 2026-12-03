import React, { useState } from 'react';
import {
  Plus,
  MapPin,
  CheckCircle2,
  Clock,
  LocateFixed,
  EyeOff,
  X,
  ChevronLeft,
} from 'lucide-react';
import {
  FIELD_REPORT_CATEGORY_LABELS,
  FIELD_REPORT_STATUS_LABELS,
  FieldReportCategory,
  FieldReportDto,
  FieldReportStatus,
  NeighborhoodDto,
} from '@xp/shared';
import { requestZaloLocationSafe } from '../services/zalo';

interface FeedbackTabProps {
  publicReports: FieldReportDto[];
  myReports: FieldReportDto[];
  neighborhoods: NeighborhoodDto[];
  openCreateInitially?: boolean;
  onBack?: () => void;
  requireIdentity: (reason: string, action: () => void) => void;
  onSubmitReport: (payload: {
    title: string;
    description: string;
    category: FieldReportCategory;
    neighborhoodId?: string;
    addressText?: string;
    lat?: number;
    lng?: number;
    isAnonymousToPublic?: boolean;
  }) => Promise<void>;
}

export const FeedbackTab: React.FC<FeedbackTabProps> = ({
  publicReports,
  myReports,
  neighborhoods,
  openCreateInitially = false,
  onBack,
  requireIdentity,
  onSubmitReport,
}) => {
  const [subTab, setSubTab] = useState<'community' | 'mine'>('community');
  const [showCreate, setShowCreate] = useState(openCreateInitially);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<FieldReportCategory>(FieldReportCategory.INFRASTRUCTURE);
  const [neighborhoodId, setNeighborhoodId] = useState(neighborhoods[0]?.id || '');
  const [addressText, setAddressText] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isAnonymousToPublic, setIsAnonymousToPublic] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const list = subTab === 'community' ? publicReports : myReports;

  const handleOpenCreate = () => {
    requireIdentity('Vui lòng liên kết số điện thoại để gửi phản ánh hiện trường và nhận thông báo kết quả xử lý.', () => {
      setShowCreate(true);
    });
  };

  const handleGetGps = async () => {
    const loc = await requestZaloLocationSafe();
    setCoords(loc);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setSubmitting(true);
    try {
      await onSubmitReport({
        title: title.trim(),
        description: description.trim(),
        category,
        neighborhoodId: neighborhoodId || undefined,
        addressText: addressText.trim() || undefined,
        lat: coords?.lat,
        lng: coords?.lng,
        isAnonymousToPublic,
      });
      setTitle('');
      setDescription('');
      setAddressText('');
      setCoords(null);
      setShowCreate(false);
      setSubTab('mine');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pb-24 min-h-screen bg-[#F3F6FA]">
      <div className="bg-white px-4 pt-4 pb-3 border-b border-slate-100 sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {onBack && (
              <button onClick={onBack} className="p-1 -ml-1 rounded-full hover:bg-slate-100 text-slate-700">
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <h1 className="text-lg font-bold text-slate-900">Phản ánh hiện trường</h1>
          </div>
          <button
            onClick={handleOpenCreate}
            className="px-3.5 py-2 rounded-xl bg-[#1A73E8] text-white text-xs font-semibold flex items-center gap-1 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Gửi phản ánh
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5 mt-3 bg-[#F3F6FA] p-1 rounded-xl">
          <button
            onClick={() => setSubTab('community')}
            className={`py-2 rounded-lg text-xs font-semibold transition ${
              subTab === 'community' ? 'bg-white text-[#1A73E8] shadow-sm' : 'text-slate-600'
            }`}
          >
            Phản ánh cộng đồng ({publicReports.length})
          </button>
          <button
            onClick={() => setSubTab('mine')}
            className={`py-2 rounded-lg text-xs font-semibold transition ${
              subTab === 'mine' ? 'bg-white text-[#1A73E8] shadow-sm' : 'text-slate-600'
            }`}
          >
            Phản ánh của tôi ({myReports.length})
          </button>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {list.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">
            Chưa có phản ánh nào trong mục này.
          </div>
        ) : (
          list.map((rep) => (
            <div key={rep.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E8F3FF] text-[#1A73E8]">
                  {FIELD_REPORT_CATEGORY_LABELS[rep.category]}
                </span>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                    rep.status === FieldReportStatus.RESOLVED
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {rep.status === FieldReportStatus.RESOLVED ? (
                    <CheckCircle2 className="w-3 h-3" />
                  ) : (
                    <Clock className="w-3 h-3" />
                  )}
                  {FIELD_REPORT_STATUS_LABELS[rep.status]}
                </span>
              </div>

              <h3 className="text-sm font-bold text-slate-900 leading-snug">{rep.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{rep.description}</p>

              {rep.mediaUrls.length > 0 && (
                <img
                  src={rep.mediaUrls[0]}
                  alt={rep.title}
                  className="w-full h-40 object-cover rounded-xl border border-slate-100"
                />
              )}

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                {rep.neighborhoodName && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#1A73E8]" /> {rep.neighborhoodName}
                  </span>
                )}
                <span>Người gửi: {rep.reporterDisplayName}</span>
                <span>{new Date(rep.createdAt).toLocaleDateString('vi-VN')}</span>
              </div>

              {rep.responseNote && (
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-xs text-emerald-900">
                  <div className="font-bold text-emerald-800 mb-0.5">Phản hồi từ UBND Phường Xuân Phương:</div>
                  {rep.responseNote}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Create Report Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-900">Gửi phản ánh hiện trường</h3>
              <button onClick={() => setShowCreate(false)} className="p-1 text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Lĩnh vực phản ánh *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as FieldReportCategory)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
                >
                  {Object.entries(FIELD_REPORT_CATEGORY_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tổ dân phố xảy ra sự việc *</label>
                <select
                  value={neighborhoodId}
                  onChange={(e) => setNeighborhoodId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
                >
                  {neighborhoods.map((nb) => (
                    <option key={nb.id} value={nb.id}>
                      {nb.displayName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tiêu đề ngắn gọn *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: Đèn đường ngõ 12 Hòe Thị bị tắt..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mô tả chi tiết *</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Mô tả tình trạng, vị trí cụ thể để cán bộ phường kiểm tra nhanh..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Vị trí / Định vị GPS</label>
                <div className="flex gap-2">
                  <input
                    value={addressText}
                    onChange={(e) => setAddressText(e.target.value)}
                    placeholder="Số nhà, ngõ, điểm mốc..."
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleGetGps}
                    className="px-3 py-2 rounded-xl bg-[#E8F3FF] text-[#1A73E8] text-xs font-semibold flex items-center gap-1 shrink-0"
                  >
                    <LocateFixed className="w-4 h-4" /> Lấy GPS
                  </button>
                </div>
                {coords && (
                  <div className="text-[11px] text-emerald-700 mt-1">
                    Đã gắn tọa độ: {coords.lat}, {coords.lng}
                  </div>
                )}
              </div>

              <label className="flex items-start gap-2.5 bg-slate-50 rounded-xl p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAnonymousToPublic}
                  onChange={(e) => setIsAnonymousToPublic(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-[#1A73E8]"
                />
                <span className="text-xs text-slate-700 leading-relaxed">
                  <strong className="flex items-center gap-1 text-slate-900">
                    <EyeOff className="w-3.5 h-3.5" /> Ẩn danh tên tôi khi hiển thị công khai
                  </strong>
                  UBND Phường vẫn giữ thông tin nội bộ để phản hồi kết quả cho bạn.
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#1A73E8] text-white font-semibold text-sm"
              >
                {submitting ? 'Đang gửi phản ánh...' : 'Gửi phản ánh đến UBND Phường'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
