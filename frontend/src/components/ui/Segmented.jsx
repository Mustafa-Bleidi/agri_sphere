import React from 'react';
import styles from './Segmented.module.css';

/** Pick-one filter. options: [{ value, label, icon }] */
function Segmented({ label, options, value, onChange }) {
    return (
        <div className={styles.group} role="group" aria-label={label}>
            {options.map(({ value: option, label: text, icon: Icon }) => (
                <button
                    key={option}
                    type="button"
                    className={styles.option}
                    aria-pressed={option === value}
                    onClick={() => onChange(option)}
                >
                    {Icon && <Icon size={16} aria-hidden="true" />}
                    {text}
                </button>
            ))}
        </div>
    );
}

export default Segmented;
