import React, { useState } from 'react';
import { askEngineer } from '../../api/consultations';
import { getErrorMessage } from '../../utils/errors';
import PhotoField from '../commerce/PhotoField';
import { Button, Field, Modal, ModalActions, Notice, Segmented } from '../ui';
import { CONSULTATION_TYPES } from './consultationTypes';
import styles from './Consultations.module.css';

const TYPES = Object.entries(CONSULTATION_TYPES).map(([value, { label, icon }]) => ({ value, label, icon }));

function AskEngineerModal({ onSent, onClose }) {
    const [form, setForm] = useState({ type: 'question', topic: '', content: '', photo: undefined });
    const [sending, setSending] = useState(false);
    const [error, setError] = useState('');

    const set = (field) => (value) => setForm((prev) => ({ ...prev, [field]: value }));

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSending(true);
        setError('');

        try {
            await askEngineer(form);
            onSent();
        } catch (err) {
            setError(getErrorMessage(err, 'Could not send your request. Please try again.'));
            setSending(false);
        }
    };

    return (
        <Modal
            title="Ask an engineer"
            description="Your request goes to all agricultural engineers. The first one available answers you in a chat."
            dismissible={false}
            onClose={onClose}
            footer={
                <ModalActions>
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" form="ask-form" loading={sending}>Send request</Button>
                </ModalActions>
            }
        >
            <form id="ask-form" className={styles.form} onSubmit={handleSubmit}>
                {error && <Notice tone="danger">{error}</Notice>}
                <Segmented label="What is it about?" options={TYPES} value={form.type} onChange={set('type')} />
                <Field label="Subject" placeholder="For example: yellow spots on wheat" maxLength={150} required value={form.topic} onChange={(event) => set('topic')(event.target.value)} />
                <Field label="Describe the problem" as="textarea" rows={5} maxLength={3000} hint="Mention the crop, when it started and what you have tried" required value={form.content} onChange={(event) => set('content')(event.target.value)} />
                <PhotoField alt="Your photo" value={form.photo} onChange={set('photo')} />
            </form>
        </Modal>
    );
}

export default AskEngineerModal;
