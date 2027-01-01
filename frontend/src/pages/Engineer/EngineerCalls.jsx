import React, { useState } from 'react';
import { CalendarClock, CalendarX, CircleCheck, Video } from 'lucide-react';

import { cancelCall, completeCall, getCalls, rescheduleCall } from '../../api/calls';
import CallTimeModal from '../../components/consultations/CallTimeModal';
import { Button, Columns, ConfirmDialog, EmptyState, Notice, PageHeader, Panel, RowList, Skeleton, StatGrid } from '../../components/ui';
import useList from '../../hooks/useList';
import { getErrorMessage } from '../../utils/errors';
import { formatDateTime } from '../../utils/format';
import styles from './EngineerCalls.module.css';

function EngineerCalls() {
    const { items: calls, loading, error, reload } = useList(getCalls, { errorText: 'Could not load your calls. Please try again.' });
    const [notice, setNotice] = useState(null);
    const [rescheduling, setRescheduling] = useState(null);
    const [cancelling, setCancelling] = useState(null);
    const [cancelState, setCancelState] = useState({ busy: false, error: '' });
    const [finishing, setFinishing] = useState(null); // id of the call being marked as done

    const upcoming = calls.filter(({ status }) => status === 'scheduled');
    const completed = calls.filter(({ status }) => status === 'completed').reverse();

    const handleComplete = async ({ call_id: id }) => {
        setFinishing(id);
        setNotice(null);

        try {
            await completeCall(id);
            await reload();
        } catch (err) {
            setNotice({ tone: 'danger', text: getErrorMessage(err, 'Could not update this call. Please try again.') });
        } finally {
            setFinishing(null);
        }
    };

    const handleCancel = async () => {
        setCancelState({ busy: true, error: '' });

        try {
            await cancelCall(cancelling.call_id);
            await reload();
            setCancelling(null);
            setNotice({ tone: 'success', text: 'The call was cancelled. The farmer sees this in the chat.' });
        } catch (err) {
            setCancelState({ busy: false, error: getErrorMessage(err, 'Could not cancel this call. Please try again.') });
        }
    };

    return (
        <>
            <PageHeader title="Video calls" description="Meet farmers face to face. Plan a call from one of your active consultations.">
                <Button to="/engineer/consultations" icon={Video}>Go to consultations</Button>
            </PageHeader>

            {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
            {error && <Notice tone="danger" action={<Button variant="secondary" size="sm" onClick={reload}>Try again</Button>}>{error}</Notice>}

            <StatGrid
                items={[
                    { label: 'Upcoming', value: loading ? '…' : upcoming.length, icon: CalendarClock },
                    { label: 'Completed', value: loading ? '…' : completed.length, icon: CircleCheck },
                ]}
            />

            <Columns>
                <Panel title="Upcoming calls">
                    {loading && <Skeleton count={2} label="Loading your calls" />}
                    {!loading && !error && upcoming.length === 0 && (
                        <EmptyState icon={CalendarX} title="No calls planned">Open an active consultation and choose “Video call”.</EmptyState>
                    )}
                    {upcoming.map((call) => (
                        <div key={call.call_id} className={styles.call}>
                            <div>
                                <h3>{call.farmer}</h3>
                                <p>{call.topic}</p>
                                <p>{formatDateTime(call.scheduled_at)}</p>
                            </div>
                            <div className={styles.callActions}>
                                <Button size="sm" icon={Video} href={call.url} target="_blank" rel="noreferrer">Join call</Button>
                                <Button size="sm" variant="secondary" loading={finishing === call.call_id} onClick={() => handleComplete(call)}>Mark as done</Button>
                                <Button size="sm" variant="secondary" onClick={() => setRescheduling(call)}>Reschedule</Button>
                                <Button
                                    size="sm"
                                    variant="secondary"
                                    onClick={() => {
                                        setNotice(null);
                                        setCancelState({ busy: false, error: '' });
                                        setCancelling(call);
                                    }}
                                >
                                    Cancel call
                                </Button>
                            </div>
                        </div>
                    ))}
                </Panel>

                <Panel title="Completed calls">
                    {!loading && completed.length === 0 && <EmptyState icon={CircleCheck} title="No completed calls yet" />}
                    <RowList items={completed.map(({ call_id: id, farmer, topic, scheduled_at: date }) => ({ key: id, icon: CircleCheck, title: farmer, meta: `${topic}, ${formatDateTime(date)}` }))} />
                </Panel>
            </Columns>

            {rescheduling && (
                <CallTimeModal
                    title="Reschedule call"
                    description={`${rescheduling.farmer}, now ${formatDateTime(rescheduling.scheduled_at)}`}
                    current={rescheduling.scheduled_at}
                    onClose={() => setRescheduling(null)}
                    onSave={async (time) => {
                        await rescheduleCall(rescheduling.call_id, time);
                        await reload();
                        setRescheduling(null);
                        setNotice({ tone: 'success', text: 'The call was moved. The farmer sees this in the chat.' });
                    }}
                />
            )}

            {cancelling && (
                <ConfirmDialog
                    title="Cancel this call?"
                    message={`${cancelling.farmer} will be told in the chat. You can plan a new call later.`}
                    confirmLabel="Cancel call"
                    cancelLabel="Keep call"
                    busy={cancelState.busy}
                    error={cancelState.error}
                    onConfirm={handleCancel}
                    onCancel={() => setCancelling(null)}
                />
            )}
        </>
    );
}

export default EngineerCalls;
