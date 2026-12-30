import React from 'react';
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import styles from './Feedback.module.css';

const NOTICE_ICONS = { info: Info, success: CircleCheck, warning: TriangleAlert, danger: CircleAlert };

/** Inline message. Errors are announced at once, everything else politely. */
export function Notice({ tone = 'info', children, action }) {
    const Icon = NOTICE_ICONS[tone];

    return (
        <div className={`${styles.notice} ${styles[tone]}`} role={tone === 'danger' ? 'alert' : 'status'}>
            <Icon size={20} aria-hidden="true" />
            <div className={styles.noticeText}>{children}</div>
            {action}
        </div>
    );
}

export function EmptyState({ icon: Icon, title, children, action }) {
    return (
        <div className={styles.empty}>
            {Icon && <span className={styles.emptyIcon}><Icon size={26} aria-hidden="true" /></span>}
            <h3 className={styles.emptyTitle}>{title}</h3>
            {children && <p className={styles.emptyText}>{children}</p>}
            {action}
        </div>
    );
}

/** Placeholder rows or cards shown while a request is in flight. */
export function Skeleton({ count = 3, variant = 'row', label = 'Loading' }) {
    return (
        <div className={variant === 'card' ? styles.skeletonGrid : styles.skeletonList} role="status">
            <span className="visually-hidden">{label}…</span>
            {Array.from({ length: count }, (_, index) => (
                <div key={index} className={`${styles.skeleton} ${styles[variant]}`} aria-hidden="true" />
            ))}
        </div>
    );
}
