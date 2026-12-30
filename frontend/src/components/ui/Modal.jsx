import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { IconButton } from './Button';
import styles from './Modal.module.css';

/**
 * Built on the native <dialog>, which gives us the focus trap, Escape,
 * focus restore and an inert page behind it. Mount it to open, unmount to
 * close. On phones it becomes a bottom sheet.
 *
 * Set `dismissible={false}` for forms, so a stray tap outside loses nothing.
 */
function Modal({ title, description, size = 'md', dismissible = true, onClose, children, footer }) {
    const ref = useRef(null);
    const titleId = useId();

    useEffect(() => {
        const dialog = ref.current;
        dialog.showModal();
        return () => dialog.close();
    }, []);

    return (
        <dialog
            ref={ref}
            className={`${styles.dialog} ${styles[size]}`}
            aria-labelledby={titleId}
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            onMouseDown={(event) => {
                if (dismissible && event.target === ref.current) onClose();
            }}
        >
            <div className={styles.panel}>
                <header className={styles.header}>
                    <div>
                        <h2 id={titleId} className={styles.title}>{title}</h2>
                        {description && <p className={styles.description}>{description}</p>}
                    </div>
                    <IconButton icon={X} label="Close" onClick={onClose} className={styles.close} />
                </header>
                <div className={styles.body}>{children}</div>
                {footer && <footer className={styles.footer}>{footer}</footer>}
            </div>
        </dialog>
    );
}

/** Right-aligned action row for the end of a form inside a modal. */
export function ModalActions({ children }) {
    return <div className={styles.actions}>{children}</div>;
}

export default Modal;
