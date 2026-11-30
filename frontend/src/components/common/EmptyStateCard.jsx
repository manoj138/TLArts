/**
 * Reusable luxury dashed empty-state card with circular icon, heading, description, and optional actions.
 */
export default function EmptyStateCard({
  icon: Icon,
  title,
  description,
  children,
  className = 'py-16 sm:py-20 px-6 bg-[#101018]/80 border-white/10 max-w-lg mx-auto'
}) {
  return (
    <div className={`text-center border border-dashed rounded-2xl space-y-4 ${className}`}>
      {Icon && (
        <div className="w-14 h-14 rounded-full bg-[#c5a059]/10 text-[#c5a059] flex items-center justify-center mx-auto">
          <Icon size={24} />
        </div>
      )}

      <div className="space-y-1.5">
        <h3 className="font-['Bebas_Neue',sans-serif] text-2xl sm:text-3xl text-white tracking-wide">
          {title}
        </h3>
        {description && (
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-md mx-auto">
            {description}
          </p>
        )}
      </div>

      {children && (
        <div className="flex items-center justify-center gap-3 pt-1 flex-wrap">
          {children}
        </div>
      )}
    </div>
  );
}
