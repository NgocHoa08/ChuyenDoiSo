import React, { useEffect, useState } from 'react';
import { Landmark, Newspaper, MapPinned, MessageCircle, Shield, X } from 'lucide-react';
import {
  ANNOUNCEMENT_CATEGORY_LABELS,
  AnnouncementDto,
  AppointmentDto,
  CitizenProfileDto,
  DossierDto,
  FieldReportCategory,
  FieldReportDto,
  NeighborhoodDto,
  ProcedureDto,
  TenantPublicConfig,
} from '@xp/shared';
import { citizenApi, setCitizenToken } from './services/api';
import { FALLBACK_NEIGHBORHOODS, FALLBACK_TENANT } from './services/mockData';
import { getZaloUserSafe } from './services/zalo';
import { HomeTab } from './pages/HomeTab';
import { NewsTab } from './pages/NewsTab';
import { MapTab } from './pages/MapTab';
import { ChatTab } from './pages/ChatTab';
import { ProfileTab } from './pages/ProfileTab';
import { ServicesTab } from './pages/ServicesTab';
import { FeedbackTab } from './pages/FeedbackTab';
import { QueueTicketPage } from './pages/QueueTicketPage';
import { SurveyPage } from './pages/SurveyPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { IdentityLinkModal } from './components/IdentityLinkModal';
import { FeaturePreviewInfo, FeaturePreviewModal } from './components/FeaturePreviewModal';

type TabKey = 'home' | 'news' | 'map' | 'chat' | 'profile';
type OverlayKey =
  | null
  | 'services'
  | 'appointments'
  | 'queue'
  | 'feedback'
  | 'feedback_create'
  | 'surveys'
  | 'notifications';

export function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [overlay, setOverlay] = useState<OverlayKey>(null);
  const [newsInitCat, setNewsInitCat] = useState<string>('ALL');

  const [tenant, setTenant] = useState<TenantPublicConfig>(FALLBACK_TENANT);
  const [neighborhoods, setNeighborhoods] = useState<NeighborhoodDto[]>(FALLBACK_NEIGHBORHOODS);
  const [isOfflineDemo, setIsOfflineDemo] = useState(false);
  const [profile, setProfile] = useState<CitizenProfileDto | null>(null);

  const [procedures, setProcedures] = useState<ProcedureDto[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementDto[]>([]);
  const [publicReports, setPublicReports] = useState<FieldReportDto[]>([]);
  const [myReports, setMyReports] = useState<FieldReportDto[]>([]);
  const [dossiers, setDossiers] = useState<DossierDto[]>([]);
  const [appointments, setAppointments] = useState<AppointmentDto[]>([]);

  const [selectedAnnouncement, setSelectedAnnouncement] = useState<AnnouncementDto | null>(null);
  const [featurePreview, setFeaturePreview] = useState<FeaturePreviewInfo | null>(null);
  const [identityModalOpen, setIdentityModalOpen] = useState(false);
  const [identityReason, setIdentityReason] = useState<string | undefined>(undefined);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [largeText, setLargeText] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('large-text', largeText);
  }, [largeText]);

  useEffect(() => {
    (async () => {
      const cfg = await citizenApi.getTenantConfig();
      setTenant(cfg.tenant);
      setNeighborhoods(cfg.neighborhoods);
      setIsOfflineDemo(cfg.isOfflineDemo);

      const [procs, anns, pubReps] = await Promise.all([
        citizenApi.getProcedures(),
        citizenApi.getAnnouncements(),
        citizenApi.getPublicReports(),
      ]);
      setProcedures(procs);
      setAnnouncements(anns);
      setPublicReports(pubReps);
    })();
  }, []);

  const refreshCitizenData = async () => {
    const [myDos, myApts, myReps] = await Promise.all([
      citizenApi.getMyDossiers(),
      citizenApi.getMyAppointments(),
      citizenApi.getMyReports(),
    ]);
    setDossiers(myDos);
    setAppointments(myApts);
    setMyReports(myReps);
  };

  const requireIdentity = (reason: string, action: () => void) => {
    if (profile?.isIdentityLinked) {
      action();
      return;
    }
    setIdentityReason(reason);
    setPendingAction(() => action);
    setIdentityModalOpen(true);
  };

  const handleLinkIdentity = async (payload: {
    fullName: string;
    phone: string;
    cccdNumber?: string;
    neighborhoodId?: string;
    addressDetail?: string;
  }) => {
    if (!profile) {
      const zaloUser = await getZaloUserSafe();
      await citizenApi.zaloLogin({ ...zaloUser, fullName: payload.fullName, phone: payload.phone });
    }
    const updated = await citizenApi.linkIdentity(payload);
    setProfile(updated);
    await refreshCitizenData();
    if (pendingAction) {
      const fn = pendingAction;
      setPendingAction(null);
      fn();
    }
  };

  const handleSwitchTab = (tab: TabKey, category?: string) => {
    setOverlay(null);
    if (tab === 'news') {
      setNewsInitCat(category || 'ALL');
    }
    setActiveTab(tab);
  };

  const navItems: Array<{ key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { key: 'home', label: 'Trang chủ', icon: Landmark },
    { key: 'news', label: 'Tin tức', icon: Newspaper },
    { key: 'map', label: 'Bản đồ', icon: MapPinned },
    { key: 'chat', label: 'Nhắn tin', icon: MessageCircle },
    { key: 'profile', label: 'Cá nhân', icon: Shield },
  ];

  return (
    <div className="max-w-md mx-auto min-h-screen bg-[#f0f8fe] relative shadow-sm">
      {overlay === 'services' || overlay === 'appointments' ? (
        <ServicesTab
          key={overlay}
          initialSubTab={overlay === 'appointments' ? 'appointments' : 'procedures'}
          onBack={() => setOverlay(null)}
          procedures={procedures}
          dossiers={dossiers}
          appointments={appointments}
          requireIdentity={requireIdentity}
          onSubmitDossier={async (procedureId, formData) => {
            const created = await citizenApi.submitDossier({ procedureId, formData });
            setDossiers((prev) => [created, ...prev]);
            return created;
          }}
          onBookAppointment={async (procedureId, slotDate, slotTime, note) => {
            const created = await citizenApi.bookAppointment({ procedureId, slotDate, slotTime, note });
            setAppointments((prev) => [created, ...prev]);
            return created;
          }}
          onRateDossier={async (id, score, comment) => {
            await citizenApi.rateDossier(id, score, comment);
            setDossiers((prev) => prev.map((d) => (d.id === id ? { ...d, ratingScore: score } : d)));
          }}
        />
      ) : overlay === 'queue' ? (
        <QueueTicketPage
          onBack={() => setOverlay(null)}
          onOpenAppointments={() => setOverlay('appointments')}
        />
      ) : overlay === 'surveys' ? (
        <SurveyPage onBack={() => setOverlay(null)} />
      ) : overlay === 'notifications' ? (
        <NotificationsPage
          announcements={announcements}
          onBack={() => setOverlay(null)}
          onOpenAnnouncement={setSelectedAnnouncement}
        />
      ) : overlay === 'feedback' || overlay === 'feedback_create' ? (
        <FeedbackTab
          key={overlay}
          publicReports={publicReports}
          myReports={myReports}
          neighborhoods={neighborhoods}
          openCreateInitially={overlay === 'feedback_create'}
          onBack={() => setOverlay(null)}
          requireIdentity={requireIdentity}
          onSubmitReport={async (payload: {
            title: string;
            description: string;
            category: FieldReportCategory;
            neighborhoodId?: string;
            addressText?: string;
            lat?: number;
            lng?: number;
            isAnonymousToPublic?: boolean;
          }) => {
            const created = await citizenApi.submitReport(payload);
            setMyReports((prev) => [created, ...prev]);
          }}
        />
      ) : (
        <>
          {activeTab === 'home' && (
            <HomeTab
              tenant={tenant}
              announcements={announcements}
              isOfflineDemo={isOfflineDemo}
              onOpenOverlay={(ov) => setOverlay(ov)}
              onSwitchTab={handleSwitchTab}
              onOpenAnnouncement={setSelectedAnnouncement}
              onOpenFeaturePreview={setFeaturePreview}
            />
          )}

          {activeTab === 'news' && (
            <NewsTab
              key={newsInitCat}
              announcements={announcements}
              neighborhoods={neighborhoods}
              initialCategory={newsInitCat}
              onOpenAnnouncement={setSelectedAnnouncement}
            />
          )}

          {activeTab === 'map' && <MapTab tenant={tenant} neighborhoods={neighborhoods} />}

          {activeTab === 'chat' && (
            <ChatTab
              tenant={tenant}
              onOpenServices={() => setOverlay('services')}
              onOpenFeedback={() => setOverlay('feedback_create')}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileTab
              profile={profile}
              largeText={largeText}
              onToggleLargeText={() => setLargeText((v) => !v)}
              onOpenIdentityModal={() => {
                setIdentityReason(undefined);
                setIdentityModalOpen(true);
              }}
              onOpenOverlay={(ov) => setOverlay(ov)}
              onLogout={() => {
                setCitizenToken(null);
                setProfile(null);
                setDossiers([]);
                setAppointments([]);
                setMyReports([]);
              }}
            />
          )}
        </>
      )}

      {/* Exact Bottom Tab Bar matching builder spec (#045fe9 active / #e0f2fe pill / #64748b inactive) */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-[#cbd5e1] px-2 py-1.5 z-30 shadow-[0_-2px_10px_rgba(15,23,42,0.08)]">
        <div className="grid grid-cols-5 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = !overlay && activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => handleSwitchTab(item.key)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-[10px] transition ${
                  active ? 'bg-[#e0f2fe] text-[#045fe9]' : 'text-[#64748b]'
                }`}
              >
                <Icon className="w-6 h-6" />
                <span className={`text-[11px] mt-0.5 ${active ? 'font-bold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Progressive Onboarding Identity Modal */}
      <IdentityLinkModal
        open={identityModalOpen}
        onClose={() => {
          setIdentityModalOpen(false);
          setPendingAction(null);
        }}
        profile={profile}
        neighborhoods={neighborhoods}
        reasonText={identityReason}
        onSubmit={handleLinkIdentity}
      />

      {/* Feature Preview Modal */}
      <FeaturePreviewModal feature={featurePreview} onClose={() => setFeaturePreview(null)} />

      {/* Announcement Reader Sheet */}
      {selectedAnnouncement && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-y-auto space-y-3">
            <div className="flex items-center justify-between">
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-lg ${
                  selectedAnnouncement.isEmergency ? 'bg-red-50 text-red-600' : 'bg-[#e0f2fe] text-[#1677ff]'
                }`}
              >
                {ANNOUNCEMENT_CATEGORY_LABELS[selectedAnnouncement.category]}
              </span>
              <button onClick={() => setSelectedAnnouncement(null)} className="p-1 text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            <h2 className="text-base font-bold text-slate-900 leading-snug">{selectedAnnouncement.title}</h2>
            <div className="text-xs text-slate-400">
              UBND Phường Xuân Phương ·{' '}
              {new Date(selectedAnnouncement.publishedAt || selectedAnnouncement.createdAt).toLocaleString('vi-VN')}
            </div>
            {selectedAnnouncement.coverImageUrl && (
              <img
                src={selectedAnnouncement.coverImageUrl}
                alt={selectedAnnouncement.title}
                className="w-full h-44 object-cover rounded-2xl"
              />
            )}
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {selectedAnnouncement.content}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
