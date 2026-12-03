import React, { useState } from 'react';
import {
  CalendarPlus,
  MapPinned,
  Globe,
  BookMarked,
  Bell,
  BookOpen,
  Banknote,
  Building2,
  CreditCard,
  Smartphone,
  Newspaper,
  HelpCircle,
  Phone,
  Shield,
  ChevronRight,
  Check,
  Bot,
  X,
} from 'lucide-react';
import {
  ANNOUNCEMENT_CATEGORY_LABELS,
  AnnouncementDto,
  TenantPublicConfig,
} from '@xp/shared';
import { BUILDER_ASSETS, CivicHeader } from '../components/CivicHeader';
import { FeaturePreviewInfo } from '../components/FeaturePreviewModal';
import { callHotlineSafe, followWardOaSafe, openExternalPortalSafe } from '../services/zalo';

interface HomeTabProps {
  tenant: TenantPublicConfig;
  announcements: AnnouncementDto[];
  isOfflineDemo: boolean;
  onOpenOverlay: (
    overlay: 'services' | 'appointments' | 'queue' | 'feedback' | 'feedback_create' | 'surveys' | 'notifications',
  ) => void;
  onSwitchTab: (tab: 'home' | 'news' | 'map' | 'chat' | 'profile', category?: string) => void;
  onOpenAnnouncement: (item: AnnouncementDto) => void;
  onOpenFeaturePreview: (feature: FeaturePreviewInfo) => void;
}

export const HomeTab: React.FC<HomeTabProps> = ({
  tenant,
  announcements,
  isOfflineDemo,
  onOpenOverlay,
  onSwitchTab,
  onOpenAnnouncement,
  onOpenFeaturePreview,
}) => {
  const [followedOa, setFollowedOa] = useState(false);
  const [bannerIdx, setBannerIdx] = useState(0);
  const [showFloatingBot, setShowFloatingBot] = useState(true);

  const featuredNews = announcements[0];
  const gridNews = announcements.slice(1, 5); // 2x2 grid = 4 items matching builder

  const bannerSlides = [
    { img: BUILDER_ASSETS.banner1, alt: 'UBND Phường Xuân Phương - Chính quyền số', action: () => onOpenOverlay('services') },
    { img: BUILDER_ASSETS.banner2, alt: 'Dịch vụ công trực tuyến Phường Xuân Phương', action: () => onOpenOverlay('queue') },
  ];

  // Block 3: Exact 12 Quick Actions (4x3) with exact hex colors from builder.miniapp.vn
  const quickActions = [
    { label: 'Đăng ký lịch hẹn', icon: CalendarPlus, bg: '#1677ff', onClick: () => onOpenOverlay('queue') },
    { label: 'Chỉ đường đến UBND', icon: MapPinned, bg: '#22c55e', onClick: () => onSwitchTab('map') },
    {
      label: 'VR 360',
      icon: Globe,
      bg: '#8b5cf6',
      onClick: () =>
        onOpenFeaturePreview({
          title: 'Tham quan thực tế ảo VR 360',
          subtitle: 'Không gian số Phường Xuân Phương',
          description: 'Trải nghiệm toàn cảnh 360 độ Trụ sở UBND, Bộ phận Một cửa và các điểm văn hóa trên địa bàn 20 Tổ dân phố Phường Xuân Phương.',
          phaseLabel: 'Sẵn sàng gắn link VR 360',
        }),
    },
    {
      label: 'Thư viện pháp luật',
      icon: BookMarked,
      bg: '#f97316',
      onClick: () =>
        onOpenFeaturePreview({
          title: 'Thư viện pháp luật',
          subtitle: 'Văn bản quy phạm & quy định cơ sở',
          description: 'Tra cứu văn bản pháp luật, Nghị định 118/2025/NĐ-CP về cơ chế Một cửa và các quy định hành chính cấp phường.',
          externalUrl: 'https://vbpl.vn',
          externalLabel: 'Mở CSDL Văn bản QPPL',
        }),
    },
    { label: 'Phản ánh', icon: Bell, bg: '#ef4444', onClick: () => onOpenOverlay('feedback') },
    {
      label: 'Sổ tay Đảng viên',
      icon: BookOpen,
      bg: '#dc2626',
      onClick: () =>
        onOpenFeaturePreview({
          title: 'Sổ tay Đảng viên điện tử',
          subtitle: 'Đảng ủy Phường Xuân Phương',
          description: 'Kết nối sinh hoạt chi bộ tại 20 Tổ dân phố, học tập nghị quyết và thông báo của Đảng ủy Phường Xuân Phương.',
        }),
    },
    {
      label: 'Thu nộp Đảng phí',
      icon: Banknote,
      bg: '#0891b2',
      onClick: () =>
        onOpenFeaturePreview({
          title: 'Thu nộp Đảng phí trực tuyến',
          subtitle: 'Thanh toán không dùng tiền mặt',
          description: 'Hỗ trợ Đảng viên tra cứu và đóng Đảng phí qua Cổng Dịch vụ công Quốc gia / VietQR.',
          externalUrl: 'https://dichvucong.gov.vn',
          externalLabel: 'Mở Cổng DVC Quốc gia',
        }),
    },
    { label: 'Dịch vụ công', icon: Building2, bg: '#1677ff', onClick: () => onOpenOverlay('services') },
    {
      label: 'Phạt nguội',
      icon: CreditCard,
      bg: '#f59e0b',
      onClick: () =>
        onOpenFeaturePreview({
          title: 'Tra cứu Phạt nguội',
          subtitle: 'Cục Cảnh sát giao thông',
          description: 'Tra cứu thông tin phương tiện vi phạm giao thông qua hình ảnh theo biển kiểm soát.',
          externalUrl: 'https://www.csgt.vn/tra-cuu-phuong-tien-vi-pham.html',
          externalLabel: 'Tra cứu trên CSGT.vn',
        }),
    },
    {
      label: 'Truyền thanh FM',
      icon: Smartphone,
      bg: '#10b981',
      onClick: () =>
        onOpenFeaturePreview({
          title: 'Truyền thanh FM Phường Xuân Phương',
          subtitle: 'Thông tin cơ sở & truyền thanh số',
          description: 'Nghe lại bản tin phát thanh hàng ngày và cảnh báo khẩn cấp của Đài truyền thanh Phường Xuân Phương.',
        }),
    },
    {
      label: 'Truyền hình Hà Nội',
      icon: Newspaper,
      bg: '#6366f1',
      onClick: () => openExternalPortalSafe('https://hanoionline.vn'),
    },
    { label: 'Video hướng dẫn', icon: HelpCircle, bg: '#ec4899', onClick: () => onSwitchTab('news', 'GUIDE') },
  ];

  // Block 4: Exact 3 Tiện ích with exact R2 3D PNG icons & #dbf0fc circle
  const utilities = [
    {
      label: 'Bản đồ số',
      img: 'https://pub-d2a66c8e14c1436389991186574aa07c.r2.dev/media/01a18701-21fa-74ce-b5d3-d30d8c3ff532/2026/10/29/01a18725-cb54-70a6-a206-fbcb3eb247bd.png',
      onClick: () => onSwitchTab('map'),
    },
    {
      label: 'Gian hàng OCOP',
      img: 'https://pub-d2a66c8e14c1436389991186574aa07c.r2.dev/media/01a18701-21fa-74ce-b5d3-d30d8c3ff532/2026/10/29/01a18726-5c53-7795-bb1e-06af27611ed6.png',
      onClick: () =>
        onOpenFeaturePreview({
          title: 'Gian hàng OCOP',
          subtitle: 'Sản phẩm địa phương Phường Xuân Phương',
          description: 'Kênh giới thiệu, quảng bá sản phẩm OCOP và hộ kinh doanh tiêu biểu trên địa bàn Phường Xuân Phương.',
        }),
    },
    {
      label: 'Doanh nghiệp',
      img: 'https://pub-d2a66c8e14c1436389991186574aa07c.r2.dev/media/01a18701-21fa-74ce-b5d3-d30d8c3ff532/2026/10/29/01a18726-b454-72ad-b619-5374a0c55f50.png',
      onClick: () =>
        onOpenFeaturePreview({
          title: 'Hỗ trợ Doanh nghiệp & Hộ kinh doanh',
          subtitle: 'Kinh tế số Phường Xuân Phương',
          description: 'Tra cứu thủ tục đăng ký hộ kinh doanh, hỗ trợ doanh nghiệp và kết nối thanh toán không dùng tiền mặt.',
        }),
    },
  ];

  // Block 5: Exact 8 Thông tin with exact R2 3D PNG icons & #dbf0fc circle
  const infoActions = [
    {
      label: 'Tra cứu',
      img: 'https://pub-d2a66c8e14c1436389991186574aa07c.r2.dev/media/01a18701-21fa-74ce-b5d3-d30d8c3ff532/2026/10/29/01a18727-2da0-750d-b11c-ffae2a176c2b.png',
      onClick: () => onOpenOverlay('services'),
    },
    {
      label: 'Sổ tay',
      img: 'https://pub-d2a66c8e14c1436389991186574aa07c.r2.dev/media/01a18701-21fa-74ce-b5d3-d30d8c3ff532/2026/10/29/01a18727-997a-7346-a81d-3f693f2dfc46.png',
      onClick: () => onSwitchTab('news', 'GUIDE'),
    },
    {
      label: 'Bình chọn',
      img: 'https://pub-d2a66c8e14c1436389991186574aa07c.r2.dev/media/01a18701-21fa-74ce-b5d3-d30d8c3ff532/2026/10/29/01a18728-1857-73ec-a472-9ba8179e49ad.png',
      onClick: () => onOpenOverlay('surveys'),
    },
    {
      label: 'Góp ý',
      img: 'https://pub-d2a66c8e14c1436389991186574aa07c.r2.dev/media/01a18701-21fa-74ce-b5d3-d30d8c3ff532/2026/10/29/01a18728-a505-7411-80bb-dd009371a318.png',
      onClick: () => onOpenOverlay('feedback_create'),
    },
    {
      label: 'Đăng ký điểm',
      img: 'https://pub-d2a66c8e14c1436389991186574aa07c.r2.dev/media/01a18701-21fa-74ce-b5d3-d30d8c3ff532/2026/10/29/01a18729-43b5-735a-abd8-7b22ffe9871e.png',
      onClick: () =>
        onOpenFeaturePreview({
          title: 'Đăng ký điểm hỗ trợ kỹ năng số',
          subtitle: 'Tổ Công nghệ số cộng đồng 20 TDP',
          description: 'Đăng ký điểm hỗ trợ chuyển đổi số và kết nối Tổ Công nghệ số cộng đồng tại các Tổ dân phố Phường Xuân Phương.',
        }),
    },
    {
      label: 'Trắc nghiệm pháp luật',
      img: 'https://pub-d2a66c8e14c1436389991186574aa07c.r2.dev/media/01a18701-21fa-74ce-b5d3-d30d8c3ff532/2026/10/29/01a1872b-68fe-74fb-be5f-cd02c1d80b6a.png',
      onClick: () => onOpenOverlay('surveys'),
    },
    {
      label: 'Thông báo của phường',
      img: 'https://pub-d2a66c8e14c1436389991186574aa07c.r2.dev/media/01a18701-21fa-74ce-b5d3-d30d8c3ff532/2026/10/29/01a18733-87fc-77fc-bb33-e0930cab471b.png',
      onClick: () => onOpenOverlay('notifications'),
    },
    {
      label: 'Hướng dẫn thủ tục hành chính',
      img: 'https://pub-d2a66c8e14c1436389991186574aa07c.r2.dev/media/01a18701-21fa-74ce-b5d3-d30d8c3ff532/2026/10/29/01a18733-09b1-76ae-a8f1-dc86b8a46375.png',
      onClick: () => onSwitchTab('news', 'GUIDE'),
    },
  ];

  const handleFollowOa = async () => {
    const ok = await followWardOaSafe(tenant.zaloOaId);
    if (ok) setFollowedOa(true);
  };

  return (
    <div className="pb-24 min-h-screen bg-gradient-to-b from-[#e0f2fe] via-[#f0f8fe] to-[#f8fafc] relative">
      {/* Block 1: Exact Header */}
      <CivicHeader tenant={tenant} isOfflineDemo={isOfflineDemo} />

      {/* Block 2: Exact Banner Carousel (16:9, margin: 16px 8px 5px 8px, borderRadius: 14px) */}
      <div className="mx-2 mt-4 mb-1.5">
        <div className="relative rounded-[14px] overflow-hidden shadow-md bg-white aspect-[16/9]">
          <button onClick={bannerSlides[bannerIdx].action} className="w-full h-full block">
            <img
              src={bannerSlides[bannerIdx].img}
              alt={bannerSlides[bannerIdx].alt}
              className="w-full h-full object-cover"
            />
          </button>
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5">
            {bannerSlides.map((_, idx) => (
              <button
                key={idx}
                aria-label={`Banner ${idx + 1}`}
                onClick={() => setBannerIdx(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === bannerIdx ? 'w-4 bg-[#1677ff]' : 'w-2 bg-white/75'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Block 3: Thao tác nhanh (full-bleed white with exact Quốc Huy watermark behind 4x3 grid) */}
      <section className="relative bg-white px-4 py-3 mt-1.5 overflow-hidden">
        <img
          src={BUILDER_ASSETS.quocHuyWatermark}
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 object-contain opacity-[0.12]"
        />
        <h3 className="text-[15px] font-bold text-[#1e293b] mb-3.5 relative z-10">Thao tác nhanh</h3>
        <div className="grid grid-cols-4 gap-y-4 gap-x-2 relative z-10">
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                onClick={item.onClick}
                className="flex flex-col items-center gap-1.5 active:scale-95 transition"
              >
                <div
                  style={{ backgroundColor: item.bg }}
                  className="w-12 h-12 rounded-[16px] text-white flex items-center justify-center shadow-sm"
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-medium text-[#1e293b] text-center leading-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Block 4: Tiện ích (rounded 10px, mx-2 mt-2, circular #dbf0fc PNG icons) */}
      <section className="bg-white rounded-[10px] mx-2 mt-2 px-4 py-3 shadow-sm">
        <h3 className="text-[15px] font-bold text-[#1e293b] mb-3">Tiện ích</h3>
        <div className="grid grid-cols-3 gap-2">
          {utilities.map((item) => (
            <button
              key={item.label}
              onClick={item.onClick}
              className="flex flex-col items-center gap-2 active:scale-95 transition"
            >
              <div className="w-14 h-14 rounded-full bg-[#dbf0fc] flex items-center justify-center p-2.5 overflow-hidden">
                <img src={item.img} alt={item.label} className="w-full h-full object-contain" />
              </div>
              <span className="text-xs font-medium text-[#1e293b] text-center leading-tight">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Block 5: Thông tin (rounded 10px, mx-2 mt-2, 4x2 grid of circular #dbf0fc PNG icons) */}
      <section className="bg-white rounded-[10px] mx-2 mt-2 px-4 py-3 shadow-sm">
        <h3 className="text-[15px] font-bold text-[#1e293b] mb-3">Thông tin</h3>
        <div className="grid grid-cols-4 gap-y-4 gap-x-2">
          {infoActions.map((item) => (
            <button
              key={item.label}
              onClick={item.onClick}
              className="flex flex-col items-center gap-1.5 active:scale-95 transition"
            >
              <div className="w-12 h-12 rounded-full bg-[#dbf0fc] flex items-center justify-center p-2 overflow-hidden">
                <img src={item.img} alt={item.label} className="w-full h-full object-contain" />
              </div>
              <span className="text-[11px] font-medium text-[#1e293b] text-center leading-tight">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Block 6: Zalo OA Follow Card (rounded 16px, mx-2 mt-2, border #76767630) */}
      <section className="bg-white rounded-[16px] mx-2 mt-2 shadow-sm border border-[#76767630] overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-100 text-xs text-slate-600">
          Nhận thông báo mới nhất từ Phường
        </div>
        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={BUILDER_ASSETS.oaLogo}
              alt={tenant.name}
              className="w-10 h-10 rounded-full object-cover border border-slate-100 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">{tenant.name}</div>
              <div className="text-xs text-slate-500">Official Account</div>
            </div>
          </div>
          <button
            onClick={handleFollowOa}
            className={`px-4 py-2 rounded-full text-xs font-semibold shrink-0 transition flex items-center gap-1 ${
              followedOa
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-[#1677ff] text-white shadow-sm active:scale-95'
            }`}
          >
            {followedOa ? (
              <>
                <Check className="w-3.5 h-3.5" /> Đã quan tâm
              </>
            ) : (
              'Quan tâm'
            )}
          </button>
        </div>
      </section>

      {/* Block 7: Hotline Cards (2 side-by-side #f8fafc tiles) */}
      <section className="bg-white rounded-[10px] mx-2 mt-2 p-3 shadow-sm">
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => callHotlineSafe(tenant.hotlineUbnd)}
            className="bg-[#f8fafc] rounded-2xl py-4 px-3 flex flex-col items-center gap-2.5 active:scale-95 transition"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#e0f2fe] text-[#1677ff] flex items-center justify-center">
              <Phone className="w-5 h-5 fill-[#1677ff]" />
            </div>
            <span className="text-xs font-bold text-[#1e293b]">Hotline UBND</span>
          </button>

          <button
            onClick={() => callHotlineSafe(tenant.hotlinePolice)}
            className="bg-[#f8fafc] rounded-2xl py-4 px-3 flex flex-col items-center gap-2.5 active:scale-95 transition"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#e0f2fe] text-[#045fe9] flex items-center justify-center">
              <Shield className="w-5 h-5 fill-[#1677ff] stroke-[#045fe9]" />
            </div>
            <span className="text-xs font-bold text-[#1e293b]">Hotline Công An Phường</span>
          </button>
        </div>
      </section>

      {/* Block 8: Tin tức (1 featured hero + 2x2 grid = 5 items matching builder) */}
      {featuredNews && (
        <section className="bg-white rounded-[10px] mx-2 mt-2 p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-bold text-[#1e293b]">Tin tức</h3>
            <button
              onClick={() => onSwitchTab('news')}
              className="text-xs font-medium text-slate-400 hover:text-[#1677ff] flex items-center gap-0.5"
            >
              Xem thêm <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Item 1: Featured 16:9 */}
          <button
            onClick={() => onOpenAnnouncement(featuredNews)}
            className="relative w-full aspect-[16/9] rounded-[8px] overflow-hidden block text-left"
          >
            <img
              src={featuredNews.coverImageUrl || 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=800&q=80'}
              alt={featuredNews.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            <span
              className={`absolute top-2.5 left-2.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-md text-white ${
                featuredNews.isEmergency ? 'bg-red-600' : 'bg-[#1677ff]'
              }`}
            >
              {ANNOUNCEMENT_CATEGORY_LABELS[featuredNews.category]}
            </span>
            <div className="absolute bottom-3 left-3 right-3 text-white">
              <div className="text-sm font-bold line-clamp-2 leading-snug">{featuredNews.title}</div>
              <div className="text-[11px] text-white/80 mt-1">
                {new Date(featuredNews.publishedAt || featuredNews.createdAt).toLocaleDateString('vi-VN')}
              </div>
            </div>
          </button>

          {/* Items 2-5: 2x2 Grid */}
          <div className="grid grid-cols-2 gap-3">
            {gridNews.map((item) => (
              <button
                key={item.id}
                onClick={() => onOpenAnnouncement(item)}
                className="text-left block active:scale-[0.98] transition"
              >
                <div className="relative h-24 rounded-[8px] overflow-hidden bg-slate-100">
                  <img
                    src={item.coverImageUrl || 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80'}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded bg-[#1677ff] text-white">
                    {ANNOUNCEMENT_CATEGORY_LABELS[item.category]}
                  </span>
                </div>
                <div className="mt-1.5">
                  <div className="text-xs font-bold text-[#1e293b] line-clamp-2 leading-snug">
                    {item.title}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    {new Date(item.publishedAt || item.createdAt).toLocaleDateString('vi-VN')}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Floating MiniChat Robot Widget (bottom-right, with × dismiss) */}
      {showFloatingBot && (
        <div className="fixed bottom-20 right-4 z-30 flex items-start">
          <button
            onClick={() => setShowFloatingBot(false)}
            aria-label="Ẩn tiện ích"
            className="w-5 h-5 rounded-full bg-slate-700/80 text-white flex items-center justify-center -mr-2 -mt-1 z-10 shadow"
          >
            <X className="w-3 h-3" />
          </button>
          <button
            onClick={() => onSwitchTab('chat')}
            className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1677ff] to-[#045fe9] text-white shadow-lg border-2 border-white flex flex-col items-center justify-center active:scale-95 transition animate-bounce"
            style={{ animationDuration: '3s' }}
          >
            <Bot className="w-6 h-6" />
            <span className="text-[9px] font-bold leading-none mt-0.5">Trợ lý AI</span>
          </button>
        </div>
      )}
    </div>
  );
};
