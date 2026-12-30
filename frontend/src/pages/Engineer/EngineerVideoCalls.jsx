import React, { useState } from 'react';
import { CalendarClock, CalendarX, CircleCheck, Video } from 'lucide-react';

import { Button, Columns, EmptyState, Field, Modal, ModalActions, Notice, PageHeader, Panel, RowList, StatGrid } from '../../components/ui';
import { toDateInput } from '../../utils/format';
import styles from './Engineer.module.css';

function daysFromToday(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return toDateInput(date);
}

function describeDate(date, time) {
    const when = new Date(`${date}T${time}`);
    const clock = when.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

    if (date === daysFromToday(0)) return `Today at ${clock}`;
    if (date === daysFromToday(1)) return `Tomorrow at ${clock}`;
    return `${when.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} at ${clock}`;
}

function RescheduleModal({ call, onSave, onClose }) {
    const [date, setDate] = useState(() => daysFromToday(1));
    const [time, setTime] = useState('10:00');

    const handleSubmit = (event) => {
        event.preventDefault();
        onSave(describeDate(date, time));
    };

    return (
        <Modal size="sm" title="Reschedule call" description={`${call.farmer}, currently ${call.date}`} onClose={onClose}>
            <form className={styles.form} onSubmit={handleSubmit}>
                <Field label="New date" type="date" min={daysFromToday(0)} value={date} onChange={(event) => setDate(event.target.value)} required />
                <Field label="New time" type="time" value={time} onChange={(event) => setTime(event.target.value)} required />
                <ModalActions>
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit">Save new time</Button>
                </ModalActions>
            </form>
        </Modal>
    );
}

function EngineerVideoCalls({ upcomingCalls, completedCalls, onReschedule }) {
    const [callOpen, setCallOpen] = useState(false);
    const [rescheduling, setRescheduling] = useState(null);

    return (
        <>
            <PageHeader title="Video calls" description="Meet farmers face to face for consultations.">
                <Button icon={Video} onClick={() => setCallOpen(true)}>Start a call</Button>
            </PageHeader>
            <Notice>Sample data. Changes here are not saved yet.</Notice>

            <StatGrid
                items={[
                    { label: 'Upcoming', value: upcomingCalls.length, icon: CalendarClock },
                    { label: 'Completed', value: completedCalls.length, icon: CircleCheck },
                ]}
            />

            <Columns>
                <Panel title="Upcoming calls">
                    {upcomingCalls.length === 0 && <EmptyState icon={CalendarX} title="No calls scheduled" />}
                    {upcomingCalls.map((call) => (
                        <div key={call.id} className={styles.call}>
                            <div>
                                <h3>{call.farmer}</h3>
                                <p>{call.topic}</p>
                                <p>{call.date}, {call.duration}</p>
                            </div>
                            <div className={styles.callActions}>
                                <Button size="sm" icon={Video} onClick={() => setCallOpen(true)}>Join</Button>
                                <Button size="sm" variant="secondary" onClick={() => setRescheduling(call)}>Reschedule</Button>
                            </div>
                        </div>
                    ))}
                </Panel>

                <Panel title="Completed calls">
                    <RowList items={completedCalls.map(({ id, farmer, topic, date, duration }) => ({ key: id, icon: CircleCheck, title: farmer, meta: `${topic}. ${date}, ${duration}` }))} />
                </Panel>
            </Columns>

            {/* There is no video service in this build yet. */}
            {callOpen && (
                <Modal size="sm" title="Video calls are not available yet" onClose={() => setCallOpen(false)}>
                    <div className={styles.form}>
                        <p>Live video is still being built. For now, you can talk to farmers by chat from the consultations page.</p>
                        <Button to="/engineer/consultations">Go to consultations</Button>
                    </div>
                </Modal>
            )}

            {rescheduling && (
                <RescheduleModal
                    call={rescheduling}
                    onSave={(date) => {
                        onReschedule(rescheduling.id, date);
                        setRescheduling(null);
                    }}
                    onClose={() => setRescheduling(null)}
                />
            )}
        </>
    );
}

export default EngineerVideoCalls;
