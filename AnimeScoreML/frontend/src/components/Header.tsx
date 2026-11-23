import React from 'react';

interface HeaderProps {
  breadcrumbs: string[];
  statusBadge?: string;
  badgeType?: 'amber' | 'emerald' | 'slate' | 'sky';
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({
  breadcrumbs,
  statusBadge = 'Ожидается подготовка',
  badgeType = 'slate',
  subtitle = 'Шкала оценок 1–5',
}) => {
  const getBadgeStyle = () => {
    switch (badgeType) {
      case 'amber':
        return 'bg-amber-500/10 text-amber-300 border-amber-500/30';
      case 'emerald':
        return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';
      case 'sky':
        return 'bg-sky-500/10 text-sky-300 border-sky-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <header className="h-14 border-b border-[#1E293B] bg-[#0B111D]/80 backdrop-blur-sm px-8 flex items-center justify-between sticky top-0 z-20">
      {/* Хлебные крошки */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        {breadcrumbs.map((crumb, idx) => (
          <React.Fragment key={idx}>
            {idx > 0 && <span className="text-slate-600">/</span>}
            <span className={idx === breadcrumbs.length - 1 ? 'text-slate-200 font-medium' : ''}>
              {crumb}
            </span>
          </React.Fragment>
        ))}
      </div>

      {/* Правая часть с бейджами */}
      <div className="flex items-center gap-3">
        <div className={`px-2.5 py-1 rounded-full text-[11px] font-medium border flex items-center gap-1.5 ${getBadgeStyle()}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${badgeType === 'emerald' ? 'bg-emerald-400' : badgeType === 'amber' ? 'bg-amber-400' : 'bg-slate-400'}`} />
          <span>{statusBadge}</span>
        </div>
        <span className="text-xs text-slate-400">{subtitle}</span>
      </div>
    </header>
  );
};
