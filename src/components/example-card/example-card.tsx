import { Text } from '@servicetitan/anvil2';
import * as Styles from './example-card.module.scss';

interface ExampleCardProps {
  title: string;
  description: string;
}

export const ExampleCard = ({ title, description }: ExampleCardProps) => (
  <div className={Styles.card}>
    <Text variant="headline" el="h3" className={Styles.title}>
      {title}
    </Text>
    <Text variant="body" className={Styles.description}>
      {description}
    </Text>
  </div>
);
