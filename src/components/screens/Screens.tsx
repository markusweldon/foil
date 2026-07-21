import { motion } from 'framer-motion';
import { useGameStore } from '../../store/gameStore';
import styles from './Screens.module.css';

export function TitleScreen() {
  const startRun = useGameStore((s) => s.startRun);

  return (
    <div className={styles.overlay}>
      <motion.div
        className={styles.card}
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 24 }}
      >
        <h1 className={styles.title}>Foil</h1>
        <p className={styles.body}>
          A holographic poker roguelike MVP. Play hands, chase targets, and survive three rounds
          with iridescent cards that shift under your cursor.
        </p>
        <button type="button" className={styles.cta} onClick={startRun}>
          Deal In
        </button>
      </motion.div>
    </div>
  );
}

export function WinScreen() {
  const runTotal = useGameStore((s) => s.runTotal);
  const startRun = useGameStore((s) => s.startRun);

  return (
    <div className={styles.overlay}>
      <motion.div
        className={styles.card}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <h2 className={styles.winTitle}>Run Cleared</h2>
        <p className={styles.body}>
          You beat all three rounds. Final run total:{' '}
          <span className={styles.scoreHighlight}>{runTotal}</span>
        </p>
        <button type="button" className={styles.cta} onClick={startRun}>
          Play Again
        </button>
      </motion.div>
    </div>
  );
}

export function LoseScreen() {
  const runTotal = useGameStore((s) => s.runTotal);
  const roundScore = useGameStore((s) => s.roundScore);
  const targetScore = useGameStore((s) => s.targetScore);
  const startRun = useGameStore((s) => s.startRun);

  return (
    <div className={styles.overlay}>
      <motion.div
        className={styles.card}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <h2 className={styles.loseTitle}>Busted</h2>
        <p className={styles.body}>
          You scored {roundScore} but needed {targetScore}. Run total:{' '}
          <span className={styles.scoreHighlight}>{runTotal}</span>
        </p>
        <button type="button" className={styles.cta} onClick={startRun}>
          Try Again
        </button>
      </motion.div>
    </div>
  );
}
