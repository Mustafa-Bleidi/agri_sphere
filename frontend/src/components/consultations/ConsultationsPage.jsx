import React, { useEffect, useState } from 'react';
import { Check, Inbox, MessageSquare, Plus, Star, Video } from 'lucide-react';

import { scheduleCall } from '../../api/calls';
import { acceptConsultation, closeConsultation } from '../../api/consultations';
import { reviewConsultation } from '../../api/reviews';
import { getErrorMessage } from '../../utils/errors';
import { formatDate } from '../../utils/format';
import ReviewModal from '../feedback/ReviewModal';
import { Badge, Button, ConfirmDialog, EmptyState, Notice, PageHeader, Panel, Rating, Segmented, Skeleton, StatusBadge } from '../ui';
import AskEngineerModal from './AskEngineerModal';
import CallNotice from './CallNotice';
import CallTimeModal from './CallTimeModal';
import ConsultationChat from './ConsultationChat';
import { CONSULTATION_TYPES } from './consultationTypes';
import styles from './Consultations.module.css';

const FARMER = {
    description: 'Ask an agricultural engineer about your crops, pests or equipment.',
    groups: [
        { value: 'open', label: 'Open', statuses: ['pending', 'active'], empty: 'No open consultations', hint: 'Ask a question and an engineer will answer you here.' },
        { value: 'closed', label: 'Closed', statuses: ['closed'], empty: 'No closed consultations', hint: 'Finished consultations are kept here.' },
    ],
};

const ENGINEER = {
    description: 'Requests from farmers who need your expertise.',
    groups: [
        { value: 'new', label: 'New requests', statuses: ['pending'], empty: 'No new requests', hint: 'When a farmer asks a question, it shows up here.' },
        { value: 'active', label: 'Active', statuses: ['active'], empty: 'No active consultations', hint: 'Requests you accept move here.' },
        { value: 'closed', label: 'Closed', statuses: ['closed'], empty: 'No closed consultations', hint: 'Finished consultations are kept here.' },
    ],
};

const chatLabel = (unread) => (unread > 0 ? `Open chat (${unread} new)` : 'Open chat');

function ConsultationCard({ item, asFarmer, busy, onAccept, onChat, onCall, onClose, onReview }) {
    const { label, tone } = CONSULTATION_TYPES[item.type] ?? CONSULTATION_TYPES.question;
    const pending = item.status === 'pending';
    const person = asFarmer ? item.engineer ?? (pending ? 'Waiting for an engineer' : 'No engineer') : item.farmer;

    return (
        <Panel className={styles.card}>
            <div className={styles.meta}><Badge tone={tone}>{label}</Badge><StatusBadge status={item.status} /></div>
            <h2>{item.topic}</h2>
            <p className={styles.person}>{person}, {formatDate(item.created_at)}</p>
            <p className={`${styles.content} ${pending ? '' : styles.short}`}>{item.content}</p>
            {pending && item.image_url && (
                <a className={styles.photo} href={item.image_url} target="_blank" rel="noreferrer"><img src={item.image_url} alt="Sent with the request" loading="lazy" /></a>
            )}
            {item.call && <CallNotice call={item.call} />}
            {item.rating && <p className={styles.rating}><Rating value={item.rating} /></p>}

            <div className={styles.actions}>
                {pending && !asFarmer && <Button size="sm" icon={Check} loading={busy} onClick={() => onAccept(item)}>Accept</Button>}
                {pending && asFarmer && <Button size="sm" variant="secondary" onClick={() => onClose(item)}>Withdraw request</Button>}
                {item.status === 'active' && (
                    <>
                        <Button size="sm" icon={MessageSquare} onClick={() => onChat(item)}>{chatLabel(item.unread_count)}</Button>
                        {!asFarmer && !item.call && <Button size="sm" variant="secondary" icon={Video} onClick={() => onCall(item)}>Video call</Button>}
                        <Button size="sm" variant="secondary" onClick={() => onClose(item)}>Finish</Button>
                    </>
                )}
                {item.status === 'closed' && item.engineer && (
                    <>
                        <Button size="sm" variant="secondary" icon={MessageSquare} onClick={() => onChat(item)}>Read chat</Button>
                        {asFarmer && !item.rating && <Button size="sm" icon={Star} onClick={() => onReview(item)}>Rate engineer</Button>}
                    </>
                )}
            </div>
        </Panel>
    );
}

/** Consultations page for both sides. `source` comes from useConsultations. */
function ConsultationsPage({ asFarmer = false, source: { consultations, loading, error, reload } }) {
    const { description, groups } = asFarmer ? FARMER : ENGINEER;
    const [group, setGroup] = useState(groups[0].value);
    const [notice, setNotice] = useState(null);
    const [busy, setBusy] = useState(null); // id of the request being accepted
    const [asking, setAsking] = useState(false);
    const [chatId, setChatId] = useState(null);
    const [calling, setCalling] = useState(null);
    const [reviewing, setReviewing] = useState(null);
    const [closing, setClosing] = useState(null);
    const [closeState, setCloseState] = useState({ busy: false, error: '' });

    useEffect(() => {
        reload();
    }, [reload]);

    const { statuses, empty, hint } = groups.find(({ value }) => value === group);
    const visible = consultations.filter(({ status }) => statuses.includes(status));
    const chat = consultations.find(({ consultation_id: id }) => id === chatId);

    const handleAccept = async ({ consultation_id: id }) => {
        setBusy(id);
        setNotice(null);

        try {
            await acceptConsultation(id);
            await reload();
            setGroup('active');
            setChatId(id);
        } catch (err) {
            setNotice({ tone: 'danger', text: getErrorMessage(err, 'Could not accept this request. Please try again.') });
            reload();
        } finally {
            setBusy(null);
        }
    };

    const askClose = (item) => {
        setNotice(null);
        setCloseState({ busy: false, error: '' });
        setClosing(item);
    };

    const handleClose = async () => {
        setCloseState({ busy: true, error: '' });

        try {
            await closeConsultation(closing.consultation_id);
            await reload();
            setNotice({ tone: 'success', text: closing.status === 'pending' ? 'Your request was withdrawn.' : 'The consultation is finished. You can find it under Closed.' });
            setClosing(null);
        } catch (err) {
            setCloseState({ busy: false, error: getErrorMessage(err, 'Could not close this consultation. Please try again.') });
        }
    };

    const withdrawing = closing?.status === 'pending';
    const askButton = <Button icon={Plus} onClick={() => setAsking(true)}>Ask an engineer</Button>;

    return (
        <>
            <PageHeader title="Consultations" description={description}>{asFarmer && askButton}</PageHeader>

            <Segmented
                label="Consultation status"
                options={groups.map(({ value, label, statuses: own }) => ({ value, label: `${label} (${consultations.filter(({ status }) => own.includes(status)).length})` }))}
                value={group}
                onChange={setGroup}
            />

            {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
            {error && <Notice tone="danger" action={<Button variant="secondary" size="sm" onClick={reload}>Try again</Button>}>{error}</Notice>}
            {loading && <Skeleton label="Loading your consultations" />}
            {!loading && !error && visible.length === 0 && <Panel><EmptyState icon={Inbox} title={empty}>{hint}</EmptyState></Panel>}

            {visible.length > 0 && (
                <ul className={styles.cards}>
                    {visible.map((item) => (
                        <li key={item.consultation_id}>
                            <ConsultationCard
                                item={item}
                                asFarmer={asFarmer}
                                busy={busy === item.consultation_id}
                                onAccept={handleAccept}
                                onChat={() => setChatId(item.consultation_id)}
                                onCall={setCalling}
                                onClose={askClose}
                                onReview={setReviewing}
                            />
                        </li>
                    ))}
                </ul>
            )}

            {asking && (
                <AskEngineerModal
                    onClose={() => setAsking(false)}
                    onSent={() => {
                        setAsking(false);
                        setGroup('open');
                        setNotice({ tone: 'success', text: 'Your request was sent. You will see the answer here.' });
                        reload();
                    }}
                />
            )}

            {chat && (
                <ConsultationChat
                    consultation={chat}
                    asFarmer={asFarmer}
                    onClose={() => {
                        setChatId(null);
                        reload(); // the messages are read now
                    }}
                />
            )}

            {calling && (
                <CallTimeModal
                    title={`Video call with ${calling.farmer}`}
                    allowNow
                    onClose={() => setCalling(null)}
                    onSave={async (time) => {
                        await scheduleCall(calling.consultation_id, time);
                        await reload();
                        setCalling(null);
                        setNotice({ tone: 'success', text: `${time ? 'The call is planned.' : 'The call is ready.'} You and the farmer can join it from this consultation.` });
                    }}
                />
            )}

            {closing && (
                <ConfirmDialog
                    title={withdrawing ? 'Withdraw this request?' : 'Finish this consultation?'}
                    message={withdrawing ? 'Engineers will no longer see it.' : 'The chat stays readable, but nobody can send new messages.'}
                    confirmLabel={withdrawing ? 'Withdraw request' : 'Finish'}
                    cancelLabel="Keep it open"
                    busy={closeState.busy}
                    error={closeState.error}
                    onConfirm={handleClose}
                    onCancel={() => setClosing(null)}
                />
            )}

            {reviewing && (
                <ReviewModal
                    title={`Rate ${reviewing.engineer}`}
                    onClose={() => setReviewing(null)}
                    onSave={async (review) => {
                        await reviewConsultation(reviewing.consultation_id, review);
                        setReviewing(null);
                        setNotice({ tone: 'success', text: 'Thank you, your rating was saved.' });
                        reload();
                    }}
                />
            )}
        </>
    );
}

export default ConsultationsPage;
