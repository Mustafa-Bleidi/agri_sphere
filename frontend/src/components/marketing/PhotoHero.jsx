import React from 'react';
import AuthActions from '../auth/AuthActions';
import styles from './PhotoHero.module.css';

/** Full-bleed photo with a dark scrim, so text stays readable on any crop. */
export function PhotoHero({ image, title, description, role, children }) {
    return (
        <section className={styles.photoHero}>
            <img src={image} alt="" className={styles.background} fetchPriority="high" />
            <div className={`container ${styles.photoContent}`}>
                <h1>{title}</h1>
                <p>{description}</p>
                <div className={styles.actions}>
                    <AuthActions role={role} size="lg" onDark signUpLabel="Join now" />
                </div>
                {children}
            </div>
        </section>
    );
}

/** Text beside a picture or a small product preview. */
export function SplitHero({ title, description, role, media }) {
    return (
        <section className={styles.splitHero}>
            <div className={`container ${styles.split}`}>
                <div className={styles.splitText}>
                    <h1>{title}</h1>
                    <p>{description}</p>
                    <div className={styles.actions}><AuthActions role={role} size="lg" /></div>
                </div>
                <div className={styles.media}>{media}</div>
            </div>
        </section>
    );
}
