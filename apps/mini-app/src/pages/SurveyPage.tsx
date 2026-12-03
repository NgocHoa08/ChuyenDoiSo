import React, { useState } from 'react';
import { ChevronLeft, ClipboardList, CheckCircle2, Calendar } from 'lucide-react';

interface SurveyPageProps {
  onBack: () => void;
}

interface SurveyItem {
  id: string;
  title: string;
  description: string;
  topic: string;
  status: 'OPEN' | 'COMPLETED';
  deadline: string;
  participants: number;
}

const INITIAL_SURVEYS: SurveyItem[] = [
  {
    id: 's1',
    title: 'Khảo sát mức độ hài lòng về dịch vụ công trực tuyến Phường Xuân Phương 2026',
    description: 'Lấy ý kiến nhân dân 20 Tổ dân phố nhằm nâng cao chất lượng giải quyết TTHC tại Bộ phận Một cửa.',
    topic: 'Dịch vụ công',
    status: 'OPEN',
    deadline: '30/12/2026',
    participants: 342,
  },
  {
    id: 's2',
    title: 'Trắc nghiệm tìm hiểu Luật Chuyển đổi số & phòng tránh lừa đảo trực tuyến',
    description: 'Bộ 10 câu hỏi trắc nghiệm phổ cập kỹ năng số an toàn cho công dân trên địa bàn Phường Xuân Phương.',
    topic: 'Pháp luật',
    status: 'OPEN',
    deadline: '15/12/2026',
    participants: 518,
  },
  {
    id: 's3',
    title: 'Lấy ý kiến nâng cấp hệ thống chiếu sáng ngõ xóm khu vực Thị Cấm & Hòe Thị',
    description: 'Tổng hợp đề xuất các điểm cần bổ sung đèn LED chiếu sáng công cộng.',
    topic: 'Hạ tầng đô thị',
    status: 'COMPLETED',
    deadline: '01/11/2026',
    participants: 219,
  },
];

export const SurveyPage: React.FC<SurveyPageProps> = ({ onBack }) => {
  const [tab, setTab] = useState<'ALL' | 'OPEN' | 'COMPLETED'>('ALL');
  const [topic, setTopic] = useState('ALL');
  const [surveys, setSurveys] = useState<SurveyItem[]>(INITIAL_SURVEYS);
  const [toast, setToast] = useState<string | null>(null);

  const filtered = surveys.filter((s) => {
    if (tab !== 'ALL' && s.status !== tab) return false;
    if (topic !== 'ALL' && s.topic !== topic) return false;
    return true;
  });

  const handleJoin = (id: string) => {
    setSurveys((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'COMPLETED', participants: s.participants + 1 } : s)),
    );
    setToast('Cảm ơn bạn đã tham gia khảo sát/trắc nghiệm!');
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="pb-24 min-h-screen bg-[#f0f8fe]">
      <div className="bg-white px-4 pt-4 pb-3 border-b border-slate-100 sticky top-0 z-20 space-y-3">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1 -ml-1 rounded-full hover:bg-slate-100 text-slate-700">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold text-slate-900">Khảo sát & Trắc nghiệm</h1>
        </div>

        <div className="grid grid-cols-3 gap-1.5 bg-[#f0f8fe] p-1 rounded-xl">
          {[
            { id: 'ALL', label: 'Tất cả' },
            { id: 'OPEN', label: 'Đang mở' },
            { id: 'COMPLETED', label: 'Đã tham gia' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`py-2 rounded-lg text-xs font-semibold transition ${
                tab === t.id ? 'bg-white text-[#1677ff] shadow-sm' : 'text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <select
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white text-slate-700"
        >
          <option value="ALL">Chủ đề: Tất cả</option>
          <option value="Dịch vụ công">Chủ đề: Dịch vụ công</option>
          <option value="Pháp luật">Chủ đề: Pháp luật</option>
          <option value="Hạ tầng đô thị">Chủ đề: Hạ tầng đô thị</option>
        </select>
      </div>

      <div className="p-4 space-y-3">
        {toast && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold px-3.5 py-2.5 rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {toast}
          </div>
        )}

        {filtered.map((s) => (
          <div key={s.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2.5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#e0f2fe] text-[#1677ff] flex items-center justify-center shrink-0">
                <ClipboardList className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    {s.topic}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                      s.status === 'OPEN'
                        ? 'bg-[#e0f2fe] text-[#1677ff]'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {s.status === 'OPEN' ? 'Đang mở' : 'Đã hoàn thành'}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 mt-1.5 leading-snug">{s.title}</h3>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">{s.description}</p>

            <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Hạn: {s.deadline} · {s.participants} lượt
              </span>
              {s.status === 'OPEN' && (
                <button
                  onClick={() => handleJoin(s.id)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#1677ff] text-white font-semibold"
                >
                  Tham gia ngay
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
