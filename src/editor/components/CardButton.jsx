/** A card that acts as a button but may contain rich (inert) content such as live thumbnails. */
export function CardButton({ className, onClick, onDoubleClick, children, ...rest }) {
  return (
    <div
      role="button"
      tabIndex={0}
      className={className}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.(e);
        }
      }}
      {...rest}
    >
      {children}
    </div>
  );
}
