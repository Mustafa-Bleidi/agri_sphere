import React, { useState } from 'react';
import { Ban, Pencil, Trash2, UserCheck } from 'lucide-react';

import { deleteUser, setUserRole, setUserSuspended } from '../../api/admin';
import { Badge, Button, ConfirmDialog, Field, IconButton, Modal, ModalActions, Notice, RowTitle } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import useConfirm from '../../hooks/useConfirm';
import { getErrorMessage } from '../../utils/errors';
import { formatDate, humanize } from '../../utils/format';
import ListPage from './ListPage';
import styles from './Admin.module.css';

const ROLES = ['farmer', 'engineer', 'dealer', 'admin', 'superadmin'];
const roleOptions = (roles) => roles.map((role) => ({ value: role, label: humanize(role) }));
const roleOf = (user) => user.roles?.[0]?.name;
const isAdmin = (user) => ['admin', 'superadmin'].includes(roleOf(user));

function RoleModal({ user, roles, onSaved, onClose }) {
    const [role, setRole] = useState(roleOf(user) ?? 'farmer');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');

        try {
            await setUserRole(user, role);
            onSaved();
        } catch (err) {
            setError(getErrorMessage(err, 'Could not change the role. Please try again.'));
            setSaving(false);
        }
    };

    return (
        <Modal size="sm" title={`Role of ${user.username}`} description={user.email} onClose={onClose}>
            <form className={styles.form} onSubmit={handleSubmit}>
                {error && <Notice tone="danger">{error}</Notice>}
                <Field label="Role" as="select" hint="It decides which dashboard the user sees after the next login" value={role} onChange={(event) => setRole(event.target.value)}>
                    {roleOptions(roles).map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                </Field>
                <ModalActions>
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" loading={saving}>Save role</Button>
                </ModalActions>
            </form>
        </Modal>
    );
}

function AdminUsers({ source }) {
    const { user: me, role: myRole } = useAuth();
    const [notice, setNotice] = useState(null);
    const [editing, setEditing] = useState(null);

    const finish = (text) => {
        setNotice({ tone: 'success', text });
        source.reload();
    };
    const { ask, dialog } = useConfirm(finish);

    // The API enforces this too: only a superadmin touches administrators.
    const isSuper = myRole === 'superadmin';
    const canManage = (user) => user.user_id !== me.id && (isSuper || !isAdmin(user));

    const askSuspend = (user) =>
        ask({
            title: `Suspend ${user.username}?`,
            message: 'They are signed out and cannot log in. Their products disappear from the marketplace.',
            confirmLabel: 'Suspend',
            run: () => setUserSuspended(user.user_id, true),
            done: `${user.username} is suspended.`,
        });

    const reactivate = async (user) => {
        try {
            await setUserSuspended(user.user_id, false);
            finish(`${user.username} can log in again.`);
        } catch (err) {
            setNotice({ tone: 'danger', text: getErrorMessage(err, 'Could not reactivate this user. Please try again.') });
        }
    };

    const askDelete = (user) =>
        ask({
            title: `Delete ${user.username}?`,
            message: 'The account is removed for good. This cannot be undone.',
            confirmLabel: 'Delete user',
            run: () => deleteUser(user.user_id),
            done: `${user.username} was deleted.`,
        });

    return (
        <ListPage
            title="Users"
            description="Everyone with an account."
            source={source}
            notice={notice}
            searchHint="Name, email or phone"
            searchText={(user) => [user.username, user.first_name, user.last_name, user.email, user.phone_number].filter(Boolean).join(' ')}
            filter={{ label: 'Role', options: roleOptions(ROLES), match: (user, role) => roleOf(user) === role }}
            rowKey="user_id"
            columns={[
                { label: 'User', render: (user) => <RowTitle title={user.username} meta={user.email} /> },
                { label: 'Role', render: (user) => humanize(roleOf(user) ?? 'none') },
                { label: 'Phone', render: (user) => user.phone_number || '–' },
                { label: 'Joined', render: (user) => formatDate(user.created_at) },
                { label: 'Status', render: (user) => (user.suspended_at ? <Badge tone="danger">Suspended</Badge> : <Badge tone="success">Active</Badge>) },
            ]}
            actions={(user) =>
                canManage(user) && (
                    <>
                        {user.suspended_at
                            ? <IconButton icon={UserCheck} size={18} label={`Reactivate ${user.username}`} onClick={() => reactivate(user)} />
                            : <IconButton icon={Ban} size={18} label={`Suspend ${user.username}`} onClick={() => askSuspend(user)} />}
                        <IconButton icon={Pencil} size={18} label={`Change role of ${user.username}`} onClick={() => setEditing(user)} />
                        <IconButton icon={Trash2} size={18} tone="critical" label={`Delete ${user.username}`} onClick={() => askDelete(user)} />
                    </>
                )
            }
        >
            {dialog && <ConfirmDialog {...dialog} />}
            {editing && (
                <RoleModal
                    user={editing}
                    roles={isSuper ? ROLES : ROLES.slice(0, 3)}
                    onClose={() => setEditing(null)}
                    onSaved={() => {
                        setEditing(null);
                        finish(`The role of ${editing.username} was changed.`);
                    }}
                />
            )}
        </ListPage>
    );
}

export default AdminUsers;
