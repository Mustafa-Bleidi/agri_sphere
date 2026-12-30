import React, { useState } from 'react';
import { SearchX } from 'lucide-react';

import FaqList from '../../components/marketing/FaqList';
import Section from '../../components/marketing/Section';
import { Partners, SignUpBand } from '../../components/marketing/ClosingBand';
import { Button, EmptyState, Field, Segmented } from '../../components/ui';
import { faqTopics } from '../../data/faq';
import styles from './Faq.module.css';

const TOPIC_OPTIONS = [
    { value: 'all', label: 'All topics' },
    { value: 'farmer', label: 'Farmers' },
    { value: 'engineer', label: 'Engineers' },
    { value: 'dealer', label: 'Dealers' },
    { value: 'general', label: 'All users' },
];

function Faq() {
    const [topic, setTopic] = useState('all');
    const [search, setSearch] = useState('');

    const term = search.trim().toLowerCase();
    const matches = ({ question, answer = '', answers = [] }) =>
        [question, answer, ...answers].join(' ').toLowerCase().includes(term);

    const topics = faqTopics
        .filter(({ id }) => topic === 'all' || topic === id)
        .map((group) => ({ ...group, questions: group.questions.filter(matches) }))
        .filter(({ questions }) => questions.length > 0);

    const reset = () => {
        setTopic('all');
        setSearch('');
    };

    return (
        <>
            <Section>
                <header className={styles.header}>
                    <h1>Frequently asked questions</h1>
                    <Field
                        label="Search questions"
                        type="search"
                        placeholder="For example: irrigation"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                    <Segmented label="Topic" options={TOPIC_OPTIONS} value={topic} onChange={setTopic} />
                </header>

                {topics.map(({ id, title, questions }) => (
                    <section key={id} className={styles.topic}>
                        <h2>{title}</h2>
                        <FaqList questions={questions} />
                    </section>
                ))}

                {topics.length === 0 && (
                    <EmptyState
                        icon={SearchX}
                        title="No questions match your search"
                        action={<Button variant="secondary" onClick={reset}>Clear filters</Button>}
                    >
                        Try another word, or contact our support team.
                    </EmptyState>
                )}
            </Section>
            <SignUpBand />
            <Partners />
        </>
    );
}

export default Faq;
