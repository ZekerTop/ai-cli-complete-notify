import logo from '../../desktop/assets/tray.png';
import ThemeSelector from './ThemeSelector';
import { useTranslation } from 'react-i18next';

const NAV_ITEMS = [
  { id: 'notifications', key: 'nav.notifications', index: '01' },
  { id: 'sources', key: 'nav.sources', index: '02' },
  { id: 'integrations', key: 'nav.integrations', index: '03' },
  { id: 'third-party', key: 'nav.thirdParty', index: '04' },
  { id: 'summary', key: 'nav.summary', index: '05' },
  { id: 'system', key: 'nav.system', index: '06' },
  { id: 'about-project', key: 'nav.aboutProject', index: '07' },
];

interface SidebarProps {
  activePanel: string;
  onNavigate: (id: string) => void;
  onOpenGuide?: () => void;
  version: string;
  hasUpdate?: boolean;
  language: string;
  onLanguageChange: (lang: string) => void;
  watchRunning: boolean;
  onWatchToggle: () => void;
}

export default function Sidebar({
  activePanel,
  onNavigate,
  onOpenGuide,
  version,
  hasUpdate = false,
  language,
  onLanguageChange,
  watchRunning,
  onWatchToggle,
}: SidebarProps) {
  const { t } = useTranslation();

  return (
    <aside className="sidebar-shell overflow-auto">
      <div className="sidebar-stack">
        <div className="sidebar-card">
          <div className="flex items-center gap-2.5">
            <img src={logo} alt="" width={48} height={48} className="shrink-0" />
            <h1 className="sidebar-title">
              AI CLI
              <br />
              Notify
            </h1>
            <button type="button" onClick={() => onNavigate('about-project')}
              aria-label={hasUpdate ? t('aboutProject.update.newVersionHint') : t('section.aboutProject.title')}
              title={hasUpdate ? t('aboutProject.update.newVersionHint') : t('section.aboutProject.title')}
              className="relative ml-auto shrink-0 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] border border-[rgba(110,123,255,0.36)] bg-[rgba(110,123,255,0.14)] px-2 py-1 text-[11px] font-semibold text-[var(--text)]">
              v{version}
              {hasUpdate && <span aria-hidden="true" className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-red-500" />}
            </button>
          </div>
          <div className="sidebar-subtitle">{t('brand.subtitle')}</div>

          <div className="mt-5 space-y-3">
            <div className="meta-pair">
              <div className="meta-label">
                <span className="meta-value">{t('ui.watchToggle')}</span>
                <span className="text-[13px] text-[rgba(232,239,255,0.88)]">
                  {watchRunning ? t('watch.status.running') : t('watch.status.stopped')}
                </span>
              </div>
              <label className="switch">
                <input type="checkbox" checked={watchRunning} onChange={onWatchToggle} />
                <span className="slider" />
              </label>
            </div>

            <div className="meta-pair">
              <div className="meta-label">
                <span className="meta-value">{t('ui.language')}</span>
                <span className="text-[13px] text-[rgba(232,239,255,0.88)]">
                  {language === 'zh-CN' ? 'Chinese' : 'English'}
                </span>
              </div>
              <select
                value={language}
                onChange={(e) => onLanguageChange(e.target.value)}
                className="min-w-[108px] rounded-2xl border border-white/[0.10] bg-black/20 px-3 py-2 text-[13px] text-[var(--text)] outline-none"
              >
                <option value="zh-CN">中文</option>
                <option value="en">English</option>
              </select>
            </div>
            <ThemeSelector />
          </div>
        </div>

        <nav className="nav-list">
          {onOpenGuide && (
            <button
              type="button"
              onClick={onOpenGuide}
              aria-current={activePanel === 'guide' ? 'page' : undefined}
              className={`nav-item nav-guide${activePanel === 'guide' ? ' active' : ''}`}
            >
              <span className="nav-label">{t('nav.guide')}</span>
              <span aria-hidden="true">→</span>
            </button>
          )}
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`nav-item ${activePanel === item.id ? 'active' : ''}`}
            >
              <span className="nav-marker">{item.index}</span>
              <span className="nav-label">{t(item.key)}</span>
            </button>
          ))}
        </nav>

      </div>
    </aside>
  );
}
