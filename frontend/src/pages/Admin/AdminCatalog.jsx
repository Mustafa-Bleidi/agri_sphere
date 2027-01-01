import React, { useState } from 'react';
import { Pencil, Plus, Tags, Trash2 } from 'lucide-react';

import { brandApi, categoryApi } from '../../api/admin';
import { Button, ConfirmDialog, DataTable, EmptyState, Field, IconButton, Modal, ModalActions, Notice, PageHeader, Panel, RowTitle, Segmented, Skeleton } from '../../components/ui';
import useConfirm from '../../hooks/useConfirm';
import useList from '../../hooks/useList';
import { getErrorMessage } from '../../utils/errors';
import styles from './Admin.module.css';

const KINDS = {
    categories: { api: categoryApi, idKey: 'category_id', one: 'category', many: 'Categories' },
    brands: { api: brandApi, idKey: 'brand_id', one: 'brand', many: 'Brands' },
};

function NameModal({ kind, item, onSaved, onClose }) {
    const { api, idKey, one } = kind;
    const [name, setName] = useState(item?.name ?? '');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');

        try {
            await api.save(item?.[idKey], { name: name.trim(), is_active: item ? Boolean(item.is_active) : true });
            onSaved(`"${name.trim()}" was saved.`);
        } catch (err) {
            setError(getErrorMessage(err, `Could not save this ${one}. Please try again.`));
            setSaving(false);
        }
    };

    return (
        <Modal size="sm" title={item ? `Rename ${one}` : `Add ${one}`} onClose={onClose}>
            <form className={styles.form} onSubmit={handleSubmit}>
                {error && <Notice tone="danger">{error}</Notice>}
                <Field label="Name" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} />
                <ModalActions>
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button type="submit" loading={saving}>Save</Button>
                </ModalActions>
            </form>
        </Modal>
    );
}

function NameList({ kind }) {
    const { api, idKey, one } = kind;
    const { items, loading, error, reload } = useList(api.list);
    const [editor, setEditor] = useState(null); // null: closed, {}: new, { item }: renaming
    const [notice, setNotice] = useState('');

    const finish = (text) => {
        setNotice(text);
        setEditor(null);
        reload();
    };
    const { ask, dialog } = useConfirm(finish);

    return (
        <>
            <div><Button icon={Plus} onClick={() => setEditor({})}>Add {one}</Button></div>
            {notice && <Notice tone="success">{notice}</Notice>}
            {error && <Notice tone="danger" action={<Button variant="secondary" size="sm" onClick={reload}>Try again</Button>}>{error}</Notice>}
            {loading && <Skeleton label="Loading the list" />}
            {!loading && !error && items.length === 0 && <Panel><EmptyState icon={Tags} title="Nothing here yet">Add the first {one} above.</EmptyState></Panel>}
            {items.length > 0 && (
                <DataTable
                    rows={items}
                    rowKey={idKey}
                    columns={[{ label: 'Name', render: ({ name }) => <RowTitle title={name} /> }]}
                    actions={(item) => (
                        <>
                            <IconButton icon={Pencil} size={18} label={`Rename ${item.name}`} onClick={() => setEditor({ item })} />
                            <IconButton
                                icon={Trash2}
                                size={18}
                                tone="critical"
                                label={`Delete ${item.name}`}
                                onClick={() =>
                                    ask({
                                        title: `Delete ${one}?`,
                                        message: `"${item.name}" is removed from the list that sellers choose from.`,
                                        confirmLabel: `Delete ${one}`,
                                        run: () => api.remove(item[idKey]),
                                        done: `"${item.name}" was deleted.`,
                                    })
                                }
                            />
                        </>
                    )}
                />
            )}
            {editor && <NameModal kind={kind} item={editor.item} onSaved={finish} onClose={() => setEditor(null)} />}
            {dialog && <ConfirmDialog {...dialog} />}
        </>
    );
}

function AdminCatalog() {
    const [kind, setKind] = useState('categories');

    return (
        <>
            <PageHeader title="Categories and brands" description="The lists sellers choose from when they add a product." />
            <Segmented label="List" options={Object.entries(KINDS).map(([value, { many }]) => ({ value, label: many }))} value={kind} onChange={setKind} />
            <NameList key={kind} kind={KINDS[kind]} />
        </>
    );
}

export default AdminCatalog;
