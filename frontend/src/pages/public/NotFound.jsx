import React from 'react';
import { MapPinOff } from 'lucide-react';
import Section from '../../components/marketing/Section';
import { Button, EmptyState } from '../../components/ui';

function NotFound() {
    return (
        <Section>
            <EmptyState icon={MapPinOff} title="We could not find that page" action={<Button to="/">Back to home</Button>}>
                The address may be mistyped, or the page may have moved.
            </EmptyState>
        </Section>
    );
}

export default NotFound;
