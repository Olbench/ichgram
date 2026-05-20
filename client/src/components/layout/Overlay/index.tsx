import styles from './Overlay.module.css';

type OverlayProps = {
  isVisible: boolean;
  onClick: () => void;
};

export const Overlay = ({ isVisible, onClick }: OverlayProps) => {
  if (!isVisible) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      onClick();
    }
  };

  return (
    <div
      className={styles.overlay}
      role="button"
      tabIndex={-1}
      aria-label="Close panel"
      onClick={onClick}
      onKeyDown={handleKeyDown}
    />
  );
};
