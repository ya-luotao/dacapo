import { useSyncExternalStore } from 'react';
import {
  parseTouchCalibration,
  type PedalCalibration,
  type TouchCalibration,
} from '../core/touchCalibration.ts';
import type { MidiStatus } from '../input/webmidi.ts';
import { readPref, writePref } from '../lib/localPrefs.ts';
import { useMidiStatus } from './input/context.ts';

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

/** React hook: the active calibration for the currently connected MIDI keyboard (or null). */
export function useActiveTouchCalibration(): TouchCalibration | null {
  const status = useMidiStatus();
  const store = useTouchStore();
  return activeTouchCalibration(status, store);
}

/** React hook: active calibration if connected, or last calibrated device when reviewing offline. */
export function useFallbackTouchCalibration(): TouchCalibration | null {
  const status = useMidiStatus();
  const store = useTouchStore();
  return fallbackTouchCalibration(status, store);
}
