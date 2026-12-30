import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { GraduationCap, Sprout, Tractor } from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import { useAuthModal } from '../../context/AuthModalContext';
import { contactInfo } from '../../data/site';
import { getErrorMessage } from '../../utils/errors';
import { DASHBOARD_PATHS } from '../../utils/roles';
import { Button, Field, FieldGrid, Modal, Notice } from '../ui';
import styles from './AuthDialogs.module.css';

const ROLES = [
    { value: 'farmer', label: 'Farmer', icon: Sprout },
    { value: 'engineer', label: 'Engineer', icon: GraduationCap },
    { value: 'dealer', label: 'Dealer', icon: Tractor },
];

const Switch = ({ question, action, onClick }) => (
    <p className={styles.switch}>
        {question} <button type="button" className={styles.link} onClick={onClick}>{action}</button>
    </p>
);

function LoginDialog() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const { email, notice, openRegister, openReset, close } = useAuthModal();
    const [form, setForm] = useState({ email, password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const set = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setLoading(true);

        try {
            const user = await login(form);
            close();
            navigate(DASHBOARD_PATHS[user.roles?.[0]?.name] ?? '/');
        } catch (err) {
            setError(getErrorMessage(err, 'Could not log in. Check your connection and try again.'));
            setLoading(false);
        }
    };

    return (
        <Modal size="sm" title="Welcome back" dismissible={false} onClose={close}>
            <form className={styles.form} onSubmit={handleSubmit}>
                {notice && !error && <Notice tone="success">{notice}</Notice>}
                {error && <Notice tone="danger">{error}</Notice>}
                <Field label="Email" type="email" name="email" autoComplete="email" value={form.email} onChange={set('email')} required />
                <Field label="Password" type="password" name="password" autoComplete="current-password" value={form.password} onChange={set('password')} required />
                <button type="button" className={styles.link} onClick={openReset}>Forgot your password?</button>
                <Button type="submit" block loading={loading}>Log in</Button>
            </form>
            <Switch question="Don't have an account?" action="Sign up" onClick={() => openRegister()} />
        </Modal>
    );
}

function RegisterDialog() {
    const { register } = useAuth();
    const { defaultRole, email, openLogin, close } = useAuthModal();
    const [role, setRole] = useState(defaultRole);
    const [form, setForm] = useState({ username: '', email, phone_number: '', password: '', password_confirmation: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const set = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');

        if (form.password !== form.password_confirmation) {
            setError('The two passwords do not match.');
            return;
        }

        setLoading(true);

        try {
            await register({ ...form, role });
            openLogin({ email: form.email, notice: 'Account created. You can log in now.' });
        } catch (err) {
            setError(getErrorMessage(err, 'Could not create your account. Please try again.'));
            setLoading(false);
        }
    };

    return (
        <Modal title="Create your account" dismissible={false} onClose={close}>
            <form className={styles.form} onSubmit={handleSubmit}>
                {error && <Notice tone="danger">{error}</Notice>}

                <fieldset className={styles.roles}>
                    <legend>I am a…</legend>
                    {ROLES.map(({ value, label, icon: Icon }) => (
                        <label key={value} className={styles.role}>
                            <input type="radio" name="role" value={value} checked={role === value} onChange={() => setRole(value)} />
                            <Icon size={24} aria-hidden="true" />
                            {label}
                        </label>
                    ))}
                </fieldset>

                <Field label="Name" name="username" autoComplete="name" value={form.username} onChange={set('username')} required />
                <FieldGrid>
                    <Field label="Email" type="email" name="email" autoComplete="email" value={form.email} onChange={set('email')} required />
                    <Field label="Phone (optional)" type="tel" name="phone_number" autoComplete="tel" maxLength={20} value={form.phone_number} onChange={set('phone_number')} />
                    <Field label="Password" type="password" name="password" autoComplete="new-password" minLength={6} hint="At least 6 characters" value={form.password} onChange={set('password')} required />
                    <Field label="Confirm password" type="password" name="password_confirmation" autoComplete="new-password" minLength={6} value={form.password_confirmation} onChange={set('password_confirmation')} required />
                </FieldGrid>
                <Button type="submit" block loading={loading}>Create account</Button>
            </form>
            <Switch question="Already have an account?" action="Log in" onClick={() => openLogin()} />
        </Modal>
    );
}

/** The API has no reset endpoint yet, so point people at support instead. */
function ResetDialog() {
    const { openLogin, close } = useAuthModal();

    return (
        <Modal size="sm" title="Forgot your password?" onClose={close}>
            <div className={styles.form}>
                <p>Email our support team from the address on your account and we will help you get back in.</p>
                <Button href={`mailto:${contactInfo.email}?subject=${encodeURIComponent('Password reset')}`} block>Email support</Button>
            </div>
            <Switch question="Remembered it?" action="Log in" onClick={() => openLogin()} />
        </Modal>
    );
}

const DIALOGS = { login: LoginDialog, register: RegisterDialog, reset: ResetDialog };

function AuthDialogs() {
    const { mode } = useAuthModal();
    const Dialog = DIALOGS[mode];
    return Dialog ? <Dialog key={mode} /> : null;
}

export default AuthDialogs;
