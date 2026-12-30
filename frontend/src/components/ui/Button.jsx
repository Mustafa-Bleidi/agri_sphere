import React from 'react';
import { Link } from 'react-router';
import { Loader2 } from 'lucide-react';
import styles from './Button.module.css';

/**
 * One button for the whole app. Renders a router <Link> when `to` is given,
 * an <a> when `href` is given, and a <button> otherwise.
 *
 * variant: primary | secondary | accent | ghost | danger
 * size: sm | md | lg
 */
function Button({
    variant = 'primary',
    size = 'md',
    icon: Icon,
    loading = false,
    block = false,
    className = '',
    disabled,
    children,
    ...props
}) {
    const classes = [styles.button, styles[variant], styles[size], block && styles.block, className]
        .filter(Boolean)
        .join(' ');

    const content = (
        <>
            {loading ? <Loader2 size={18} className={styles.spin} aria-hidden="true" /> : Icon && <Icon size={18} aria-hidden="true" />}
            {children}
        </>
    );

    if (props.to) return <Link className={classes} {...props}>{content}</Link>;
    if (props.href) return <a className={classes} {...props}>{content}</a>;

    return (
        <button type="button" className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
            {content}
        </button>
    );
}

/** Square icon-only button. `label` is required: it is the accessible name. */
export function IconButton({ icon: Icon, label, size = 20, tone = '', badge, className = '', ...props }) {
    return (
        <button
            type="button"
            className={[styles.iconButton, tone && styles[tone], className].filter(Boolean).join(' ')}
            aria-label={label}
            title={label}
            {...props}
        >
            <Icon size={size} aria-hidden="true" />
            {badge > 0 && <span className={styles.count} aria-hidden="true">{badge}</span>}
        </button>
    );
}

export default Button;
