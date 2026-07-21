import { AnimatePresence, motion } from 'framer-motion';
import { useGameStore } from '../../store/gameStore';
import styles from './ScorePanel.module.css';

export function ScorePanel() {
  const roundIndex = useGameStore((s) => s.roundIndex);
  const roundScore = useGameStore((s) => s.roundScore);
  const runTotal = useGameStore((s) => s.runTotal);
  const handsRemaining = useGameStore((s) => s.handsRemaining);
  const targetScore = useGameStore((s) => s.targetScore);
  const lastPlay = useGameStore((s) => s.lastPlay);

  return (
    <div className={styles.panel}>
      <div className={styles.stat}>
        <span className={styles.label}>Round</span>
        <span className={styles.value}>{roundIndex + 1} / 3</span>
      </div>
      <div className={styles.stat}>
        <span className={styles.label}>Round score</span>
        <span className={styles.value}>{roundScore}</span>
      </div>
      <div className={styles.stat}>
        <span className={styles.label}>Target</span>
        <span className={styles.valueMagenta}>{targetScore}</span>
      </div>
      <div className={styles.stat}>
        <span className={styles.label}>Hands left</span>
        <span className={styles.valueGold}>{handsRemaining}</span>
      </div>
      <div className={styles.stat}>
        <span className={styles.label}>Run total</span>
        <span className={styles.value}>{runTotal}</span>
      </div>
      <div className={styles.lastPlay}>
        <AnimatePresence mode="wait">
          {lastPlay ? (
            <motion.span
              key={lastPlay.label}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              Last play: <strong>{lastPlay.label}</strong> (+{lastPlay.result.totalScore})
            </motion.span>
          ) : (
            <motion.span key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              Select up to 5 cards to play a poker hand
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
