import '@fontsource-variable/inter';
import '/src/style.css';
import { makeCloud } from '/src/cloud.js';
import { setupNative } from '/src/native.js';
import { fakeSb } from '/testes/fake.js';
setupNative();
if (!/bv/.test(location.search)) localStorage.setItem('anota-boasvindas', '1');
window.claude = makeCloud(fakeSb(), {id:'u1', email:'david@exemplo.com'}, async ({filename,data})=>{ window.__saved={filename,data}; });
window.__account={email:'david@exemplo.com', signOut(){}};
window.__recorder = { available: true, _p: false,
  async start() { window.__recEstado = 'gravando'; },
  async pause() { window.__recEstado = 'pausado'; },
  async resume() { window.__recEstado = 'gravando'; },
  async stop() { window.__recEstado = 'parado'; return new File([new Uint8Array([0,1,2,3])], 'gravacao.webm', { type: 'audio/webm' }); },
  async cancel() { window.__recEstado = 'cancelado'; } };
window.__pdfjs=()=>import('/src/pdf.js').then(m=>m.default);
await import('/src/app.js');
