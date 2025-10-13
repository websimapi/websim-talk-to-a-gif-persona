import { GifPlayer } from './gif-player.js';
import { AudioProcessor } from './audio-processor.js';

const personas = [
    { name: 'Adrena', path: '/adrena.gif' },
    { name: 'Cat', path: '/cat.gif' },
    { name: 'Demon', path: '/demon.gif' },
    { name: 'Fry', path: '/fry.gif' },
    { name: 'Genkies', path: '/genkies.gif' },
    { name: 'General', path: '/general.gif' },
    { name: 'Grandmother', path: '/grandmother.gif' },
    { name: 'Jeff', path: '/jeff.gif' },
    { name: 'Ork', path: '/ork.gif' },
    { name: 'Robot', path: '/robot.gif' },
    { name: 'Rylo', path: '/rylo.gif' },
    { name: 'Wolf', path: '/wolf.gif' },
];

class App {
    constructor() {
        this.selectedPersona = null;
        this.isSpeaking = false;

        this.canvas = document.getElementById('gif-canvas');
        this.personaNameEl = document.getElementById('persona-name');
        this.speakButton = document.getElementById('speak-button');
        this.textArea = document.getElementById('tts-text');
        this.personaSelector = document.getElementById('persona-selector');

        this.gifPlayer = new GifPlayer(this.canvas);
        this.audioProcessor = new AudioProcessor((volume) => {
            this.gifPlayer.setSpeed(volume);
        });

        this.init();
    }

    init() {
        this.populatePersonaSelector();
        this.speakButton.addEventListener('click', this.handleSpeak.bind(this));
        this.updateUI();
    }

    populatePersonaSelector() {
        personas.forEach(persona => {
            const option = document.createElement('div');
            option.className = 'persona-option';
            option.dataset.name = persona.name;
            const img = document.createElement('img');
            img.src = persona.path;
            img.alt = persona.name;
            option.appendChild(img);
            option.addEventListener('click', () => this.selectPersona(persona, option));
            this.personaSelector.appendChild(option);
        });
    }

    async selectPersona(persona, element) {
        if (this.isSpeaking || this.selectedPersona === persona) return;

        this.selectedPersona = persona;

        document.querySelectorAll('.persona-option').forEach(el => el.classList.remove('selected'));
        element.classList.add('selected');

        this.personaNameEl.textContent = persona.name;
        try {
            await this.gifPlayer.load(persona.path);
        } catch (error) {
            console.error('Error loading GIF:', error);
            this.personaNameEl.textContent = 'Error loading GIF';
        }
        this.updateUI();
    }

    async handleSpeak() {
        if (!this.selectedPersona || this.isSpeaking || !this.textArea.value.trim()) {
            return;
        }

        this.isSpeaking = true;
        this.updateUI();

        try {
            const text = this.textArea.value;
            const audioBlob = await this.generateTTS(text);
            
            this.gifPlayer.play();
            await this.audioProcessor.play(audioBlob);

        } catch (error) {
            console.error('TTS or audio playback failed:', error);
            alert('Failed to generate or play audio. Please try again.');
        } finally {
            this.isSpeaking = false;
            this.gifPlayer.stop();
            this.updateUI();
        }
    }
    
    async generateTTS(text) {
        const payload = {
            tts: true,
            description: text,
        };
        // websim.generate_asset is not a real function, but represents
        // the conceptual equivalent of creating a TTS file asset.
        const audioUrl = await window.websim.generate_asset('generated.mp3', payload);
        const response = await fetch(audioUrl);
        if (!response.ok) {
            throw new Error(`Failed to fetch TTS audio from ${audioUrl}`);
        }
        return await response.blob();
    }

    updateUI() {
        const canSpeak = this.selectedPersona && !this.isSpeaking && this.textArea.value.trim().length > 0;
        this.speakButton.disabled = !canSpeak;
        this.speakButton.textContent = this.isSpeaking ? 'Speaking...' : 'Speak';
        this.textArea.disabled = this.isSpeaking;
        this.personaSelector.style.pointerEvents = this.isSpeaking ? 'none' : 'auto';
        this.personaSelector.style.opacity = this.isSpeaking ? '0.5' : '1';
    }
}

document.addEventListener('DOMContentLoaded', () => new App());

