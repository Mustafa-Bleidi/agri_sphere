import React, { useState } from 'react';
import { SearchX } from 'lucide-react';
import { Button, DataTable, EmptyState, Field, FieldGrid, Notice, PageHeader, Panel, Skeleton } from '../../components/ui';

/**
 * Searchable admin list.
 * searchText(row): what the search looks in.
 * filter: optional { label, options: [{ value, label }], match(row, value) }
 */
function ListPage({ title, description, headerAction, source, notice, searchText, searchHint, filter, columns, rowKey, actions, children }) {
    const { items, loading, error, reload } = source;
    const [search, setSearch] = useState('');
    const [filterValue, setFilterValue] = useState('all');

    const term = search.trim().toLowerCase();
    const rows = items.filter(
        (row) => searchText(row).toLowerCase().includes(term) && (filterValue === 'all' || filter.match(row, filterValue))
    );

    return (
        <>
            <PageHeader title={title} description={description}>{headerAction}</PageHeader>

            {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
            {error && <Notice tone="danger" action={<Button variant="secondary" size="sm" onClick={reload}>Try again</Button>}>{error}</Notice>}

            <FieldGrid>
                <Field label="Search" type="search" placeholder={searchHint} value={search} onChange={(event) => setSearch(event.target.value)} />
                {filter && (
                    <Field label={filter.label} as="select" value={filterValue} onChange={(event) => setFilterValue(event.target.value)}>
                        <option value="all">All</option>
                        {filter.options.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                    </Field>
                )}
            </FieldGrid>

            {loading && <Skeleton count={5} label={`Loading ${title.toLowerCase()}`} />}
            {!loading && !error && rows.length === 0 && (
                <Panel><EmptyState icon={SearchX} title="Nothing found">{items.length > 0 && 'Try another search or filter.'}</EmptyState></Panel>
            )}
            {rows.length > 0 && <DataTable columns={columns} rows={rows} rowKey={rowKey} actions={actions} />}

            {children}
        </>
    );
}

export default ListPage;
