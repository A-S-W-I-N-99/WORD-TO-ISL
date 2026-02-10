import * as THREE from 'three';

export class AnimationController {
    constructor(sceneManager) {
        this.sceneManager = sceneManager;
        this.mixer = null;
        this.animations = {}; // Map: "A" -> AnimationAction
        this.currentAction = null;
        this.queue = [];
        this.isPlaying = false;
        this.timeScale = 1.0;

        // Callback for UI updates
        this.onAnimationStart = null;
        this.onSequenceEnd = null;
    }

    setModel(model, animations) {
        this.mixer = new THREE.AnimationMixer(model);
        this.sceneManager.addMixer(this.mixer);

        // Process animations
        animations.forEach((clip) => {
            // Ensure clip name is clean (some exporters add clutter)
            const name = clip.name;
            const action = this.mixer.clipAction(clip);

            // Configure action
            action.clampWhenFinished = true;
            action.loop = THREE.LoopOnce;

            this.animations[name] = action;
        });

        // Add mixer listener
        this.mixer.addEventListener('finished', this.onFinished.bind(this));
    }

    playSequence(charArray) {
        // Stop current
        this.stop();

        this.queue = [...charArray];
        this.isPlaying = true;
        this.playNext();
    }

    playNext() {
        if (this.queue.length === 0) {
            this.isPlaying = false;
            // Reset to idle or just stop
            if (this.onSequenceEnd) this.onSequenceEnd();
            return;
        }

        const char = this.queue.shift();
        const action = this.animations[char];

        if (action) {
            if (this.onAnimationStart) this.onAnimationStart(char);

            // Fade out previous if exists
            if (this.currentAction && this.currentAction !== action) {
                this.currentAction.fadeOut(0.2);
            }

            action.reset();
            action.setEffectiveTimeScale(this.timeScale);
            action.setEffectiveWeight(1);
            action.fadeIn(0.2);
            action.play();

            this.currentAction = action;
        } else {
            console.warn(`Animation for "${char}" not found.`);
            // Skip to next immediately if animation missing
            setTimeout(() => this.playNext(), 100);
        }
    }

    onFinished(e) {
        // Trigger next animation
        // e.action is the action that just finished
        if (this.isPlaying) {
            // Add a small delay between letters for readability
            setTimeout(() => {
                this.playNext();
            }, 200);
        }
    }

    stop() {
        this.isPlaying = false;
        this.queue = [];
        if (this.mixer) this.mixer.stopAllAction();
        this.currentAction = null;
    }

    setSpeed(speed) {
        this.timeScale = speed;
        if (this.currentAction) {
            this.currentAction.setEffectiveTimeScale(speed);
        }
    }

    // Debug method to list available animations
    listAnimations() {
        return Object.keys(this.animations);
    }
}
