import { GameBoard } from './components/GameBoard/GameBoard';
import { LoseScreen, TitleScreen, WinScreen } from './components/screens/Screens';
import { TrippyBackground } from './components/TrippyBackground/TrippyBackground';
import { useGameStore } from './store/gameStore';
import './styles/global.css';
import styles from './App.module.css';

export default function App() {
  const phase = useGameStore((s) => s.phase);

  return (
    <div className={styles.shell}>
      <TrippyBackground />
      <div className={styles.content}>
        {phase === 'title' && <TitleScreen />}
        {(phase === 'playing' || phase === 'won' || phase === 'lost') && <GameBoard />}
        {phase === 'won' && <WinScreen />}
        {phase === 'lost' && <LoseScreen />}
      </div>
    </div>
  );
}
