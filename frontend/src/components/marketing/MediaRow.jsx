import React from 'react';
import styles from './MediaRow.module.css';

/** Photo beside text. `flip` puts the photo on the other side on wide screens. */
function MediaRow({ image, alt, flip = false, children }) {
    return (
        <div className={`${styles.row} ${flip ? styles.flip : ''}`}>
            <img src={image} alt={alt} loading="lazy" className={styles.image} />
            <div className={styles.content}>{children}</div>
        </div>
    );
}

export default MediaRow;
