import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { IconButton } from '../ui';
import styles from './Drawer.module.css';

/** Side sheet for small-screen navigation. Mount to open, unmount to close. */
function Drawer({ label, onClose, children }) {
    const ref = useRef(null);

    useEffect(() => {
        const dialog = ref.current;
        dialog.showModal();

        // The drawer only exists on small screens; leave no invisible modal
        // behind when a tablet is rotated or the window grows.
        const desktop = window.matchMedia('(min-width: 1024px)');
        const closeOnDesktop = () => desktop.matches && onClose();
        desktop.addEventListener('change', closeOnDesktop);

        return () => {
            desktop.removeEventListener('change', closeOnDesktop);
            dialog.close();
        };
    }, [onClose]);

    return (
        <dialog
            ref={ref}
            className={styles.drawer}
            aria-label={label}
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            onClick={(event) => event.target === ref.current && onClose()}
        >
            <div className={styles.panel}>
                <IconButton icon={X} label="Close menu" onClick={onClose} className={styles.close} />
                {children}
            </div>
        </dialog>
    );
}

export default Drawer;
