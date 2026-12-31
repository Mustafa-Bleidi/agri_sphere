import React, { useCallback, useEffect, useState } from 'react';
import { Bell, BellOff, Bug, CheckCheck, CloudRain, Droplets, Package, RefreshCw } from 'lucide-react';

import { getSmartAlerts, markAlertRead, markAllAlertsRead } from '../../api/alerts';
import { Badge, Button, EmptyState, Field, Notice, PageHeader, Panel, Skeleton } from '../ui';
import { getErrorMessage } from '../../utils/errors';
import { humanize } from '../../utils/format';
import styles from './AlertsPage.module.css';

const ICONS = { irrigation: Droplets, weather: CloudRain, pest: Bug, inventory: Package };
const SEVERITY_TONES = { low: 'info', info: 'info', medium: 'warning', warning: 'warning', high: 'danger', critical: 'danger' };

function AlertItem({ alert, onRead }) {
    const Icon = ICONS[alert.type] ?? Bell;

    return (
        <li className={`${styles.alert} ${alert.is_read ? '' : styles.unread}`}>
            <span className={styles.icon}><Icon size={20} aria-hidden="true" /></span>
            <div className={styles.body}>
                <div className={styles.titleRow}>
                    <h2>{alert.title}</h2>
                    {alert.severity && <Badge tone={SEVERITY_TONES[alert.severity]}>{humanize(alert.severity)}</Badge>}
                </div>
                <p>{alert.message}</p>
                <p className={styles.meta}>
                    {[alert.city, new Date(alert.created_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })].filter(Boolean).join(', ')}
                </p>
            </div>
            {!alert.is_read && <Button variant="secondary" size="sm" onClick={() => onRead(alert)}>Mark as read</Button>}
        </li>
    );
}

/**
 * List of smart alerts with a button that checks for new ones.
 * `onCheck(city)` asks the API for new alerts and resolves to them.
 */
function AlertsPage({ description, checkLabel, askCity = false, nothingFound, emptyHint, onCheck }) {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [city, setCity] = useState('');
    const [checking, setChecking] = useState(false);
    const [clear, setClear] = useState(false); // checked, and nothing to report

    const loadAlerts = useCallback(
        () =>
            getSmartAlerts()
                .then((data) => {
                    setAlerts(data.alerts ?? []);
                    setError('');
                })
                .catch(() => setError('Could not load your alerts. Please try again.'))
                .finally(() => setLoading(false)),
        []
    );

    useEffect(() => {
        loadAlerts();
    }, [loadAlerts]);

    const handleCheck = async (event) => {
        event.preventDefault();
        setChecking(true);
        setError('');
        setClear(false);

        try {
            const created = await onCheck(city.trim() || undefined);
            setClear(created.length === 0);
            await loadAlerts();
        } catch (err) {
            setError(getErrorMessage(err, 'Could not check for alerts right now. Please try again later.'));
        } finally {
            setChecking(false);
        }
    };

    // Update at once; if the server refuses, reload what it really has.
    const markRead = (matches, request) => {
        setAlerts((prev) => prev.map((alert) => (matches(alert) ? { ...alert, is_read: true } : alert)));
        request.catch(loadAlerts);
    };

    const unread = alerts.filter((alert) => !alert.is_read).length;

    return (
        <>
            <PageHeader title="Smart alerts" description={description}>
                {unread > 0 && (
                    <Button variant="secondary" icon={CheckCheck} onClick={() => markRead(() => true, markAllAlertsRead())}>
                        Mark all as read ({unread})
                    </Button>
                )}
            </PageHeader>

            <Panel>
                <form className={styles.generate} onSubmit={handleCheck}>
                    {askCity && <Field label="City" placeholder="For example: Damascus" autoComplete="address-level2" value={city} onChange={(event) => setCity(event.target.value)} />}
                    <Button type="submit" icon={RefreshCw} loading={checking}>{checkLabel}</Button>
                </form>
            </Panel>

            {error && <Notice tone="danger">{error}</Notice>}
            {clear && <Notice tone="success">{nothingFound}</Notice>}
            {loading && <Skeleton label="Loading your alerts" />}

            {!loading && !error && !clear && alerts.length === 0 && (
                <EmptyState icon={BellOff} title="No alerts yet">{emptyHint}</EmptyState>
            )}

            {alerts.length > 0 && (
                <ul className={styles.list}>
                    {alerts.map((alert) => (
                        <AlertItem
                            key={alert.alert_id}
                            alert={alert}
                            onRead={({ alert_id: id }) => markRead((item) => item.alert_id === id, markAlertRead(id))}
                        />
                    ))}
                </ul>
            )}
        </>
    );
}

export default AlertsPage;
