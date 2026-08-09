import type { PropsWithChildren } from 'react';

type InfoBannerProps = PropsWithChildren<{
  tone?: 'neutral' | 'warning';
}>;

export default function InfoBanner({ children, tone = 'neutral' }: InfoBannerProps) {
  const classes =
    tone === 'warning'
      ? 'border-amber-300 bg-amber-50 text-amber-950'
      : 'border-slate-300 bg-white text-slate-800';

  return (
    <div
      className={`rounded-md border border-l-4 border-l-operation-accent px-4 py-3 text-sm font-bold leading-relaxed shadow-panel sm:text-base ${classes}`}
    >
      {children}
    </div>
  );
}
