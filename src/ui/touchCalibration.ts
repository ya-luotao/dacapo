import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  parseTouchCalibration,
  type PedalCalibration,
  type TouchCalibration,
} from '../core/touchCalibration.ts';
import type { NoteSource } from '../input/index.ts';
import type { MidiStatus } from '../input/webmidi.ts';
import { readPref, writePref } from '../lib/localPrefs.ts';
import { useInput, useMidiStatus } from './input/context.ts';

// Per-device touch velocity & sustain pedal calibration kept in this browser (never synced or
// exported: velocity curves and pedal polarity belong to the physical instrument in front of this
// computer). Safe alongside all older localStorage and IndexedDB data.

export const TOUCH_CALIBRATION_PREF = 'dacapo.touch';

export interface StoredTouchCalibrations {
  version: 1;
  /** Keyed by trimmed MIDI device name ('' for an unnamed MIDI device). */
  devices: Record<string, TouchCalibration>;
  /** Most recently calibrated device key, or null. */
  last: string | null;
}

const EMPTY_STORE: StoredTouchCalibrations = { version: 1, devices: {}, last: null };

let cached: StoredTouchCalibrations | null = null;
const listeners = new Set<() => void>();

export function parseTouchStore(text: string | null): StoredTouchCalibrations {
  if (!text) return EMPTY_STORE;
  try {
    const raw: unknown = JSON.parse(text);
    if (typeof raw !== 'object' || raw === null) return EMPTY_STORE;
    const obj = raw as Record<string, unknown>;
    if (typeof obj.devices !== 'object' || obj.devices === null) return EMPTY_STORE;
    const devices: Record<string, TouchCalibration> = {};
    for (const [key, entry] of Object.entries(obj.devices as Record<string, unknown>)) {
      const parsed = parseTouchCalibration(entry);
      if (parsed) devices[key.trim()] = { ...parsed, device: key.trim() };
    }
    const keys = Object.keys(devices);
    if (keys.length === 0) return EMPTY_STORE;
    const last =
      typeof obj.last === 'string' && Object.prototype.hasOwnProperty.call(devices, obj.last.trim())
        ? obj.last.trim()
        : keys.reduce((best, k) => (devices[k]!.at > devices[best]!.at ? k : best), keys[0]!);
    return { version: 1, devices, last };
  } catch {
    return EMPTY_STORE;
  }
}

export function readTouchStore(): StoredTouchCalibrations {
  if (cached) return cached;
  cached = parseTouchStore(readPref(TOUCH_CALIBRATION_PREF));
  return cached;
}

function commit(next: StoredTouchCalibrations): void {
  const isEmpty = Object.keys(next.devices).length === 0;
  cached = isEmpty ? EMPTY_STORE : next;
  writePref(TOUCH_CALIBRATION_PREF, isEmpty ? null : JSON.stringify(cached));
  for (const listener of [...listeners]) listener();
}

export function writeTouchCalibration(calibration: TouchCalibration): void {
  const key = calibration.device.trim();
  const prev = readTouchStore();
  commit({
    version: 1,
    devices: { ...prev.devices, [key]: { ...calibration, device: key } },
    last: key,
  });
}

export function removeTouchCalibration(device: string): void {
  const key = device.trim();
  const prev = readTouchStore();
  if (!Object.prototype.hasOwnProperty.call(prev.devices, key)) return;
  const devices = { ...prev.devices };
  delete devices[key];
  const remaining = Object.keys(devices);
  const last =
    remaining.length === 0
      ? null
      : prev.last && Object.prototype.hasOwnProperty.call(devices, prev.last)
        ? prev.last
        : remaining.reduce(
            (best, k) => (devices[k]!.at > devices[best]!.at ? k : best),
            remaining[0]!,
          );
  commit({ version: 1, devices, last });
}

export function subscribeTouchStore(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => void listeners.delete(onChange);
}

/** For tests: drop the in-memory cache so the next read loads from localStorage. */
export function forgetTouchStore(): void {
  cached = null;
}

export function useTouchStore(): StoredTouchCalibrations {
  return useSyncExternalStore(subscribeTouchStore, readTouchStore);
}

/** Primary connected MIDI device key, or null when no MIDI device is connected. */
export function primaryMidiDevice(status: MidiStatus): string | null {
  if (status.state !== 'connected' || status.names.length === 0) return null;
  return (status.names.find((n) => n.trim().length > 0) ?? status.names[0]!).trim();
}

/**
 * The active calibration for the currently connected MIDI instrument(s).
 * Returns null when no MIDI device is connected or when the connected device has not been
 * calibrated yet (preserving the "never guess on uncalibrated devices" boundary).
 */
export function activeTouchCalibration(
  status: MidiStatus,
  store: StoredTouchCalibrations = readTouchStore(),
): TouchCalibration | null {
  if (status.state !== 'connected') return null;
  const connected = status.names.map((n) => n.trim());
  if (
    store.last !== null &&
    connected.includes(store.last) &&
    Object.prototype.hasOwnProperty.call(store.devices, store.last)
  ) {
    return store.devices[store.last]!;
  }
  for (const key of connected) {
    if (Object.prototype.hasOwnProperty.call(store.devices, key)) return store.devices[key]!;
  }
  return null;
}

/**
 * For reviewing past runs when the instrument may be unplugged: prefers the connected device's
 * calibration, falling back to the most recently calibrated device when offline.
 */
export function fallbackTouchCalibration(
  status: MidiStatus,
  store: StoredTouchCalibrations = readTouchStore(),
): TouchCalibration | null {
  if (status.state === 'connected') return activeTouchCalibration(status, store);
  return store.last !== null ? (store.devices[store.last] ?? null) : null;
}

/** Looks up the calibrated pedal profile for one MIDI device name (for live Web MIDI input). */
export function pedalCalibrationForDevice(
  deviceName: string,
  store: StoredTouchCalibrations = readTouchStore(),
): PedalCalibration | null {
  const key = deviceName.trim();
  return Object.prototype.hasOwnProperty.call(store.devices, key)
    ? (store.devices[key]!.pedal ?? null)
    : null;
}

/** Which physical input source(s) played a run (`uncalibrated` when non-MIDI or mixed keyboards). */
export type RunSourceState =
  { kind: 'none' } | { kind: 'midi'; device: string } | { kind: 'uncalibrated' };

/** Merges a note-on source into a run's accumulated device attribution. */
export function mergeRunSource(prev: RunSourceState, incoming: NoteSource): RunSourceState {
  if (prev.kind === 'uncalibrated' || incoming.kind === 'other') return { kind: 'uncalibrated' };
  const device = incoming.device.trim();
  if (prev.kind === 'none') return { kind: 'midi', device };
  return prev.device === device ? prev : { kind: 'uncalibrated' };
}

/**
 * Resolves touch calibration strictly for the MIDI device that actually played a run.
 * - If the run had notes from a specific MIDI keyboard, uses ONLY that keyboard's calibration
 *   (returning null if that keyboard is uncalibrated, even when another calibrated keyboard is
 *   plugged in).
 * - If the run used computer/on-screen keys or mixed multiple keyboards, returns null.
 * - If no note source was observed (e.g. synthetic hub events in tests), applies calibration only
 *   when a single connected MIDI device is unambiguous.
 */
export function touchCalibrationForRun(
  source: RunSourceState,
  status: MidiStatus,
  store: StoredTouchCalibrations = readTouchStore(),
): TouchCalibration | null {
  if (source.kind === 'uncalibrated') return null;
  if (source.kind === 'midi') {
    if (status.state !== 'connected' || !status.names.some((n) => n.trim() === source.device))
      return null;
    return Object.prototype.hasOwnProperty.call(store.devices, source.device)
      ? store.devices[source.device]!
      : null;
  }
  if (status.state !== 'connected' || status.names.length !== 1) return null;
  const only = status.names[0]!.trim();
  return Object.prototype.hasOwnProperty.call(store.devices, only) ? store.devices[only]! : null;
}

/**
 * React hook: tracks which MIDI keyboard played the active run identified by `runKey` while
 * `recording` is true, freezing attribution once the run finishes so later input on another
 * keyboard cannot alter the summary's calibration.
 */
export function useRunTouchCalibration(
  runKey: string | null,
  recording: boolean,
): TouchCalibration | null {
  const { onNoteSource } = useInput();
  const status = useMidiStatus();
  const store = useTouchStore();
  const [attribution, setAttribution] = useState<{
    key: string | null;
    source: RunSourceState;
  }>({ key: runKey, source: { kind: 'none' } });

  useEffect(() => {
    if (!recording || runKey === null || !onNoteSource) return;
    return onNoteSource((incoming) => {
      setAttribution((prev) => {
        const base = prev.key === runKey ? prev.source : { kind: 'none' as const };
        const next = mergeRunSource(base, incoming);
        return prev.key === runKey && prev.source === next ? prev : { key: runKey, source: next };
      });
    });
  }, [recording, runKey, onNoteSource]);

  const source = attribution.key === runKey ? attribution.source : { kind: 'none' as const };
  return touchCalibrationForRun(source, status, store);
}
