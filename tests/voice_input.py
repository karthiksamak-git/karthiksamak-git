"""Generate a local, synthetic input device for the Chrome recognition test."""
import array
import subprocess
import tempfile
from pathlib import Path
import wave
import sys

with tempfile.TemporaryDirectory() as d:
    rate = 16000
    samples = array.array("h", [0]) * (rate * 50)
    for start, text in [(1, "What are his hobbies?"), (10, "What is the weather today?"),
                        (29, "Tell me about his projects."), (39, "What are his skills?")]:
        path = str(Path(d) / (str(start) + ".wav"))
        subprocess.run(["flite", "-voice", "slt", "-set", "duration_stretch=1.08",
                        "-t", text, "-o", path], check=True)
        with wave.open(path) as source:
            assert (source.getframerate(), source.getnchannels(), source.getsampwidth()) == (rate, 1, 2)
            chunk = array.array("h", source.readframes(source.getnframes()))
        samples[start*rate:start*rate+len(chunk)] = chunk
    with wave.open(sys.argv[1], "wb") as dest:
        dest.setparams((1,2,rate,0,"NONE",""))
        dest.writeframes(samples.tobytes())
