import React, { useEffect, useId, useState } from 'react';
import { ImageOff, ImagePlus } from 'lucide-react';

import { shrinkPhoto } from '../../utils/images';
import { Button, Notice } from '../ui';
import styles from './PhotoField.module.css';

/**
 * Optional photo, shrunk before it is handed on.
 * value: undefined keeps the current photo, null removes it, a File replaces it.
 */
function PhotoField({ currentUrl, value, onChange, alt = 'Product' }) {
    const id = useId();
    const [preview, setPreview] = useState('');
    const [error, setError] = useState('');

    // Release the preview when it is replaced or the form closes.
    useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

    const url = value ? preview : value === undefined && currentUrl;

    const handleFile = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = ''; // lets the same file be chosen again
        if (!file) return;

        try {
            const photo = await shrinkPhoto(file);
            setPreview(URL.createObjectURL(photo));
            setError('');
            onChange(photo);
        } catch (err) {
            setError(err.message);
        }
    };

    const handleRemove = () => {
        setPreview('');
        onChange(currentUrl ? null : undefined);
    };

    return (
        <div className={styles.field}>
            <span className={styles.label}>Photo (optional)</span>
            <div className={styles.row}>
                {url ? <img src={url} alt={alt} className={styles.image} /> : <span className={styles.placeholder}><ImageOff size={24} aria-hidden="true" /></span>}
                <div className={styles.actions}>
                    <input id={id} type="file" accept="image/png,image/jpeg,image/webp" className="visually-hidden" onChange={handleFile} />
                    <label htmlFor={id} className={styles.choose}>
                        <ImagePlus size={18} aria-hidden="true" />
                        {url ? 'Change photo' : 'Choose a photo'}
                    </label>
                    {url && <Button variant="secondary" size="sm" onClick={handleRemove}>Remove photo</Button>}
                </div>
            </div>
            {error && <Notice tone="danger">{error}</Notice>}
        </div>
    );
}

export default PhotoField;
