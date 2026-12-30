import React, { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { IconButton, Modal, Segmented } from '../ui';
import styles from './ChatModal.module.css';

/** chats: { [name]: [{ id, text, sender: 'farmer' | 'expert', time }] } */
function ChatModal({ chats, active, onSelect, onSend, onClose }) {
    const [draft, setDraft] = useState('');
    const endRef = useRef(null);
    const messages = chats[active] ?? [];
    const names = Object.keys(chats);

    useEffect(() => {
        endRef.current?.scrollIntoView({ block: 'end' });
    }, [messages.length, active]);

    const handleSubmit = (event) => {
        event.preventDefault();
        if (!draft.trim()) return;
        onSend(draft.trim());
        setDraft('');
    };

    return (
        <Modal
            size="lg"
            title={active}
            description="Sample chat. Messages are not sent yet."
            dismissible={false}
            onClose={onClose}
            footer={
                <form className={styles.composer} onSubmit={handleSubmit}>
                    <label htmlFor="chat-message" className="visually-hidden">Message</label>
                    <input id="chat-message" placeholder="Type a message" autoComplete="off" value={draft} onChange={(event) => setDraft(event.target.value)} />
                    <IconButton type="submit" icon={Send} label="Send message" className={styles.send} />
                </form>
            }
        >
            {names.length > 1 && (
                <Segmented label="Conversations" options={names.map((name) => ({ value: name, label: name }))} value={active} onChange={onSelect} />
            )}
            <ul className={styles.messages} aria-live="polite">
                {messages.map(({ id, text, sender, time }) => (
                    <li key={id} className={sender === 'expert' ? styles.mine : styles.theirs}>
                        <p>{text}</p>
                        <span>{time}</span>
                    </li>
                ))}
                <li ref={endRef} aria-hidden="true" />
            </ul>
        </Modal>
    );
}

export default ChatModal;
