'use client';

import { type ReactNode, useId } from 'react';

export type Tab = { id: string; label: string; body: ReactNode };
export type TabsProps = { tabs: readonly Tab[]; at: string; onChange: (id: string) => void };

export function Tabs({ tabs, at, onChange }: TabsProps) {
  const id = useId();
  const open = tabs.find((tab) => tab.id === at) ?? tabs[0];
  return (
    <div>
      <div role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            id={`${id}-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={tab === open}
            aria-controls={`${id}-body`}
            onClick={() => onChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div id={`${id}-body`} role="tabpanel" aria-labelledby={`${id}-${open?.id}`}>
        {open?.body}
      </div>
    </div>
  );
}
