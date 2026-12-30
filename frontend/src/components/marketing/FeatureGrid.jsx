import React from 'react';
import styles from './FeatureGrid.module.css';

/** items: [{ icon, title, description }] */
function FeatureGrid({ items }) {
    return (
        <ul className={styles.grid}>
            {items.map(({ icon: Icon, title, description }) => (
                <li key={title} className={styles.item}>
                    <span className={styles.icon}><Icon size={24} aria-hidden="true" /></span>
                    <div>
                        <h3>{title}</h3>
                        <p>{description}</p>
                    </div>
                </li>
            ))}
        </ul>
    );
}

export default FeatureGrid;
