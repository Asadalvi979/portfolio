"use client";

import { useRef } from "react";

/**
 * Tabs — horizontal pill tabs from the Project Galaxy screen.
 * Container: bg-surface-container-low, border-outline-variant, rounded-full,
 * p-1. Active tab: bg-primary text-on-primary rounded-full px-4 py-2.
 * Inactive: text-on-surface-variant, hover text-on-surface.
 *
 * Full tab semantics: role="tablist" / role="tab" / aria-selected /
 * aria-controls, roving tabindex, ArrowLeft/ArrowRight/Home/End keyboard
 * support. Panels are the caller's job — pass `aria-controls` ids via
 * `tabs[].panelId` and render the matching `role="tabpanel"`.
 *
 * @param {object} props
 * @param {{ id: string, label: string, icon?: React.ReactNode, panelId?: string }[]} props.tabs
 * @param {string} props.activeId
 * @param {(id: string) => void} props.onChange
 * @param {string} [props.ariaLabel]
 */
export default function Tabs({ tabs, activeId, onChange, ariaLabel = "Sections" }) {
  const listRef = useRef(null);
  // When no tab is active (e.g. the caller is showing a non-tab panel
  // such as the plain list), the first tab stays in the tab order so
  // keyboard users can still reach the tab group.
  const hasActive = tabs.some((tab) => tab.id === activeId);

  const focusTab = (index) => {
    const buttons = listRef.current?.querySelectorAll('[role="tab"]');
    buttons?.[index]?.focus();
  };

  const onKeyDown = (event, index) => {
    const last = tabs.length - 1;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      const next = index === last ? 0 : index + 1;
      onChange(tabs[next].id);
      focusTab(next);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      const prev = index === 0 ? last : index - 1;
      onChange(tabs[prev].id);
      focusTab(prev);
    } else if (event.key === "Home") {
      event.preventDefault();
      onChange(tabs[0].id);
      focusTab(0);
    } else if (event.key === "End") {
      event.preventDefault();
      onChange(tabs[last].id);
      focusTab(last);
    }
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      className="flex max-w-full flex-wrap items-center gap-1 rounded-2xl border border-universe-outline-variant bg-universe-surface-container-low p-1 sm:rounded-full"
    >
      {tabs.map((tab, index) => {
        const active = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={active}
            aria-controls={tab.panelId}
            tabIndex={active || (!hasActive && index === 0) ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 font-body text-label-lg transition-colors duration-state-change ease-state-change ${
              active
                ? "bg-universe-primary text-universe-on-primary"
                : "text-universe-on-surface-variant hover:text-universe-on-surface"
            }`}
          >
            {tab.icon ? <span aria-hidden="true" className="inline-flex">{tab.icon}</span> : null}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
