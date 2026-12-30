import type { ReactNode } from 'react';

interface PanelProps {
  title: string;
  className?: string;
  titleId?: string;
  subtitle?: string;
  badge?: ReactNode;
  children: ReactNode;
}

export default function Panel({ className = '', title, titleId, subtitle, badge, children }: PanelProps) {
  return (
    <section className={`panel-shell ${className}`}>
      <div className="panel-head">
        <div>
          <h2 id={titleId} tabIndex={titleId ? -1 : undefined} className="panel-title">{title}</h2>
          {subtitle && <div className="panel-subtitle">{subtitle}</div>}
        </div>
        {badge}
      </div>
      <div className="relative z-[1]">{children}</div>
    </section>
  );
}
