// Mongoose Map keys cannot contain "."; encode "." as `"` when assigning files.
function encodeFileKey(key: string): string {
    return key.replaceAll('.', '"');
}

// Mongoose Map keys cannot contain "."; encode "." as `"` when assigning files.
function decodeFileKey(key: string): string {
    return key.replaceAll('"', '.');
}