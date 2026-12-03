import React from 'react';
import {
  ChevronRight,
  FileText,
  Calendar,
  AlertTriangle,
  Type,
  LogOut,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { CitizenProfileDto } from '@xp/shared';

interface ProfileTabProps {
  profile: CitizenProfileDto | null;
  largeText: boolean;
  onToggleLargeText: () => void;
  onOpenIdentityModal: () => void;
  onOpenOverlay: (overlay: 'services' | 'appointments' | 'feedback') => void;
  onLogout: () => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({
  profile,
  largeText,
  onToggleLargeText,
  onOpenIdentityModal,
  onOpenOverlay,
  onLogout,
}) => {
  return (
    <div className="pb-24 min-h-screen bg-[#F3F6FA]">
      <div className="bg-white px-4 pt-4 pb-3 border-b border-slate-100">
        <h1 className="text-lg font-bold text-slate-900">Cá nhân</h1>
      </div>

      <div className="p-4 space-y-4">
        {/* Exact blue gradient banner matching Image 1 */}
        <button
          onClick={onOpenIdentityModal}
          className="w-full text-left rounded-2xl bg-gradient-to-r from-[#1D6FF2] to-[#2563EB] text-white p-5 shadow-md relative overflow-hidden active:scale-[0.99] transition"
        >
          <div className="relative z-10">
            {profile?.isIdentityLinked ? (
              <>
                <div className="flex items-center gap-1.5 text-xs text-blue-100 mb-1">
                  <ShieldCheck className="w-4 h-4" /> Đã liên kết công dân số
                </div>
                <div className="text-lg font-bold">{profile.fullName}</div>
                <div className="text-xs text-blue-100 mt-1">SĐT: {profile.phone}</div>
                {profile.neighborhoodName && (
                  <div className="text-xs text-blue-100 mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {profile.neighborhoodName}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="text-lg font-bold">Đăng nhập</div>
                <p className="text-xs text-blue-100 mt-1">
                  Đăng nhập để sử dụng đầy đủ dịch vụ công và tiện ích Phường Xuân Phương
                </p>
              </>
            )}
          </div>
          {/* Subtle geometric V watermark matching Image 1 */}
          <svg
            viewBox="0 0 200 100"
            className="pointer-events-none absolute right-2 top-0 h-full opacity-15"
            fill="none"
          >
            <path d="M40 0L90 95L140 0" stroke="white" strokeWidth="6" />
          </svg>
        </button>

        {/* Tiện ích card matching Image 1 */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <h2 className="text-sm font-bold text-slate-900 mb-2">Tiện ích</h2>
          <div className="divide-y divide-slate-100">
            <button
              onClick={() => onOpenOverlay('feedback')}
              className="w-full py-3.5 flex items-center justify-between text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium text-slate-800">
                <AlertTriangle className="w-5 h-5 text-slate-800" /> Phản ánh của tôi
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              onClick={() => onOpenOverlay('services')}
              className="w-full py-3.5 flex items-center justify-between text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium text-slate-800">
                <FileText className="w-5 h-5 text-[#1A73E8]" /> Hồ sơ & Ví kết quả điện tử
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              onClick={() => onOpenOverlay('appointments')}
              className="w-full py-3.5 flex items-center justify-between text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium text-slate-800">
                <Calendar className="w-5 h-5 text-[#0891B2]" /> Lịch hẹn Bộ phận Một cửa
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <div className="w-full py-3.5 flex items-center justify-between">
              <span className="flex items-center gap-3 text-sm font-medium text-slate-800">
                <Type className="w-5 h-5 text-emerald-600" /> Chế độ chữ lớn (Người cao tuổi)
              </span>
              <button
                onClick={onToggleLargeText}
                className={`w-11 h-6 rounded-full p-0.5 transition ${
                  largeText ? 'bg-[#1A73E8]' : 'bg-slate-200'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    largeText ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <button
              onClick={onLogout}
              className="w-full py-3.5 flex items-center justify-between text-left"
            >
              <span className="flex items-center gap-3 text-sm font-medium text-red-500">
                <LogOut className="w-5 h-5 text-red-500" /> Đăng xuất
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>

          <div className="border-t border-slate-100 mt-2 pt-3 text-center text-xs italic text-slate-400">
            Powered by <strong className="text-slate-500 not-italic">UBND Phường Xuân Phương</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
