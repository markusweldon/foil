import { AnimatePresence, motion } from 'framer-motion';
import { HolographicCard } from '../HolographicCard/HolographicCard';
import { useGameStore } from '../../store/gameStore';
import styles from './Hand.module.css';

const STACK_OFFSET_X = 5;
const STACK_OFFSET_Y = -6;

export function Hand() {
  const hand = useGameStore((s) => s.hand);
  const selectedIds = useGameStore((s) => s.selectedIds);
  const toggleSelect = useGameStore((s) => s.toggleSelect);
  const phase = useGameStore((s) => s.phase);

  const disabled = phase !== 'playing';
  const selectedSet = new Set(selectedIds);
  const handCards = hand.filter((card) => !selectedSet.has(card.id));
  const stackedCards = selectedIds
    .map((id) => hand.find((card) => card.id === id))
    .filter((card): card is NonNullable<typeof card> => card !== undefined);

  return (
    <div className={styles.table}>
      <div className={styles.playZone}>
        <span className={styles.playLabel}>Your play</span>
        <div className={styles.playStack}>
          {stackedCards.length === 0 && (
            <div className={styles.emptyStack}>
              <span className={styles.emptyHint}>Selected cards stack here</span>
            </div>
          )}
          <AnimatePresence mode="popLayout">
            {stackedCards.map((card, stackIndex) => (
              <motion.div
                key={card.id}
                layoutId={card.id}
                className={styles.stackSlot}
                initial={{ opacity: 0, scale: 0.85, y: 60 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  x: stackIndex * STACK_OFFSET_X - (stackedCards.length * STACK_OFFSET_X) / 2,
                  y: stackIndex * STACK_OFFSET_Y,
                  rotateZ: (stackIndex - stackedCards.length / 2) * 0.8,
                  zIndex: stackIndex,
                }}
                exit={{ opacity: 0, scale: 0.9, y: 40 }}
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              >
                <HolographicCard
                  card={card}
                  selected
                  disabled={disabled}
                  layout="stacked"
                  onClick={() => toggleSelect(card.id)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <div className={styles.handRow}>
        <AnimatePresence mode="popLayout">
          {handCards.map((card, index) => (
            <motion.div
              key={card.id}
              layoutId={card.id}
              className={styles.handSlot}
              initial={{ opacity: 0, x: 80, y: 30 }}
              animate={{ opacity: 1, x: 0, y: 0, rotateZ: 0 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{
                type: 'spring',
                stiffness: 380,
                damping: 26,
                delay: index * 0.035,
              }}
            >
              <HolographicCard
                card={card}
                disabled={disabled}
                layout="parallel"
                onClick={() => toggleSelect(card.id)}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
