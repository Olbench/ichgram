import { useEffect, useState } from 'react';
import styles from './Avatar.module.css';

const DEFAULT_AVATAR_SRC = '/default_avatar.webp';

type AvatarProps = {
  src?: string;
  alt?: string;
  username?: string;
  size?: 'sm' | 'md' | 'lg' | number;
};

export const Avatar = ({ src, alt, username = 'user', size = 'md' }: AvatarProps) => {
  const [imageFailed, setImageFailed] = useState(false);
  const isNumericSize = typeof size === 'number';
  const sizeStyle = isNumericSize ? { width: `${size}px`, height: `${size}px` } : {};
  const className = isNumericSize ? styles.avatar : `${styles.avatar} ${styles[size]}`;
  const imageSrc = src && !imageFailed ? src : DEFAULT_AVATAR_SRC;

  useEffect(() => {
    setImageFailed(false);
  }, [src]);

  return (
    <div className={className} style={sizeStyle}>
      <img src={imageSrc} alt={alt || username} onError={() => setImageFailed(true)} />
    </div>
  );
};
