"""Build small, original robot replies with the CMU Flite RMS male voice, then encode mono MP3s.
Run from the project root with Python 3, flite and lame installed.
The web player needs only the JSON packs. Do not feed visitor audio into this tool.
"""
import array
import base64
import json
import math
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import wave

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'gravity' / 'voice'
PRONOUNCE = {
    'EventHub': 'Event Hub', 'CareerVerse': 'Career Verse', 'GitSkill': 'Git Skill',
    'Karthik': 'Kaarthik', 'Samak': 'Sumuck', 'Jyothy': 'Jyoti', 'Bengaluru': 'Bengalooru',
    'AI': 'A I', 'AWS': 'A W S', 'QR': 'Q R', 'TCS': 'T C S',
    'NPTEL': 'N P T E L', '3D': 'three D', 'SQL': 'S Q L', 'ONNX': 'Onnix',
    'API': 'A P I', 'UI': 'U I', 'JS': 'J S', 'IQ': 'I Q', 'SURE': 'Sure',
    'HTML': 'H T M L', 'CSS': 'C S S', 'SQLite': 'S Q L lite',
    'Pygame': 'Pie game', 'PyTorch': 'Pie Torch', 'MLflow': 'M L flow',
    'SciPy': 'Sigh Pie', 'Grama': 'Graama', 'Groq': 'Grock',
    'WebAssembly': 'Web Assembly', '2027': 'twenty twenty seven'
}

def render(line, temp):
    text = re.sub(r'\b\w+\b', lambda m: PRONOUNCE.get(m[0], m[0]), line)
    raw, voiced, mp3 = (temp / f for f in ('plain.wav', 'bot.wav', 'speech.mp3'))
    subprocess.run(['flite', '-voice', 'rms', '-set', 'duration_stretch=0.94',
                    '-t', text, '-o', raw], check=True)
    with wave.open(str(raw), 'rb') as stream:
        assert stream.getnchannels() == 1 and stream.getsampwidth() == 2
        hz = stream.getframerate()
        source = array.array('h', stream.readframes(stream.getnframes()))
    # Trim silence without clipping the initial consonant or the release.
    active = [i for i, v in enumerate(source) if abs(v) > 90]
    start = max(0, active[0] - int(hz * .055))
    source = source[start:active[-1] + int(hz * .11)]
    # A short metallic double and a very light ring modulator on the male voice.
    lag = int(hz * .011)
    samples = []
    for i, v in enumerate(source):
        phase = 2 * math.pi * i / hz
        voice = v * (.8 + .27 * math.sin(phase * 43) + .075 * math.sin(phase * 86))
        if i >= lag:
            voice += .22 * source[i - lag]
        if i >= 3 * lag:
            voice += .09 * source[i - 3 * lag]
        samples.append(voice)
    scale = 1.52 / max(map(abs, samples))
    data = array.array('h', (int(28200 * math.tanh(x * scale)) for x in samples))
    with wave.open(str(voiced), 'wb') as dest:
        dest.setparams((1, 2, round(hz * 0.965), 0, 'NONE', ''))
        dest.writeframes(data.tobytes())
    subprocess.run(['lame','--silent','--noreplaygain','--resample','16','-b','32',
                    '-m','m',str(voiced),str(mp3)], check=True)
    return base64.b64encode(mp3.read_bytes()).decode('ascii')

def main():
    lines = json.loads((ROOT / 'gravity/robot-replies.json').read_text())
    OUT.mkdir(exist_ok=True)
    for group in sys.argv[1:] or lines.keys():
        with tempfile.TemporaryDirectory() as tmp:
            pack = {k: render(text, Path(tmp)) for k, text in lines[group].items()}
        filename = OUT / (group + '.json')
        filename.write_text(json.dumps(pack, separators=(',', ':')) + '\n')
        print(group, len(pack), 'clips,', filename.stat().st_size, 'bytes')

if __name__ == '__main__':
    main()
