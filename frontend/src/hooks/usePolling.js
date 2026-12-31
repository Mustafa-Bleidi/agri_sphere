import { useEffect } from 'react';

/**
 * Runs `callback` now, and then every `seconds` while the page is visible.
 * With zero seconds it runs only once.
 */
export default function usePolling(callback, seconds) {
    useEffect(() => {
        callback();
        if (!seconds) return undefined;

        const timer = setInterval(() => {
            if (!document.hidden) callback();
        }, seconds * 1000);

        return () => clearInterval(timer);
    }, [callback, seconds]);
}
