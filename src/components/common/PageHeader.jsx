export function PageHeader({ title, subtitle, actions, badge }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-6">
      <div>
        <div className="flex items-center gap-3">
          <h1 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 26 }}>{title}</h1>
          {badge && (
            <span className="text-[10px] font-bold px-2 py-1 rounded-full"
              style={{ background: `${badge.color}20`, color: badge.color, border: `1px solid ${badge.color}40` }}>
              {badge.text}
            </span>
          )}
        </div>
        {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>}
    </div>
  );
}

export default PageHeader;
