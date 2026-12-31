import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { getErrorMessage } from '../../utils/errors';
import { Button, Field, Modal, ModalActions, Notice } from '../ui';
import styles from './ReviewModal.module.css';

const LABELS = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

/** Star rating with a comment. `onSave({ rating, comment })` returns a promise. */
function ReviewModal({ title, onSave, onClose }) {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');

        try {
            await onSave({ rating, comment: comment.trim() || null });
        } catch (err) {
            setError(getErrorMessage(err, 'Could not save your rating. Please try again.'));
            setSaving(false);
        }
    };

    return (
        <Modal size="sm" title={title} dismissible={false} onClose={onClose}>
            <form className={styles.form} onSubmit={handleSubmit}>
                {error && <Notice tone="danger">{error}</Notice>}
                <fieldset>
                    <legend className={styles.legend}>Your rating</legend>
                    <div className={styles.stars}>
                        {LABELS.map((label, index) => (
                            <label key={label} className={index < rating ? styles.on : styles.off} title={label}>
                                <input type="radio" name="rating" className="visually-hidden" required checked={rating === index + 1} onChange={() => setRating(index + 1)} />
                                <Star size={30} aria-hidden="true" />
                                <span className="visually-hidden">{`${index + 1} out of 5, ${label}`}</span>
                            </label>
                        ))}
                        <span className={styles.label}>{LABELS[rating - 1]}</span>
                    </div>
                </fieldset>
                <Field label="Comment (optional)" as="textarea" rows={3} maxLength={1000} value={comment} onChange={(event) => setComment(event.target.value)} />
                <ModalActions>
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" loading={saving} disabled={rating === 0}>Send rating</Button>
                </ModalActions>
            </form>
        </Modal>
    );
}

export default ReviewModal;
