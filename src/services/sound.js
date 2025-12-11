class SoundService {
    constructor() {
        this.audioContext = null;
        this.gainNode = null;
    }

    init() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.gainNode = this.audioContext.createGain();
            this.gainNode.connect(this.audioContext.destination);
        }
    }

    playBeep(frequency = 440, duration = 0.1, type = 'sine') {
        if (!this.audioContext) this.init();

        // Resume context if suspended (browser policy)
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        const oscillator = this.audioContext.createOscillator();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);

        // Envelope to avoid clicking
        const gain = this.audioContext.createGain();
        gain.connect(this.audioContext.destination);
        gain.gain.setValueAtTime(0, this.audioContext.currentTime);
        gain.gain.linearRampToValueAtTime(0.1, this.audioContext.currentTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);

        oscillator.connect(gain);
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playStart() {
        this.playBeep(880, 0.1, 'square'); // High pitch
    }

    playRest() {
        this.playBeep(440, 0.3, 'sine'); // Lower pitch
    }

    playCountdown() {
        this.playBeep(660, 0.05, 'triangle'); // Short blip
    }
}

export const soundService = new SoundService();
