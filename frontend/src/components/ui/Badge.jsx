import React from 'react';
import { humanize } from '../../utils/format';
import styles from './Badge.module.css';

const STATUS_TONES = {
    available: 'success',
    active: 'success',
    delivered: 'success',
    completed: 'success',
    confirmed: 'success',
    paid: 'success',
    pending: 'warning',
    quote: 'warning',
    maintenance: 'warning',
    cleaning: 'warning',
    processing: 'info',
    shipped: 'info',
    rented: 'info',
    cancelled: 'danger',
    no_show: 'danger',
    out_of_service: 'danger',
    failed: 'danger',
};

function Badge({ tone = 'neutral', children }) {
    return <span className={`${styles.badge} ${styles[tone]}`}>{children}</span>;
}

/** Colours any backend status value and turns `out_of_service` into words. */
export function StatusBadge({ status }) {
    if (!status) return <Badge>Unknown</Badge>;
    return <Badge tone={STATUS_TONES[status]}>{humanize(status)}</Badge>;
}

export default Badge;
