import React from 'react';
import Button from './Button';
import Modal, { ModalActions } from './Modal';
import { Notice } from './Feedback';

function ConfirmDialog({ title, message, confirmLabel, busy, error, onConfirm, onCancel }) {
    return (
        <Modal
            size="sm"
            title={title}
            onClose={onCancel}
            footer={
                <ModalActions>
                    <Button variant="secondary" onClick={onCancel}>Cancel</Button>
                    <Button variant="danger" loading={busy} onClick={onConfirm}>{confirmLabel}</Button>
                </ModalActions>
            }
        >
            <p>{message}</p>
            {error && <Notice tone="danger">{error}</Notice>}
        </Modal>
    );
}

export default ConfirmDialog;
