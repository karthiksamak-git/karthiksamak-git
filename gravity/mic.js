// Mono microphone tap. Aggregate to 80 ms frames and downsample before messaging
// the main thread, irrespective of the device's native audio rate. No monitor output.
class PortfolioMic extends AudioWorkletProcessor {
  constructor() {
    super();
    this.frame = new Float32Array(1280);
    this.used = this.phase = this.sum = this.count = 0;
    this.enabled = true;
    this.port.onmessage = ({data}) => {
      this.enabled = data;
      this.used = this.phase = this.sum = this.count = 0;
    };
  }
  process(inputs) {
    const channel = inputs[0]?.[0];
    if (!channel || !this.enabled) return true;
    for (let i = 0; i < channel.length; i++) {
      this.sum += channel[i];
      this.count++;
      this.phase += 16000;
      if (this.phase < sampleRate) continue;
      this.phase -= sampleRate;
      this.frame[this.used++] = this.sum / this.count;
      this.sum = this.count = 0;
      if (this.used === this.frame.length) {
        this.port.postMessage(this.frame, [this.frame.buffer]);
        this.frame = new Float32Array(1280);
        this.used = 0;
      }
    }
    return true;
  }
}
registerProcessor('portfolio-mic', PortfolioMic);
