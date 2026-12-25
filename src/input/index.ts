import { pedalDepth } from '../core/touchCalibration.ts';
import { audioContext, unlockOnGesture } from '../output/audio.ts';
import { createEchoGuard } from '../output/echo.ts';
import { createKeyMonitor, type KeyMonitor } from '../output/monitor.ts';
import { createMidiOutput, isBuiltin, type MidiOutput } from '../output/output.ts';
import { createPiano, readPianoVolume, type Piano } from '../output/piano.ts';
import { createSampleBank, type SampleBank } from '../output/pianoSamples.ts';
import { pedalCalibrationForDevice, subscribeTouchStore } from '../ui/touchCalibration.ts';
import { createInputHub, type InputHub } from './hub.ts';
import { createKeyboardInput, type KeyboardInput } from './keyboard.ts';
import { createPointerInput, type PointerInput } from './pointer.ts';
import type { InputEvent, NoteInput } from './types.ts';
import {
  browserMidiAccess,
  createWebMidiInput,
  shareMidiAccess,
  type WebMidiInput,
} from './webmidi.ts';

export type { HubEvent, HubState, InputHub } from './hub.ts';
export type { KeyboardInput } from './keyboard.ts';
export type { PointerInput } from './pointer.ts';
export type { InputEvent, NoteEvent, NoteInput, PedalController, PedalEvent } from './types.ts';
export type { MidiStatus, WebMidiInput } from './webmidi.ts';

/** Which physical source produced a note-on (`midi` with trimmed device name, or computer/screen keys). */
export type NoteSource = { kind: 'midi'; device: string } | { kind: 'other' };

export interface InputSystem {
  hub: InputHub;
  midi: WebMidiInput;
  keyboard: KeyboardInput;
  pointer: PointerInput;
  /** The instrument's MIDI output, sharing the input's access (one permission prompt). */
  output: MidiOutput;
  /** The built-in piano and its samples. */
  piano: Piano;
  samples: SampleBank;
  /** The player's keys on the built-in piano. */
  monitor: KeyMonitor;
  /**
   * The MIDI keyboard's key-downs alone, as they come (a MIDI number, not yet merged with the
   * other sources): for what asks about the instrument itself, as Settings does for its lowest
   * and highest key. The computer keys and the on-screen piano reach every note and never come
   * here. Returns a function that stops listening.
   */
  onMidiKey: (listener: (midi: number) => void) => () => void;
  /**
   * Raw MIDI input events alone (notes with velocity, raw CC 64 pedal values) alongside their
   * originating trimmed device name, unmerged with the computer keyboard or on-screen keys:
   * used by touch & pedal calibration in Settings.
   */
  onMidiEvent: (listener: (event: InputEvent, device: string) => void) => () => void;
  /**
   * Last raw CC 64 value received from a connected MIDI keyboard (scoped to `device` when given),
   * or null if none yet.
   */
  lastMidiSustain: (device?: string) => number | null;
  /** Current highest normalized sustain depth (0–127, 64+ = down) across connected MIDI ports. */
  sustainDepth: () => number;
  /** Source of the most recent note-on, or null before any key has been played. */
  getLastNoteSource: () => NoteSource | null;
  /** Subscribes to every note-on's originating source (for per-run touch calibration attribution). */
  onNoteSource: (listener: (source: NoteSource) => void) => () => void;
  /** Starts every source. Returns a function that stops them all; start again afterwards is fine. */
  start: () => () => void;
}

/** Creating the system has no side effects; nothing listens until `start()`. */
export function createInputSystem(): InputSystem {
  const browser = browserMidiAccess();
  const access = browser && shareMidiAccess(browser);
  const guard = createEchoGuard();
  const hub = createInputHub();
  const midi = createWebMidiInput(access, guard.isEcho, (name, value) =>
    pedalDepth(value, pedalCalibrationForDevice(name)),
  );
  const samples = createSampleBank({ base: import.meta.env.BASE_URL });
  const piano = createPiano({
    bank: samples,
    context: audioContext,
    volume: readPianoVolume() / 100,
  });
  const output = createMidiOutput({
    requestAccess: access,
    guard,
    builtin: { port: piano.port, prepare: samples.load },
  });
  const monitor = createKeyMonitor({ piano: piano.keys, prepare: samples.load });
  const keyboard = createKeyboardInput();
  const pointer = createPointerInput();
  const midiKeys = new Set<(midi: number) => void>();
  const noteSources = new Set<(source: NoteSource) => void>();
  let lastRawSustain: number | null = null;
  let lastNoteSource: NoteSource | null = null;
  const recordNoteSource = (source: NoteSource) => {
    lastNoteSource = source;
    for (const listener of [...noteSources]) listener(source);
  };
  const midiHeard: NoteInput = {
    id: midi.id,
    start: (emit) => {
      const stopRaw = midi.subscribeRaw((event) => {
        if (event.type === 'pedal' && event.controller === 64) lastRawSustain = event.value;
      });
      const stopMidi = midi.start((event, port) => {
        if (event.type === 'on') {
          recordNoteSource({ kind: 'midi', device: port ? (midi.deviceName(port) ?? '') : '' });
        }
        emit(event, port);
        if (event.type === 'on') for (const listener of [...midiKeys]) listener(event.midi);
      });
      return () => {
        stopRaw();
        stopMidi();
      };
    },
  };
  const observeOther = (input: NoteInput): NoteInput => ({
    id: input.id,
    start: (emit) =>
      input.start((event, port) => {
        if (event.type === 'on') recordNoteSource({ kind: 'other' });
        emit(event, port);
      }),
  });
  // Tapped once: each start adds the same sources again.
  const sources = [
    monitor.tap(midiHeard, 'midi'),
    monitor.tap(observeOther(keyboard), 'keys'),
    monitor.tap(observeOther(pointer), 'keys'),
  ];
  return {
    hub,
    midi,
    keyboard,
    pointer,
    output,
    piano,
    samples,
    monitor,
    onMidiKey(listener) {
      midiKeys.add(listener);
      return () => void midiKeys.delete(listener);
    },
    onMidiEvent: (listener) => midi.subscribeRaw(listener),
    lastMidiSustain: (device) =>
      device !== undefined ? midi.lastSustainFor(device) : lastRawSustain,
    sustainDepth: () => midi.sustainDepth(),
    getLastNoteSource: () => lastNoteSource,
    onNoteSource(listener) {
      noteSources.add(listener);
      return () => void noteSources.delete(listener);
    },
    start() {
      const stops = sources.map((source) => hub.add(source));
      const stopOutput = output.start();
      const stopMonitor = monitor.start();
      const stopTouch = subscribeTouchStore(() => midi.refreshSustain());
      // Hidden, the player's keys stop sounding too (the output silences the rest).
      const offHidden = output.onInterrupt((reason) => {
        if (reason === 'hidden') piano.keys.silence();
      });
      const stopUnlock =
        typeof window === 'undefined'
          ? () => undefined
          : unlockOnGesture(
              window,
              () => samples.getStatus() !== 'idle' || isBuiltin(output.getState().selected),
            );
      // Access granted later (the input's "Try again") reaches the output too.
      const unsubscribe = midi.subscribeStatus(() => {
        const { state } = midi.getStatus();
        if (state === 'connected' || state === 'no-device') output.retry();
      });
      return () => {
        unsubscribe();
        stopTouch();
        stopUnlock();
        offHidden();
        stopMonitor();
        stopOutput();
        for (const stop of stops.reverse()) stop();
      };
    },
  };
}
