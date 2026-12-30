// Los papeles de todos los días se ordenan solos y forman la pantalla real de cada rubro.
import { portada, RUBROS, N, suave, mez, azar, losa, cara } from './base.js';
import { papeles } from './papeles.js';
import { historia, T_TEL, T_TOTAL } from './historia.js';
import { HISTORIAS } from './historias.js';
const C = 8, F = 5, L = 2;
portada(({ T, S, cam, e, halo }) => {
  const mundo = new T.Group(); S.add(mundo); S.add(new T.HemisphereLight(0xcfe9ff, 0x0a2350, 1.5)); const sol = new T.DirectionalLight(0xffffff, 1.9); sol.position.set(-6, 9, 14); S.add(sol);
  const W = C * L, H = F * L, marco = new T.Mesh(losa(T, W + .7, H + .7, .55, .5, .09), new T.MeshPhysicalMaterial({ color: 0x16335f, metalness: .9, roughness: .24, clearcoat: 1 })); marco.position.z = -.42; mundo.add(marco);
  const fondo = new T.Mesh(cara(T, W + .1, H + .1, .3), new T.MeshBasicMaterial({ color: 0x071022 })); fondo.position.z = -.13; mundo.add(fondo);
  const luz = halo(0x0a7cf0, .8, 40, 27); luz.position.z = -6; mundo.add(luz); const luz2 = halo(0x00c8ff, .4, 26, 6); luz2.position.set(0, -H / 2 - 1.6, -1); mundo.add(luz2);
  const lam = (c) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }, hojas = new Map(), papel = (k) => { if (!hojas.has(k)) hojas.set(k, papeles(RUBROS[k].n).map((c) => new T.MeshStandardMaterial({ map: lam(c), roughness: .85, envMapIntensity: .35 }))); return hojas.get(k); };
  const nuevo = () => new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), pant = RUBROS.map(nuevo), cel = RUBROS.map(nuevo);
  const gp = new T.PlaneGeometry(L * .985, L * .985); gp.rotateY(Math.PI);
  let sel = N - 1, viejo = N - 1, u = 0, intro = 1; const DUR = 2.5, INTRO = 3.3;
  const fichas = []; for (let j = 0; j < F; j++) for (let i = 0; i < C; i++) { const n = j * C + i, g = new T.Group(), fg = new T.PlaneGeometry(L, L), uv = fg.attributes.uv; for (let q = 0; q < 4; q++) uv.setXY(q, (i + uv.getX(q)) / C, 1 - (j + 1 - uv.getY(q)) / F);
    const f = new T.Mesh(fg, pant[sel]), b = new T.Mesh(gp, papel(sel)[(n * 5 + j) % 6]); b.position.z = -.012; g.add(f, b); mundo.add(g);
    fichas.push({ g, f, b, np: (n * 5 + j) % 6, x: (i + .5 - C / 2) * L, y: (F / 2 - j - .5) * L, d: (i / (C - 1) * .62 + azar(n) * .38) * .3, cx: -9.5 + azar(n + 40) * 21, cy: -5.5 + azar(n + 80) * 13, cz: .5 + azar(n + 120) * 6.5, rx: (azar(n + 160) - .5) * 1.5, ry: (azar(n + 200) - .5) * 1.1, rz: (azar(n + 240) - .5) * 1.8, fl: azar(n + 300) * 6.28, al: 0 }); }
  // teléfono con la versión de celular
  const tel = new T.Group(), th = 7.4, tw = th * .4815; tel.add(new T.Mesh(losa(T, tw + .34, th + .34, .52, .34, .07), marco.material)); const tc = new T.Mesh(cara(T, tw, th, .4), cel[sel]); tc.position.z = .19; tel.add(tc); mundo.add(tel);
  // cada rubro cuenta su historia; en memoria quedan solo el que se ve, el que se va y el que sigue
  const his = RUBROS.map((r, i) => historia({ T, mundo, tel, tw, th, lam, pant: pant[i], cel: cel[i], c: HISTORIAS[r.n], chica: innerWidth < 760, resp: r.img })); let zs = 0, az = 0, cola = -1, kt = 1, kt0 = 0, t0 = 0;
  const cerca = () => { const sig = (sel + 1) % N; his[sel].carga(); his.forEach((h, j) => { if (j !== sel && j !== viejo && j !== sig) h.libera(); }); setTimeout(() => his[(sel + 1) % N].carga(), 2600); };
  const rayo = new T.Raycaster(), plano = new T.Plane(), pt = new T.Vector3(), nn = new T.Vector3();
  return {
    cambia(i) {
      if (intro && u === 0) { sel = viejo = i; fichas.forEach((f) => { f.f.material = pant[i]; f.b.material = papel(i)[f.np]; }); tc.material = cel[i]; e.pausa = T_TOTAL + .3; cerca(); return; }
      if (u < 1) { cola = i; return; } cola = -1; if (i === sel) return; // lo que está en vuelo termina de armarse antes de cambiar
      viejo = sel; sel = i; u = 1e-4; kt0 = kt; intro = 0; t0 = .8; e.pausa = T_TOTAL - .5; fichas.forEach((f) => { f.b.material = papel(i)[f.np]; }); his[viejo].cierra(); cerca(); },
    mide() { const a = e.w / e.h; if (e.mob) { cam.position.set(0, 0, Math.min(94, 46.5 / a)); cam.setViewOffset(e.w, e.h, 0, -e.h * .125, e.w, e.h); } else { cam.position.set(0, 0, Math.max(47, 80 / a)); cam.setViewOffset(e.w, e.h, -e.w * .235, e.h * .055, e.w, e.h); } cam.lookAt(0, 0, 0); },
    paso(dt) {
      const h = his[sel]; if (!h.listo() && u > .3) { dt = 0; e.espera = 1; } else e.espera = 0; // con conexión lenta espera las imágenes con los papeles en el aire
      if (u < 1) u = Math.min(1, u + dt * (cola >= 0 ? 2 : 1) / (intro ? INTRO : DUR)); if (e.quieto) u = 1; t0 += dt; if (u >= 1 && cola >= 0) { this.cambia(cola); if (e.quieto) u = 1; }
      const vivo = his[sel].paso(e.quieto ? 99 : t0, dt, e);
      const ar = e.giro + (e.vuelve || 0); mundo.rotation.y = -.3 + ar * .55 + e.mx * .05; mundo.rotation.x = .06 - e.my * .03; const zo = e.quieto ? 0 : his[sel].zoom(t0); if (zo > 0) { zs = Math.max(zo, zs - dt * .5); az = his[sel].ancla(e.mob); } else zs *= Math.exp(-dt * 5); mundo.scale.setScalar(1 + zs); mundo.position.set(az * zs, Math.sin(e.t * .7) * .12 + .6 * zs, 0);
      mundo.updateMatrixWorld(); let hx = 99, hy = 99; if (e.dentro && u >= 1 && !vivo) { rayo.setFromCamera({ x: e.px, y: e.py }, cam); nn.set(0, 0, 1).applyQuaternion(mundo.quaternion); plano.setFromNormalAndCoplanarPoint(nn, mundo.position); if (rayo.ray.intersectPlane(plano, pt)) { mundo.worldToLocal(pt); hx = pt.x; hy = pt.y; } }
      for (const f of fichas) { let k, giro; const s = e.t * .5 + f.fl;
        if (intro) { k = 1 - suave((u - .3 - f.d) / .4); giro = Math.PI * k; } else { const q = suave((u - f.d) / .3), z = suave((u - .4 - f.d) / .3); k = (q - z) * .62; giro = Math.PI * (q + z); const m = giro > Math.PI * .98 ? pant[sel] : pant[viejo]; if (f.f.material !== m) f.f.material = m; }
        const lej = Math.hypot(f.x - hx, f.y - hy), ob = Math.max(0, 1 - lej / 3.6); f.al += (ob - f.al) * (1 - Math.exp(-dt * 9));
        f.g.position.set(mez(f.x, f.cx + Math.sin(s) * .5, k), mez(f.y, f.cy + Math.cos(s * .8) * .5, k), mez(0, f.cz, k) + f.al * .95); f.g.rotation.set(f.rx * k + Math.sin(s) * .12 * k - f.al * (f.y - hy) * .07, giro + f.ry * k + f.al * (f.x - hx) * .07, f.rz * k); }
      const baja = intro ? 1 : Math.max(kt0, suave(u / .3)), sube = e.quieto ? 1 : suave((t0 - T_TEL) / .95); kt = Math.max(0, baja - sube); if (!intro && (kt > .9 || e.quieto) && tc.material !== cel[sel]) tc.material = cel[sel]; his.forEach((h, j) => { if (j !== sel) h.paso(-1, dt, e, tc.material === cel[j]); }); tel.position.set(W / 2 - 1.1 + kt * 2, -H / 2 + 3.1 - kt * 17, 2.9 + Math.sin(e.t * .9) * .15); tel.rotation.set(0, .16 + ar * .25 + e.mx * .06, -kt * .3);
      luz.material.opacity = .62 + Math.sin(e.t * .8) * .06;
    },
  };
});
