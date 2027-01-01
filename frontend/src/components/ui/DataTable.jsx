import React, { useState } from 'react';
import Button from './Button';
import styles from './DataTable.module.css';

const PAGE_SIZE = 50;

/**
 * A table on wide screens; each row becomes a labelled card on phones.
 * columns: [{ label, render(row) }]. The first column names the row.
 * actions: optional, renders the buttons of a row.
 */
function DataTable({ columns, rows, rowKey, actions }) {
    const [limit, setLimit] = useState(PAGE_SIZE);
    const [title, ...details] = columns;

    return (
        <>
            <div className={styles.frame}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            {columns.map(({ label }) => <th key={label} scope="col">{label}</th>)}
                            {actions && <th scope="col"><span className="visually-hidden">Actions</span></th>}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.slice(0, limit).map((row) => (
                            <tr key={row[rowKey]}>
                                <th scope="row">{title.render(row)}</th>
                                {details.map(({ label, render }) => <td key={label} data-label={label}>{render(row)}</td>)}
                                {actions && <td className={styles.actions}>{actions(row)}</td>}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {rows.length > limit && (
                <Button variant="secondary" onClick={() => setLimit((prev) => prev + PAGE_SIZE)}>Show more ({rows.length - limit} left)</Button>
            )}
        </>
    );
}

/** The first cell of a row: a name, a smaller line below, an optional photo. */
export function RowTitle({ title, meta, image }) {
    return (
        <div className={styles.titleCell}>
            {image && <img src={image} alt="" loading="lazy" className={styles.photo} />}
            <div>
                <span className={styles.name}>{title}</span>
                {meta && <span className={styles.meta}>{meta}</span>}
            </div>
        </div>
    );
}

export default DataTable;
