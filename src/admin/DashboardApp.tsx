import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  Eye,
  FolderGit2,
  Globe,
  GraduationCap,
  History,
  Image as ImageIcon,
  Languages,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Mail,
  Menu,
  Palette,
  Rocket,
  Settings,
  Sparkles,
  Trophy,
  Type,
  UploadCloud,
  User,
  Wrench,
  X
} from 'lucide-react';
import { apiRequest, ApiError, setSessionToken } from './api';
import { AuthScreen } from './components/AuthScreen';
import {
  AchievementsPanel,
  CertificationsPanel,
  ContactPanel,
  EducationPanel,
  ExperiencePanel
} from './components/CareerManagers';
import { AboutPanel, JourneyPanel, ProjectsPanel, SkillsPanel } from './components/ContentManagers';
import {
  AnimationsPanel,
  LanguagesPanel,
  MediaPanel,
  SeoNavPanel,
  ThemePanel,
  TypographyPanel
} from './components/DesignAndSystemManagers';
import { LivePreviewModal } from './components/LivePreviewModal';
import { MediaPickerModal } from './components/MediaPickerModal';
import { DeployPanel } from './components/DeployPanel';
import { OverviewPanel, PagesPanel, RevisionsPanel } from './components/OverviewAndPages';
import { SecuritySettingsPanel } from './components/SecuritySettingsPanel';
import type {
  AdminAccessConfig,
  AdminOverviewData,
  AdminSectionId,
  AdminStateData,
  AdminUser,
  AuthStatusResponse
} from './types';

interface NavEntry {
  id: AdminSectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SIDEBAR_ITEMS: NavEntry[] = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'about', label: 'About Me', icon: User },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'skills', label: 'Skills', icon: Wrench },
  { id: 'journey', label: 'My Journey So Far', icon: Layers },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'certifications', label: 'Certifications', icon: Award },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'contact', label: 'Contact & Social Links', icon: Mail },
  { id: 'typography', label: 'Typography Manager', icon: Type },
  { id: 'languages', label: 'Language Manager', icon: Languages },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'pages', label: 'Pages & Sections', icon: LayoutTemplate },
  { id: 'theme', label: 'Theme Customization', icon: Palette },
  { id: 'animations', label: 'Animation Controls', icon: Sparkles },
  { id: 'seo', label: 'SEO Settings', icon: Globe },
  { id: 'revisions', label: 'Revision History', icon: History },
  { id: 'deploy', label: 'Deploy', icon: Rocket },
  { id: 'settings', label: 'Admin Settings', icon: Settings }
];

export const DashboardApp: React.FC = () => {
  const [booting, setBooting] = useState(true);
  const [initialized, setInitialized] = useState(true);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [accessConfig, setAccessConfig] = useState<AdminAccessConfig>({
    saHoldDurationMs: 5000,
    keyboardShortcutEnabled: true,
    keyboardShortcut: 'Ctrl+Shift+A',
    directUrlPath: '/admin'
  });

  const [section, setSection] = useState<AdminSectionId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [state, setState] = useState<AdminStateData | null>(null);
  const [toast, setToast] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');

  const [publishOpen, setPublishOpen] = useState(false);
  const [publishSummary, setPublishSummary] = useState('');
  const [publishing, setPublishing] = useState(false);

  const [mediaPicker, setMediaPicker] = useState<{
    open: boolean;
    folder: string;
    onSelect: (url: string) => void;
  }>({ open: false, folder: 'general', onSelect: () => {} });

  const [previewState, setPreviewState] = useState<{ open: boolean; hash: string }>({
    open: false,
    hash: '#home'
  });

  const openLivePreview = useCallback((hash = '#home') => {
    setPreviewState({ open: true, hash });
  }, []);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 3400);
  }, []);

  const loadWorkspace = useCallback(async () => {
    const [ov, st] = await Promise.all([
      apiRequest<AdminOverviewData>('/api/admin/overview'),
      apiRequest<AdminStateData>('/api/admin/state')
    ]);
    setOverview(ov);
    setState(st);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const status = await apiRequest<AuthStatusResponse>('/api/auth/status');
        if (!active) return;
        setInitialized(status.initialized);
        setAccessConfig(status.accessConfig);
        if (status.authenticated && status.user) {
          setUser(status.user);
          await loadWorkspace();
        }
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          setSessionToken(null);
          setUser(null);
        }
      } finally {
        if (active) setBooting(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadWorkspace]);

  const handleLogout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } finally {
      setSessionToken(null);
      setUser(null);
      setState(null);
      setOverview(null);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setPublishing(true);
    try {
      const res = await apiRequest<{ ok: boolean; versionNum: number }>('/api/admin/publish', {
        method: 'POST',
        body: JSON.stringify({ summary: publishSummary.trim() || 'Published portfolio updates' })
      });
      await loadWorkspace();
      setPublishOpen(false);
      setPublishSummary('');
      notify(`Published snapshot v${res.versionNum} to the live portfolio!`);
    } catch (err) {
      notify(err instanceof ApiError ? err.message : 'Publish failed.');
    } finally {
      setPublishing(false);
    }
  };

  const openMediaPicker = (folder: string, cb: (url: string) => void) => {
    setMediaPicker({ open: true, folder, onSelect: cb });
  };

  if (booting) {
    return (
      <div className="min-h-screen bg-[#08090C] text-[#F5F7FA] grid place-items-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-md bg-[#DC263B] text-white font-display font-bold text-xl grid place-items-center mx-auto">
            SA
          </div>
          <p className="text-xs font-mono-code tracking-widest uppercase text-[#9AA2AE]">
            Verifying Admin Session...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        initialized={initialized}
        externalError={authError}
        onAuthenticated={async (authedUser) => {
          setAuthError('');
          setInitialized(true);
          try {
            await loadWorkspace();
            setUser(authedUser);
          } catch (err) {
            const msg = err instanceof ApiError ? err.message : 'Unable to load workspace session.';
            setSessionToken(null);
            setUser(null);
            setAuthError(msg);
          }
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#08090C] text-[#F5F7FA] flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/70 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Responsive 20-Item Admin Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 shrink-0 bg-[#17191E] border-r border-white/10 flex flex-col transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-4 py-4 border-b border-white/10 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2.5 group">
            <span className="w-9 h-9 rounded bg-[#DC263B] text-white font-display font-bold text-base grid place-items-center shadow shadow-[#DC263B]/30">
              SA
            </span>
            <div>
              <p className="font-display text-sm uppercase tracking-wider text-[#F5F7FA]">Portfolio CMS</p>
              <p className="text-[11px] text-[#9AA2AE] group-hover:text-white transition-colors">
                {user.name} &middot; {user.role}
              </p>
            </div>
          </a>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden text-[#9AA2AE] hover:text-white"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5" aria-label="Admin sections">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium transition-colors text-left ${
                  active
                    ? 'bg-[#DC263B] text-white font-semibold shadow-sm'
                    : 'text-[#CBD2DC] hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#9AA2AE]'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Item 20: Logout */}
        <div className="p-3 border-t border-white/10">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full cms-btn cms-btn-danger justify-start"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-[#08090C]/90 backdrop-blur-md border-b border-white/10 px-4 sm:px-7 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden cms-btn cms-btn-secondary p-2"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono-code text-[#9AA2AE] hidden sm:inline">
              LIVE VERSION: <strong className="text-[#F5F7FA]">v{overview?.publishedVersion ?? 1}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a href="/" target="_blank" rel="noopener noreferrer" className="cms-btn cms-btn-secondary">
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Live Site</span>
            </a>
            <button type="button" onClick={() => openLivePreview('#home')} className="cms-btn cms-btn-secondary">
              <Eye className="w-3.5 h-3.5 text-[#DC263B]" />
              <span className="hidden sm:inline">Live Preview</span>
            </button>
            <button type="button" onClick={() => setPublishOpen(true)} className="cms-btn cms-btn-primary">
              <UploadCloud className="w-3.5 h-3.5" />
              Publish Changes
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-7 max-w-7xl w-full mx-auto">
          {!state ? (
            <div className="py-16 text-center text-sm text-[#9AA2AE]">Loading portfolio CMS database...</div>
          ) : (
            <>
              {section === 'overview' && (
                <OverviewPanel
                  overview={overview}
                  pages={state.pages}
                  experience={state.experience}
                  achievements={state.achievements}
                  certifications={state.certifications}
                  education={state.education}
                  onNavigate={setSection}
                  onOpenPublish={() => setPublishOpen(true)}
                  onOpenPreview={openLivePreview}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                />
              )}
              {section === 'about' && (
                <AboutPanel
                  profile={state.settings.profile}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                  onPickMedia={openMediaPicker}
                  onOpenPreview={openLivePreview}
                />
              )}
              {section === 'projects' && (
                <ProjectsPanel
                  projects={state.projects}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                  onPickMedia={openMediaPicker}
                  onOpenPreview={openLivePreview}
                />
              )}
              {section === 'skills' && (
                <SkillsPanel
                  categories={state.skillCategories}
                  skills={state.skills}
                  projects={state.projects}
                  milestones={state.milestones}
                  animations={state.settings.animations}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                  onPickMedia={openMediaPicker}
                  onOpenPreview={openLivePreview}
                />
              )}
              {section === 'journey' && (
                <JourneyPanel
                  milestones={state.milestones}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                  onPickMedia={openMediaPicker}
                  onOpenPreview={openLivePreview}
                />
              )}
              {section === 'experience' && (
                <ExperiencePanel
                  items={state.experience}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                  onPickMedia={openMediaPicker}
                />
              )}
              {section === 'achievements' && (
                <AchievementsPanel
                  items={state.achievements}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                  onPickMedia={openMediaPicker}
                />
              )}
              {section === 'certifications' && (
                <CertificationsPanel
                  items={state.certifications}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                  onPickMedia={openMediaPicker}
                />
              )}
              {section === 'education' && (
                <EducationPanel
                  items={state.education}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                  onPickMedia={openMediaPicker}
                />
              )}
              {section === 'contact' && (
                <ContactPanel
                  contact={state.settings.contact}
                  socialLinks={state.socialLinks}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                  onPickMedia={openMediaPicker}
                />
              )}
              {section === 'typography' && (
                <TypographyPanel
                  typography={state.settings.typography}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                />
              )}
              {section === 'languages' && (
                <LanguagesPanel
                  languages={state.languages}
                  translations={state.translations}
                  profile={state.settings.profile}
                  pages={state.pages}
                  projects={state.projects}
                  milestones={state.milestones}
                  navigation={state.settings.navigation}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                />
              )}
              {section === 'media' && (
                <MediaPanel
                  mediaFiles={state.mediaFiles}
                  mediaUsage={state.mediaUsage}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                />
              )}
              {section === 'pages' && (
                <PagesPanel
                  pages={state.pages}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                  onPickMedia={openMediaPicker}
                />
              )}
              {section === 'theme' && (
                <ThemePanel
                  appearance={state.settings.appearance}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                />
              )}
              {section === 'animations' && (
                <AnimationsPanel
                  animations={state.settings.animations}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                />
              )}
              {section === 'seo' && (
                <SeoNavPanel
                  seo={state.settings.seo}
                  navigation={state.settings.navigation}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                  onPickMedia={openMediaPicker}
                />
              )}
              {section === 'revisions' && (
                <RevisionsPanel
                  revisions={state.revisions}
                  publishedVersion={overview?.publishedVersion ?? 1}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                  onOpenPublish={() => setPublishOpen(true)}
                  onOpenPreview={openLivePreview}
                />
              )}
              {section === 'deploy' && (
                <DeployPanel
                  overview={overview}
                  state={state}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                />
              )}
              {section === 'settings' && (
                <SecuritySettingsPanel
                  currentUser={user}
                  users={state.users}
                  accessConfig={state.settings.admin_access || accessConfig}
                  auditLogs={state.auditLogs}
                  onRefresh={loadWorkspace}
                  onNotify={notify}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Media Picker Modal */}
      <MediaPickerModal
        open={mediaPicker.open}
        mediaFiles={state?.mediaFiles || []}
        defaultFolder={mediaPicker.folder}
        onClose={() => setMediaPicker((p) => ({ ...p, open: false }))}
        onSelect={mediaPicker.onSelect}
        onUploaded={loadWorkspace}
      />

      {/* Responsive Live Website Preview Modal */}
      {previewState.open && (
        <LivePreviewModal
          open={true}
          initialHash={previewState.hash}
          onPublish={async () => {
            const res = await apiRequest<{ ok: boolean; versionNum: number }>('/api/admin/publish', {
              method: 'POST',
              body: JSON.stringify({ summary: 'Published portfolio updates from Live Preview' })
            });
            await loadWorkspace();
            notify(`Published snapshot v${res.versionNum} to the live portfolio!`);
          }}
          onClose={() => setPreviewState((p) => ({ ...p, open: false }))}
        />
      )}

      {/* Publish Confirmation Dialog */}
      {publishOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={handlePublish} className="cms-card w-full max-w-md p-6 space-y-4 border border-white/15">
            <h3 className="font-display text-lg uppercase">Publish Changes to Live Portfolio</h3>
            <p className="text-xs text-[#CBD2DC] leading-relaxed">
              This will create revision <strong>v{(overview?.publishedVersion || 1) + 1}</strong> and push all saved
              draft edits live to visitors.
            </p>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Revision Note</label>
              <input
                className="cms-input"
                placeholder="e.g. Added new AI project and updated typography"
                value={publishSummary}
                onChange={(e) => setPublishSummary(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button type="button" onClick={() => setPublishOpen(false)} className="cms-btn cms-btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={publishing} className="cms-btn cms-btn-primary">
                <UploadCloud className="w-4 h-4" />
                {publishing ? 'Publishing...' : 'Confirm Publish'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 cms-card border border-[#DC263B]/60 px-4 py-3 shadow-2xl flex items-center gap-2.5 text-xs font-medium text-[#F5F7FA]"
        >
          <CheckCircle2 className="w-4 h-4 text-[#DC263B] shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};
