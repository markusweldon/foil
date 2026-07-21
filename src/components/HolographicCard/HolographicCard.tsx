import type { Card } from '../../game/types';
import { useCardTilt } from '../../hooks/useCardTilt';
import styles from './HolographicCard.module.css';

const SUIT_SYMBOLS: Record<Card['suit'], string> = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠',
};

export type CardLayout = 'parallel' | 'stacked' | 'interactive';

interface HolographicCardProps {
  card: Card;
  selected?: boolean;
  disabled?: boolean;
  layout?: CardLayout;
  onClick?: () => void;
}

export function HolographicCard({
  card,
  selected = false,
  disabled = false,
  layout = 'parallel',
  onClick,
}: HolographicCardProps) {
  const { ref, isHovered, handlePointerEnter, handlePointerMove, handlePointerLeave } =
    useCardTilt(!disabled);
  const symbol = SUIT_SYMBOLS[card.suit];

  const layoutClass =
    layout === 'parallel' ? styles.parallel : layout === 'stacked' ? styles.stacked : styles.interactive;

  return (
    <div
      className={`${styles.card} ${layoutClass} ${selected ? styles.selected : ''} ${disabled ? styles.disabled : ''} ${isHovered ? styles.hovered : ''}`}
    >
      <div
        ref={ref}
        className={styles.inner}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={disabled ? undefined : onClick}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-pressed={selected}
        aria-label={`${card.rank} of ${card.suit}`}
        onKeyDown={(event) => {
          if (disabled) return;
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onClick?.();
          }
        }}
      >
        <div className={styles.frame} aria-hidden />
        <div className={styles.foilWash} aria-hidden />
        <div className={styles.shine} aria-hidden />

        <div className={styles.face}>
          <div className={styles.corner}>
            <span className={styles.holoText}>{card.rank}</span>
            <span className={`${styles.holoText} ${styles.suitSmall}`}>{symbol}</span>
          </div>

          <div className={styles.centerArt}>
            <div className={styles.holoRing} aria-hidden />
            <span className={`${styles.centerSuit} ${styles.holoText}`}>{symbol}</span>
            <span className={styles.centerRank}>{card.rank}</span>
          </div>

          <div className={styles.cornerBottom}>
            <span className={styles.holoText}>{card.rank}</span>
            <span className={`${styles.holoText} ${styles.suitSmall}`}>{symbol}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
