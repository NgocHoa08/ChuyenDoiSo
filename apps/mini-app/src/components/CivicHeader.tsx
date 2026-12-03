import React from 'react';
import { BadgeCheck } from 'lucide-react';
import { TenantPublicConfig } from '@xp/shared';

interface CivicHeaderProps {
  tenant: TenantPublicConfig;
  isOfflineDemo?: boolean;
}

export const BUILDER_ASSETS = {
  headerLogo:
    'https://pub-d2a66c8e14c1436389991186574aa07c.r2.dev/media/01a18701-21fa-74ce-b5d3-d30d8c3ff532/2026/10/29/01a1873f-a1d6-7139-91fc-ca16cc75c108.png',
  headerBg:
    'https://pub-d2a66c8e14c1436389991186574aa07c.r2.dev/media/01a18701-21fa-74ce-b5d3-d30d8c3ff532/2026/10/29/01a18742-31ed-740c-8a4f-1e004ad7c43c.png',
  oaLogo:
    'https://pub-d2a66c8e14c1436389991186574aa07c.r2.dev/media/01a18701-21fa-74ce-b5d3-d30d8c3ff532/2026/10/29/01a1873f-d042-73c9-a516-00d48375483a.png',
  quocHuyWatermark:
    'https://pub-d2a66c8e14c1436389991186574aa07c.r2.dev/builder/quick-actions/QuocHuy.webp',
  banner1: 'https://pub-d2a66c8e14c1436389991186574aa07c.r2.dev/builder/banners/banner-1.jpg',
  banner2: 'https://pub-d2a66c8e14c1436389991186574aa07c.r2.dev/builder/banners/banner-2.jpg',
};

export const CivicEmblem: React.FC<{ size?: number; src?: string }> = ({
  size = 40,
  src = BUILDER_ASSETS.headerLogo,
}) => (
  <div
    style={{ width: size, height: size }}
    className="rounded-2xl bg-white shadow-sm border border-blue-100 overflow-hidden flex items-center justify-center shrink-0"
  >
    <img src={src} alt="UBND Phường Xuân Phương" className="w-full h-full object-cover" />
  </div>
);

export const CivicHeader: React.FC<CivicHeaderProps> = ({ tenant }) => {
  return (
    <header
      className="px-4 py-2.5 bg-[#f0f8fe] bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `url(${BUILDER_ASSETS.headerBg})`,
      }}
    >
      <div className="flex items-center gap-3">
        <CivicEmblem size={44} src={tenant.logoUrl || BUILDER_ASSETS.headerLogo} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h1 className="text-[17px] font-bold text-black truncate">{tenant.name}</h1>
            <BadgeCheck className="w-4 h-4 text-[#0046f7] fill-[#0046f7] stroke-white shrink-0" />
          </div>
          <p className="text-xs text-black/85 truncate mt-0.5">{tenant.subtitle}</p>
        </div>
      </div>
    </header>
  );
};
