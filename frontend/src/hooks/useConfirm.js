import { useState } from 'react';
import { getErrorMessage } from '../utils/errors';

/**
 * State of a ConfirmDialog. `ask({ title, message, confirmLabel, run, done })`
 * opens it, `run` does the work, `done` is the text shown afterwards.
 * Spread `dialog` on <ConfirmDialog> when it is not null.
 */
export default function useConfirm(onDone) {
    const [request, setRequest] = useState(null);
    const [state, setState] = useState({ busy: false, error: '' });

    const ask = (next) => {
        setState({ busy: false, error: '' });
        setRequest(next);
    };

    const onConfirm = async () => {
        setState({ busy: true, error: '' });

        try {
            await request.run();
            setRequest(null);
            onDone(request.done);
        } catch (err) {
            setState({ busy: false, error: getErrorMessage(err, 'This did not work. Please try again.') });
        }
    };

    const dialog = request && {
        title: request.title,
        message: request.message,
        confirmLabel: request.confirmLabel,
        ...state,
        onConfirm,
        onCancel: () => setRequest(null),
    };

    return { ask, dialog };
}
