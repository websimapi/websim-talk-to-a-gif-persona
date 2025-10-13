export class AudioProcessor {
    constructor(onVolumeChange) {
        this.onVolumeChange = onVolumeChange;
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 256;
        this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
        this.source = null;
        this.animationId = null;
        this.gainNode = this.audioContext.createGain();
        this.gainNode.gain.value = 1.5; // Boost volume slightly
        
        this.analyser.smoothingTimeConstant = 0.8;
    }

    async play(audioBlob) {
        return new Promise(async (resolve, reject) => {
            if (this.source) {
                this.source.stop();
            }
            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }

            try {
                const arrayBuffer = await audioBlob.arrayBuffer();
                const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);

                this.source = this.audioContext.createBufferSource();
                this.source.buffer = audioBuffer;

                this.source.connect(this.gainNode);
                this.gainNode.connect(this.analyser);
                this.analyser.connect(this.audioContext.destination);

                this.source.onended = () => {
                    this.stopAnalysis();
                    resolve();
                };

                this.source.start(0);
                this.startAnalysis();
            } catch (e) {
                this.stopAnalysis();
                reject(e);
            }
        });
    }

    startAnalysis() {
        this.animationId = requestAnimationFrame(this.analyse.bind(this));
    }

    stopAnalysis() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        if (this.onVolumeChange) {
            this.onVolumeChange(0);
        }
    }

    analyse() {
        this.analyser.getByteFrequencyData(this.dataArray);
        
        let sum = 0;
        for(let i = 0; i < this.dataArray.length; i++) {
            sum += this.dataArray[i];
        }
        const average = sum / this.dataArray.length;
        
        // Normalize the volume to a 0-1 range
        const volume = Math.min(1, average / 128);

        if (this.onVolumeChange) {
            this.onVolumeChange(volume);
        }

        this.animationId = requestAnimationFrame(this.analyse.bind(this));
    }
}

