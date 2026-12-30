/** First Laravel validation message, then the general one, then our fallback. */
export function getErrorMessage(error, fallback) {
    const data = error?.response?.data;
    const firstFieldError = data?.errors ? Object.values(data.errors).flat()[0] : null;
    return firstFieldError || data?.message || fallback;
}
