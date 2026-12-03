import React from 'react';
import { Sparkles, X, ExternalLink } from 'lucide-react';
import { openExternalPortalSafe } from '../services/zalo';

export interface FeaturePreviewInfo {
  title: string;
  subtitle: string;
  description: string;
  phaseLabel?: string;
  externalUrl?: string;
  externalLabel?: string;
}

interface Props {
  feature: FeaturePreviewInfo | null;
  onClose: () => void;
}

export const FeaturePreviewModal: React.FC<Props> = ({ feature, onClose }) => {
  if (!feature) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-3.5 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#E8F3FF] text-[#1A73E8] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">{feature.title}</h3>
              <p className="text-xs text-slate-500">{feature.subtitle}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <span className="inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
          {feature.phaseLabel || 'Chức năng mở rộng — Đang hoàn thiện tích hợp'}
        </span>

        <p className="text-sm text-slate-700 leading-relaxed">{feature.description}</p>

        <div className="flex gap-2 pt-1">
          {feature.externalUrl && (
            <button
              onClick={() => openExternalPortalSafe(feature.externalUrl!)}
              className="flex-1 py-2.5 rounded-xl bg-[#E8F3FF] text-[#1A73E8] text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              {feature.externalLabel || 'Mở cổng thông tin'} <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-[#1A73E8] text-white text-xs font-semibold"
          >
            Đã hiểu
          </button>
        </div>
      </div>
    </div>
  );
};
