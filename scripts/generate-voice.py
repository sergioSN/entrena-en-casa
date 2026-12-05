#!/usr/bin/env python3
"""Generate bundled cues using Piper 1.4.1 and FFmpeg with libmp3lame."""

import argparse
import hashlib
import importlib.metadata
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import wave

from piper import PiperVoice, SynthesisConfig


ROOT = Path(__file__).resolve().parents[1]
# Sherpa-ONNX's Davefx export, verified against its GitHub release digest.
SHERPA_MODEL = "6826f9ac3fb4aac5c89c597f76ff32e84e7a0dea9469a6f18d1d387b696163eb"
SHERPA_CONFIG = "0e0dda87c732f6f38771ff274a6380d9252f327dca77aa2963d5fbdf9ec54842"

LINES = """
import { buildRoutine, DURATIONS, FOCUSES, LEVELS } from './routines.mjs';
import { buildTreadmill } from './treadmill.mjs';
import { clipForStep, describeStep, extraClips } from './voice.mjs';
const lines = {...extraClips};
for (const focus of Object.keys(FOCUSES)) {
  for (const level of Object.keys(LEVELS)) for (const board of [false,true]) {
    for (const variant of ['a','b']) for (const minutes of DURATIONS) {
      for (const step of buildRoutine(minutes, {focus,level,board,variant})) {
        lines[clipForStep(step)] = describeStep(step);
      }
    }
  }
}
for (const mode of ['walk','intervals']) {
  for (const step of buildTreadmill(5,mode)) lines[clipForStep(step)] = describeStep(step);
}
console.log(JSON.stringify(lines));
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", type=Path)
    args = parser.parse_args()
    if importlib.metadata.version("piper-tts") != "1.4.1":
        parser.error("Install the pinned piper-tts==1.4.1")
    if hashlib.sha256(args.model.read_bytes()).hexdigest() != SHERPA_MODEL:
        parser.error("Unrecognized davefx ONNX checksum")
    config = Path(str(args.model) + ".json")
    if hashlib.sha256(config.read_bytes()).hexdigest() != SHERPA_CONFIG:
        parser.error("Unrecognized davefx configuration checksum")
    text = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", LINES], cwd=ROOT))
    voice = PiperVoice.load(args.model)
    options = SynthesisConfig(noise_scale=0, noise_w_scale=0, length_scale=1.02, volume=0.83)
    output = ROOT / "voice-audio"
    output.mkdir(exist_ok=True)
    with TemporaryDirectory() as scratch:
        wav = Path(scratch) / "cue.wav"
        for cue, sentence in sorted(text.items()):
            with wave.open(str(wav), "wb") as audio:
                voice.synthesize_wav(sentence, audio, syn_config=options)
            subprocess.run([
                "ffmpeg", "-loglevel", "error", "-y", "-i", str(wav),
                "-ac", "1", "-ar", "22050", "-codec:a", "libmp3lame", "-b:a", "32k",
                "-map_metadata", "-1", str(output / f"{cue}.mp3"),
            ], check=True)


if __name__ == "__main__":
    main()
