# Architecture Documentation

## Overview

The Lo-Fi Hip Hop Step Sequencer is built with a clear separation of concerns between audio processing, state management, and UI rendering. This document describes the system architecture, audio engine design, component hierarchy, and data flow patterns.

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Application Layer                       │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                    React Components                   │    │
│  │  App → Window95Container → Controls + Sequencer     │    │
│  │                              → TrackRow → StepButton │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     State Management                          │
│  ┌────────────────┐  ┌────────────────┐  ┌──────────────┐   │
│  │   React State  │  │  localStorage   │  │   Refs for   │   │
│  │   (useState)   │  │  (persistence)  │  │  async sync  │   │
│  └────────────────┘  └────────────────┘  └──────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Audio Engine Layer                         │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                   Scheduler                         │    │
│  │  - Lookahead timing (25ms intervals)               │    │
│  │  - Step scheduling (AudioContext time)             │    │
│  │  - UI synchronization (requestAnimationFrame)     │    │
│  └─────────────────────────────────────────────────────┘    │
│                              │                                │
│                              ▼                                │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                  AudioEngine                        │    │
│  │  - AudioContext management                         │    │
│  │  - Master effects chain                            │    │
│  │  - Browser autoplay policy handling                │    │
│  └─────────────────────────────────────────────────────┘    │
│                              │                                │
│                              ▼                                │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                 SoundGenerator                      │    │
│  │  - Kick synthesis (oscillator + envelope)         │    │
│  │  - Snare synthesis (noise + tonal)                │    │
│  │  - Hi-Hat synthesis (filtered noise)               │    │
│  │  - Chord synthesis (3-oscillator Dm7)             │    │
│  │  - Bitcrusher effect                               │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

## Audio Engine Architecture

### The Lookahead Scheduling Pattern

The most critical aspect of a step sequencer is timing precision. We use the "lookahead" pattern described by Chris Wilson at Google, which separates scheduling (when to play) from timing (when to actually sound):

1. **setTimeout Loop (25ms)**: Wakes up periodically to check if notes need scheduling
2. **AudioContext Time**: The authoritative source for precise audio timing
3. **scheduleAheadTime (0.1s)**: How far ahead to schedule audio events

```
Scheduler Loop (every 25ms):
┌─────────────────────────────────────┐
│  Is nextNoteTime < currentTime +   │
│  scheduleAheadTime (0.1s)?          │
├─────────────────────────────────────┘
         │ Yes
         ▼
┌─────────────────────────────────────┐
│  While condition is true:          │
│  1. Schedule sounds at nextNoteTime │
│  2. Call onStepChange UI callback   │
│  3. Advance to next 16th note       │
└─────────────────────────────────────┘
```

### Why This Approach?

- **setTimeout is imprecise**: Can drift by tens of milliseconds due to JS event loop
- **AudioContext.currentTime is precise**: Uses hardware audio clock
- **Web Audio API schedules ahead**: Can queue sounds milliseconds in advance
- **Result**: Rock-solid timing even when UI is overloaded

### Audio Chain Design

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Sound      │────▶│  Bitcrusher │────▶│  Compressor │────▶│  Master     │
│  Generators │     │  (Script    │     │  -20dB,     │     │  Gain       │
│  (4 types)  │     │   Processor)│     │  4:1 ratio) │     │  -6dB       │
└─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘
                                                                     │
                                                                     ▼
                                                            ┌─────────────┐
                                                            │  Speakers    │
                                                            │  (Destination│
                                                            └─────────────┘
```

#### Component Details:

| Component | Purpose | Settings |
|-----------|---------|----------|
| **Sound Generators** | Create raw audio (drums, chords) | N/A |
| **Bitcrusher** | Add lo-fi degradation | 8-bit, 0.5x sample rate |
| **Compressor** | Glue sounds together, prevent clipping | -20dB threshold, 4:1 ratio |
| **Master Gain** | Volume control, prevent clipping | 0.5 (-6dB) |

## Component Tree

```
App
├── Window95Container
│   ├── TitleBar
│   ├── Controls
│   │   ├── Play/Stop Button
│   │   ├── Tempo Slider
│   │   ├── Preset Selector
│   │   └── Clear Button
│   ├── Sequencer (Grid)
│   │   ├── Beat Indicators (16)
│   │   ├── TrackRow (KICK)
│   │   │   └── StepButton × 16
│   │   ├── TrackRow (SNARE)
│   │   │   └── StepButton × 16
│   │   ├── TrackRow (HI-HAT)
│   │   │   └── StepButton × 16
│   │   └── TrackRow (CHORD)
│   │       └── StepButton × 16
│   └── Keyboard Help
```

### Component Responsibilities

| Component | Responsibility |
|-----------|----------------|
| **App** | Main state container, audio initialization, keyboard shortcuts |
| **Window95Container** | Windows 95 styling wrapper, title bar, content area |
| **TitleBar** | Window controls (minimize, maximize, close) |
| **Controls** | Playback, tempo, presets, clear |
| **Sequencer** | Grid layout, beat markers, keyboard navigation |
| **TrackRow** | Track label, mute button, step buttons container |
| **StepButton** | Individual step (clickable, visual state) |

## Data Flow

### State Shape

```javascript
{
  pattern: {
    kick: [0, 1, 0, 0, ...],  // 16 values (0=off, 1=on)
    snare: [0, 0, 0, 1, ...],
    hihat: [1, 0, 1, 0, ...],
    chord: [0, 0, 1, 0, ...]
  },
  isPlaying: false,
  tempo: 85,
  currentStep: -1,
  currentPreset: 'lo-fi',
  mutedTracks: { 0: false, 1: false, 2: false, 3: false }
}
```

### Data Flow Direction

1. **User Actions → State Updates**
   ```
   Click StepButton → onToggle → App.toggleStep → setPattern → Scheduler gets new pattern
   ```

2. **Playback → Scheduler → UI Updates**
   ```
   Scheduler.schedulerLoop → scheduleNote → onStepChange → setCurrentStep → Re-render
   ```

3. **Persistence**
   ```
   pattern change → localStorage.setItem → Reload → localStorage.getItem → setPattern
   ```

## Sound Design Details

### Kick Drum Synthesis

The kick uses a sine wave oscillator with a rapid pitch drop (150Hz → 50Hz) and exponential amplitude decay:

```javascript
osc.frequency.setValueAtTime(150, time);
osc.frequency.exponentialRampToValueAtTime(50, time + 0.5);

oscGain.gain.setValueAtTime(1, time);
oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.5);
```

### Snare Drum Synthesis

The snare combines two components:
1. **Noise**: White noise through a 1000Hz high-pass filter
2. **Tone**: 180Hz sine wave for body

```javascript
// Noise component
noise.connect(noiseFilter);  // HPF at 1000Hz
noiseFilter.connect(noiseGain);

// Tonal component
osc.frequency.value = 180;
```

### Hi-Hat Synthesis

Very short (50ms) high-pass filtered noise at 7000Hz:

```javascript
filter.frequency.value = 7000;
gain.gain.exponentialRampToValueAtTime(0.01, time + 0.05);
```

### Chord Synthesis

Three oscillators playing a Dm7 chord (D4, F4, C5) with:
- Random detuning (±5 cents) for lo-fi warmth
- Slow attack, medium decay envelope

```javascript
const frequencies = [293.66, 349.23, 523.25]; // D4, F4, C5
osc.detune.value = Math.random() * 10 - 5;  // Lo-fi detune
```

## Performance Optimizations

### Rendering

| Optimization | Implementation |
|--------------|----------------|
| **Memoization** | `React.memo(StepButton)` prevents unnecessary re-renders |
| **requestAnimationFrame** | UI updates synced to display refresh rate |
| **Stable references** | Callbacks wrapped in `useCallback` |
| **Batched updates** | React 18 automatic batching |

### Audio

| Optimization | Implementation |
|--------------|----------------|
| **Lookahead scheduling** | 25ms intervals with 0.1s lookahead |
| **AudioContext time** | Hardware clock for precise timing |
| **Efficient synthesis** | Simple oscillators, minimal nodes |
| **Lazy init** | AudioContext created on user interaction |

### Memory

| Optimization | Implementation |
|--------------|----------------|
| **Pattern refs** | `useRef` for async access to latest pattern |
| **Cleanup** | `scheduler.stop()` and `audioEngine.dispose()` |
| **Event cleanup** | `removeEventListener` in useEffect cleanup |

## Browser Compatibility

### Web Audio API Support

| Browser | Version | Status |
|---------|---------|--------|
| Chrome | 90+ | Full support |
| Firefox | 88+ | Full support |
| Safari | 14+ | Full support |
| Edge | 90+ | Full support |

### AudioContext Initialization

Browsers require user interaction before creating AudioContext:

```javascript
// Must be called on click/keypress
async function initAudio() {
  audioContext = new AudioContext();
  await audioContext.resume();
}
```

The App component handles this in the play button click handler.

## Testing Strategy

### Test Categories

| Category | Coverage | Tools |
|----------|----------|-------|
| **Audio Logic** | Engine initialization, timing calculations | Vitest |
| **State Management** | Pattern mutations, presets | Vitest |
| **UI Components** | Rendering, interactions | React Testing Library |
| **Integration** | Full user flows | Manual testing |

### Key Test Cases

```javascript
// Audio timing
expect(scheduler.calculateNoteLength(85)).toBeCloseTo(0.17647, 4);
expect(scheduler.calculateNoteLength(120)).toBe(0.125);

// Pattern immutability
const newPattern = toggleStep(pattern, 0, 4);
expect(pattern.kick[4]).toBe(0);  // Original unchanged
expect(newPattern.kick[4]).toBe(1);

// Rendering
expect(screen.getAllByRole('button')).toHaveLength(64);
```

## Future Improvements

### Potential Enhancements

1. **Additional Tracks**: Bass, perc, samples
2. **Swing/Shuffle**: Adjustable groove timing
3. **Pattern Save/Load**: More than just presets
4. **MIDI Support**: External controller input
5. **Audio Recording**: Export to WAV/OGG
6. **Mobile Support**: Touch-optimized controls
7. **Audio Worklet**: Modern replacement for ScriptProcessor

### Known Limitations

| Limitation | Reason | Workaround |
|------------|--------|------------|
| ScriptProcessor deprecated | CPU intensive | Use AudioWorklet in future |
| No pattern export | Simple MVP scope | Manual pattern recreation |
| No MIDI | Platform complexity | External tools for now |
