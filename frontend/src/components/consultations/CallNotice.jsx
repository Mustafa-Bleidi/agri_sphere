import React from 'react';
import { Video } from 'lucide-react';
import { formatDateTime } from '../../utils/format';
import { Button } from '../ui';
import styles from './Consultations.module.css';

/** The planned video call of a consultation, with the link to join. */
function CallNotice({ call }) {
    return (
        <div className={styles.call}>
            <p><strong>Video call</strong><br />{formatDateTime(call.scheduled_at)}</p>
            <Button size="sm" variant="secondary" icon={Video} href={call.url} target="_blank" rel="noreferrer">Join call</Button>
        </div>
    );
}

export default CallNotice;
