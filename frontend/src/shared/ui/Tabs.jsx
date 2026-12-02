import { useId } from 'react';

export function Tabs({ tabs = [], activeTab, onChange, className = '', variant = 'pill', label = 'Sections', id }) {
  const uid = useId();
  const groupId = id || uid;
  const activeIndex = Math.max(0, tabs.findIndex(tab => tab.id === activeTab));
  function onKeyDown(event, index) {
    const enabledTabs = tabs.map((tab, position) => tab.disabled ? -1 : position).filter(position => position !== -1);
    const position = enabledTabs.indexOf(index);
    const targets = {
      ArrowLeft: enabledTabs[(position - 1 + enabledTabs.length) % enabledTabs.length],
      ArrowRight: enabledTabs[(position + 1) % enabledTabs.length],
      Home: enabledTabs[0],
      End: enabledTabs.at(-1),
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    onChange(tabs[target].id);
    document.getElementById(`${groupId}-tab-${tabs[target].id}`)?.focus();
  }
  return (
    <div role="tablist" aria-label={label} className={`flex max-w-full items-center gap-1 overflow-auto p-1 ${variant === 'underline' ? 'border-b border-edge' : 'rounded-control bg-surface-muted'} ${className}`}>
      {tabs.map(({ id: tabId, label: tabLabel, icon: Icon, count, disabled, panelId }, index) => (
        <button
          key={tabId} id={`${groupId}-tab-${tabId}`} role="tab" type="button" aria-selected={index === activeIndex}
          aria-controls={panelId} tabIndex={index === activeIndex ? 0 : -1} disabled={disabled}
          onClick={() => onChange(tabId)} onKeyDown={event => onKeyDown(event, index)}
          className={`flex min-h-11 min-w-0 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control px-3 text-sm font-semibold transition-colors disabled:opacity-50 ${index === activeIndex ? 'bg-surface-raised text-content shadow-panel' : 'text-muted hover:text-content'}`}
        >
          {Icon && <Icon aria-hidden className="size-4 shrink-0" />}
          {tabLabel}
          {count !== undefined && <span className="rounded-full bg-surface-muted px-1.5 py-0.5 font-mono text-xs">{count}</span>}
        </button>
      ))}
    </div>
  );
}
