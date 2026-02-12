/**
 * animationController.js
 * Manages the AnimationMixer and plays sequences of ISL gestures.
 */

import * as THREE from 'three';
import { ISLMapper } from './islMapper.js';
import { TextParser } from './textParser.js';

export class AnimationController {
    constructor(model, animations, mapper) {
        this.model = model;
        this.animations = animations;
        this.mapper = mapper; // Instance of ISLMapper
        this.mixer = new THREE.AnimationMixer(model);

        this.queue = [];
        this.isPlaying = false;
        this.currentAction = null;
        this.timeScale = 1.0;

        // Find a default idle animation if exists, otherwise null
        this.idleAction = null; // Could implement an idle state later

        // Event Listener for completion
        this.mixer.addEventListener('finished', (e) => {
            this.onAnimationFinished(e);
        });
    }

    /**
     * Updates the mixer. Should be called every frame.
     * @param {number} delta - Time delta.
     */
    update(delta) {
        if (this.mixer) {
            this.mixer.update(delta);
        }
    }

    /**
     * Sets the playback speed.
     * @param {number} speed - Multiplier (0.5 to 2.0).
     */
    setSpeed(speed) {
        this.timeScale = speed;
        if (this.currentAction) {
            this.currentAction.timeScale = speed;
        }
    }

    /**
     * Queues and plays a text sequence.
     * @param {string} text - The input text to spell.
     */
    playSequence(text) {
        // Stop current
        this.stop();

        // Parse text
        const chars = TextParser.parse(text);
        if (chars.length === 0) return;

        // Build Queue
        // Each item: { char: 'A', animName: 'Animation_A' }
        this.queue = chars.map(char => {
            return {
                char: char,
                animName: this.mapper.getAnimationName(char)
            };
        });

        console.log("Queue built:", this.queue);

        // Update UI status
        this.updateStatus(`Starting sequence: ${text}`);

        // Start
        this.isPlaying = true;
        this.playNext();
    }

    playNext() {
        if (this.queue.length === 0) {
            this.isPlaying = false;
            this.updateStatus("Sequence complete");
            this.updateDisplay("");
            return;
        }

        const nextItem = this.queue.shift();
        const animName = nextItem.animName;

        this.updateDisplay(nextItem.char);
        this.updateStatus(`Playing: ${nextItem.char}`);

        if (!animName) {
            console.warn(`No animation found for ${nextItem.char}, skipping.`);
            // Skip to next after a short delay or immediately
            setTimeout(() => this.playNext(), 500 / this.timeScale);
            return;
        }

        const clip = THREE.AnimationClip.findByName(this.animations, animName);
        if (!clip) {
            console.error(`Animation clip '${animName}' not found in resources.`);
            setTimeout(() => this.playNext(), 500 / this.timeScale);
            return;
        }

        // Play the action
        const action = this.mixer.clipAction(clip);
        action.setLoop(THREE.LoopOnce);
        action.clampWhenFinished = true; // Hold the last frame?
        // Actually for fingerspelling, usually you return to neutral or blend to next.
        // Let's try blending.

        action.reset();
        action.timeScale = this.timeScale;

        // Crossfade if there was a previous action
        if (this.currentAction) {
            this.currentAction.fadeOut(0.2);
            action.fadeIn(0.2);
        }

        action.play();
        this.currentAction = action;
    }

    onAnimationFinished(event) {
        // Warning: 'finished' event fires for every loop completion, but we use LoopOnce.
        // It also fires for every action on the mixer.
        if (event.action === this.currentAction) {
            // Delay slightly before next letter to make it readable?
            // Or just immediately.
            // Let's add a small pause buffer.
            setTimeout(() => {
                this.playNext();
            }, 300); // 300ms pause between letters
        }
    }

    stop() {
        this.mixer.stopAllAction();
        this.queue = [];
        this.isPlaying = false;
        this.currentAction = null;
        this.updateDisplay("");
        this.updateStatus("Ready");
    }

    updateStatus(msg) {
        const el = document.getElementById('status-message');
        if (el) el.textContent = msg;
    }

    updateDisplay(char) {
        const el = document.getElementById('current-letter-display');
        if (el) el.textContent = char;
    }
}
