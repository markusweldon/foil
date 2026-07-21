import styles from './TrippyBackground.module.css';

export function TrippyBackground() {
  return (
    <div className={styles.bg} aria-hidden>
      <div className={`${styles.blob} ${styles.blob1}`} />
      <div className={`${styles.blob} ${styles.blob2}`} />
      <div className={`${styles.blob} ${styles.blob3}`} />
      <div className={styles.swirl} />
      <div className={styles.noise} />
      <div className={styles.vignette} />
    </div>
  );
}
