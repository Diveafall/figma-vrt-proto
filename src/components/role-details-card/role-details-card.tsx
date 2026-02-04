import * as Styles from './role-details-card.module.scss';

interface RoleDetailsCardProps {
  name: string;
  description?: string;
}

export const RoleDetailsCard = ({ name, description }: RoleDetailsCardProps) => (
  <div className={Styles.card}>
    <div className={Styles.title}>
      <p className={Styles.titleText}>Role details</p>
    </div>
    <div className={Styles.content}>
      <div className={Styles.item}>
        <p className={Styles.label}>Name</p>
        <p className={Styles.value}>{name}</p>
      </div>
      <div className={`${Styles.item} ${Styles.itemDescription}`}>
        <p className={Styles.label}>Description</p>
        <p className={`${Styles.value} ${!description ? Styles.valueSubdued : ''}`}>
          {description || 'no description'}
        </p>
      </div>
    </div>
  </div>
);
