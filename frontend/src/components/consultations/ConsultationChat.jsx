import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';

import { getMessages, sendMessage } from '../../api/consultations';
import usePolling from '../../hooks/usePolling';
import { getErrorMessage } from '../../utils/errors';
import { formatDateTime } from '../../utils/format';
import { IconButton, Modal, Notice, Skeleton } from '../ui';
import CallNotice from './CallNotice';
import styles from './ConsultationChat.module.css';

const REFRESH_SECONDS = 5;

function Bubble({ mine, date, children }) {
    return (
        <li className={mine ? styles.mine : styles.theirs}>
            {children}
            <span>{formatDateTime(date)}</span>
        </li>
    );
}

/** `asFarmer` decides which side the original request is shown on. */
function ConsultationChat({ consultation, asFarmer, onClose }) {
    const { consultation_id: id, topic, content, image_url: imageUrl, status, call, farmer, engineer, created_at: createdAt } = consultation;
    const [messages, setMessages] = useState(null);
    const [draft, setDraft] = useState('');
    const [sending, setSending] = useState(false);
    const [error, setError] = useState('');
    const endRef = useRef(null);

    const load = useCallback(
        () =>
            getMessages(id)
                .then(setMessages)
                .catch(() => setError('Could not load the messages. Trying again in a few seconds.')),
        [id]
    );

    usePolling(load, REFRESH_SECONDS);

    const count = messages?.length;
    useEffect(() => {
        endRef.current?.scrollIntoView({ block: 'end' });
    }, [count]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        const body = draft.trim();
        if (!body || sending) return;

        setSending(true);
        setError('');

        try {
            const sent = await sendMessage(id, body);
            // A refresh can bring the message in first.
            setMessages((prev) => [...(prev ?? []).filter((item) => item.message_id !== sent.message_id), sent]);
            setDraft('');
        } catch (err) {
            setError(getErrorMessage(err, 'Your message was not sent. Please try again.'));
        } finally {
            setSending(false);
        }
    };

    return (
        <Modal
            size="lg"
            title={asFarmer ? engineer : farmer}
            description={topic}
            dismissible={false}
            onClose={onClose}
            footer={
                status === 'active' ? (
                    <form className={styles.composer} onSubmit={handleSubmit}>
                        <label htmlFor="chat-message" className="visually-hidden">Message</label>
                        <input id="chat-message" placeholder="Type a message" autoComplete="off" maxLength={3000} value={draft} onChange={(event) => setDraft(event.target.value)} />
                        <IconButton type="submit" icon={Send} label="Send message" className={styles.send} disabled={sending} />
                    </form>
                ) : (
                    <p className={styles.closed}>This consultation is closed.</p>
                )
            }
        >
            <ul className={styles.messages} aria-live="polite">
                <Bubble mine={asFarmer} date={createdAt}>
                    <p>{content}</p>
                    {imageUrl && <a href={imageUrl} target="_blank" rel="noreferrer"><img src={imageUrl} alt="Sent with the request" /></a>}
                </Bubble>
                {messages?.map(({ message_id: messageId, body, mine, created_at: date }) => (
                    <Bubble key={messageId} mine={mine} date={date}><p>{body}</p></Bubble>
                ))}
                <li ref={endRef} aria-hidden="true" />
            </ul>
            {call && <CallNotice call={call} />}
            {!messages && !error && <Skeleton count={2} label="Loading the messages" />}
            {error && <Notice tone="danger">{error}</Notice>}
        </Modal>
    );
}

export default ConsultationChat;
