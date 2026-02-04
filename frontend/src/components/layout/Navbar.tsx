import Link from 'next/link';
import styles from './Navbar.module.css';
import Button from '../common/Button';

const Navbar = () => {
  return (
    <nav className={`${styles.navbar} glass`}>
      <div className={styles.container}>
        <Link href="/" className={styles.logo}>
          CocLeuApp
        </Link>
        <div className={styles.links}>
          <Link href="/" className={styles.link}>Home</Link>
          <Link href="/features" className={styles.link}>Features</Link>
          <Link href="/admin/floors" className={styles.link}>Admin</Link>
          <Link href="/about" className={styles.link}>About</Link>
        </div>
        <div className={styles.actions}>
          <Button variant="ghost">Log in</Button>
          <Button variant="primary">Get Started</Button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
