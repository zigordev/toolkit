import styles from './logo.module.css';

export function Logo({ size }: { readonly size: number }) {
  return <img className={styles.logo} src="/icon.svg" alt="" width={size} height={size} />;
}
