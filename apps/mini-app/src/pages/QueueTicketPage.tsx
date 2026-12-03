import React, { useState } from 'react';
import { ChevronLeft, RefreshCw, Clock, Users, CheckCircle2, Calendar } from 'lucide-react';

interface QueueTicketPageProps {
  onBack: () => void;
  onOpenAppointments: () => void;
}

interface CounterItem {
  id: string;
  name: string;
  sector: string;
  status: 'OPEN' | 'PAUSED';
  waitingCount: number;
  estMinutes: number;
  currentlyServing: string;
}

const COUNTERS: CounterItem[] = [
  {
    id: 'c1',
    name: 'Quầy 1 - Tư pháp - Hộ tịch',
    sector: 'Khai sinh, kết hôn, trích lục, xác nhận hôn nhân',
    status: 'OPEN',
    waitingCount: 4,
    estMinutes: 12,
    currentlyServing: 'A008',
  },
  {
    id: 'c2',
    name: 'Quầy 2 - Chứng thực & Địa chính',
    sector: 'Chứng thực bản sao, đất đai, trật tự xây dựng',
    status: 'OPEN',
    waitingCount: 6,
    estMinutes: 18,
    currentlyServing: 'B014',
  },
  {
    id: 'c3',
    name: 'Quầy 3 - Lao động - An sinh xã hội',
    sector: 'Trợ cấp xã hội, chính sách người có công',
    status: 'PAUSED',
    waitingCount: 0,
    estMinutes: 0,
    currentlyServing: 'C003',
  },
];

export const QueueTicketPage: React.FC<QueueTicketPageProps> = ({ onBack, onOpenAppointments }) => {
  const [location, setLocation] = useState('Phòng Một cửa - Tầng 1 (UBND Phường Xuân Phương)');
  const [myTicket, setMyTicket] = useState<{ code: string; counter: string; status: string }>({
    code: 'A012',
    counter: 'Quầy 1 - Tư pháp - Hộ tịch',
    status: 'Đang chờ',
  });
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleTakeNumber = (counter: CounterItem) => {
    if (counter.status !== 'OPEN') return;
    const prefix = counter.currentlyServing[0] || 'A';
    const nextNum = String(Number(counter.currentlyServing.slice(1)) + counter.waitingCount + 1).padStart(3, '0');
    setMyTicket({
      code: `${prefix}${nextNum}`,
      counter: counter.name,
      status: 'Đang chờ',
    });
  };

  return (
    <div className="pb-24 min-h-screen bg-[#f0f8fe]">
      <div className="bg-white px-4 pt-4 pb-3 border-b border-slate-100 sticky top-0 z-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1 -ml-1 rounded-full hover:bg-slate-100 text-slate-700">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold text-slate-900">Lấy số thứ tự</h1>
        </div>
        <button
          onClick={onOpenAppointments}
          className="text-xs font-semibold text-[#1677ff] bg-[#e0f2fe] px-3 py-1.5 rounded-full flex items-center gap-1"
        >
          <Calendar className="w-3.5 h-3.5" /> Đặt lịch QR
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Current Ticket Card matching builder screenshot */}
        <div className="bg-gradient-to-r from-[#1677ff] to-[#045fe9] text-white rounded-2xl p-4 shadow-md flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-blue-100 font-semibold">
              Số hiện tại của bạn
            </div>
            <div className="text-3xl font-extrabold tracking-tight mt-0.5">{myTicket.code}</div>
            <div className="text-xs text-blue-100 mt-1">
              {myTicket.counter} · <span className="font-semibold text-white">{myTicket.status}</span>
            </div>
          </div>
          <button
            onClick={handleRefresh}
            className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center active:scale-95 transition"
            aria-label="Làm mới số thứ tự"
          >
            <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Service Location Selector */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2">
          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide">
            Vị trí phục vụ
          </label>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium bg-slate-50"
          >
            <option>Phòng Một cửa - Tầng 1 (UBND Phường Xuân Phương)</option>
            <option>Điểm hỗ trợ Tổ Công nghệ số cộng đồng - Tầng 1</option>
          </select>
          <p className="text-xs text-slate-500">
            Vui lòng có mặt trước ít nhất 5 phút khi gần đến số thứ tự của bạn.
          </p>
        </div>

        {/* Counter Cards */}
        <div className="space-y-3">
          {COUNTERS.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{c.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{c.sector}</p>
                </div>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${
                    c.status === 'OPEN'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {c.status === 'OPEN' ? 'Đang nhận số' : 'Tạm dừng'}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 rounded-xl px-3 py-2">
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[#1677ff]" /> Đang chờ: <strong>{c.waitingCount}</strong>
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-500" /> ~{c.estMinutes} phút
                </span>
                <span className="text-[#1677ff] font-bold">Đang gọi {c.currentlyServing}</span>
              </div>

              <button
                disabled={c.status !== 'OPEN'}
                onClick={() => handleTakeNumber(c)}
                className="w-full py-2.5 rounded-xl bg-[#1677ff] text-white text-xs font-semibold disabled:bg-slate-200 disabled:text-slate-400 flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                {c.status === 'OPEN' ? 'Lấy số thứ tự quầy này' : 'Quầy đang tạm nghỉ'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
