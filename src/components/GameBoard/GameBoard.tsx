import { ActionBar } from '../ActionBar/ActionBar';
import { Hand } from '../Hand/Hand';
import { ScorePanel } from '../ScorePanel/ScorePanel';
import styles from './GameBoard.module.css';

export function GameBoard() {
  return (
    <div className={styles.board}>
      <header className={styles.header}>
        <h1 className={styles.title}>Foil</h1>
        <p className={styles.subtitle}>Play poker hands. Hit the target. Survive three rounds.</p>
      </header>
      <ScorePanel />
      <div className={styles.playArea}>
        <Hand />
      </div>
      <ActionBar />
    </div>
  );
}
