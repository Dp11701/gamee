class AudioManager {
    private audioCtx: AudioContext | null = null;
    private isMuted: boolean = false;
    private bgmGain: GainNode | null = null;
    private bgmTimer: number | null = null;
    private isBGMStarted: boolean = false;

    public init() {
        if (!this.audioCtx) {
            try {
                this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
            } catch (e) {
                console.error("Web Audio API is not supported in this browser");
            }
        }
    }

    public startBGM() {
        if (!this.audioCtx || this.isBGMStarted) return;
        this.isBGMStarted = true;

        this.bgmGain = this.audioCtx.createGain();
        this.bgmGain.connect(this.audioCtx.destination);
        
        const masterVolume = this.isMuted ? 0.0001 : 0.1;
        this.bgmGain.gain.setValueAtTime(0.001, this.audioCtx.currentTime);
        this.bgmGain.gain.exponentialRampToValueAtTime(masterVolume, this.audioCtx.currentTime + 2.0);

        const audioCtx = this.audioCtx;

        // --- Vinyl Crackle ---
        const bufferSize = 2 * audioCtx.sampleRate;
        const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }
        const whiteNoise = audioCtx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const bandpass = audioCtx.createBiquadFilter();
        bandpass.type = 'bandpass';
        bandpass.frequency.value = 1000;
        bandpass.Q.value = 0.5;

        const crackleGain = audioCtx.createGain();
        crackleGain.gain.value = 0.02; // very subtle

        whiteNoise.connect(bandpass).connect(crackleGain).connect(this.bgmGain);
        whiteNoise.start();

        // --- Music ---
        const bpm = 80;
        const quarterNoteTime = 60 / bpm;
        const barTime = quarterNoteTime * 4;

        const chords = [
            [261.63, 329.63, 392.00, 466.16], // Cmaj7
            [220.00, 261.63, 329.63, 392.00], // Am7
            [311.13, 392.00, 466.16, 554.37], // Ebmaj7
            [246.94, 293.66, 369.99, 440.00] 
        ];
        let chordIndex = 0;

        const playChord = (time: number) => {
            if (!this.bgmGain) return;
            const chord = chords[chordIndex % chords.length];
            chord.forEach((freq) => {
                const osc = audioCtx.createOscillator();
                const chordGain = audioCtx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, time);
                chordGain.gain.setValueAtTime(0, time);
                chordGain.gain.linearRampToValueAtTime(0.2, time + 0.1);
                chordGain.gain.exponentialRampToValueAtTime(0.0001, time + barTime - 0.1);
                osc.connect(chordGain).connect(this.bgmGain);
                osc.start(time);
                osc.stop(time + barTime);
            });
        };
        
        const playKick = (time: number) => {
            if (!this.bgmGain) return;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.frequency.setValueAtTime(150, time);
            osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.5);
            gain.gain.setValueAtTime(1, time);
            gain.gain.exponentialRampToValueAtTime(0.01, time + 0.5);
            osc.connect(gain).connect(this.bgmGain);
            osc.start(time);
            osc.stop(time + 0.5);
        };

        const playSnare = (time: number) => {
            if (!this.bgmGain) return;
            const noise = audioCtx.createBufferSource();
            const noiseBuffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.5, audioCtx.sampleRate);
            const output = noiseBuffer.getChannelData(0);
            for (let i = 0; i < audioCtx.sampleRate * 0.5; i++) { output[i] = Math.random() * 2 - 1; }
            noise.buffer = noiseBuffer;
            
            const noiseFilter = audioCtx.createBiquadFilter();
            noiseFilter.type = 'highpass';
            noiseFilter.frequency.value = 1000;
            
            const noiseGain = audioCtx.createGain();
            noiseGain.gain.setValueAtTime(0.5, time);
            noiseGain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);

            noise.connect(noiseFilter).connect(noiseGain).connect(this.bgmGain);
            noise.start(time);
            noise.stop(time + 0.2);
        };
        
        let nextNoteTime = audioCtx.currentTime;
        
        const scheduler = () => {
            while (nextNoteTime < audioCtx.currentTime + 0.1) {
                playKick(nextNoteTime);
                playKick(nextNoteTime + quarterNoteTime * 2);
                playSnare(nextNoteTime + quarterNoteTime);
                playSnare(nextNoteTime + quarterNoteTime * 3);
                playChord(nextNoteTime);
                chordIndex++;
                nextNoteTime += barTime;
            }
            this.bgmTimer = window.setTimeout(scheduler, 25.0);
        };
        scheduler();
    }


    public toggleMute() {
        this.isMuted = !this.isMuted;
         if (this.bgmGain && this.audioCtx) {
            const targetVolume = this.isMuted ? 0.0001 : 0.1;
            this.bgmGain.gain.exponentialRampToValueAtTime(targetVolume, this.audioCtx.currentTime + 0.5);
        }
    }

    public play(sound: 'grab' | 'drop' | 'invalid' | 'win' | 'click' | 'fragileMove' | 'lock' | 'linkedMove' | 'lose' | 'untangle') {
        if (!this.audioCtx || this.isMuted) return;

        const now = this.audioCtx.currentTime;
        let osc: OscillatorNode;
        let gain: GainNode;

        switch (sound) {
            case 'grab':
                gain = this.audioCtx.createGain();
                gain.connect(this.audioCtx.destination);
                gain.gain.setValueAtTime(0.3, now);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
                
                osc = this.audioCtx.createOscillator();
                osc.connect(gain);
                osc.type = 'square';
                osc.frequency.setValueAtTime(80, now);
                osc.start(now);
                osc.stop(now + 0.15);
                break;

            case 'drop':
                 gain = this.audioCtx.createGain();
                gain.connect(this.audioCtx.destination);
                gain.gain.setValueAtTime(0.3, now);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

                osc = this.audioCtx.createOscillator();
                osc.connect(gain);
                osc.type = 'sine';
                osc.frequency.setValueAtTime(300, now);
                osc.frequency.exponentialRampToValueAtTime(450, now + 0.1)
                osc.start(now);
                osc.stop(now + 0.2);
                break;

            case 'invalid':
                gain = this.audioCtx.createGain();
                gain.connect(this.audioCtx.destination);
                gain.gain.setValueAtTime(0.3, now);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);

                osc = this.audioCtx.createOscillator();
                osc.connect(gain);
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(120, now);
                osc.frequency.exponentialRampToValueAtTime(80, now + 0.2)
                osc.start(now);
                osc.stop(now + 0.3);
                break;

            case 'win':
                const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
                notes.forEach((freq, i) => {
                    gain = this.audioCtx!.createGain();
                    gain.connect(this.audioCtx!.destination);
                    gain.gain.setValueAtTime(0.2, now + i * 0.1);
                    gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.1 + 0.2);

                    osc = this.audioCtx!.createOscillator();
                    osc.connect(gain);
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(freq, now + i * 0.1);
                    osc.start(now + i * 0.1);
                    osc.stop(now + i * 0.1 + 0.2);
                });
                break;

            case 'lose':
                const loseNotes = [392.00, 311.13, 261.63]; // G4, Eb4, C4
                loseNotes.forEach((freq, i) => {
                    gain = this.audioCtx!.createGain();
                    gain.connect(this.audioCtx!.destination);
                    gain.gain.setValueAtTime(0.25, now + i * 0.15);
                    gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.15 + 0.3);

                    osc = this.audioCtx!.createOscillator();
                    osc.connect(gain);
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(freq, now + i * 0.15);
                    osc.start(now + i * 0.15);
                    osc.stop(now + i * 0.15 + 0.3);
                });
                break;

            case 'click':
                gain = this.audioCtx.createGain();
                gain.connect(this.audioCtx.destination);
                gain.gain.setValueAtTime(0.4, now);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
                
                osc = this.audioCtx.createOscillator();
                osc.connect(gain);
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(880, now);
                osc.start(now);
                osc.stop(now + 0.1);
                break;
            
            case 'fragileMove':
                gain = this.audioCtx.createGain();
                gain.connect(this.audioCtx.destination);
                gain.gain.setValueAtTime(0.25, now);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
                osc = this.audioCtx.createOscillator();
                osc.connect(gain);
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(600, now);
                osc.frequency.exponentialRampToValueAtTime(800, now + 0.15)
                osc.start(now);
                osc.stop(now + 0.3);
                break;

            case 'lock':
                gain = this.audioCtx.createGain();
                gain.connect(this.audioCtx.destination);
                gain.gain.setValueAtTime(0.4, now);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
                osc = this.audioCtx.createOscillator();
                osc.connect(gain);
                osc.type = 'square';
                osc.frequency.setValueAtTime(200, now);
                osc.frequency.exponentialRampToValueAtTime(100, now + 0.1)
                osc.start(now);
                osc.stop(now + 0.2);
                break;
            
            case 'linkedMove':
                const linkNotes = [440, 554.37]; // A4, C#5
                 linkNotes.forEach((freq, i) => {
                    gain = this.audioCtx!.createGain();
                    gain.connect(this.audioCtx!.destination);
                    gain.gain.setValueAtTime(0.2, now + i * 0.05);
                    gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.05 + 0.2);

                    osc = this.audioCtx!.createOscillator();
                    osc.connect(gain);
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, now + i * 0.05);
                    osc.start(now + i * 0.05);
                    osc.stop(now + i * 0.05 + 0.2);
                });
                break;
            
            case 'untangle':
                gain = this.audioCtx.createGain();
                gain.connect(this.audioCtx.destination);
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
                
                osc = this.audioCtx.createOscillator();
                osc.connect(gain);
                osc.type = 'sine';
                osc.frequency.setValueAtTime(1200, now);
                osc.frequency.exponentialRampToValueAtTime(1800, now + 0.05);
                osc.start(now);
                osc.stop(now + 0.1);
                break;
        }
    }
}

export const audioManager = new AudioManager();