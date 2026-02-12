/**
 * modelLoader.js
 * Handles loading of GLB/GLTF assets.
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export class ModelLoader {
    constructor() {
        this.loader = new GLTFLoader();
    }

    /**
     * Loads a GLB file from the specified path.
     * @param {string} url - Path to the model file.
     * @returns {Promise<{model: THREE.Group, animations: THREE.AnimationClip[]}>}
     */
    load(url) {
        return new Promise((resolve, reject) => {
            this.loader.load(
                url,
                (gltf) => {
                    const model = gltf.scene;
                    const animations = gltf.animations;

                    // Enable shadows
                    model.traverse((child) => {
                        if (child.isMesh) {
                            child.castShadow = true;
                            child.receiveShadow = true;
                        }
                    });

                    console.log("Model loaded successfully", model);
                    console.log("Found animations:", animations.map(a => a.name));

                    resolve({ model, animations });
                },
                (xhr) => {
                    // Optional: Progress callback
                    // console.log((xhr.loaded / xhr.total * 100) + '% loaded');
                },
                (error) => {
                    console.error('An error happened loading the model:', error);
                    reject(error);
                }
            );
        });
    }
}
