/**
 * Reusable editorial section header with gold badge, two-tone display title, and serif subtitle.
 */
export default function SectionHeader({
  badge,
  badgeIcon: BadgeIcon = null,
  title,
  highlightText,
  subtitle,
  align = 'center',
  className = 'mb-10 sm:mb-14 md:mb-16'
}) {
  const isCentered = align === 'center';

  return (
    <div className={`${isCentered ? 'text-center' : 'text-left'} ${className}`}>
      {badge && (
        <span className="inline-flex items-center gap-2 font-['Space_Grotesk',monospace] text-xs tracking-widest text-[#c5a059] bg-[#c5a059]/10 border border-[#c5a059]/30 px-4 py-1.5 rounded-full mb-3 uppercase">
          {BadgeIcon && <BadgeIcon size={12} />}
          <span>{badge}</span>
        </span>
      )}

      <h2 className="font-['Bebas_Neue',sans-serif] text-4xl sm:text-5xl md:text-7xl tracking-wider text-white leading-none mb-3">
        {title}{' '}
        {highlightText && (
          <span className="bg-gradient-to-r from-[#e8c985] to-[#c5a059] bg-clip-text text-transparent">
            {highlightText}
          </span>
        )}
      </h2>

      {subtitle && (
        <p
          className={`font-['Cinzel',serif] text-sm sm:text-base md:text-lg italic text-slate-400 max-w-2xl ${
            isCentered ? 'mx-auto' : ''
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
