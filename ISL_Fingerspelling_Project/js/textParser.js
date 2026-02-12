/**
 * textParser.js
 * Handles text cleaning and splitting for ISL conversion.
 */

export class TextParser {
    /**
     * Parses input text into a clean array of uppercase characters.
     * @param {string} text - Raw user input.
     * @returns {string[]} Array of single characters (A-Z).
     */
    static parse(text) {
        if (!text || typeof text !== 'string') {
            return [];
        }

        // 1. Convert to Uppercase
        // 2. Remove all non-A-Z characters
        // 3. Split into array
        return text.toUpperCase()
                   .replace(/[^A-Z]/g, '')
                   .split('');
    }
}
