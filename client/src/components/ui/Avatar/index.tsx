import styles from './Avatar.module.css';

type AvatarProps = {
  src?: string;
  alt?: string;
  username?: string;
  size?: 'sm' | 'md' | 'lg' | number;
};

export const Avatar = ({ src, alt, username = 'user', size = 'md' }: AvatarProps) => {
  const isNumericSize = typeof size === 'number';
  const sizeStyle = isNumericSize ? { width: `${size}px`, height: `${size}px` } : {};
  const className = isNumericSize ? styles.avatar : `${styles.avatar} ${styles[size]}`;

  return (
    <div className={className} style={sizeStyle}>
      {src ? <img src={src} alt={alt || username} /> : <span>{username.slice(0, 1).toUpperCase()}</span>}
    </div>
  );
};
