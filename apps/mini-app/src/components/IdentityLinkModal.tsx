import React, { useState } from 'react';
import { ShieldCheck, Phone, MapPin, X } from 'lucide-react';
import { CitizenProfileDto, NeighborhoodDto } from '@xp/shared';
import { requestZaloPhoneSafe } from '../services/zalo';

interface Props {
  open: boolean;
  onClose: () => void;
  profile: CitizenProfileDto | null;
  neighborhoods: NeighborhoodDto[];
  reasonText?: string;
  onSubmit: (payload: {
    fullName: string;
    phone: string;
    cccdNumber?: string;
    neighborhoodId?: string;
    addressDetail?: string;
  }) => Promise<void>;
}

export const IdentityLinkModal: React.FC<Props> = ({
  open,
  onClose,
  profile,
  neighborhoods,
  reasonText,
  onSubmit,
}) => {
  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [cccdNumber, setCccdNumber] = useState(profile?.cccdNumber || '');
  const [neighborhoodId, setNeighborhoodId] = useState(profile?.neighborhoodId || neighborhoods[0]?.id || '');
  const [addressDetail, setAddressDetail] = useState(profile?.addressDetail || '');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleGetZaloPhone = async () => {
    const number = await requestZaloPhoneSafe();
    setPhone(number);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;
    setLoading(true);
    try {
      await onSubmit({
        fullName: fullName.trim(),
        phone: phone.trim(),
        cccdNumber: cccdNumber.trim() || undefined,
        neighborhoodId: neighborhoodId || undefined,
        addressDetail: addressDetail.trim() || undefined,
      });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#E8F3FF] text-[#1A73E8] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Liên kết thông tin công dân</h3>
              <p className="text-xs text-slate-500">Minh bạch, chỉ phục vụ thủ tục & phản ánh</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        {reasonText && (
          <div className="mb-4 text-xs bg-[#E8F3FF] text-blue-800 rounded-xl px-3 py-2.5 leading-relaxed">
            {reasonText}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Họ và tên công dân *</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="VD: Nguyễn Thị Lan Anh"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#1A73E8]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Số điện thoại liên hệ *</label>
            <div className="flex gap-2">
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09xxxxxxxx"
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#1A73E8]"
              />
              <button
                type="button"
                onClick={handleGetZaloPhone}
                className="px-3 py-2 rounded-xl bg-[#E8F3FF] text-[#1A73E8] text-xs font-semibold flex items-center gap-1 shrink-0"
              >
                <Phone className="w-3.5 h-3.5" />
                Lấy từ Zalo
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Số CCCD / Định danh cá nhân (tùy chọn)</label>
            <input
              value={cccdNumber}
              onChange={(e) => setCccdNumber(e.target.value)}
              placeholder="12 chữ số trên CCCD gắn chip"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#1A73E8]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#1A73E8]" />
              Tổ dân phố cư trú (Phường Xuân Phương)
            </label>
            <select
              value={neighborhoodId}
              onChange={(e) => setNeighborhoodId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#1A73E8]"
            >
              {neighborhoods.map((nb) => (
                <option key={nb.id} value={nb.id}>
                  {nb.displayName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Địa chỉ chi tiết (số nhà, ngõ)</label>
            <input
              value={addressDetail}
              onChange={(e) => setAddressDetail(e.target.value)}
              placeholder="VD: Số 18 ngõ 42 đường Thị Cấm"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#1A73E8]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#1A73E8] text-white font-semibold text-sm shadow-sm hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? 'Đang lưu thông tin...' : 'Xác nhận liên kết tài khoản'}
          </button>
        </form>
      </div>
    </div>
  );
};
