/* ============================================================
   MAPA DE CAMPOS - formato 100 x 215 mm (desde 2026-12-30)
   Coordenadas en milimetros, medidas sobre el escaneo "nuevaletra.pdf"
   (A4 a 300 dpi; la hoja mide 1178 x 2557 px = 100 x 215 mm, el eje
   largo del escaner estira ~0,6 %, ya corregido). Ver docs/medidas.md.

   El origen (0,0) es la ESQUINA DEL PAPEL:
   Eje x : a lo largo  (0 = extremo "Clausulas Especiales",
                        215 = extremo "Moneda e Importe")
   Eje y : a lo ancho  (0 = borde del lado de la cabecera NUMERO,
                        100 = borde del lado "No escribir debajo")

   El desfase impresora->papel se corrige con CAL_DEF (ox, oy),
   copiados a --ox y --oy. Son los unicos numeros de calibracion.

   Los ids que empiezan con "_" son campos calculados, no se
   escriben a mano: los produce derivados() en app.js. orden2 tampoco
   tiene casilla propia: es lo que no entra en orden1 (textosImpresos).
   ============================================================ */

/* Identifica el formato para el que se guardo la calibracion en el
   navegador. Si no coincide, app.js descarta el ox/oy guardado y
   arranca desde CAL_DEF. */
var FORMATO = '100x215-v1';

/* Desfase de la impresora (Epson L5590, bandeja posterior) medido en
   el formato de 115 x 210 y aprobado el 2026-12-18 (hoja 000014): es
   propio de la impresora, no del papel, asi que se arranca con el
   mismo. Confirmar con una hoja impresa al 100 %. */
var CAL_DEF = { ox: 0.5, oy: 0 };

var CAMPOS = [

  /* --- Cabecera: 6 columnas. Separadores medidos en
         48.3 | 75.3 | 102.0 | 128.7 | 155.6 | 182.2 | 208.3
         OJO: en este formato LUGAR DE GIRO va antes que FECHA DE GIRO.
         Borde superior y 7.0, etiquetas hasta y 10.1, linea
         DIA/MES/ANO y 13.2, borde inferior y 20.8. --- */
  {id:'numero',   x:48.3,  y:14.4, w:27.0,  h:5.2, cls:'ctr cab'},
  {id:'ref',      x:75.3,  y:14.4, w:26.7,  h:5.2, cls:'ctr cab'},
  {id:'lugar',    x:102.0, y:14.4, w:26.7,  h:5.2, cls:'ctr cab'},
  {id:'fgiro',    x:128.7, y:14.4, w:26.9,  h:5.2, cls:'ctr cab'},
  {id:'fvenc',    x:155.6, y:14.4, w:26.6,  h:5.2, cls:'ctr cab'},
  {id:'_imp',     x:182.2, y:14.4, w:26.1,  h:5.2, cls:'ctr bg'},

  /* --- "...a la Orden de": el texto impreso termina en x 138.2 y la
         punteada sigue hasta x 208 en y 24.15. La punteada de abajo
         (y 29.7) va de x 48.5 hasta "La cantidad de" (x 193) y es la
         continuacion: si el nombre no entra en orden1, el resto pasa
         a orden2 (textosImpresos en app.js).
         Regla de los campos 'compacto': y = punteada - 2.4, deja la
         base del texto ~0.3 mm sobre los puntos. --- */
  {id:'orden1',   x:139.5, y:21.75, w:68.0, h:2.4, cls:'compacto'},
  {id:'orden2',   x:49.5,  y:27.3,  w:142.5, h:2.4, cls:'compacto'},

  /* --- Caja de "La cantidad de": x 48.4 a 208.6, y 30.6 a 40.0.
         Una linea centrada; ajustar() achica si no entra. --- */
  {id:'_letras',  x:50.0,  y:33.6, w:157.0, h:3.4, cls:'ctr'},

  /* --- Caja del girado, x 48.4 a 125.4, y 45.0 a 92.9.
         Punteadas (terminan en x 122.5):
           49.2 "Girado..." (etiqueta hasta x 57.3)
           54.1 continuacion del nombre
           58.9 "Domicilio..." (hasta x 60.2)
           63.75 "D.O.I. ..." (hasta x 55.6) / "TEL.:" (x 96.2 a 101.4)
         Este formato no tiene "Localidad": se imprime a continuacion
         del domicilio (textosImpresos). --- */
  {id:'gdo_nom',  x:59.0,  y:46.8,  w:63.5,  h:2.4, cls:'compacto'},
  {id:'gdo_nom2', x:51.0,  y:51.7,  w:71.5,  h:2.4, cls:'compacto'},
  {id:'gdo_dom',  x:61.5,  y:56.5,  w:61.0,  h:2.4, cls:'compacto'},
  {id:'gdo_doi',  x:57.0,  y:61.35, w:38.5,  h:2.4, cls:'compacto'},
  {id:'gdo_tel',  x:102.5, y:61.35, w:20.0,  h:2.4, cls:'compacto'},

  /* --- Aval permanente, en la misma caja:
           "Aval Permanente:" base y 70.4, etiqueta hasta x 69.1 (sin puntos)
           75.7 "Domicilio..." / 80.6 "D.O.I. ... TEL.:" /
           85.4 "Firma" (a mano) / 90.3 "Nombre del Representante"
           (hasta x 78.7; sin campo en el formulario). --- */
  {id:'av_nom',   x:70.5,  y:68.0,  w:52.0,  h:2.4, cls:'compacto'},
  {id:'av_dom',   x:61.5,  y:73.3,  w:61.0,  h:2.4, cls:'compacto'},
  {id:'av_doi',   x:57.0,  y:78.15, w:38.5,  h:2.4, cls:'compacto'},
  {id:'av_tel',   x:102.5, y:78.15, w:20.0,  h:2.4, cls:'compacto'},

  /* --- Tabla del banco: x 125.4 a 208.6. Titulo y 45.0-48.6,
         etiquetas 48.6-53.65, celdas y 53.65 a 63.5.
         Columnas 125.4 | 147.0 | 167.2 | 199.2 | 208.6 --- */
  {id:'bco',      x:125.4, y:56.8, w:21.6,  h:3.6, cls:'ctr'},
  {id:'ofi',      x:147.0, y:56.8, w:20.2,  h:3.6, cls:'ctr'},
  {id:'cta',      x:167.2, y:56.8, w:32.0,  h:3.6, cls:'ctr'},
  {id:'dc',       x:199.2, y:56.8, w:9.4,   h:3.6, cls:'ctr'},

  /* --- Caja del girador, x 125.4 a 207.7, y 63.5 a 92.9.
         "Nombre / Denominado o"            base y 66.8, termina x 153.8
         "Razon Social del Girador"         base y 70.8, termina x 154.5
         "D.O.I."                           base y 74.7, termina x 133.4
         Lineas de firma en y 80.1 (a mano).
         "Nombre / del"                     base y 86.3
         "Representante(s)"                 base y 90.4, termina x 146.2
         El nombre ocupa las dos primeras lineas; el representante y su
         D.O.I. van juntos en la ultima (no hay D.O.I. aparte).
         Campos 'sm' (h 3.2, letra 2.4 mm): base del texto = y + 2.43. --- */
  {id:'gdr_nom',  x:155.5, y:64.4, w:51.5,  h:3.2, cls:'sm'},
  {id:'gdr_nom2', x:156.0, y:68.4, w:51.0,  h:3.2, cls:'sm'},
  {id:'gdr_doi',  x:135.0, y:72.3, w:72.0,  h:3.2, cls:'sm'},
  {id:'gdr_rep',  x:147.5, y:88.0, w:59.5,  h:3.2, cls:'sm'}
];

/* Campos que se conservan entre letras (datos propios + calibracion) */
var CAMPOS_FIJOS = ['gdr_nom','gdr_nom2','gdr_doi','gdr_rep','gdr_rdoi','bco','ofi','cta','dc','lugar','moneda','ox','oy'];

/* Campos que se limpian al empezar una letra nueva */
var CAMPOS_VARIABLES = [
  'numero','ref','fgiro','fvenc','importe','orden1',
  'gdo_nom','gdo_nom2','gdo_dom','gdo_loc','gdo_doi','gdo_tel',
  'av_nom','av_dom','av_loc','av_doi','av_tel'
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
  orden1:   'Beneficiario (a la orden de)',
  gdo_nom:  'Girado - Nombre o razon social',
  gdo_nom2: 'Girado - Continuacion del nombre',
  gdo_dom:  'Girado - Domicilio',
  gdo_loc:  'Girado - Localidad',
  gdo_doi:  'Girado - D.O.I.',
  gdo_tel:  'Girado - Telefono',
  av_nom:   'Aval - Nombre',
  av_dom:   'Aval - Domicilio',
  av_loc:   'Aval - Localidad',
  av_doi:   'Aval - D.O.I.',
  av_tel:   'Aval - Telefono'
};
