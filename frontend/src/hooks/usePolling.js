import { useEffect } from 'react';

/** Runs `callback` now and then every `seconds`, but only while the page is visible. */
export default function usePolling(callback, seconds) {
    useEffect(() => {
        callback();

        const timer = setInterval(() => {
            if (!document.hidden) callback();
        }, seconds * 1000);

        return () => clearInterval(timer);
    }, [callback, seconds]);
}
