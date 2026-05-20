import styles from './StatusView.module.css';

type StatusViewProps = {
  title: string;
  description?: string;
};

export const StatusView = ({ title, description }: StatusViewProps) => (
  <div className={styles.status}>
    <h2>{title}</h2>
    {description ? <p>{description}</p> : null}
  </div>
);
