/* Marca propia y recorrido guiado. */
sembrar(); pinta(); requestAnimationFrame(cuadro);
Guia.init({
  neg: NEG, base: 'Galpón Ocho', tu: 'tu gimnasio', sistema: 'el sistema para gimnasios', ph: 'Escribilo y elegí tu color', fin: 'Lo adaptamos a tus planes, tus precios, tus rutinas y tu forma de controlar el acceso.',
  col: [['#1f4fd6', 'Azul'], ['#1c6e4a', 'Verde'], ['#b3341f', 'Rojo'], ['#5a3f9e', 'Violeta'], ['#30343c', 'Grafito']],
  marca() { const d = document.documentElement.style; NEG.c ? d.setProperty('--v', NEG.c) : d.removeProperty('--v'); pinta(); }, antes() { sembrar(); dlg(); }, suelta() { dlg(); pinta(); },
  pasos: [
    { t: 'La recepción abre con lo que hay que resolver hoy: quién debe, qué vence y a quién escribirle.', b: 'Llega un socio', go() { A.v('rec'); } },
    { t: 'Martín acerca su código y no pasa: debe la cuota hace nueve días. Su ficha se abre sola.', b: 'Cobrarle', a: '[data-a=cobrar]', go() { entra(L[1]); U.fi = 1; pinta(); } },
    { t: 'Elegís cómo paga. Si prefiere, le mandás el link al celular.', b: 'Registrarlo', a: '[data-a=regis]', go() { A.cobrar(1); } },
    { t: 'Queda el recibo, la cuota al día y el ingreso habilitado, todo en su ficha.', b: 'Ver la caja', go() { A.regis(); } },
    { t: 'El cobro ya está en la caja, con su hora, su medio de pago y su recibo.', b: 'Ver las clases', go() { A.v('caj'); } },
    { t: 'Acá está cada clase con sus lugares. Si se libera uno, entra el primero de la espera.', b: 'Ver las rutinas', go() { A.v('cla'); const c = hoyC().find(c => c.es.length); if (c) A.clase(c.i); } },
    { t: 'El entrenador arma la rutina una vez y la siguen todos los socios que la tienen.', b: 'Ver en el celular', go() { A.v('rut'); } },
    { t: 'Cada socio la ve en su teléfono, con su peso y sus series, y marca lo que va haciendo.', b: 'Ver los números', go() { U.yo = 0; U.t = 'rut'; U.ej = 0; A.v('app'); if (chica()) ver('.tel'); } },
    { t: 'Y vos ves cómo viene el gimnasio: cobros, socios y las horas más llenas.', go() { A.v('inf'); } }
  ]
});
