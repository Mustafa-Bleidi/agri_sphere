import React, { useEffect, useState } from 'react';

import { getProfile, updateProfile } from '../../api/account';
import AddressFields from '../../components/commerce/AddressFields';
import { Button, Field, FieldGrid, FormSection, Notice, PageHeader, Panel, Skeleton } from '../../components/ui';
import { EMPTY_ADDRESS } from '../../utils/address';
import { getErrorMessage } from '../../utils/errors';
import styles from './FarmerProfile.module.css';

const EMPTY_FORM = {
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    phone_number: '',
    password: '',
    password_confirmation: '',
    ...EMPTY_ADDRESS,
};

const pick = (source, keys) => Object.fromEntries(keys.map((key) => [key, source?.[key] ?? '']));

// The API's response shape varies depending on whether the farmer already
// has a saved address on file, so normalize both shapes into one flat object.
function normalizeProfile(data) {
    const record = Array.isArray(data) ? data[0] : data;
    if (!record) return EMPTY_FORM;

    return {
        ...EMPTY_FORM,
        ...pick(record, ['username', 'email', 'first_name', 'last_name', 'phone_number']),
        ...pick(record.addresses?.[0] ?? record, Object.keys(EMPTY_ADDRESS)),
    };
}

function FarmerProfile() {
    const [form, setForm] = useState(EMPTY_FORM);
    const [status, setStatus] = useState('loading'); // loading | ready | failed
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        getProfile()
            .then((data) => {
                setForm(normalizeProfile(data));
                setStatus('ready');
            })
            .catch(() => setStatus('failed'));
    }, []);

    const bind = (field) => ({
        value: form[field],
        onChange: (event) => setForm((prev) => ({ ...prev, [field]: event.target.value })),
    });

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (form.password !== form.password_confirmation) {
            setMessage({ tone: 'danger', text: 'The two passwords do not match.' });
            return;
        }

        setSaving(true);
        setMessage(null);

        const payload = { ...form, address_type: 'user_address' };
        if (!payload.password) {
            delete payload.password;
            delete payload.password_confirmation;
        }

        try {
            await updateProfile(payload);
            setMessage({ tone: 'success', text: 'Your profile was updated.' });
            setForm((prev) => ({ ...prev, password: '', password_confirmation: '' }));
        } catch (err) {
            setMessage({ tone: 'danger', text: getErrorMessage(err, 'Could not update your profile. Please try again.') });
        } finally {
            setSaving(false);
        }
    };

    return (
        <>
            <PageHeader title="My profile" description="Your account details and farm address." />

            {status === 'loading' && <Skeleton count={4} label="Loading your profile" />}
            {/* Never show an empty form after a failed load: saving it would wipe the profile. */}
            {status === 'failed' && <Notice tone="danger">Could not load your profile. Refresh the page to try again.</Notice>}

            {status === 'ready' && (
                <form className={styles.form} onSubmit={handleSubmit}>
                    <Panel>
                        <FormSection title="Account">
                            <FieldGrid>
                                <Field label="Username" autoComplete="username" required {...bind('username')} />
                                <Field label="Email" type="email" autoComplete="email" required {...bind('email')} />
                                <Field label="First name" autoComplete="given-name" {...bind('first_name')} />
                                <Field label="Last name" autoComplete="family-name" {...bind('last_name')} />
                                <Field label="Phone number" type="tel" autoComplete="tel" maxLength={20} {...bind('phone_number')} />
                            </FieldGrid>
                        </FormSection>
                    </Panel>

                    <Panel>
                        <FormSection title="Farm address">
                            <AddressFields value={form} onChange={setForm} />
                        </FormSection>
                    </Panel>

                    <Panel>
                        <FormSection title="Change password">
                            <FieldGrid>
                                <Field label="New password" type="password" autoComplete="new-password" minLength={6} hint="Leave empty to keep your current password" {...bind('password')} />
                                <Field label="Confirm new password" type="password" autoComplete="new-password" minLength={6} {...bind('password_confirmation')} />
                            </FieldGrid>
                        </FormSection>
                    </Panel>

                    {message && <Notice tone={message.tone}>{message.text}</Notice>}
                    <div><Button type="submit" size="lg" loading={saving}>Save changes</Button></div>
                </form>
            )}
        </>
    );
}

export default FarmerProfile;
