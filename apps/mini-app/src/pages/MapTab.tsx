import React, { useState } from 'react';
import { MapPin, Navigation, Building2, Shield, HeartPulse, Search, Phone } from 'lucide-react';
import { NeighborhoodDto, TenantPublicConfig } from '@xp/shared';
import { callHotlineSafe, openExternalPortalSafe } from '../services/zalo';

interface MapTabProps {
  tenant: TenantPublicConfig;
  neighborhoods: NeighborhoodDto[];
}

const KEY_PLACES = [
  {
    id: 'ubnd',
    name: 'Trụ sở UBND Phường Xuân Phương & Bộ phận Một cửa',
    address: 'Số 1 đường Xuân Phương, Phường Xuân Phương, TP. Hà Nội',
    category: 'Hành chính',
    lat: 21.0389,
    lng: 105.7405,
    phone: '02437632189',
    icon: Building2,
    color: 'bg-[#E8F3FF] text-[#1A73E8]',
  },
  {
    id: 'police',
    name: 'Công an Phường Xuân Phương',
    address: 'Đường Xuân Phương, Phường Xuân Phương, TP. Hà Nội',
    category: 'An ninh trật tự',
    lat: 21.0394,
    lng: 105.7412,
    phone: '02437632113',
    icon: Shield,
    color: 'bg-blue-50 text-blue-700',
  },
  {
    id: 'health',
    name: 'Trạm Y tế Phường Xuân Phương',
    address: 'Khu vực Thị Cấm, Phường Xuân Phương, TP. Hà Nội',
    category: 'Y tế cơ sở',
    lat: 21.0376,
    lng: 105.7388,
    phone: '02437632189',
    icon: HeartPulse,
    color: 'bg-emerald-50 text-emerald-600',
  },
];

export const MapTab: React.FC<MapTabProps> = ({ tenant, neighborhoods }) => {
  const [search, setSearch] = useState('');

  const filteredNbs = neighborhoods.filter(
    (n) =>
      n.displayName.toLowerCase().includes(search.toLowerCase()) ||
      n.areaName.toLowerCase().includes(search.toLowerCase()),
  );

  const openDirections = (lat: number, lng: number, label: string) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}&query_place_id=${encodeURIComponent(label)}`;
    openExternalPortalSafe(url);
  };

  return (
    <div className="pb-24 min-h-screen bg-[#F3F6FA]">
      <div className="bg-white px-4 pt-4 pb-3 border-b border-slate-100 sticky top-0 z-20">
        <h1 className="text-lg font-bold text-slate-900">Bản đồ số Phường Xuân Phương</h1>
        <p className="text-xs text-slate-500 mt-0.5">Tra cứu trụ sở hành chính & 20 Tổ dân phố</p>
      </div>

      <div className="p-4 space-y-4">
        {/* Interactive Map Preview Card */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100">
          <div className="relative h-44 bg-gradient-to-br from-[#DCEEFF] via-[#EAF4FF] to-[#E3F5EC] flex flex-col items-center justify-center p-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#1A73E8] text-white flex items-center justify-center shadow-md mb-2">
              <MapPin className="w-6 h-6" />
            </div>
            <div className="text-sm font-bold text-slate-900">{tenant.name}</div>
            <div className="text-xs text-slate-600 mt-0.5 max-w-xs">{tenant.address}</div>
            <button
              onClick={() => openDirections(21.0389, 105.7405, tenant.name)}
              className="mt-3 px-4 py-2 rounded-full bg-[#1A73E8] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm active:scale-95 transition"
            >
              <Navigation className="w-3.5 h-3.5" /> Chỉ đường đến UBND Phường
            </button>
          </div>
        </div>

        {/* Key Civic Locations */}
        <section className="space-y-2.5">
          <h2 className="text-sm font-bold text-slate-900 px-1">Địa điểm hành chính & thiết yếu</h2>
          {KEY_PLACES.map((place) => {
            const Icon = place.icon;
            return (
              <div
                key={place.id}
                className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-start gap-3"
              >
                <div className={`w-10 h-10 rounded-xl ${place.color} flex items-center justify-center shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    {place.category}
                  </span>
                  <div className="text-sm font-bold text-slate-900 mt-1 leading-snug">{place.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{place.address}</div>
                  <div className="flex gap-2 mt-2.5">
                    <button
                      onClick={() => openDirections(place.lat, place.lng, place.name)}
                      className="px-3 py-1.5 rounded-lg bg-[#E8F3FF] text-[#1A73E8] text-xs font-semibold flex items-center gap-1"
                    >
                      <Navigation className="w-3.5 h-3.5" /> Chỉ đường
                    </button>
                    <button
                      onClick={() => callHotlineSafe(place.phone)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1"
                    >
                      <Phone className="w-3.5 h-3.5" /> Gọi điện
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* 20 Tổ dân phố Directory */}
        <section className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Danh bạ 20 Tổ dân phố</h2>
            <span className="text-xs text-[#1A73E8] font-semibold">{filteredNbs.length} TDP</span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tổ dân phố (Thị Cấm, Ngọc Mạch, Hòe Thị...)"
              className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-[#1A73E8]"
            />
          </div>

          <div className="grid grid-cols-1 gap-2 max-h-72 overflow-y-auto pr-1">
            {filteredNbs.map((nb) => (
              <div
                key={nb.id}
                className="flex items-center justify-between bg-[#F3F6FA] rounded-xl px-3 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-[#E8F3FF] text-[#1A73E8] font-bold flex items-center justify-center text-[11px]">
                    {nb.orderNumber}
                  </span>
                  <span className="font-semibold text-slate-800">{nb.displayName}</span>
                </div>
                <span className="text-[11px] text-slate-500">{nb.areaName}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
