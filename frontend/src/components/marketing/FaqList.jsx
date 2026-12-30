import React from 'react';
import { ChevronDown } from 'lucide-react';
import styles from './FaqList.module.css';

/** Accordion on native <details>: keyboard and find-in-page work for free. */
function FaqList({ questions }) {
    return (
        <div className={styles.list}>
            {questions.map(({ question, answer, answers }) => (
                <details key={question} className={styles.item}>
                    <summary>
                        <span>{question}</span>
                        <ChevronDown size={20} aria-hidden="true" />
                    </summary>
                    <div className={styles.answer}>
                        {answer && <p>{answer}</p>}
                        {answers && <ul>{answers.map((line) => <li key={line}>{line}</li>)}</ul>}
                    </div>
                </details>
            ))}
        </div>
    );
}

export default FaqList;
