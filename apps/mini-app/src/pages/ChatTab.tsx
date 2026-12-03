import React, { useState } from 'react';
import { Send, Bot, Sparkles } from 'lucide-react';
import { TenantPublicConfig } from '@xp/shared';

interface ChatTabProps {
  tenant: TenantPublicConfig;
  onOpenServices: () => void;
  onOpenFeedback: () => void;
}

interface ChatMsg {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  time: string;
}

const QUICK_QUESTIONS = [
  'Giờ làm việc Bộ phận Một cửa?',
  'Cách nộp hồ sơ trực tuyến?',
  'Số hotline Công an Phường?',
  'Phường Xuân Phương có mấy Tổ dân phố?',
];

export const ChatTab: React.FC<ChatTabProps> = ({ tenant, onOpenServices, onOpenFeedback }) => {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'm1',
      sender: 'bot',
      text: `Xin chào! Tôi là Trợ lý số ${tenant.name}. Bạn cần hỗ trợ tra cứu thủ tục hành chính, đặt lịch Một cửa hay gửi phản ánh hiện trường?`,
      time: 'Vừa xong',
    },
  ]);
  const [input, setInput] = useState('');

  const buildReply = (q: string): string => {
    const lower = q.toLowerCase();
    if (lower.includes('giờ') || lower.includes('làm việc')) {
      return 'Bộ phận Một cửa UBND Phường Xuân Phương làm việc từ Thứ Hai đến Thứ Sáu (Sáng 07h30–11h30, Chiều 13h30–17h00) và sáng Thứ Bảy (07h30–11h30). Bạn có thể đặt lịch hẹn trước ngay trong mục "Đăng ký lịch hẹn".';
    }
    if (lower.includes('hồ sơ') || lower.includes('thủ tục') || lower.includes('trực tuyến')) {
      return 'Bạn vào mục "Dịch vụ công" trên Trang chủ → chọn thủ tục cần làm → điền tờ khai điện tử và gửi hồ sơ. Khi có kết quả, bản PDF điện tử sẽ trả trực tiếp vào Ví kết quả của bạn.';
    }
    if (lower.includes('hotline') || lower.includes('công an') || lower.includes('số điện thoại')) {
      return `Hotline UBND Phường Xuân Phương: ${tenant.hotlineUbnd}. Hotline Công an Phường Xuân Phương: ${tenant.hotlinePolice}.`;
    }
    if (lower.includes('tổ dân phố') || lower.includes('tdp')) {
      return 'Phường Xuân Phương hiện có 20 Tổ dân phố gồm các khu vực: Thị Cấm (TDP 1-2), Ngọc Mạch (TDP 3-5), Hòe Thị (TDP 6-9), Tu Hoàng (TDP 10-12), Kiều Mai (TDP 13-14), Phúc Diễn (TDP 15-17), TDP số 18, Miêu Nha (TDP 19) và Miếu Nha (TDP 20).';
    }
    return 'Cảm ơn câu hỏi của bạn! Hệ thống đã ghi nhận yêu cầu. Bạn có thể bấm nút "Mở Dịch vụ công" hoặc "Gửi phản ánh" bên dưới để được cán bộ UBND Phường Xuân Phương hỗ trợ trực tiếp.';
  };

  const handleSend = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const now = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMsg = { id: `u-${Date.now()}`, sender: 'user', text: trimmed, time: now };
    const botMsg: ChatMsg = { id: `b-${Date.now() + 1}`, sender: 'bot', text: buildReply(trimmed), time: now };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  return (
    <div className="pb-24 min-h-screen bg-[#F3F6FA] flex flex-col">
      <div className="bg-white px-4 pt-4 pb-3 border-b border-slate-100 sticky top-0 z-20 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-[#E8F3FF] text-[#1A73E8] flex items-center justify-center shrink-0">
          <Bot className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-900">Trợ lý UBND Phường Xuân Phương</h1>
          <p className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Hỗ trợ hỏi - đáp TTHC 24/7
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 space-y-3 overflow-y-auto">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
                m.sender === 'user'
                  ? 'bg-[#1A73E8] text-white rounded-br-md'
                  : 'bg-white text-slate-800 border border-slate-100 rounded-bl-md'
              }`}
            >
              <div>{m.text}</div>
              <div className={`text-[10px] mt-1 ${m.sender === 'user' ? 'text-blue-100' : 'text-slate-400'}`}>
                {m.time}
              </div>
            </div>
          </div>
        ))}

        {/* Quick shortcuts */}
        <div className="flex flex-wrap gap-2 pt-2">
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => handleSend(q)}
              className="text-xs bg-white border border-blue-100 text-[#1A73E8] font-medium px-3 py-1.5 rounded-full shadow-sm active:scale-95 transition"
            >
              {q}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={onOpenServices}
            className="py-2 rounded-xl bg-[#E8F3FF] text-[#1A73E8] text-xs font-semibold"
          >
            Mở Dịch vụ công
          </button>
          <button
            onClick={onOpenFeedback}
            className="py-2 rounded-xl bg-red-50 text-red-600 text-xs font-semibold"
          >
            Gửi phản ánh hiện trường
          </button>
        </div>
      </div>

      {/* Input bar above bottom nav */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
        }}
        className="fixed bottom-[62px] left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-slate-100 px-3 py-2 flex gap-2 z-20"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Nhập câu hỏi về thủ tục, lịch làm việc..."
          className="flex-1 bg-[#F3F6FA] rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
        />
        <button
          type="submit"
          className="w-10 h-10 rounded-full bg-[#1A73E8] text-white flex items-center justify-center shrink-0 active:scale-95 transition"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
