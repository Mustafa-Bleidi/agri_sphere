export function formatPrice(value) {
    return `${Number(value ?? 0).toLocaleString('en-US')} SYP`;
}

/** `out_of_service` -> `Out of service` */
export function humanize(value) {
    const text = String(value ?? '').replaceAll('_', ' ');
    return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatAddress(address) {
    if (!address) return 'No address on file';

    return [
        address.address_line1,
        address.address_line2,
        address.city,
        address.state,
        address.country,
        address.postal_code,
    ].filter(Boolean).join(', ');
}

export function averageRating(reviews) {
    if (!reviews.length) return '0.0';
    return (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1);
}

/** Local calendar date as YYYY-MM-DD, for <input type="date">. */
export function toDateInput(date) {
    const pad = (number) => String(number).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function formatDate(value) {
    return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(value) {
    return new Date(value).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

/** Empty for older rentals, which have no recorded number of days. */
export function formatDays(days) {
    if (!days) return '';
    return `${days} ${Number(days) === 1 ? 'day' : 'days'}`;
}

/** Local time as HH:MM, for <input type="time">. */
export function toTimeInput(date) {
    return date.toTimeString().slice(0, 5);
}
