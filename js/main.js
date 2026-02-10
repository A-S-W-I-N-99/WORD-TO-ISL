import { SceneManager } from './scene.js';
import { ModelLoader } from './loader.js';
import { AnimationController } from './animator.js';
import { TextParser } from './textParser.js';

document.addEventListener('DOMContentLoaded', async () => {
    // UI Elements
    const convertBtn = document.getElementById('convert-btn');
    const textInput = document.getElementById('text-input');
    const loadingOverlay = document.getElementById('loading-overlay');
    const statusDisplay = document.getElementById('status-display');
    const speedSlider = document.getElementById('speed-slider');
    const speedValue = document.getElementById('speed-value');
    const playPauseBtn = document.getElementById('play-pause-btn');

    // Systems
    const sceneManager = new SceneManager('canvas-container');
    const loader = new ModelLoader();
    const animator = new AnimationController(sceneManager);

    // Mock Mode (if no model is found)
    let isMockMode = false;

    // Load Model
    try {
        // Ensure this path matches the user's asset location
        const gltf = await loader.load('./assets/hand.glb');
        const model = gltf.scene;

        // Center/Scale model roughly (can be adjusted)
        model.position.set(0, -1, 0);
        model.scale.set(1, 1, 1);

        sceneManager.add(model);
        animator.setModel(model, gltf.animations);

        console.log("Loaded Animations:", animator.listAnimations());

        loadingOverlay.classList.add('hidden');
        statusDisplay.textContent = "System Ready. Loaded " + animator.listAnimations().length + " animations.";

    } catch (error) {
        console.error("Model load failed", error);
        loadingOverlay.classList.add('hidden');

        // Fallback for demonstration/testing without the model
        isMockMode = true;
        statusDisplay.textContent = "⚠️ Model not found. Simulating logic.";
        statusDisplay.style.color = "orange";
        statusDisplay.style.borderColor = "orange";
    }

    // Event Listeners
    convertBtn.addEventListener('click', handleConvert);

    // Allow Enter key
    textInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleConvert();
    });

    speedSlider.addEventListener('input', (e) => {
        const val = e.target.value;
        speedValue.textContent = val + "x";
        animator.setSpeed(parseFloat(val));
    });

    // Setup Animator Callbacks
    animator.onAnimationStart = (char) => {
        statusDisplay.textContent = `Displaying: ${char}`;
    };

    animator.onSequenceEnd = () => {
        statusDisplay.textContent = "Sequence Completed";
    };

    function handleConvert() {
        const text = textInput.value;
        const chars = TextParser.parse(text);

        if (chars.length === 0) {
            statusDisplay.textContent = "Please enter valid text (A-Z).";
            return;
        }

        if (isMockMode) {
            // Simulate playback
            console.log("Mock Playing:", chars);
            let i = 0;
            statusDisplay.textContent = `[MOCK] Playing: ${chars[i]}`;
            const interval = setInterval(() => {
                i++;
                if (i < chars.length) {
                    statusDisplay.textContent = `[MOCK] Playing: ${chars[i]}`;
                } else {
                    clearInterval(interval);
                    statusDisplay.textContent = "[MOCK] Sequence Completed";
                }
            }, 1000);
        } else {
            console.log("Playing Real Sequence:", chars);
            animator.playSequence(chars);
        }
    }
});
