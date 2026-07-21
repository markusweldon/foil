import { canDiscard, canPlay, useGameStore } from '../../store/gameStore';
import styles from './ActionBar.module.css';

export function ActionBar() {
  const selectedIds = useGameStore((s) => s.selectedIds);
  const discardUsed = useGameStore((s) => s.discardUsed);
  const discardSelected = useGameStore((s) => s.discardSelected);
  const playSelected = useGameStore((s) => s.playSelected);
  const phase = useGameStore((s) => s.phase);

  const disabled = phase !== 'playing';
  const discardEnabled = !disabled && canDiscard({ discardUsed, selectedIds });
  const playEnabled = !disabled && canPlay({ selectedIds });

  return (
    <div>
      <div className={styles.bar}>
        <button
          type="button"
          className={styles.discard}
          disabled={!discardEnabled}
          onClick={discardSelected}
        >
          Discard
        </button>
        <button
          type="button"
          className={styles.play}
          disabled={!playEnabled}
          onClick={playSelected}
        >
          Play Hand
        </button>
      </div>
      <p className={styles.hint}>
        {discardUsed ? 'Discard used this hand' : 'Discard up to 3 cards once per hand'}
      </p>
    </div>
  );
}
