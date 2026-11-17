/* ============================================================
   MAPA DE CAMPOS
   Coordenadas en milimetros, medidas sobre el escaneo a 300 dpi
   del formato preimpreso. El origen (0,0) es la esquina superior
   izquierda del MARCO IMPRESO, no del papel.

   Eje x : a lo largo del recibo  (0 = lado "Clausulas Especiales",
                                   202.2 = lado "Moneda e Importe")
   Eje y : a lo ancho del recibo  (0 = lado de la cabecera NUMERO,
                                   90.1 = lado "No escribir debajo")

   El desfase entre el borde del papel y el marco se corrige con
   CAL_DEF (ox, oy), copiados a --ox y --oy. Son los unicos numeros
   de calibracion; no los dupliques en HTML ni en CSS.

   Los ids que empiezan con "_" son campos calculados, no se
   escriben a mano: los produce derivados() en app.js.
   ============================================================ */

/* Default paper-to-frame offset. Confirmed on real paper (PRUEBA5,
   2026-11-17): Offset largo 61 / Offset ancho 5.5 landed correctly,
   so that's the starting point now instead of the old scan estimate. */
var CAL_DEF = { ox: 61, oy: 5.5 };

/* TEMPORARY A4 WORKAROUND (2026-11-10): the printer is still printing
   100x210mm jobs onto a paper size of A4 (210x297mm) because no true
   100x210mm paper size is set up, and the printer's own length
   handling pushes content down by tens of mm to compensate. BASE_OX
   shifts the real offset so the "Offset largo" field can work from a
   human-friendly 0 instead of a large negative number, and css/estilos.css
   grows the print area so content isn't clipped by our own 210mm
   safety box while shifted this far.
   REMOVE this (set back to 0) once the printer has a real 100x210mm
   paper size and prints onto it directly — at that point this offset
   is not a calibration value, it's compensating for a broken setup. */
var BASE_OX = -60;

var CAMPOS = [

  /* --- Cabecera: 6 columnas. Separadores reales en
         34.3 | 61.0 | 87.7 | 114.5 | 141.2 | 167.8 | 193.6
         Zona de llenado: y 6.5 a 13.5 (debajo de DIA/MES/ANO) --- */
  {id:'numero',   x:34.3,  y:7.6,  w:26.7,  h:5.2, cls:'ctr'},
  {id:'ref',      x:61.0,  y:7.6,  w:26.7,  h:5.2, cls:'ctr'},
  {id:'lugar',    x:87.7,  y:7.6,  w:26.8,  h:5.2, cls:'ctr'},
  {id:'fgiro',    x:114.5, y:7.6,  w:26.7,  h:5.2, cls:'ctr'},
  {id:'fvenc',    x:141.2, y:7.6,  w:26.6,  h:5.2, cls:'ctr'},
  {id:'_imp',     x:167.8, y:7.6,  w:25.8,  h:5.2, cls:'ctr bg'},

  /* --- "...a la Orden de": linea punteada a y=17.3,
         el texto impreso del formato termina en x≈128.
         cls 'compacto' el 2026-11-10: achica el line-height (no solo
         el recuadro de la guia) para que el texto suba de verdad,
         despues de que el primer intento (solo bajar h) no se notara
         en la impresion real. --- */
  {id:'orden1',   x:129.0, y:13.9, w:63.5,  h:2.4, cls:'compacto'},
  /* --- segunda linea punteada a y=22.7, termina antes de
         "La cantidad de" que empieza en x≈162 --- */
  {id:'orden2',   x:35.0,  y:19.3, w:125.0, h:2.4, cls:'compacto'},

  /* --- Caja del importe en letras: y 23.7 a 32.8.
         cls 'ctr' agregado el 2026-11-10 para centrar el texto en el
         ancho de la caja en vez de pegarlo al borde izquierdo. --- */
  {id:'_letras1', x:35.0,  y:24.6, w:157.0, h:3.4, cls:'ctr'},
  {id:'_letras2', x:35.0,  y:28.4, w:157.0, h:3.4, cls:'ctr'},

  /* --- Caja inferior izquierda (x 34.3 a 111.3).
         Lineas punteadas medidas en:
         42.3 Girado / 47.3 continuacion / 52.2 Domicilio /
         57.1 DOI-TEL / 62.5 Aval / 68.5 Domicilio aval /
         73.3 DOI-TEL aval / 78.2 Firma (manual) /
         82.5 Nombre del Representante.
         y +1.5mm el 2026-11-17 (confirmado en PRUEBA5): el texto
         quedaba pegado contra la linea de ARRIBA de cada fila (p.ej.
         el borde 41.7/46.7/56.2) en vez de apoyarse en su propia
         linea punteada (42.3/47.3/57.1), porque el bottom de la caja
         quedaba corto por los mismos ~0.9mm en cada campo. --- */
  {id:'gdo_nom',  x:50.0,  y:40.5, w:58.0,  h:2.4, cls:'compacto'},
  {id:'gdo_nom2', x:35.0,  y:45.5, w:73.0,  h:2.4, cls:'compacto'},
  {id:'gdo_dom',  x:50.0,  y:50.4, w:58.0,  h:2.4, cls:'compacto'},
  {id:'gdo_doi',  x:46.0,  y:55.3, w:46.0,  h:2.4, cls:'compacto'},
  {id:'gdo_tel',  x:103.5, y:55.3, w:7.3,   h:2.4, cls:'sm compacto'},

  {id:'av_nom',   x:57.0,  y:59.3, w:51.0,  h:3.2},
  {id:'av_dom',   x:50.0,  y:65.2, w:58.0,  h:3.2},
  {id:'av_doi',   x:46.0,  y:70.0, w:46.0,  h:3.2},
  {id:'av_tel',   x:103.5, y:70.0, w:7.3,   h:3.2, cls:'sm'},
  {id:'av_rep',   x:66.0,  y:79.2, w:42.0,  h:3.2},

  /* --- Tabla del banco: celdas y 47.0 a 56.2
         columnas 111.4 | 132.7 | 152.7 | 184.5 | 193.6 --- */
  {id:'bco',      x:111.4, y:49.5, w:21.3,  h:4.5, cls:'ctr'},
  {id:'ofi',      x:132.7, y:49.5, w:20.0,  h:4.5, cls:'ctr'},
  {id:'cta',      x:152.7, y:49.5, w:31.8,  h:4.5, cls:'ctr'},
  {id:'dc',       x:184.5, y:49.5, w:9.1,   h:4.5, cls:'ctr'},

  /* --- Bloque del girador, a la derecha de las etiquetas
         "Nombre / Denominado o" (y 58.5),
         "Razon Social del Girador" (y 62.5),
         "D.O.I." (y 66.5).
         y bajado +1.5mm el 2026-11-10 (55.5->57.0): el texto quedaba
         encima de la celda "Numero de cuenta" del banco. Esa primera
         correccion no fue suficiente en la impresion real, bajado
         +2mm mas (57.0->59.0) el mismo dia. Todavia tocaba la celda
         del banco en PRUEBA5 (2026-11-17): bajado +1.5mm mas
         (59.0->60.5). Si sigue tocando, el problema puede no ser
         este bloque sino el offset global (--oy / Offset ancho). --- */
  {id:'gdr_nom',  x:143.0, y:60.5, w:49.0,  h:3.2, cls:'sm'},
  {id:'gdr_nom2', x:143.0, y:64.5, w:49.0,  h:3.2, cls:'sm'},
  {id:'gdr_doi',  x:122.0, y:68.5, w:70.0,  h:3.2, cls:'sm'}
];

/* Campos que se conservan entre letras (datos propios + calibracion) */
var CAMPOS_FIJOS = ['gdr_nom','gdr_nom2','gdr_doi','bco','ofi','cta','dc','lugar','moneda','ox','oy'];

/* Campos que se limpian al empezar una letra nueva */
var CAMPOS_VARIABLES = [
  'numero','ref','fgiro','fvenc','importe','orden1','orden2',
  'gdo_nom','gdo_nom2','gdo_dom','gdo_doi','gdo_tel',
  'av_nom','av_dom','av_doi','av_tel','av_rep'
];

/* Encabezados en espanol para la plantilla Excel del lote (reemplaza los
   ids crudos de campos.js, que no se entendian sin mirar el codigo). El
   orden es el de CAMPOS_VARIABLES; se usa igual para escribir y para leer
   de vuelta (busqueda inversa etiqueta -> id). */
var CAMPOS_ETIQUETAS = {
  numero:   'Numero',
  ref:      'Referencia del girador',
  fgiro:    'Fecha de giro (texto DD/MM/AAAA)',
  fvenc:    'Vencimiento (texto DD/MM/AAAA)',
  importe:  'Importe (solo numero, sin S/ ni US$)',
  orden1:   'Beneficiario linea 1 (a la orden de)',
  orden2:   'Beneficiario linea 2 (continuacion, si no entra en una linea)',
  gdo_nom:  'Girado - Nombre o razon social',
  gdo_nom2: 'Girado - Continuacion del nombre',
  gdo_dom:  'Girado - Domicilio',
  gdo_doi:  'Girado - D.O.I.',
  gdo_tel:  'Girado - Telefono',
  av_nom:   'Aval - Nombre',
  av_dom:   'Aval - Domicilio',
  av_doi:   'Aval - D.O.I.',
  av_tel:   'Aval - Telefono',
  av_rep:   'Aval - Nombre del representante'
};
