import React, { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';

import SupportImage from '../../assets/images/support-team.webp';
import Section from '../../components/marketing/Section';
import { Partners } from '../../components/marketing/ClosingBand';
import { Button, Field, FieldGrid, Notice, Panel } from '../../components/ui';
import { contactInfo } from '../../data/site';
import styles from './Contact.module.css';

const INQUIRIES = ['General question', 'Technical support', 'Orders and rentals', 'Partnership'];

const EMPTY = { name: '', email: '', phone: '', farm: '', inquiry: '', subject: '', message: '' };

// There is no contact endpoint in the API, so the form opens a ready-to-send
// email. Swap this for an API call once the backend offers one.
function buildMailto(form) {
    const details = [
        `Name: ${form.name}`,
        `Email: ${form.email}`,
        form.phone && `Phone: ${form.phone}`,
        form.farm && `Company or farm: ${form.farm}`,
        `Inquiry: ${form.inquiry}`,
    ].filter(Boolean);
    const body = `${form.message}\n\n${details.join('\n')}`;

    return `mailto:${contactInfo.email}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(body)}`;
}

function Contact() {
    const [form, setForm] = useState(EMPTY);
    const [opened, setOpened] = useState(false);

    const set = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

    const handleSubmit = (event) => {
        event.preventDefault();
        window.location.href = buildMailto(form);
        setOpened(true);
    };

    return (
        <>
            <Section>
                <div className={styles.layout}>
                    <div className={styles.info}>
                        <h1>Get in touch</h1>
                        <ul className={styles.channels}>
                            <li>
                                <Phone size={22} aria-hidden="true" />
                                <div>
                                    <h2>Call or text</h2>
                                    <a href={`tel:${contactInfo.phone}`}>{contactInfo.phoneLabel}</a>
                                    <p>Weekdays, 8:00 AM to 5:00 PM</p>
                                </div>
                            </li>
                            <li>
                                <Mail size={22} aria-hidden="true" />
                                <div>
                                    <h2>Email</h2>
                                    <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
                                    <p>Include your order number if you have one</p>
                                </div>
                            </li>
                            <li>
                                <MapPin size={22} aria-hidden="true" />
                                <div>
                                    <h2>Office</h2>
                                    <p>AgriSphere headquarters</p>
                                </div>
                            </li>
                        </ul>

                        <div className={styles.faq}>
                            <img src={SupportImage} alt="Support team helping a farming family with a tablet" loading="lazy" />
                            <div>
                                <h2>Looking for a quick answer?</h2>
                                <p>Our FAQ covers products, services and ordering.</p>
                                <Button to="/fqa" variant="secondary">Visit the FAQ</Button>
                            </div>
                        </div>
                    </div>

                    <Panel title="Send us a message">
                        <form className={styles.form} onSubmit={handleSubmit}>
                            <FieldGrid>
                                <Field label="Full name" autoComplete="name" value={form.name} onChange={set('name')} required />
                                <Field label="Email" type="email" autoComplete="email" value={form.email} onChange={set('email')} required />
                                <Field label="Phone (optional)" type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} />
                                <Field label="Company or farm (optional)" autoComplete="organization" value={form.farm} onChange={set('farm')} />
                            </FieldGrid>
                            <Field label="Inquiry type" as="select" value={form.inquiry} onChange={set('inquiry')} required>
                                <option value="">Choose an option</option>
                                {INQUIRIES.map((inquiry) => <option key={inquiry}>{inquiry}</option>)}
                            </Field>
                            <Field label="Subject" value={form.subject} onChange={set('subject')} required />
                            <Field label="Message" as="textarea" rows={5} value={form.message} onChange={set('message')} required />
                            <Button type="submit" size="lg" icon={Send}>Write email</Button>
                            {opened ? (
                                <Notice tone="info">
                                    Your email app should open with the message ready to send. If it does not, write to {contactInfo.email}.
                                </Notice>
                            ) : (
                                <p className={styles.note}>This opens your email app with the message filled in.</p>
                            )}
                        </form>
                    </Panel>
                </div>
            </Section>
            <Partners />
        </>
    );
}

export default Contact;
