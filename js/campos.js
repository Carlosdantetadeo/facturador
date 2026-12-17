/* ============================================================
   MAPA DE CAMPOS - formato NUEVO 115 x 210 mm (desde 2026-12-14)
   Coordenadas en milimetros, medidas sobre el escaneo "NUEVA LETRA.jpeg"
   (A4 a ~137 dpi, 5.386 px/mm). Ver docs/medidas.md.

   El origen (0,0) es la ESQUINA DEL PAPEL (este formato no tiene un
   marco impreso que lo rodee todo, como el de 100 x 210):
   Eje x : a lo largo  (0 = extremo "Clausulas Especiales",
                        210 = extremo "Moneda e Importe")
   Eje y : a lo ancho  (0 = borde del lado de la cabecera NUMERO,
                        115 = borde del lado "No escribir debajo")

   El desfase impresora->papel se corrige con CAL_DEF (ox, oy),
   copiados a --ox y --oy. Son los unicos numeros de calibracion.

   Los ids que empiezan con "_" son campos calculados, no se
   escriben a mano: los produce derivados() en app.js.
   ============================================================ */

/* Identifica el formato para el que se guardo la calibracion en el
   navegador. Si no coincide, app.js descarta el ox/oy guardado (era del
   papel de 100 x 210) y arranca desde CAL_DEF. */
/* -v2 (2026-12-17): fuerza a descartar el oy 0.5 guardado y tomar el
   nuevo CAL_DEF.oy. */
var FORMATO = '115x210-v2';

/* Punto de partida, NO confirmado en papel todavia. Sale de la
   calibracion confirmada del formato anterior (PRUEBA5: 61 / 5.5 con
   el marco a 3.9 / 4.95 mm del papel), que da un corrimiento propio de
   la impresora de +2.9 mm a lo largo y -0.55 mm a lo ancho. Restado
   aqui porque ahora el origen es el papel, no el marco.
   Hay que confirmarlo con una prueba en hoja blanca de 11.5 x 21 cm. */
/* 2026-12-17: oy 0.5 -> -2.5. En letranuevamala.pdf (letra 005) la
   cabecera y la tabla del banco cayeron ~3 mm hacia el lado
   "No escribir debajo". ox sin cambio. Pendiente confirmar en hoja limpia. */
var CAL_DEF = { ox: 57, oy: -2.5 };

/* TEMPORARY A4 WORKAROUND (2026-11-10): the printer is still printing
   onto a paper size of A4 (210x297mm) because no true custom paper
   size is set up, and the printer's own length handling pushes content
   down by tens of mm to compensate. BASE_OX shifts the real offset so
   the "Offset largo" field can work from a human-friendly number, and
   css/estilos.css grows the print area so content isn't clipped.
   REMOVE this (set back to 0) once the printer has a real 115x210mm
   paper size and prints onto it directly. */
var BASE_OX = -60;

var CAMPOS = [

  /* --- Cabecera: 6 columnas. Separadores medidos en
         47.4 | 72.5 | 99.2 | 125.9 | 152.5 | 179.2 | 201.9
         OJO: en este formato FECHA DE GIRO va antes que LUGAR DE GIRO.
         Etiquetas y 16.9-21.4, linea DIA/MES/ANO y 25.9,
         borde inferior y 34.2. Llenado centrado en y 26-34. --- */
  {id:'numero',   x:47.4,  y:26.6, w:25.1,  h:5.2, cls:'ctr'},
  {id:'ref',      x:72.5,  y:26.6, w:26.7,  h:5.2, cls:'ctr'},
  {id:'fgiro',    x:99.2,  y:26.6, w:26.7,  h:5.2, cls:'ctr'},
  {id:'lugar',    x:125.9, y:26.6, w:26.6,  h:5.2, cls:'ctr'},
  {id:'fvenc',    x:152.5, y:26.6, w:26.7,  h:5.2, cls:'ctr'},
  {id:'_imp',     x:179.2, y:26.6, w:22.7,  h:5.2, cls:'ctr bg'},

  /* --- "...a la Orden de": el texto impreso termina en x 138,
         la linea punteada va de x 139.3 a 201.4 en y 38.5.
         Solo hay UNA linea (la caja del importe esta justo debajo),
         por eso ya no existe orden2.
         Regla de los campos 'compacto': y = punteada - 2.4, deja la
         base del texto ~0.3 mm sobre los puntos. --- */
  {id:'orden1',   x:139.3, y:36.1, w:62.0,  h:2.4, cls:'compacto'},

  /* --- Caja "La cantidad de": y 40.4 a 45.7, la etiqueta termina en
         x 65.7. Una sola linea de 134 mm (antes eran dos de 157);
         ajustar() achica la fuente si un importe largo no entra. --- */
  {id:'_letras',  x:66.0,  y:41.0, w:135.0, h:3.4, cls:'ctr'},

  /* --- Caja "Aceptante" (el girado), x 47.4 a ~122, y 50.3 a 71.6.
         Punteadas en y 57.3 (nombre) / 60.6 (continuacion) /
         64.0 Domicilio / 67.3 ... Localidad / 70.8 D.O.I. - Telefono --- */
  {id:'gdo_nom',  x:50.0,  y:54.9, w:71.0,  h:2.4, cls:'compacto'},
  {id:'gdo_nom2', x:50.0,  y:58.2, w:71.0,  h:2.4, cls:'compacto'},
  {id:'gdo_dom',  x:62.0,  y:61.6, w:59.0,  h:2.4, cls:'compacto'},
  {id:'gdo_loc',  x:95.0,  y:64.9, w:26.0,  h:2.4, cls:'compacto'},
  {id:'gdo_doi',  x:56.5,  y:68.4, w:26.0,  h:2.4, cls:'compacto'},
  {id:'gdo_tel',  x:93.5,  y:68.4, w:27.5,  h:2.4, cls:'compacto'},

  /* --- Caja "Aval Permanente", y 73.5 a 95.5.
         Punteadas en y 80.9 (nombre) / 84.3 Domicilio /
         87.7 (continuacion, sin campo) / 91.1 Localidad - Telefono /
         94.5 D.O.I. - Firma (a mano). Ya no hay "Nombre del
         representante" del aval en este formato. --- */
  {id:'av_nom',   x:50.0,  y:78.5, w:71.0,  h:2.4, cls:'compacto'},
  {id:'av_dom',   x:61.5,  y:81.9, w:59.5,  h:2.4, cls:'compacto'},
  {id:'av_loc',   x:61.5,  y:88.7, w:20.5,  h:2.4, cls:'compacto'},
  {id:'av_tel',   x:92.8,  y:88.7, w:28.0,  h:2.4, cls:'compacto'},
  {id:'av_doi',   x:57.0,  y:92.1, w:24.5,  h:2.4, cls:'compacto'},

  /* --- Tabla del banco: celdas y 59.7 a 63.9
         columnas 125.4 | 139.0 | 154.5 | 185.0 | 201.9 --- */
  {id:'bco',      x:125.4, y:60.0, w:13.6,  h:3.6, cls:'ctr'},
  {id:'ofi',      x:139.0, y:60.0, w:15.5,  h:3.6, cls:'ctr'},
  {id:'cta',      x:154.5, y:60.0, w:30.5,  h:3.6, cls:'ctr'},
  {id:'dc',       x:185.0, y:60.0, w:16.9,  h:3.6, cls:'ctr'},

  /* --- Caja del girador, x 125.4 a 201.5, y 65.5 a 96.
         "Nombre o Razon Social del Girador" base y 70.2, termina x 163.8
         "D.O.I."                            base y 73.2, termina x 134.6
         Lineas de firma en y 81.4 (a mano).
         "Nombre del Representante Legal"    base y 89.5, termina x 163.4
         "D.O.I."                            base y 92.0
         El nombre sigue en la linea del D.O.I., alineado bajo si mismo.
         Campos 'sm' (h 3.2): base del texto = y + 2.33. --- */
  {id:'gdr_nom',  x:165.0, y:67.9, w:36.0,  h:3.2, cls:'sm'},
  {id:'gdr_nom2', x:165.0, y:70.9, w:36.0,  h:3.2, cls:'sm'},
  {id:'gdr_doi',  x:136.0, y:70.9, w:28.0,  h:3.2, cls:'sm'},
  {id:'gdr_rep',  x:165.0, y:87.2, w:36.0,  h:3.2, cls:'sm'},
  {id:'gdr_rdoi', x:136.0, y:89.7, w:28.0,  h:3.2, cls:'sm'}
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
