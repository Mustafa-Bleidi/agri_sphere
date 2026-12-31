import React, { useEffect, useState } from 'react';
import { Camera, CircleCheck, ScanSearch, TriangleAlert } from 'lucide-react';

import { diagnosePlantImage } from '../../api/diagnosis';
import { Badge, Button, Columns, EmptyState, Notice, PageHeader, Panel, Skeleton } from '../../components/ui';
import { getErrorMessage } from '../../utils/errors';
import { humanize } from '../../utils/format';
import { shrinkPhoto } from '../../utils/images';
import styles from './FarmerDiagnosis.module.css';

const SEVERITY_TONES = { none: 'success', low: 'success', medium: 'warning', high: 'danger', critical: 'danger' };

function Diagnosis({ result }) {
    const healthy = result.issue === 'healthy';
    const Icon = healthy ? CircleCheck : TriangleAlert;

    return (
        <div className={styles.result}>
            <div className={styles.resultHeader}>
                <Icon size={28} className={healthy ? styles.healthy : styles.warning} aria-hidden="true" />
                <div>
                    <h3>{humanize(result.issue)}</h3>
                    <p>Crop: {humanize(result.crop)}</p>
                </div>
            </div>
            <div className={styles.badges}>
                {result.severity && <Badge tone={SEVERITY_TONES[result.severity]}>Severity: {result.severity}</Badge>}
                {typeof result.confidence === 'number' && <Badge>Confidence: {Math.round(result.confidence * 100)}%</Badge>}
            </div>
            <p>{result.description}</p>
            <div className={styles.recommendation}>
                <h4>What to do next</h4>
                <p>{result.recommendation}</p>
            </div>
        </div>
    );
}

function FarmerDiagnosis() {
    const [photo, setPhoto] = useState(null); // { file, url }
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState(null);

    // Release the preview when it is replaced or the page is left.
    useEffect(() => () => photo && URL.revokeObjectURL(photo.url), [photo]);

    const handleFileChange = async (event) => {
        const chosen = event.target.files?.[0];
        if (!chosen) return;

        setResult(null);

        try {
            const file = await shrinkPhoto(chosen);
            setPhoto({ file, url: URL.createObjectURL(file) });
            setError('');
        } catch (err) {
            setPhoto(null);
            setError(err.message);
        }
    };

    const handleAnalyze = async () => {
        setLoading(true);
        setError('');
        setResult(null);

        try {
            setResult(await diagnosePlantImage(photo.file));
        } catch (err) {
            setError(getErrorMessage(err, 'Could not analyze the photo. Please try again.'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <PageHeader title="Plant doctor" description="Upload a photo of a sick or suspicious plant to get an AI diagnosis and a recommended next step." />

            <Columns>
                <Panel title="Photo">
                    <div className={styles.upload}>
                        <label className={styles.dropzone}>
                            <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                className="visually-hidden"
                                disabled={loading}
                                onChange={handleFileChange}
                            />
                            {photo ? (
                                <>
                                    <img src={photo.url} alt="The plant you selected" />
                                    <span className={styles.replace}>Tap to choose another photo</span>
                                </>
                            ) : (
                                <>
                                    <Camera size={32} aria-hidden="true" />
                                    <span>Take or choose a photo of the affected plant</span>
                                </>
                            )}
                        </label>
                        <Button block disabled={!photo} loading={loading} onClick={handleAnalyze}>Analyze photo</Button>
                    </div>
                </Panel>

                <Panel title="Diagnosis">
                    {loading && <Skeleton count={3} label="Analyzing the photo" />}
                    {error && <Notice tone="danger">{error}</Notice>}
                    {result && <Diagnosis result={result} />}
                    {!loading && !error && !result && (
                        <EmptyState icon={ScanSearch} title="Your diagnosis will appear here">
                            For the best result, use a sharp, well-lit photo that fills the frame with the affected leaf.
                        </EmptyState>
                    )}
                </Panel>
            </Columns>
        </>
    );
}

export default FarmerDiagnosis;
