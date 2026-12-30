import React, { useState } from 'react';
import { Check, CalendarCheck, Clock, Inbox, MessageSquare, X } from 'lucide-react';

import { Badge, Button, EmptyState, Notice, PageHeader, Panel, Segmented, StatGrid } from '../../components/ui';
import { CONSULTATION_TYPES } from './consultationTypes';
import styles from './Engineer.module.css';

const FILTERS = [
    { value: 'all', label: 'All types' },
    ...Object.entries(CONSULTATION_TYPES).map(([value, { label, icon }]) => ({ value, label, icon })),
];

function EngineerConsultations({ consultations, onAccept, onDecline, onOpenChat }) {
    const [filter, setFilter] = useState('all');
    const visible = filter === 'all' ? consultations : consultations.filter(({ type }) => type === filter);
    const count = (status) => consultations.filter((item) => item.status === status).length;

    return (
        <>
            <PageHeader title="Consultations" description="Requests from farmers who need your expertise." />
            <Notice>Sample data. Accepting or declining here is not saved yet.</Notice>

            <StatGrid
                items={[
                    { label: 'Pending', value: count('pending'), icon: Clock },
                    { label: 'Accepted', value: count('scheduled'), icon: CalendarCheck },
                    { label: 'All open requests', value: consultations.length, icon: Inbox },
                ]}
            />

            <Segmented label="Consultation type" options={FILTERS} value={filter} onChange={setFilter} />

            {visible.length === 0 && <Panel><EmptyState icon={Inbox} title="No requests of this type" /></Panel>}

            <ul className={styles.cards}>
                {visible.map((item) => {
                    const { label, tone } = CONSULTATION_TYPES[item.type];

                    return (
                        <li key={item.id}>
                            <Panel className={styles.consultation}>
                                <div className={styles.meta}><Badge tone={tone}>{label}</Badge><span>{item.date}</span></div>
                                <h2>{item.topic}</h2>
                                <p className={styles.farmer}>{item.farmer}</p>
                                <p>{item.content}</p>
                                <div className={styles.actions}>
                                    {item.status === 'pending' ? (
                                        <>
                                            <Button size="sm" icon={Check} onClick={() => onAccept(item)}>Accept</Button>
                                            <Button size="sm" variant="secondary" icon={X} onClick={() => onDecline(item)}>Decline</Button>
                                        </>
                                    ) : (
                                        <Button size="sm" icon={MessageSquare} onClick={() => onOpenChat(item)}>Open chat</Button>
                                    )}
                                </div>
                            </Panel>
                        </li>
                    );
                })}
            </ul>
        </>
    );
}

export default EngineerConsultations;
