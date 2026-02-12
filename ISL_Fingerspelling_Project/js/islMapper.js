/**
 * islMapper.js
 * Maps characters to animation clip names.
 */

export class ISLMapper {
    constructor() {
        // Map characters to expected animation names in the GLB file.
        // We assume the animations are named simply "A", "B", "C", etc.
        // or potentially "ShapeKeyAction.A" depending on the blender export.
        // For this project, we'll assume direct mapping or simple prefixes.
        this.mapping = {};
        const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        for (let char of letters) {
            this.mapping[char] = char;
        }
    }

    /**
     * validatAnimations checks which expected animations are actually present in the model.
     * @param {THREE.AnimationClip[]} availableAnimations - Animations from the loaded GLB.
     * @returns {Object} Report of found vs missing animations.
     */
    validateAnimations(availableAnimations) {
        const found = [];
        const missing = [];

        // precise matching or loose matching (ignoring case/prefixes)
        // We will create a lookup map from the actual clip names
        const clipMap = new Map();
        availableAnimations.forEach(clip => {
            clipMap.set(clip.name, clip);
            // Also handle cases like "Armature|A|BaseLayer" by storing clean suffixes
            const cleanName = clip.name.split('|').pop().replace(/[^a-zA-Z]/g, '').toUpperCase();
            if (cleanName.length === 1) {
                clipMap.set(cleanName, clip);
            }
        });

        // Re-map our internal mapping to the actual clip names found
        for (let char in this.mapping) {
            if (clipMap.has(char)) {
                this.mapping[char] = clipMap.get(char).name;
                found.push(char);
            } else {
                missing.push(char);
                console.warn(`ISLMapper: Animation for letter '${char}' not found in model.`);
                this.mapping[char] = null; // Mark as missing
            }
        }

        return { found, missing };
    }

    /**
     * Get animation name for a character.
     * @param {string} char - Single uppercase letter.
     * @returns {string|null} - Animation clip name or null if invalid/missing.
     */
    getAnimationName(char) {
        return this.mapping[char] || null;
    }
}
