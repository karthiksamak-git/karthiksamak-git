"""Generate a local, synthetic input device for the Chrome recognition test."""
import array
import math
import random
import subprocess
import tempfile
from pathlib import Path
import wave
import sys

with tempfile.TemporaryDirectory() as d:
    rate = 16000
    samples = array.array("h", [0]) * (rate * 80)
    # A click during loading, a short tone, and a longer burst of hiss used
    # to trigger a spoken error and block the next real question.
    rng = random.Random(42)
    for i in range(120):
        samples[rate+i] = round(4500 * (1-i/120) * math.sin(i*.25))
    for i in range(1280):
        samples[rate*4+i] = round(3600 * math.sin(2*math.pi*910*i/rate))
    for i in range(rate//3):
        samples[rate*33+i] = rng.randint(-920,920)
    # A little background room noise through a pause and the next question.
    for i in range(36*rate,45*rate):
        samples[i] = rng.randint(-30,30)
    for start, text in [(6, "hi"), (10, "hi"), (14, "What is the weather today?"),
                        (22, "What are his hobbies?"), (41, "Tell me about his projects."),
                        (51, "What are his skills?"), (60, "Can you hear me?"),
                        (67, "Who is Karthik Samak?")]:
        path = str(Path(d) / (str(start) + ".wav"))
        subprocess.run(["flite", "-voice", "rms" if start in (6, 67) else "slt", "-set", "duration_stretch=1.08",
                        "-t", text, "-o", path], check=True)
        with wave.open(path) as source:
            assert (source.getframerate(), source.getnchannels(), source.getsampwidth()) == (rate, 1, 2)
            chunk = array.array("h", source.readframes(source.getnframes()))
        if start == 10:  # Repeat with a different voice, attenuated by 20 dB.
            chunk = array.array("h", (round(s / 10) for s in chunk))
        for i, value in enumerate(chunk):
            samples[start*rate+i] = max(-32768, min(32767, value + samples[start*rate+i]))
    with wave.open(sys.argv[1], "wb") as dest:
        dest.setparams((1,2,rate,0,"NONE",""))
        dest.writeframes(samples.tobytes())
