import React from 'react';
import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import styles from './RowList.module.css';

/**
 * Simple list of rows; a row with `to` is a link.
 * items: [{ key, title, meta, aside, icon, to }]
 */
function RowList({ items }) {
    return (
        <ul className={styles.list}>
            {items.map(({ key, title, meta, aside, icon: Icon, to }) => {
                const content = (
                    <>
                        {Icon && <span className={styles.icon}><Icon size={20} aria-hidden="true" /></span>}
                        <span className={styles.text}>
                            <span className={styles.title}>{title}</span>
                            {meta && <span className={styles.meta}>{meta}</span>}
                        </span>
                        {aside && <span className={styles.aside}>{aside}</span>}
                        {to && <ChevronRight size={18} className={styles.chevron} aria-hidden="true" />}
                    </>
                );

                return (
                    <li key={key}>
                        {to ? <Link to={to} className={`${styles.row} ${styles.linkRow}`}>{content}</Link> : <div className={styles.row}>{content}</div>}
                    </li>
                );
            })}
        </ul>
    );
}

export default RowList;
