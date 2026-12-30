import React from 'react';
import { Field, FieldGrid } from '../ui';

/** Address inputs shared by checkout, rentals and the profile page. */
function AddressFields({ value, onChange, required = true }) {
    const bind = (name) => ({
        name,
        value: value[name],
        onChange: (event) => onChange({ ...value, [name]: event.target.value }),
    });

    return (
        <>
            <Field label="Address line 1" autoComplete="address-line1" required={required} {...bind('address_line1')} />
            <Field label="Address line 2 (optional)" autoComplete="address-line2" {...bind('address_line2')} />
            <FieldGrid>
                <Field label="City" autoComplete="address-level2" required={required} {...bind('city')} />
                <Field label="State or province" autoComplete="address-level1" {...bind('state')} />
                <Field label="Country" autoComplete="country-name" required={required} {...bind('country')} />
                <Field label="Postal code" autoComplete="postal-code" {...bind('postal_code')} />
            </FieldGrid>
        </>
    );
}

export default AddressFields;
