import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type ExtendedAudioState = AudioContextState | 'interrupted';

interface MockAudioContextInstance {
  state: ExtendedAudioState;
  resume: ReturnType<typeof vi.fn<() => Promise<void>>>;
}

describe('audioContext', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns null when Web Audio is unavailable', async () => {
    vi.stubGlobal('AudioContext', undefined);
    const { audioContext } = await import('./audio.ts');
    expect(audioContext()).toBeNull();
  });

  it('returns null when constructing AudioContext throws', async () => {
    class FailingAudioContext {
      constructor() {
        throw new Error('blocked');
      }
    }
    vi.stubGlobal('AudioContext', FailingAudioContext);
    const { audioContext } = await import('./audio.ts');
    expect(audioContext()).toBeNull();
  });

  it('resumes suspended and interrupted contexts, and leaves running and closed ones alone', async () => {
    const instances: MockAudioContextInstance[] = [];
    class MockAudioContext {
      state: ExtendedAudioState = 'suspended';
      resume = vi.fn<() => Promise<void>>(() => Promise.resolve());
      constructor() {
        instances.push(this);
      }
    }
    vi.stubGlobal('AudioContext', MockAudioContext);

    const { audioContext } = await import('./audio.ts');

    const ctx = audioContext();
    expect(instances).toHaveLength(1);
    const mock = instances[0]!;
    expect(ctx).toBe(mock);
    expect(mock.resume).toHaveBeenCalledTimes(1);

    mock.state = 'interrupted';
    expect(audioContext()).toBe(mock);
    expect(mock.resume).toHaveBeenCalledTimes(2);

    mock.state = 'running';
    expect(audioContext()).toBe(mock);
    expect(mock.resume).toHaveBeenCalledTimes(2);

    mock.state = 'closed';
    expect(audioContext()).toBe(mock);
    expect(mock.resume).toHaveBeenCalledTimes(2);
    expect(instances).toHaveLength(1);
  });

  it('swallows rejected resume promises', async () => {
    class RejectingAudioContext {
      state: ExtendedAudioState = 'interrupted';
      resume = vi.fn<() => Promise<void>>(() => Promise.reject(new Error('not allowed')));
    }
    vi.stubGlobal('AudioContext', RejectingAudioContext);

    const { audioContext } = await import('./audio.ts');
    const ctx = audioContext() as unknown as RejectingAudioContext;
    expect(ctx.resume).toHaveBeenCalledTimes(1);
    await Promise.resolve();
  });
});

describe('unlockOnGesture', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('creates or resumes the context on gestures only while wanted, and unsubscribes cleanly', async () => {
    const resume = vi.fn<() => Promise<void>>(() => Promise.resolve());
    class MockAudioContext {
      state: ExtendedAudioState = 'interrupted';
      resume = resume;
    }
    vi.stubGlobal('AudioContext', MockAudioContext);

    const { unlockOnGesture } = await import('./audio.ts');
    const target = new EventTarget();
    let needed = false;
    const stop = unlockOnGesture(target, () => needed);

    target.dispatchEvent(new Event('pointerdown'));
    expect(resume).not.toHaveBeenCalled();

    needed = true;
    target.dispatchEvent(new Event('keydown'));
    expect(resume).toHaveBeenCalledTimes(1);

    target.dispatchEvent(new Event('touchend'));
    expect(resume).toHaveBeenCalledTimes(2);

    stop();
    target.dispatchEvent(new Event('pointerdown'));
    expect(resume).toHaveBeenCalledTimes(2);
  });
});
