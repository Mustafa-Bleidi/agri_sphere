import React from 'react';
import styles from './Page.module.css';

/** Page title row: heading and intro on one side, main action on the other. */
export function PageHeader({ title, description, children }) {
    return (
        <header className={styles.pageHeader}>
            <div>
                <h1 className={styles.pageTitle}>{title}</h1>
                {description && <p className={styles.pageDescription}>{description}</p>}
            </div>
            {children && <div className={styles.pageActions}>{children}</div>}
        </header>
    );
}

export function Panel({ title, action, children, className = '' }) {
    return (
        <section className={`${styles.panel} ${className}`}>
            {title && (
                <div className={styles.panelHeader}>
                    <h2 className={styles.panelTitle}>{title}</h2>
                    {action}
                </div>
            )}
            {children}
        </section>
    );
}

/** Key figures. items: [{ label, value, note, icon }] */
export function StatGrid({ items }) {
    return (
        <dl className={styles.stats}>
            {items.map(({ label, value, note, icon: Icon }) => (
                <div key={label} className={styles.stat}>
                    <dt className={styles.statLabel}>
                        <Icon size={18} aria-hidden="true" />
                        {label}
                    </dt>
                    <dd className={styles.statValue}>{value}</dd>
                    {note && <dd className={styles.statNote}>{note}</dd>}
                </div>
            ))}
        </dl>
    );
}

/** Two columns on wide screens (main content first), one on small ones. */
export function Columns({ children }) {
    return <div className={styles.columns}>{children}</div>;
}
