export const SoundEngine = (() => {
        let ctx = null;
        let enabled = false;
        let droneOsc = null;
        let droneOsc2 = null;
        let droneGain = null;
        let droneFilter = null;

        function ensureContext() {
          try {
            if (!ctx) {
              const AC = window.AudioContext || window.webkitAudioContext;
              if (!AC) return null;
              ctx = new AC();
            }
            if (ctx.state === 'suspended') ctx.resume();
            return ctx;
          } catch (e) {
            return null;
          }
        }

        function startDrone() {
          const c = ensureContext();
          if (!c || droneOsc) return;
          droneOsc = c.createOscillator();
          droneOsc2 = c.createOscillator();
          droneFilter = c.createBiquadFilter();
          droneGain = c.createGain();
          droneOsc.type = 'sine';
          droneOsc.frequency.value = 55;
          droneOsc2.type = 'sine';
          droneOsc2.frequency.value = 82.4;
          droneFilter.type = 'lowpass';
          droneFilter.frequency.value = 175;
          droneGain.gain.value = 0.022;
          droneOsc.connect(droneFilter);
          droneOsc2.connect(droneFilter);
          droneFilter.connect(droneGain);
          droneGain.connect(c.destination);
          droneOsc.start();
          droneOsc2.start();
        }

        function stopDrone() {
          if (droneOsc) {
            try { droneOsc.stop(); } catch (e) {}
            droneOsc.disconnect();
            droneOsc = null;
          }
          if (droneOsc2) {
            try { droneOsc2.stop(); } catch (e) {}
            droneOsc2.disconnect();
            droneOsc2 = null;
          }
        }

        function toggle() {
          enabled = !enabled;
          if (enabled) startDrone();
          else stopDrone();
          return enabled;
        }

        function updateDepth(ratio, intense) {
          if (!enabled || !droneOsc || !droneFilter || !ctx) return;
          const now = ctx.currentTime;
          const freq = intense ? 52 + Math.sin(now * 14) * 10 : 58 - ratio * 22;
          const cutoff = intense ? 420 : 185 - ratio * 100;
          droneOsc.frequency.setTargetAtTime(Math.max(30, freq), now, 0.22);
          if (droneOsc2) droneOsc2.frequency.setTargetAtTime(Math.max(45, freq * 1.498), now, 0.22);
          droneFilter.frequency.setTargetAtTime(Math.max(65, cutoff), now, 0.22);
        }

        function playNoiseBurst(duration, filterFreq, volume, qVal = 1.4) {
          if (!enabled) return;
          const c = ensureContext();
          if (!c) return;
          const bufferSize = Math.floor(c.sampleRate * duration);
          const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
          const src = c.createBufferSource();
          src.buffer = buffer;
          const filter = c.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.value = filterFreq;
          filter.Q.value = qVal;
          const gain = c.createGain();
          gain.gain.setValueAtTime(volume, c.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
          src.connect(filter);
          filter.connect(gain);
          gain.connect(c.destination);
          src.start();
        }

        function playHiss() {
          if (!enabled) return;
          playNoiseBurst(0.72, 2350, 0.125, 1.8);
          playNoiseBurst(0.58, 3900, 0.085, 2.2);
        }

        function playRoar() {
          if (!enabled) return;
          const c = ensureContext();
          if (!c) return;
          const now = c.currentTime;
          const osc = c.createOscillator();
          const sub = c.createOscillator();
          const filter = c.createBiquadFilter();
          const gain = c.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(118, now);
          osc.frequency.exponentialRampToValueAtTime(42, now + 1.15);
          sub.type = 'triangle';
          sub.frequency.setValueAtTime(62, now);
          sub.frequency.exponentialRampToValueAtTime(28, now + 1.15);
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(480, now);
          filter.frequency.exponentialRampToValueAtTime(160, now + 1.15);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.14, now + 0.14);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
          osc.connect(filter);
          sub.connect(filter);
          filter.connect(gain);
          gain.connect(c.destination);
          osc.start(now);
          sub.start(now);
          osc.stop(now + 1.25);
          sub.stop(now + 1.25);
          playNoiseBurst(1.05, 360, 0.11, 0.9);
        }

        function playBite() {
          if (!enabled) return;
          const c = ensureContext();
          if (!c) return;
          const now = c.currentTime;
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(195, now);
          osc.frequency.exponentialRampToValueAtTime(52, now + 0.09);
          gain.gain.setValueAtTime(0.11, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start(now);
          osc.stop(now + 0.12);
          playNoiseBurst(0.085, 1250, 0.095, 1.5);
        }

        function playPing() {
          if (!enabled) return;
          const c = ensureContext();
          if (!c) return;
          const now = c.currentTime;
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(620, now);
          osc.frequency.exponentialRampToValueAtTime(980, now + 0.18);
          gain.gain.setValueAtTime(0.032, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start(now);
          osc.stop(now + 0.3);
        }

        function playEclipseBoom() {
          if (!enabled) return;
          const c = ensureContext();
          if (!c) return;
          const now = c.currentTime;
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(140, now);
          osc.frequency.exponentialRampToValueAtTime(26, now + 2.0);
          gain.gain.setValueAtTime(0.22, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start(now);
          osc.stop(now + 2.25);
          playNoiseBurst(1.45, 390, 0.12, 1.0);
        }

        function playUfoBreak() {
          if (!enabled) return;
          playBite();
          const c = ensureContext();
          if (!c) return;
          const now = c.currentTime;
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(240, now);
          osc.frequency.exponentialRampToValueAtTime(38, now + 0.55);
          gain.gain.setValueAtTime(0.14, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start(now);
          osc.stop(now + 0.62);
          playNoiseBurst(0.65, 920, 0.14, 0.8);
        }

        function playSputnikBeep() {
          if (!enabled) return;
          const c = ensureContext();
          if (!c) return;
          [0, 0.24, 0.48].forEach((offset) => {
            const now = c.currentTime + offset;
            const osc = c.createOscillator();
            const gain = c.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(1046, now);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.045, now + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
            osc.connect(gain);
            gain.connect(c.destination);
            osc.start(now);
            osc.stop(now + 0.16);
          });
        }

        function playGoldenChord() {
          if (!enabled) return;
          const c = ensureContext();
          if (!c) return;
          [261.63, 329.63, 392.0, 523.25].forEach((freq, idx) => {
            const now = c.currentTime + idx * 0.06;
            const osc = c.createOscillator();
            const gain = c.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.025, now + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
            osc.connect(gain);
            gain.connect(c.destination);
            osc.start(now);
            osc.stop(now + 1.15);
          });
        }

        return {
          toggle,
          updateDepth,
          playHiss,
          playRoar,
          playBite,
          playUfoBreak,
          playPing,
          playEclipseBoom,
          playSputnikBeep,
          playGoldenChord,
        };
})();
