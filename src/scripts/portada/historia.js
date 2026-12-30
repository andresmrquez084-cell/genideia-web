// La historia de un rubro: la hoja cae en su lugar, el sistema avanza un paso y en el teléfono entra el aviso.
// Todo sale de capturas del prototipo real; acá solo se animan los cambios entre un estado y el siguiente.
import { suave, mez, cara } from './base.js';
import { hoja, aviso } from './papeles.js';
export const T_FIN = 7.4, T_TEL = 7.5, T_TOTAL = 13;
const DIR = '/img/sistemas/portada/', W = 16, H = 10, ETI = [936, 358, 128, 42], CARTEL = [281, 744, 67, 27], RUTA = [[314.5, 757.5], [316, 785], [333, 840], [341, 868], [335, 908], [343, 965]];
const X = (px) => px / 100 - W / 2, Y = (py) => H / 2 - py / 100;
export function historia({ T, mundo, tel, tw, th, lam, pant, cel, c, chica, resp }) {
  const K = chica ? .62 : 1, g = new T.Group(); g.visible = false; mundo.add(g); const [fx, fy, fw, fh] = c.fila, pw = c.hoja.w, ph = c.hoja.h, tex = [];
  const mat = (o = {}) => new T.MeshBasicMaterial({ toneMapped: false, transparent: true, ...o }), plano = (r, m, z) => { const q = new T.Mesh(new T.PlaneGeometry(r[2] / 100, r[3] / 100), m); q.position.set(X(r[0] + r[2] / 2), Y(r[1] + r[3] / 2), z); g.add(q); return q; };
  const pone = (m, t) => { m.map = t; m.needsUpdate = true; }, op = (m, v) => { m.material.opacity = v; m.visible = v > .004; };
  const papel = new T.Group(), frente = new T.Mesh(new T.PlaneGeometry(fw / 100, fh / 100), new T.MeshBasicMaterial({ toneMapped: false })), gd = new T.PlaneGeometry(pw / 100, ph / 100); gd.rotateY(Math.PI);
  const dorso = new T.Mesh(gd, new T.MeshStandardMaterial({ roughness: .8, envMapIntensity: .4 })); dorso.position.z = -.012; papel.add(frente, dorso); g.add(papel); const hx = X(fx + fw / 2), hy = Y(fy + fh / 2), ES = Math.min(1.78, 7.9 / (pw / 100), 5.6 / (ph / 100));
  // brillo que marca dónde quedó el dato: nueve partes para que el borde no se deforme
  const marca = (r) => { const m = 40, cv = document.createElement('canvas'), k = Math.min(1, 700 / r[2]); cv.width = (r[2] + m * 2) * k; cv.height = (r[3] + m * 2) * k; const x = cv.getContext('2d'); x.scale(k, k); x.strokeStyle = '#00c8ff'; x.shadowColor = '#00a2ff'; x.shadowBlur = 32 * k; x.lineWidth = 7; x.beginPath(); x.rect(0, 0, r[2] + m * 2, r[3] + m * 2); x.roundRect(m, m, r[2], r[3], 9); x.clip('evenodd'); for (let i = 0; i < 3; i++) { x.beginPath(); x.roundRect(m - 3, m - 3, r[2] + 6, r[3] + 6, 11); x.stroke(); } const q = plano([r[0] - m, r[1] - m, r[2] + m * 2, r[3] + m * 2], mat({ map: lam(cv), opacity: 0, depthWrite: false }), .07); q.renderOrder = 4; return q; };
  const brillo = marca(c.fila), brillo2 = c.cambio && marca(c.cambio), todo = c.viaje ? null : plano([0, 0, 1600, 1000], mat({ opacity: 0, depthWrite: false }), .05), tapa = c.tapa && plano(c.tapa, mat({ opacity: 0, depthWrite: false }), .02);
  const cartel = c.viaje && plano(CARTEL, mat(), .045), et = c.viaje ? [0, 1].map((i) => plano(ETI, mat({ opacity: 0, depthWrite: false }), .05 + i * .006)) : [];
  const tcs = (c.viaje ? [1, 2] : [2]).map((i) => { const m = new T.Mesh(cara(T, tw, th, .4), mat({ opacity: 0, depthWrite: false })); m.position.z = .19 + i * .008; m.renderOrder = i; tel.add(m); return m; }), ult = tcs.at(-1);
  const av = new T.Mesh(new T.PlaneGeometry(4.5, 4.5 * .275), mat({ opacity: 0, depthWrite: false })); av.renderOrder = 5; tel.add(av);
  const V = c.viaje && new T.CatmullRomCurve3(RUTA.map(([a, b]) => new T.Vector3(X(a), Y(b), .045)));
  let ok = false, fallo = false, pide = 0, final, vacia, cerrando = 0; [...et, ...tcs, brillo, av, brillo2, todo, tapa].forEach((q) => q && op(q, 0));
  const img = (s) => new Promise((si, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().then(() => si(i), () => si(i)) : si(i)); i.onerror = no; i.src = DIR + c.app + s; }), guarda = (t) => { tex.push(t); return t; }, lienzo = (f, w = 1600, h = 1000, k = K) => { const cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k; const x = cv.getContext('2d'); x.scale(k, k); f(x); return guarda(lam(cv)); };
  const libera = () => { if (fallo) return; tex.splice(0).forEach((t) => t.dispose()); ok = false; pide++; };
  const carga = () => { if (ok || fallo || tex.pend) return; tex.pend = 1; const yo = ++pide;
    Promise.all(['-0.webp', '-1.webp', '-cel-0.webp', '-cel-1.webp', ...(c.viaje ? ['-cel-2.webp'] : [])].map(img).concat(c.viaje ? new Promise((si, no) => { const i = new Image(); i.onload = () => si(i); i.onerror = no; i.src = DIR + 'entregado.png'; }) : [])).then(([a, b, c0, c1, c2, en]) => {
      tex.pend = 0; if (yo !== pide) return;
      const etiqueta = (x, dx = 0, dy = 0) => { x.fillStyle = '#f6f6f4'; x.fillRect(ETI[0] - dx, ETI[1] - dy, ETI[2], ETI[3]); x.drawImage(en, 1061 - 111 - dx, 364 - dy, 111, 32); };
      vacia = lienzo((x) => { x.drawImage(a, 0, 0); if (c.viaje) x.drawImage(b, 270, 735, 90, 60, 270, 735, 90, 60); if (c.tapa) { x.fillStyle = c.tapa[4]; x.fillRect(...c.tapa); } if (c.hueco) { x.fillStyle = c.hueco[0]; x.fillRect(fx, fy, fw, fh); x.strokeStyle = c.hueco[1]; x.lineWidth = 2; x.setLineDash([9, 7]); const m = Math.min(14, fh * .12); x.strokeRect(fx + m, fy + m, fw - m * 2, fh - m * 2); } });
      final = lienzo((x) => { x.drawImage(b, 0, 0); if (c.viaje) etiqueta(x); }); pone(frente.material, lienzo((x) => x.drawImage(c.frente ? b : a, fx, fy, fw, fh, 0, 0, fw, fh), fw, fh, 1)); if (todo) pone(todo.material, final); if (tapa) pone(tapa.material, lienzo((x) => x.drawImage(a, ...c.tapa.slice(0, 4), 0, 0, c.tapa[2], c.tapa[3]), c.tapa[2], c.tapa[3], K));
      if (c.viaje) { pone(cartel.material, lienzo((x) => { x.beginPath(); x.roundRect(2, 2, 130, 50, 7); x.clip(); x.drawImage(a, ...CARTEL, 0, 0, 134, 54); }, 134, 54, 1)); pone(et[0].material, lienzo((x) => x.drawImage(b, ...ETI, 0, 0, ETI[2], ETI[3]), ETI[2], ETI[3], 1)); pone(et[1].material, lienzo((x) => etiqueta(x, ETI[0], ETI[1]), ETI[2], ETI[3], 1)); }
      pone(dorso.material, guarda(lam(hoja(c.hoja)))); pone(av.material, guarda(lam(aviso(c.aviso)))); pone(pant, vacia); pone(cel, guarda(lam(c0))); [c1, c2].forEach((q, i) => q && tcs[i] && pone(tcs[i].material, guarda(lam(q)))); ok = true;
    }).catch(() => { // sin las capturas de la historia queda la pantalla común del rubro, quieta
      tex.pend = 0; fallo = true; pant.color.set(0x101526); cel.color.set(0x101526); const i = new Image(); i.onload = () => { pant.color.set(0xffffff); pone(pant, lam(i)); ok = true; }; i.onerror = () => { ok = true; }; i.src = resp; }); };
  return {
    carga, libera, listo: () => ok, fallo: () => fallo,
    // la pantalla se acerca mientras avanza el sistema; devuelve [cuánto crece, hacia dónde]
    zoom: (t) => (fallo ? 0 : c.zoom * suave((t - 3.7) / .95) * (1 - suave((t - 7.3) / 1.05))),
    ancla: (mob) => (mob ? -Math.max(-6, Math.min(4, X(c.cambio ? (fx + fw / 2 + c.cambio[0] + c.cambio[2] / 2) / 2 : 560))) : (W / 2) * c.ancla),
    cierra() { if (fallo) return; if (ok) pant.map = final; g.visible = false; cerrando = 1; },
    // t: segundos desde que empieza el rubro (-1 si ya no es el que se ve). Devuelve true mientras algo se está moviendo.
    paso(t, dt, e, enTel) {
      if (fallo || (!ok && t >= 0)) return false;
      if (t < 0) { if (cerrando) { cerrando = e.quieto ? 0 : Math.max(0, cerrando - dt * 3); op(av, Math.min(av.material.opacity, cerrando)); } if (!enTel) tcs.forEach((q) => { if (q.visible) op(q, 0); }); return false; }
      const fin = t >= T_FIN; pant.map = fin ? final : vacia; g.visible = !fin && t > .02; if (cerrando) { cerrando = 0; tcs.forEach((q) => op(q, 0)); }
      const ap = suave(t / .9), v = suave((t - 2.35) / 1.25), fl = Math.sin(t * 1.3) * .12 * (1 - v), ce = Math.sin(v * Math.PI);
      papel.position.set(mez(.1, hx, v), mez(.1 + fl, hy, v) + ce * .7, mez(9.5, .03, v)); papel.rotation.set(.05 * (1 - v) + ce * .2, Math.PI * (1 - v) + (.3 + fl * .4) * (1 - v), mez(.07, 0, v)); papel.scale.setScalar(mez(ES, 1, v) * Math.max(.001, ap));
      const r1 = mez(1, fw / pw, v), r2 = mez(1, fh / ph, v); dorso.scale.set(r1, r2, 1); frente.scale.set(r1 * pw / fw, r2 * ph / fh, 1);
      op(brillo, suave((t - 3.45) / .3) * (1 - suave((t - 4.3) / .8))); if (tapa) op(tapa, suave((t - 3.95) / .5));
      if (c.viaje) { V.getPoint(suave((t - 4.6) / 1.5), cartel.position); cartel.position.z = .045; op(cartel, suave((t - 3.6) / .4)); cartel.scale.setScalar(1 + .55 * suave((t - 4.35) / .35) * (1 - suave((t - 6.05) / .4)));
        op(et[0], suave((t - 6) / .3)); op(et[1], suave((t - 6.75) / .3)); et[1].scale.setScalar(1 + .22 * suave((t - 6.7) / .2) * (1 - suave((t - 6.95) / .35))); op(tcs[0], t > 5 && t < 9.2 ? 1 : 0);
      } else { op(todo, suave((t - 5.25) / .5)); op(brillo2, suave((t - 5.45) / .3) * (1 - suave((t - 6.5) / .75))); }
      op(ult, suave((t - 8.65) / .35));
      const en = suave((t - 8.75) / .55), sa = e.quieto ? 1 : suave((t - 12.1) / .6); op(av, en * (1 - sa)); av.position.set(-.18, th / 2 - .75 + (1 - en) * .9 + sa * .7, .55 + en * .75); av.scale.setScalar(mez(.82, 1, en));
      return !fin;
    },
  };
}
