import React, { useId } from 'react';
import styles from './Field.module.css';

/**
 * Labelled form control. `as` is input | select | textarea.
 * Always renders a visible label, linked to the control.
 */
function Field({ label, as: Control = 'input', hint, required, id, className = '', children, ...props }) {
    const generatedId = useId();
    const controlId = id ?? generatedId;
    const hintId = hint ? `${controlId}-hint` : undefined;

    return (
        <div className={`${styles.field} ${className}`}>
            <label htmlFor={controlId} className={styles.label}>
                {label}
                {required && <span className={styles.required} aria-hidden="true"> *</span>}
            </label>
            <Control id={controlId} className={styles.control} required={required} aria-describedby={hintId} {...props}>
                {children}
            </Control>
            {hint && <p id={hintId} className={styles.hint}>{hint}</p>}
        </div>
    );
}

/** Lays fields out in columns that collapse by themselves when space runs out. */
export function FieldGrid({ children }) {
    return <div className={styles.grid}>{children}</div>;
}

export function FormSection({ title, children }) {
    return (
        <fieldset className={styles.section}>
            <legend className={styles.legend}>{title}</legend>
            {children}
        </fieldset>
    );
}

export default Field;
