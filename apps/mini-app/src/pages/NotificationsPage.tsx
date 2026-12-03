import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { AnnouncementDto } from '@xp/shared';

interface NotificationsPageProps {
  announcements: AnnouncementDto[];
  onBack: () => void;
  onOpenAnnouncement: (item: AnnouncementDto) => void;
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({
  announcements,
  onBack,
  onOpenAnnouncement,
}) => {
  return (
    <div className="pb-24 min-h-screen bg-[#f0f8fe]">
      <div className="bg-white px-4 pt-4 pb-3 border-b border-slate-100 sticky top-0 z-20 flex items-center gap-2">
        <button onClick={onBack} className="p-1 -ml-1 rounded-full hover:bg-slate-100 text-slate-700">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-slate-900">Thông báo</h1>
      </div>

      <div className="p-4 space-y-3">
        {announcements.map((item, idx) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2"
          >
            <div className="flex items-start gap-2.5">
              <span
                className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                  item.isEmergency ? 'bg-red-500' : 'bg-[#1677ff]'
                }`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">{item.title}</h3>
                  {idx < 2 && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#e0f2fe] text-[#1677ff] shrink-0">
                      Mới
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.summary}</p>
                <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-50">
                  <span className="text-[11px] text-slate-400">
                    {new Date(item.publishedAt || item.createdAt).toLocaleString('vi-VN')}
                  </span>
                  <button
                    onClick={() => onOpenAnnouncement(item)}
                    className="text-xs font-semibold text-[#1677ff]"
                  >
                    Xem chi tiết
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
