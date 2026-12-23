"""Generate a local, synthetic input device for the Chrome recognition test."""
import array
import subprocess
import tempfile
from pathlib import Path
import wave
import sys

with tempfile.TemporaryDirectory() as d:
    rate = 16000
    samples = array.array("h", [0]) * (rate * 68)
    for start, text in [(6, "hi"), (10, "hi"), (14, "What is the weather today?"),
                        (19, "What are his hobbies?"), (41, "Tell me about his projects."),
                        (51, "What are his skills?"), (60, "Can you hear me?")]:
        path = str(Path(d) / (str(start) + ".wav"))
        subprocess.run(["flite", "-voice", "rms" if start == 6 else "slt", "-set", "duration_stretch=1.08",
                        "-t", text, "-o", path], check=True)
        with wave.open(path) as source:
            assert (source.getframerate(), source.getnchannels(), source.getsampwidth()) == (rate, 1, 2)
            chunk = array.array("h", source.readframes(source.getnframes()))
        if start == 10:  # Repeat with a different voice, attenuated by 20 dB.
            chunk = array.array("h", (round(s / 10) for s in chunk))
        samples[start*rate:start*rate+len(chunk)] = chunk
    with wave.open(sys.argv[1], "wb") as dest:
        dest.setparams((1,2,rate,0,"NONE",""))
        dest.writeframes(samples.tobytes())
