export class TextParser {
    static parse(text) {
        if (!text) return [];

        // 1. To Uppercase
        const upper = text.toUpperCase();

        // 2. Remove non-A-Z characters
        const clean = upper.replace(/[^A-Z]/g, '');

        // 3. Split into array
        return clean.split('');
    }
}
