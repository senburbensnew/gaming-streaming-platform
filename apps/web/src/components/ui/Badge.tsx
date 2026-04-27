interface Props {
  children: React.ReactNode;
  variant?: 'live' | 'viewers' | 'category';
}

export function Badge({ children, variant = 'category' }: Props) {
  const styles = {
    live: 'bg-red-600 text-white text-xs font-bold px-1.5 py-0.5 rounded uppercase tracking-wide',
    viewers: 'bg-stream-surface2 text-stream-muted text-xs px-2 py-0.5 rounded',
    category: 'bg-stream-surface2 text-stream-muted text-xs px-2 py-0.5 rounded hover:text-stream-text transition-colors',
  };
  return <span className={styles[variant]}>{children}</span>;
}
