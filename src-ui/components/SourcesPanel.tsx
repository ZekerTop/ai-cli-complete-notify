import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AppConfig, SourceKey, ChannelKey } from '@/lib/types';
import { SOURCES, CHANNELS } from '@/lib/types';
import Panel from './ui/Panel';
import Switch from './ui/Switch';
import SourceLogo from './ui/SourceLogo';

interface Props {
  config: AppConfig;
  onUpdate: (fn: (c: AppConfig) => AppConfig) => void;
}

export default function SourcesPanel({ config, onUpdate }: Props) {
  const { t } = useTranslation();
  const [selectedKey, setSelectedKey] = useState<SourceKey | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const selected = SOURCES.find(source => source.key === selectedKey);
  const settings = selected && config.sources[selected.key];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (selectedKey && dialog && !dialog.open) dialog.showModal();
  }, [selectedKey]);

  const toggleSource = (key: SourceKey) => {
    onUpdate((c) => ({
      ...c,
      sources: {
        ...c.sources,
        [key]: { ...c.sources[key], enabled: !c.sources[key].enabled },
      },
    }));
  };

  const setThreshold = (key: SourceKey, val: number) => {
    onUpdate((c) => ({
      ...c,
      sources: {
        ...c.sources,
        [key]: { ...c.sources[key], minDurationMinutes: val },
      },
    }));
  };

  const toggleSourceChannel = (source: SourceKey, channel: ChannelKey) => {
    onUpdate((c) => ({
      ...c,
      sources: {
        ...c.sources,
        [source]: {
          ...c.sources[source],
          channels: {
            ...c.sources[source].channels,
            [channel]: !c.sources[source].channels[channel],
          },
        },
      },
    }));
  };

  const toggleClaudeOnlyInteractive = () => {
    onUpdate((c) => ({
      ...c,
      sources: {
        ...c.sources,
        claude: {
          ...c.sources.claude,
          onlyInteractive: c.sources.claude.onlyInteractive === false,
        },
      },
    }));
  };

  const sourceName = (source: typeof SOURCES[number]) => {
    if (source.key === 'claude') return 'Claude Code';
    if (source.key === 'gemini') return 'Gemini CLI';
    return t(source.titleKey);
  };

  return (
    <Panel className="sources-page" title={t('section.sources.title')} subtitle={t('section.sources.sub')}>
      <div className="sources-overview">
        <div className="sources-grid">
          {SOURCES.map(source => {
            const settings = config.sources[source.key];
            if (!settings) return null;
            const name = sourceName(source);
            const channels = CHANNELS
              .filter(channel => settings.channels[channel.key] && config.channels[channel.key]?.enabled)
              .map(channel => t(channel.titleKey))
              .join(' · ');
            const caption = settings.enabled ? channels || t('sources.noChannels') : t('sources.paused');
            return (
              <div key={source.key} className="source-tile" data-enabled={settings.enabled}>
                <button
                  type="button"
                  className="source-tile-open"
                  aria-label={t('sources.openSettings', { name })}
                  aria-haspopup="dialog"
                  onClick={event => {
                    if (event.detail > 0) event.currentTarget.dataset.pointerOpened = 'true';
                    event.currentTarget.focus({ preventScroll: true });
                    setSelectedKey(source.key);
                  }}
                  onKeyDown={event => { delete event.currentTarget.dataset.pointerOpened; }}
                  onBlur={event => {
                    if (!dialogRef.current?.open) delete event.currentTarget.dataset.pointerOpened;
                  }}
                >
                  <SourceLogo source={source} className="h-8 w-8" />
                  <span className="source-tile-info">
                    <span className="source-tile-name">{name}</span>
                    <span className="source-tile-caption" title={caption}>{caption}</span>
                  </span>
                </button>
                <div className="source-tile-switch">
                  <Switch label={name} checked={settings.enabled} onChange={() => toggleSource(source.key)} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="source-settings"
        aria-labelledby="source-settings-title"
        onClose={() => setSelectedKey(null)}
        onClick={event => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        {selected && settings && (
          <div className="source-settings-content">
            <header className="source-settings-header">
              <SourceLogo source={selected} className="h-9 w-9" />
              <h3 id="source-settings-title">{sourceName(selected)}</h3>
              <button
                type="button"
                className="source-settings-close"
                aria-label={t('sources.closeSettings')}
                onClick={() => dialogRef.current?.close()}
              >
                <span aria-hidden="true">×</span>
              </button>
            </header>
            <div className="source-settings-body">
              <p className="text-sm text-muted">{t(selected.descKey)}</p>
              <div className="surface-card-soft source-settings-row">
                <span>{t('sources.enableNotifications')}</span>
                <Switch
                  label={t('sources.enableNotifications')}
                  checked={settings.enabled}
                  onChange={() => toggleSource(selected.key)}
                />
              </div>
              <label className="surface-card-soft source-settings-row">
                <span>{t('sources.threshold')}</span>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={settings.minDurationMinutes}
                  onChange={event => setThreshold(selected.key, Number(event.target.value))}
                  className="w-16 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-center"
                />
              </label>

              {selected.key === 'claude' && (
                <div className="surface-card-soft source-settings-row">
                  <div>
                    <div>{t('sources.claude.onlyInteractive')}</div>
                    <p className="mt-1 text-xs text-muted">{t('sources.claude.onlyInteractive.desc')}</p>
                  </div>
                  <Switch
                    label={t('sources.claude.onlyInteractive')}
                    checked={settings.onlyInteractive !== false}
                    onChange={toggleClaudeOnlyInteractive}
                    disabled={!settings.enabled}
                  />
                </div>
              )}

              {selected.key === 'orca' && (
                <div className="surface-card-soft source-settings-group">
                  {(['orcaMainOnly', 'orcaInput', 'orcaFailure'] as const).map(key => (
                    <div key={key} className="source-settings-row">
                      <span>{t('sources.orca.' + key)}</span>
                      <Switch
                        label={t('sources.orca.' + key)}
                        checked={settings[key] !== false}
                        disabled={!settings.enabled}
                        onChange={() => onUpdate(c => ({
                          ...c, sources: { ...c.sources, orca: { ...c.sources.orca, [key]: c.sources.orca[key] === false } },
                        }))}
                      />
                    </div>
                  ))}
                </div>
              )}

              <section aria-labelledby="source-settings-channels">
                <h4 id="source-settings-channels" className="mb-2 font-semibold">{t('sources.channels')}</h4>
                <div className="surface-card-soft source-settings-group">
                  {CHANNELS.map(channel => (
                    <div key={channel.key} className="source-settings-row">
                      <span>{t(channel.titleKey)}</span>
                      <Switch
                        label={t(channel.titleKey)}
                        checked={settings.channels[channel.key] ?? false}
                        onChange={() => toggleSourceChannel(selected.key, channel.key)}
                        disabled={!settings.enabled || (selected.key !== 'zcode' && !config.channels[channel.key]?.enabled)}
                      />
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}
      </dialog>
    </Panel>
  );
}
