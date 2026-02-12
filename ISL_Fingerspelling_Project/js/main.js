/**
 * main.js
 * Application Entry Point.
 */

import { SceneManager } from './sceneManager.js';
import { ModelLoader } from './modelLoader.js';
import { AnimationController } from './animationController.js';
import { ISLMapper } from './islMapper.js';

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Initialize Scene
    let sceneManager;
    try {
        sceneManager = new SceneManager('canvas-container');
    } catch (e) {
        console.error("Failed to init scene:", e);
        alert("Could not initialize 3D scene.");
        return;
    }

    // 2. Load Model
    const loader = new ModelLoader();
    const loadingOverlay = document.getElementById('loading-overlay');

    let model, animations;
    try {
        // Assuming assets folder exists and user puts file there.
        // If not found, we handle error.
        const result = await loader.load('assets/hand_model.glb');
        model = result.model;
        animations = result.animations;

        sceneManager.add(model);

        // Center the model roughly
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        model.position.sub(center); // Center at (0,0,0)

        // Hide loader
        loadingOverlay.style.opacity = 0;
        setTimeout(() => loadingOverlay.style.display = 'none', 500);

    } catch (err) {
        console.error("Model load failed", err);
        loadingOverlay.innerHTML = `<div style="color:white; text-align:center">
            <h3>Error Loading Model</h3>
            <p>Please ensure <code>assets/hand_model.glb</code> exists.</p>
        </div>`;
        return;
    }

    // 3. Setup Logic
    const mapper = new ISLMapper();
    const validation = mapper.validateAnimations(animations);
    console.log("Animation Validation:", validation);

    if (validation.missing.length > 0) {
        console.warn("Missing animations for chars:", validation.missing.join(", "));
    }

    const animController = new AnimationController(model, animations, mapper);

    // Register controller mixer to scene loop
    sceneManager.registerMixer(animController);


    // 4. UI Bindings
    const input = document.getElementById('text-input');
    const convertBtn = document.getElementById('convert-btn');
    const speedSlider = document.getElementById('speed-slider');
    const speedValue = document.getElementById('speed-value');
    // const playPauseBtn = document.getElementById('play-pause-btn'); // Optional TODO

    convertBtn.addEventListener('click', () => {
        const text = input.value;
        if (!text.trim()) return;
        animController.playSequence(text);
    });

    speedSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        speedValue.textContent = val.toFixed(1) + 'x';
        animController.setSpeed(val);
    });

    // Allow 'Enter' key
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            convertBtn.click();
        }
    });

});

// Global THREE for debug if needed
import * as THREE from 'three';
window.THREE = THREE;
