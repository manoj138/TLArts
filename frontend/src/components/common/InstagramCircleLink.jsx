import InstagramIcon from './InstagramIcon';

/**
 * Circular Instagram CTA link with brand gradient border, periodic wiggle nudge, and accessible tap target.
 */
export default function InstagramCircleLink({
  href,
  title = 'Watch on Instagram',
  ariaLabel = 'Watch on Instagram',
  iconSize = 15,
  className = ''
}) {
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      title={title}
      aria-label={ariaLabel}
      className={`animate-ig-nudge w-8 h-8 rounded-full bg-gradient-to-tr from-[#f58529]/15 via-[#dd2a7b]/20 to-[#8134af]/20 hover:from-[#f58529]/30 hover:via-[#dd2a7b]/30 hover:to-[#8134af]/30 border border-[#dd2a7b]/45 hover:border-[#f58529] flex items-center justify-center shrink-0 transition-transform duration-200 hover:scale-110 active:scale-95 ${className}`}
    >
      <InstagramIcon size={iconSize} gradient />
    </a>
  );
}
