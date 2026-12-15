import { useState } from 'react';
import { settingGroups, settingsIcons } from '../../../data/preferences';
import { Icon, IconLabel } from '../../Shared/Icon';
import { InstanceEmblem } from '../../Shared/InstanceEmblem';
import { MemoryDial } from '../../Shared/MemoryDial';
import { Toggle } from '../../Shared/Toggle';
import { fieldClass, settingsCardClass } from '../../Shared/styles';

interface SettingsProps {
  preferences: Record<string, string | boolean>;
  update: (key: string, value: string | boolean) => void;
  memory: number;
  setMemory: (n: number) => void;
  checks: boolean;
  setChecks: (b: boolean) => void;
  account: () => void;
  exportConfig: () => void;
  reset: () => void;
}

export function Settings({
  preferences,
  update,
  memory,
  setMemory,
  checks,
  setChecks,
  account,
  exportConfig,
  reset,
}: SettingsProps) {
  const [tab, setTab] = useState('General');
  const [confirmReset, setConfirmReset] = useState(false);
  const group = settingGroups[tab];
  const categories = [...Object.keys(settingGroups), 'Accounts'];

  return (
    <div className="workspace-content">
      <div className="settings-layout">
        <nav aria-label="Settings categories" className="settings-category-list">
          {categories.map(label => (
            <button
              key={label}
              onClick={() => {
                setTab(label);
                setConfirmReset(false);
              }}
              aria-pressed={tab === label}
            >
              <IconLabel icon={settingsIcons[label]}>{label}</IconLabel>
            </button>
          ))}
        </nav>

        <div className="min-w-0 max-w-3xl">
          <section className="space-y-4">
            <div>
              <h2 className="font-['Outfit'] text-lg font-semibold tracking-tight">
                {group?.title || 'Accounts & privacy'}
              </h2>
              <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                {group?.description || 'Manage your active profile and launcher privacy preferences.'}
              </p>
            </div>

            <div className="space-y-3">
              {tab === 'Java & memory' && (
                <div className={`${settingsCardClass} space-y-4`}>
                  <div>
                    <h3 className="text-base font-semibold">
                      <IconLabel icon="memory">Maximum game memory</IconLabel>
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 text-[var(--muted)]">
                      Default RAM heap limit assigned to instances without a custom override.
                    </p>
                  </div>
                  <MemoryDial id="global-memory" value={Math.round(memory * 1024)} change={mib => setMemory(mib / 1024)} />
                </div>
              )}

              {tab === 'General' && (
                <div className={`${settingsCardClass} flex items-center justify-between gap-4`}>
                  <div>
                    <h3 className="text-sm font-medium">
                      <IconLabel icon="shield">Pre-launch checks</IconLabel>
                    </h3>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      Verify runtime, memory, and mod configuration before starting.
                    </p>
                  </div>
                  <Toggle label="Pre-launch checks" value={checks} change={setChecks} />
                </div>
              )}

              {group?.controls.map(control => (
                <div
                  key={control.key}
                  className={`${settingsCardClass} gap-5 ${
                    control.options || control.toggle ? 'flex flex-wrap items-center justify-between' : ''
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <label htmlFor={`pref-${control.key}`} className="text-sm font-medium">
                      {control.label}
                    </label>
                    <p className="mt-1.5 text-sm leading-6 text-[var(--muted)]">{control.help}</p>
                  </div>

                  {control.toggle ? (
                    <Toggle
                      id={`pref-${control.key}`}
                      label={control.label}
                      value={Boolean(preferences[control.key])}
                      change={value => update(control.key, value)}
                    />
                  ) : control.options ? (
                    <select
                      id={`pref-${control.key}`}
                      value={String(preferences[control.key])}
                      onChange={e => update(control.key, e.target.value)}
                      className={`${fieldClass} mt-0 w-full sm:w-auto sm:max-w-[250px]`}
                    >
                      {control.options.map(option => (
                        <option key={option} value={option}>
                          {control.key === 'startPage' && option === 'Play' ? 'Home' : option}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={`pref-${control.key}`}
                      value={String(preferences[control.key])}
                      onChange={e => update(control.key, e.target.value)}
                      placeholder={control.placeholder}
                      spellCheck={false}
                      maxLength={1000}
                      className={fieldClass}
                    />
                  )}
                </div>
              ))}

              {tab === 'Accounts' && (
                <div className={`${settingsCardClass} space-y-4`}>
                  <div className="flex items-center gap-4 rounded-md border border-[var(--line-strong)] bg-[var(--inset)] p-4">
                    <InstanceEmblem kind="grass" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold">Steve</p>
                      <p className="mt-1 text-sm text-[var(--muted)]">Local profile · Offline mode</p>
                    </div>
                    <button onClick={account} className="flint-action">
                      Details
                    </button>
                  </div>
                  <p className="text-sm leading-6 text-[var(--muted)]">
                    Microsoft sign-in and skin management connect through the desktop authentication broker. All local
                    instances and preferences stay stored on your device.
                  </p>
                </div>
              )}
            </div>
          </section>

          {tab === 'Diagnostics' && (
            <section className={`${settingsCardClass} mt-4`}>
              <h3 className="text-sm font-semibold">Configuration tools</h3>
              <p className="mt-1.5 text-sm text-[var(--muted)]">
                Export your instances and preferences to JSON, or reset launcher preferences while keeping your library
                intact.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={exportConfig} className="flint-action">
                  <Icon name="download" className="h-4 w-4" />
                  Export JSON
                </button>
                <button
                  onClick={() => {
                    if (confirmReset) {
                      reset();
                      setConfirmReset(false);
                    } else {
                      setConfirmReset(true);
                    }
                  }}
                  className="flint-action flint-danger text-[var(--gold)]"
                >
                  {confirmReset ? 'Confirm reset preferences' : 'Reset preferences'}
                </button>
                {confirmReset && (
                  <button onClick={() => setConfirmReset(false)} className="flint-action">
                    Cancel
                  </button>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
