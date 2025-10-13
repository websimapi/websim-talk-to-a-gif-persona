import { parseGIF, decompressFrames } from 'gifuct-js';

export class GifPlayer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.frames = [];
        this.frameIndex = 0;
        this.animationId = null;
        this.lastFrameTime = 0;
        this.speed = 0; // 0 = paused, 1 = normal speed
        this.tempCanvas = document.createElement('canvas');
        this.tempCtx = this.tempCanvas.getContext('2d');
    }

    async load(src) {
        this.stop();
        const response = await fetch(src);
        const buffer = await response.arrayBuffer();
        const gif = parseGIF(buffer);
        this.frames = decompressFrames(gif, true);
        if (this.frames.length > 0) {
            const firstFrame = this.frames[0];
            this.canvas.width = firstFrame.dims.width;
            this.canvas.height = firstFrame.dims.height;
            this.tempCanvas.width = this.canvas.width;
            this.tempCanvas.height = this.canvas.height;
            this.drawFrame(0);
        }
    }

    drawFrame(index) {
        if (!this.frames[index]) return;
        const frame = this.frames[index];
        const { width, height } = this.canvas;

        const imageData = this.tempCtx.createImageData(frame.dims.width, frame.dims.height);
        imageData.data.set(frame.patch);
        this.tempCtx.putImageData(imageData, 0, 0);

        this.ctx.drawImage(this.tempCanvas, frame.dims.left, frame.dims.top);
    }

    play() {
        if (this.animationId) this.stop();
        this.lastFrameTime = performance.now();
        this.frameIndex = 0;
        this.animationId = requestAnimationFrame(this.animate.bind(this));
    }
    
    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        if (this.frames.length > 0) {
            this.drawFrame(0);
        }
        this.frameIndex = 0;
        this.speed = 0;
    }

    animate(timestamp) {
        this.animationId = requestAnimationFrame(this.animate.bind(this));

        const frame = this.frames[this.frameIndex];
        if (!frame) return;

        const delay = frame.delay;
        const elapsed = timestamp - this.lastFrameTime;

        // Base speed on average human speaking rate vs GIF speed
        // Let's say normal speech (volume ~0.5) corresponds to normal GIF speed.
        // A speed of 1 from audio means full speed.
        // Adjust the base delay, so it doesn't go too fast.
        const adjustedDelay = delay / Math.max(0.1, this.speed * 2);

        if (this.speed > 0.05 && elapsed >= adjustedDelay) {
            this.frameIndex = (this.frameIndex + 1) % this.frames.length;
            this.drawFrame(this.frameIndex);
            this.lastFrameTime = timestamp;
        }
    }
    
    setSpeed(volume) {
        // Map volume (0-1) to animation speed.
        // Add a curve to make it feel more natural.
        // Low volume = very slow, high volume = fast.
        this.speed = Math.pow(volume, 2);
    }
}

