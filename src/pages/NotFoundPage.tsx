import { Link } from 'react-router-dom';
import { Dna, ArrowLeft, Home } from 'lucide-react';
import styles from './NotFoundPage.module.css';

export default function NotFoundPage() {
  return (
    <div className={styles.container}>
      <div className={styles.glow} />

      <div className={styles.content}>
        <div className={styles.helixIconWrapper}>
          <Dna size={48} color="var(--red)" />
        </div>

        <div className={styles.errorCode}>404</div>

        <h1 className={styles.errorTitle}>Sequence Construct Not Found</h1>

        <p className={styles.errorDesc}>
          The locus or page you are attempting to access does not exist or has undergone a deletion mutation.
        </p>

        <div className={styles.actions}>
          <Link to="/app" className={styles.buttonPrimary}>
            <ArrowLeft size={16} />
            <span>Return to Workspace</span>
          </Link>
          <Link to="/" className={styles.buttonSecondary}>
            <Home size={16} />
            <span>Home Page</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
