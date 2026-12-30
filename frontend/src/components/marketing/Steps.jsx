import React from 'react';
import Section from './Section';
import styles from './Steps.module.css';

/** The "How it works" band, shared by every audience page. */
function Steps({ description = 'Get started in minutes and transform your agricultural operations.', steps, tone }) {
    return (
        <Section title="How it works" description={description} tone={tone}>
            <ol className={styles.steps}>
                {steps.map(({ title, description: text }) => (
                    <li key={title}>
                        <h3>{title}</h3>
                        <p>{text}</p>
                    </li>
                ))}
            </ol>
        </Section>
    );
}

export default Steps;
