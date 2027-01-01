import React, { useState } from 'react';
import { Video } from 'lucide-react';
import { getErrorMessage } from '../../utils/errors';
import { toDateInput, toTimeInput } from '../../utils/format';
import { Button, Field, FieldGrid, Modal, ModalActions, Notice } from '../ui';
import styles from './Consultations.module.css';

function tomorrowMorning() {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    date.setHours(10, 0, 0, 0);
    return date;
}

/**
 * Pick the time of a video call. `onSave(date)` returns a promise; with
 * `allowNow` it can also be called with null, to start right away.
 */
function CallTimeModal({ title, description, current, allowNow = false, onSave, onClose }) {
    const [initial] = useState(() => (current ? new Date(current) : tomorrowMorning()));
    const [date, setDate] = useState(() => toDateInput(initial));
    const [time, setTime] = useState(() => toTimeInput(initial));
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const save = async (when) => {
        setSaving(true);
        setError('');

        try {
            await onSave(when);
        } catch (err) {
            setError(getErrorMessage(err, 'Could not save the call. Please try again.'));
            setSaving(false);
        }
    };

    return (
        <Modal title={title} description={description} dismissible={false} onClose={onClose}>
            <form
                className={styles.form}
                onSubmit={(event) => {
                    event.preventDefault();
                    save(new Date(`${date}T${time}`));
                }}
            >
                {error && <Notice tone="danger">{error}</Notice>}
                <Notice>
                    Calls open in Jitsi Meet, an external service. It may ask you to sign in with Google, GitHub or
                    Facebook to start the call. The farmer joins without an account.
                </Notice>
                <FieldGrid>
                    <Field label="Date" type="date" min={toDateInput(new Date())} value={date} onChange={(event) => setDate(event.target.value)} required />
                    <Field label="Time" type="time" value={time} onChange={(event) => setTime(event.target.value)} required />
                </FieldGrid>
                <ModalActions>
                    {allowNow && <Button variant="secondary" icon={Video} disabled={saving} onClick={() => save(null)}>Start now instead</Button>}
                    <Button type="submit" loading={saving}>Save time</Button>
                </ModalActions>
            </form>
        </Modal>
    );
}

export default CallTimeModal;
