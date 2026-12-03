import React, { useState } from 'react';
import {
  ANNOUNCEMENT_CATEGORY_LABELS,
  AnnouncementCategory,
  AnnouncementDto,
  NeighborhoodDto,
} from '@xp/shared';

interface NewsTabProps {
  announcements: AnnouncementDto[];
  neighborhoods: NeighborhoodDto[];
  initialCategory?: string;
  onOpenAnnouncement: (item: AnnouncementDto) => void;
}

export const NewsTab: React.FC<NewsTabProps> = ({
  announcements,
  neighborhoods,
  initialCategory = 'ALL',
  onOpenAnnouncement,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>('');

  const filtered = announcements.filter((a) => {
    if (selectedCategory !== 'ALL' && a.category !== selectedCategory) return false;
    if (
      selectedNeighborhood &&
      a.targetNeighborhoodIds.length > 0 &&
      !a.targetNeighborhoodIds.includes(selectedNeighborhood)
    ) {
      return false;
    }
    return true;
  });

  // Matches Image 2: clean bordered filter pills ("Thông báo", "Hướng dẫn", etc.)
  const categories = [
    { key: 'ALL', label: 'Tất cả' },
    { key: AnnouncementCategory.NOTICE, label: 'Thông báo' },
    { key: AnnouncementCategory.GUIDE, label: 'Hướng dẫn' },
    { key: AnnouncementCategory.EVENT, label: 'Sự kiện' },
    { key: AnnouncementCategory.EMERGENCY, label: 'Cảnh báo khẩn' },
  ];

  return (
    <div className="pb-24 min-h-screen bg-[#F3F6FA]">
      <div className="bg-white px-4 pt-4 pb-3 border-b border-slate-100 sticky top-0 z-20">
        <h1 className="text-lg font-bold text-slate-900">Tin tức</h1>
      </div>

      <div className="px-4 pt-3 space-y-3">
        {/* Filter chips matching Image 2 */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setSelectedCategory(cat.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium shrink-0 border transition ${
                selectedCategory === cat.key
                  ? 'bg-[#E8F3FF] border-[#1A73E8] text-[#1A73E8] font-semibold'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <select
          value={selectedNeighborhood}
          onChange={(e) => setSelectedNeighborhood(e.target.value)}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white text-slate-700"
        >
          <option value="">Tất cả 20 Tổ dân phố Phường Xuân Phương</option>
          {neighborhoods.map((nb) => (
            <option key={nb.id} value={nb.id}>
              Lọc theo: {nb.displayName}
            </option>
          ))}
        </select>

        {/* Horizontal cards matching Image 2 */}
        <div className="space-y-3 pt-0.5">
          {filtered.map((item) => (
            <button
              key={item.id}
              onClick={() => onOpenAnnouncement(item)}
              className="w-full text-left bg-white rounded-2xl p-3 shadow-sm border border-slate-100 flex gap-3 active:scale-[0.99] transition"
            >
              <img
                src={item.coverImageUrl || 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=400&q=80'}
                alt={item.title}
                className="w-24 h-24 rounded-xl object-cover shrink-0 bg-slate-100"
              />
              <div className="min-w-0 flex-1 flex flex-col justify-between py-0.5">
                <div>
                  <span
                    className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-md ${
                      item.isEmergency
                        ? 'bg-red-50 text-red-600'
                        : 'bg-[#E8F3FF] text-[#1A73E8]'
                    }`}
                  >
                    {ANNOUNCEMENT_CATEGORY_LABELS[item.category]}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 line-clamp-2 mt-1.5 leading-snug">
                    {item.title}
                  </h3>
                </div>
                <div className="text-[11px] text-slate-400">
                  {new Date(item.publishedAt || item.createdAt).toLocaleDateString('vi-VN')}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
