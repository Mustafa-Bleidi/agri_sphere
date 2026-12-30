import React from 'react';
import styles from './Section.module.css';

/** Full-width band with an optional heading. tone: plain | raised */
function Section({ title, description, tone = 'plain', id, children }) {
    return (
        <section id={id} className={`${styles.section} ${styles[tone]}`}>
            <div className="container">
                {title && (
                    <header className={styles.heading}>
                        <h2>{title}</h2>
                        {description && <p>{description}</p>}
                    </header>
                )}
                {children}
            </div>
        </section>
    );
}

export default Section;
