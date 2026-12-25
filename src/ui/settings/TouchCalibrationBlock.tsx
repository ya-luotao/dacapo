import { useEffect, useId, useState } from 'react';
import {
  calibratePedal,
  calibrateVelocity,
  pedalStepPhase,
  TOUCH_CALIBRATION_STROKES,
  type PedalCalibration,
  type TouchCalibration,
  type VelocityCalibration,
  type VelocityCalibrationResult,
} from '../../core/touchCalibration.ts';
import { useI18n } from '../../i18n/index.ts';
import { useInput, useMidiStatus } from '../input/context.ts';
import {
  activeTouchCalibration,
  primaryMidiDevice,
  removeTouchCalibration,
  useTouchStore,
  writeTouchCalibration,
} from '../touchCalibration.ts';

type VelocityStage = 'soft' | 'medium' | 'loud';

type WizardState =
  | { kind: 'idle' }
  | {
      kind: 'velocity';
      /** Originating MIDI device name, bound on the first note-on so multi-port setups never mix. */
      device: string | null;
      stage: VelocityStage;
      soft: number[];
      medium: number[];
      loud: number[];
      lastVelocity: number | null;
    }
  | {
      kind: 'pedal';
      device: string;
      velocity: VelocityCalibration;
      initial: number | null;
      samples: number[];
      phase: 'waiting' | 'pressed' | 'released';
    }
  | { kind: 'saved'; calibration: TouchCalibration }
  | { kind: 'failed'; result: Extract<VelocityCalibrationResult, { ok: false }> };

/** Brief settle after a continuous pedal returns to rest so the final resting value (0 or 127) is captured. */
const PEDAL_SETTLE_MS = 220;

/**
 * 15-second per-device touch velocity & sustain pedal calibration in Settings → Sound:
 * 5 soft (p), 5 medium (mf), 5 loud (f) strokes + press and release the sustain pedal once
 * (or skip the pedal). Supports normal and inverted-polarity pedals and stores anchors per device.
 */
export function TouchCalibrationBlock() {
  const { t, locale } = useI18n();
  const id = useId();
  const { midi, onMidiEvent, lastMidiSustain } = useInput();
  const midiStatus = useMidiStatus();
  const store = useTouchStore();
  const connected = midiStatus.state === 'connected';
  const device = primaryMidiDevice(midiStatus);
  const current = activeTouchCalibration(midiStatus, store);
  const lastSaved = !connected && store.last !== null ? (store.devices[store.last] ?? null) : null;

  const [state, setState] = useState<WizardState>({ kind: 'idle' });
  const active = state.kind === 'velocity' || state.kind === 'pedal';

  function finishCalibration(
    targetDevice: string,
    velocity: VelocityCalibration,
    pedal: PedalCalibration | null,
  ) {
    const calibration: TouchCalibration = {
      velocity,
      pedal,
      device: targetDevice.trim(),
      at: Date.now(),
    };
    writeTouchCalibration(calibration);
    setState({ kind: 'saved', calibration });
  }

  useEffect(() => {
    if (!active) return;
    return onMidiEvent((event, eventDevice) => {
      const source = eventDevice.trim();
      if (event.type === 'on') {
        setState((now) => {
          if (now.kind !== 'velocity') return now;
          if (now.device !== null && now.device !== source) return now;
          const target = now.device ?? source;
          const nextList = [...now[now.stage], event.velocity];
          if (nextList.length < TOUCH_CALIBRATION_STROKES) {
            return { ...now, device: target, [now.stage]: nextList, lastVelocity: event.velocity };
          }
          if (now.stage === 'soft') {
            return {
              ...now,
              device: target,
              stage: 'medium',
              soft: nextList,
              lastVelocity: event.velocity,
            };
          }
          if (now.stage === 'medium') {
            return {
              ...now,
              device: target,
              stage: 'loud',
              medium: nextList,
              lastVelocity: event.velocity,
            };
          }
          const result = calibrateVelocity(now.soft, now.medium, nextList);
          if (!result.ok) return { kind: 'failed', result };
          return {
            kind: 'pedal',
            device: target,
            velocity: result.velocity,
            initial: lastMidiSustain(target),
            samples: [],
            phase: 'waiting',
          };
        });
      } else if (event.type === 'pedal' && event.controller === 64) {
        setState((now) => {
          if (now.kind !== 'pedal' || now.device !== source) return now;
          const samples = [...now.samples, event.value];
          const phase = pedalStepPhase(samples, now.initial);
          return { ...now, samples, phase };
        });
      }
    });
  }, [active, onMidiEvent, lastMidiSustain]);

  // If the bound keyboard disconnects mid-calibration, cancel cleanly rather than saving stale data.
  useEffect(() => {
    if (!active) return;
    return midi.subscribeStatus(() => {
      const next = midi.getStatus();
      setState((now) => {
        if ((now.kind !== 'velocity' && now.kind !== 'pedal') || now.device === null) return now;
        if (next.state === 'connected' && next.names.some((n) => n.trim() === now.device))
          return now;
        return { kind: 'idle' };
      });
    });
  }, [active, midi]);

  // Once the sustain pedal returns to rest, wait briefly for any trailing continuous CC values,
  // then finalize polarity & threshold automatically.
  const settledPedal = state.kind === 'pedal' && state.phase === 'released' ? state : null;
  useEffect(() => {
    if (!settledPedal) return;
    const timer = setTimeout(() => {
      const result = calibratePedal(settledPedal.samples, settledPedal.initial);
      finishCalibration(
        settledPedal.device,
        settledPedal.velocity,
        result.ok ? result.pedal : null,
      );
    }, PEDAL_SETTLE_MS);
    return () => clearTimeout(timer);
  }, [settledPedal]);

  function start() {
    setState({
      kind: 'velocity',
      device: null,
      stage: 'soft',
      soft: [],
      medium: [],
      loud: [],
      lastVelocity: null,
    });
  }

  function skipPedal() {
    if (state.kind !== 'pedal') return;
    finishCalibration(state.device, state.velocity, null);
  }

  function forget() {
    const key = current?.device ?? lastSaved?.device;
    if (key === undefined) return;
    removeTouchCalibration(key);
    setState({ kind: 'idle' });
  }

  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });
  const deviceLabel = (name: string) => name || t('midi.unnamedDevice');
  const pedalSummary = (pedal: PedalCalibration | null) =>
    pedal === null
      ? t('touchCalibration.pedal.skipped')
      : pedal.inverted
        ? t('touchCalibration.pedal.inverted')
        : t('touchCalibration.pedal.normal');

  return (
    <div
      id="touch-calibration"
      className="calibration touch-calibration"
      role="group"
      aria-labelledby={`${id}-title`}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !active) return;
        e.preventDefault();
        setState({ kind: 'idle' });
      }}
    >
      <p id={`${id}-title`} className="eyebrow calibration-title">
        {t('touchCalibration.title')}
      </p>
      <p className="help">{t('touchCalibration.help')}</p>

      <div className="calibration-row" aria-live="polite">
        {state.kind === 'velocity' ? (
          <>
            <p className="calibration-progress">
              {t(`touchCalibration.step.${state.stage}`, {
                n: state[state.stage].length,
                total: TOUCH_CALIBRATION_STROKES,
              })}
              {state.lastVelocity !== null && (
                <span className="muted">
                  {' '}
                  · {t('touchCalibration.lastVelocity', { v: state.lastVelocity })}
                </span>
              )}
            </p>
            <button
              type="button"
              className="button is-compact"
              onClick={() => setState({ kind: 'idle' })}
            >
              {t('calibration.cancel')}
            </button>
            {!connected && <p className="help">{t('touchCalibration.connectMidi')}</p>}
          </>
        ) : state.kind === 'pedal' ? (
          <>
            <p className="calibration-progress">
              {t(
                state.phase === 'waiting'
                  ? 'touchCalibration.step.pedal'
                  : 'touchCalibration.step.pedalRelease',
              )}
            </p>
            <button type="button" className="button is-compact" onClick={skipPedal}>
              {t('touchCalibration.skipPedal')}
            </button>
            <button
              type="button"
              className="button is-compact"
              onClick={() => setState({ kind: 'idle' })}
            >
              {t('calibration.cancel')}
            </button>
          </>
        ) : (
          <>
            <button type="button" className="button is-compact" onClick={start}>
              {current || state.kind === 'saved'
                ? t('touchCalibration.again')
                : t('touchCalibration.start')}
            </button>
            {(current || lastSaved) && (
              <button type="button" className="button is-compact" onClick={forget}>
                {t('calibration.reset')}
              </button>
            )}
            <p className="calibration-status">
              {state.kind === 'saved'
                ? t('touchCalibration.saved', {
                    p: state.calibration.velocity.p,
                    mf: state.calibration.velocity.mf,
                    f: state.calibration.velocity.f,
                    pedal: pedalSummary(state.calibration.pedal),
                  })
                : state.kind === 'failed'
                  ? state.result.reason === 'flat'
                    ? t('touchCalibration.failed.flat')
                    : t('touchCalibration.failed.order')
                  : current
                    ? t('touchCalibration.current', {
                        device: deviceLabel(current.device),
                        p: current.velocity.p,
                        mf: current.velocity.mf,
                        f: current.velocity.f,
                        pedal: pedalSummary(current.pedal),
                        date: date.format(current.at),
                      })
                    : connected && device !== null
                      ? t('touchCalibration.noneDevice', { device: deviceLabel(device) })
                      : lastSaved
                        ? t('touchCalibration.offlineSaved', {
                            device: deviceLabel(lastSaved.device),
                            date: date.format(lastSaved.at),
                          })
                        : t('touchCalibration.none')}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
