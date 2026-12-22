// Subtitulos en el telefono: Whisper dentro del navegador. El audio nunca sale del dispositivo.
let pipe = null, name = '';
const LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';
onmessage = async ({ data }) => {
  try {
    const { pcm, lang, model } = data;
    if (!pipe || name !== model) {
      const { pipeline, env } = await import(LIB);
      env.allowLocalModels = false;
      const sizes = {};
      pipe = await pipeline('automatic-speech-recognition', `onnx-community/whisper-${model}_timestamped`, { device: 'wasm', dtype: 'q8',
        progress_callback: p => { if (p.status === 'progress' && p.total > 1e6) { sizes[p.file] = [p.loaded, p.total]; const v = Object.values(sizes); postMessage({ down: v.reduce((s, x) => s + x[0], 0) / Math.max(7e7 * (model === 'tiny' ? .55 : 1), v.reduce((s, x) => s + x[1], 0)) }); } } });
      name = model;
    }
    postMessage({ stage: 'listen' });
    const r = await pipe(pcm, { language: lang, task: 'transcribe', return_timestamps: 'word', max_new_tokens: Math.ceil(Math.min(30, pcm.length / 16000) * 7) + 24, chunk_length_s: 30, stride_length_s: pcm.length > 29 * 16000 ? 5 : 0 });
    const end = pcm.length / 16000; let last = 0; const words = [];
    for (const c of r.chunks || []) {
      const t = c.text.trim(); if (!t || /^[\[(♪*].*|.*[\])♪*]$/.test(t) || !/[\p{L}\p{N}]/u.test(t)) continue;
      let [a, b] = c.timestamp; a = Math.max(last, a ?? last); b = Math.min(end, Math.max(a + .06, b ?? a + .3)); if (a >= end) continue;
      words.push({ t, a, b }); last = a;
    }
    postMessage({ words });
  } catch (e) { postMessage({ error: String(e && e.message || e) }); }
};
