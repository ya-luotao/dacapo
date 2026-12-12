import { audioContext } from '../../output/audio.ts';
import { readPianoVolume } from '../../output/piano.ts';
import purrUrl from '../art/purr.mp3';

let recording: AudioBuffer | undefined;

/** Play locally, never as a note on the player's MIDI instrument. */
export function startPurr() {
  const volume = readPianoVolume() / 100;
  const context = audioContext();
  if (!context || !volume) return;

  let stopped = false;
  const source = context.createBufferSource();
  const gain = context.createGain();
  const play = async () => {
    if (!recording) {
      try {
        const response = await fetch(purrUrl);
        recording = await context.decodeAudioData(await response.arrayBuffer());
      } catch {
        // The gesture still works if the optional recording is unavailable.
        return;
      }
    }
    if (stopped) return;
    source.buffer = recording;
    source.loop = true;
    gain.gain.value = volume;
    source.connect(gain).connect(context.destination);
    source.start();
  };
  void play();
  return () => {
    stopped = true;
    if (!source.buffer) return;
    gain.gain.setTargetAtTime(0, context.currentTime, 0.06);
    source.stop(context.currentTime + 0.4);
  };
}
