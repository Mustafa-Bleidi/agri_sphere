const MAX_SIDE = 1600;

/**
 * Shrinks a photo before upload. Phone photos are often larger than the server
 * accepts, and slow to send on a weak connection. Rejects unreadable files.
 */
export async function shrinkPhoto(file) {
    let bitmap;

    try {
        bitmap = await createImageBitmap(file);
    } catch {
        throw new Error('This photo cannot be read. Choose a JPG, PNG or WebP photo.');
    }

    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);

    const context = canvas.getContext('2d');
    context.fillStyle = '#fff'; // JPEG has no transparency
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    return new File([blob], 'photo.jpg', { type: 'image/jpeg' });
}
