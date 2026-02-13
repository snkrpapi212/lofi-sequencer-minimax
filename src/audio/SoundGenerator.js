/**
 * @fileoverview SoundGenerator module containing all audio synthesis functions
 * for creating lo-fi hip hop drum sounds and chord progressions using Web Audio API.
 * Each sound function creates and schedules audio nodes at a specific time.
 */

/**
 * Creates a noise buffer for use in snare and hi-hat sounds.
 * Generates white noise with random amplitude values.
 * 
 * @param {AudioContext} context - The Web Audio context
 * @param {number} duration - Duration of the noise in seconds
 * @returns {AudioBuffer} White noise buffer
 */
function createNoiseBuffer(context, duration) {
  const bufferSize = context.sampleRate * duration;
  const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
  const output = buffer.getChannelData(0);
  
  for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1;
  }
  
  return buffer;
}

/**
 * Creates a kick drum sound using a sine wave oscillator with frequency sweep.
 * The pitch drops from 150Hz to 50Hz over 0.5 seconds for that classic punchy kick.
 * 
 * @param {AudioContext} context - The Web Audio context
 * @param {number} time - Time at which to schedule the sound
 */
export function createKick(context, time) {
  const osc = context.createOscillator();
  const oscGain = context.createGain();
  
  // Set initial frequency high and ramp down for the "thump" effect
  osc.frequency.setValueAtTime(150, time);
  osc.frequency.exponentialRampToValueAtTime(50, time + 0.5);
  
  // Volume envelope: sharp attack, exponential decay
  oscGain.gain.setValueAtTime(1, time);
  oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.5);
  
  osc.type = 'sine';
  osc.connect(oscGain);
  oscGain.connect(context.destination);
  
  osc.start(time);
  osc.stop(time + 0.5);
}

/**
 * Creates a snare drum sound combining white noise with a tonal oscillator.
 * The noise is high-pass filtered at 1000Hz, mixed with a 180Hz tone.
 * Creates the classic "crack" of a snare drum.
 * 
 * @param {AudioContext} context - The Web Audio context
 * @param {number} time - Time at which to schedule the sound
 */
export function createSnare(context, time) {
  // Create noise component for the snare's "snap"
  const noise = context.createBufferSource();
  noise.buffer = createNoiseBuffer(context, 0.2);
  
  const noiseFilter = context.createBiquadFilter();
  noiseFilter.type = 'highpass';
  noiseFilter.frequency.value = 1000;
  
  const noiseGain = context.createGain();
  noiseGain.gain.setValueAtTime(1, time);
  noiseGain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);
  
  // Create tonal component for the drum body
  const osc = context.createOscillator();
  const oscGain = context.createGain();
  osc.frequency.value = 180;
  oscGain.gain.setValueAtTime(0.7, time);
  oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.1);
  
  // Connect noise path
  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  
  // Connect tonal path
  osc.connect(oscGain);
  
  // Both connect to output
  noiseGain.connect(context.destination);
  oscGain.connect(context.destination);
  
  noise.start(time);
  noise.stop(time + 0.2);
  osc.start(time);
  osc.stop(time + 0.1);
}

/**
 * Creates a hi-hat sound using high-pass filtered white noise.
 * The filter is set to 7000Hz for that bright, crisp hat sound.
 * Very short decay (0.05s) for a tight closed hi-hat.
 * 
 * @param {AudioContext} context - The Web Audio context
 * @param {number} time - Time at which to schedule the sound
 */
export function createHiHat(context, time) {
  const noise = context.createBufferSource();
  noise.buffer = createNoiseBuffer(context, 0.05);
  
  const filter = context.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 7000;
  filter.Q.value = 1;
  
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.6, time);
  gain.gain.exponentialRampToValueAtTime(0.01, time + 0.05);
  
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(context.destination);
  
  noise.start(time);
  noise.stop(time + 0.05);
}

/**
 * Creates a lo-fi chord sound using 3 sine wave oscillators.
 * Plays a Dm7 jazz chord: D4 (293.66Hz), F4 (349.23Hz), C5 (523.25Hz).
 * Each oscillator has slight random detuning for that warm, lo-fi feel.
 * Uses a slow attack and release for a lush, pad-like quality.
 * 
 * @param {AudioContext} context - The Web Audio context
 * @param {number} time - Time at which to schedule the sound
 */
export function createChord(context, time) {
  // Dm7 chord frequencies: D4, F4, C5
  const frequencies = [293.66, 349.23, 523.25];
  
  frequencies.forEach(freq => {
    const osc = context.createOscillator();
    const gain = context.createGain();
    
    osc.frequency.value = freq;
    // Random detune between -5 and +5 cents for lo-fi warmth
    osc.detune.value = Math.random() * 10 - 5;
    osc.type = 'sine';
    
    // ADSR-like envelope: slow attack, hold, then release
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.15, time + 0.05);
    gain.gain.linearRampToValueAtTime(0.1, time + 0.1);
    gain.gain.setValueAtTime(0.1, time + 0.4);
    gain.gain.linearRampToValueAtTime(0, time + 0.6);
    
    osc.connect(gain);
    gain.connect(context.destination);
    
    osc.start(time);
    osc.stop(time + 0.6);
  });
}

/**
 * Creates a bitcrusher effect node for adding lo-fi degradation.
 * Reduces bit depth and sample rate to create that vintage digital sound.
 * Note: ScriptProcessor is deprecated but still widely supported;
 * AudioWorklet would be the modern alternative.
 * 
 * @param {AudioContext} context - The Web Audio context
 * @returns {ScriptProcessorNode} Bitcrusher effect node
 */
export function createLoFiEffect(context) {
  const bitcrusher = context.createScriptProcessor(4096, 1, 1);
  const bits = 8;
  const normFreq = 0.5;
  
  let lastSample = 0;
  let step = 0;
  
  bitcrusher.onaudioprocess = (e) => {
    const input = e.inputBuffer.getChannelData(0);
    const output = e.outputBuffer.getChannelData(0);
    
    for (let i = 0; i < input.length; i++) {
      step++;
      // Downsample by skipping samples
      if (step % Math.floor(1 / normFreq) === 0) {
        // Quantize to reduce bit depth
        lastSample = Math.floor(input[i] * Math.pow(2, bits)) / Math.pow(2, bits);
      }
      output[i] = lastSample;
    }
  };
  
  return bitcrusher;
}
