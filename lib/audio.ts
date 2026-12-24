/**
 * สร้างเสียงแจ้งเตือน Pomodoro Bell/Chime โดยใช้ Web Audio API
 * ใช้ Singleton AudioContext เพื่อไม่ให้เกินขีดจำกัดจำนวน AudioContext ของเบราว์เซอร์
 */
let sharedAudioCtx: AudioContext | null = null;

export function playPomodoroChime() {
  try {
    const AudioContextClass =
      window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
      sharedAudioCtx = new AudioContextClass();
    }
    const ctx = sharedAudioCtx;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    // เล่นคอร์ดระฆัง 4 โน้ต (A4 -> C#5 -> E5 -> A5)
    const frequencies = [440, 554.37, 659.25, 880];

    frequencies.forEach((freq, index) => {
      const startTime = ctx.currentTime + index * 0.12;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);

      // Volume envelope (Fade in แล้วค่อยๆ Fade out เหมือนเสียงระฆัง)
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.25, startTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 1.2);
    });
  } catch (e) {
    console.warn("ไม่สามารถเล่นเสียง Web Audio ได้:", e);
  }
}
