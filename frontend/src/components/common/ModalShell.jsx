import { useEffect } from 'react';
import { createPortal } from 'react-dom';

/**
 * Accessible portal-rendered modal wrapper handling backdrop blur, ESC close, and scroll lock.
 */
export default function ModalShell({
  isOpen,
  onClose,
  disableClose = false,
  zIndexClass = 'z-[90]',
  backdropClassName = 'bg-black/85 backdrop-blur-md p-3 sm:p-6 md:p-8',
  panelClassName = 'relative bg-[#101017] border border-[#c5a059]/30 rounded-2xl max-w-lg w-full shadow-2xl shadow-black',
  ariaLabelledBy,
  ariaLabel,
  children
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !disableClose) {
        onClose();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, disableClose, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className={`fixed inset-0 ${zIndexClass} ${backdropClassName} flex items-center justify-center animate-in fade-in duration-200`}
      onClick={(e) => {
        if (e.target === e.currentTarget && !disableClose) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby={ariaLabelledBy}
      aria-label={ariaLabel}
    >
      <div
        className={`${panelClassName} animate-in zoom-in-95 duration-200`}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}
