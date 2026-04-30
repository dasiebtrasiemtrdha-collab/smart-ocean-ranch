import type { ReactNode } from 'react';

interface PanelProps {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export default function Panel({ title, action, children, className = '' }: PanelProps) {
  return (
    <section className={`tech-panel overflow-hidden rounded-md p-3 ${className}`}>
      {(title || action) && (
        <div className="mb-2 flex items-center justify-between gap-3 border-b border-cyan-400/20 pb-2">
          {title && (
            <h2 className="flex items-center gap-2 text-[15px] font-semibold tracking-[0.12em] text-cyan-100">
              <span className="h-5 w-1 rounded-full bg-cyan-300 shadow-glow" />
              {title}
            </h2>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
