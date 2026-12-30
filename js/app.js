/* ============================================================
   Template logic: render, calibration, persistence, print gate.
   Depends on campos.js and importe-letras.js (loaded first).
   ============================================================ */

var CLAVE_ALMACEN = 'letra_fijos';
var marco, hoja;
var guiasAntesDeImprimir = false;
var loteFilas = [];
var loteIndice = -1;

function val(id){
  var e = document.getElementById(id);
  return e ? String(e.value).trim() : '';
}

function setVal(id, v){
  var e = document.getElementById(id);
  if(e) e.value = v;
}

/* ISO 2026-11-09 from <input type="date"> -> 09/11/2026 on the bill. */
function fechaParaHoja(s){
  var iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if(iso) return iso[3] + '/' + iso[2] + '/' + iso[1];
  return s;
}

function hoyISO(){
  var d = new Date();
  var m = String(d.getMonth() + 1).padStart(2, '0');
  var day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}

function textoCampo(id){
  var v = val(id);
  if(id === 'fgiro' || id === 'fvenc') return fechaParaHoja(v);
  return v;
}

function derivados(){
  var mon = val('moneda') || 'PEN';
  var imp = val('importe');
  var n = parseImporte(imp);
  var letras = isNaN(n) ? '' : importeEnLetras(n, mon);

  /* El formato 100 x 215 tiene una sola linea de 157 mm para el importe
     en letras; ajustar() achica la fuente si no entra. */
  return {
    _imp:    isNaN(n) ? '' : simboloMoneda(mon) + formatoImporte(n),
    _letras: letras
  };
}

function actualizarLetrasVivo(){
  var el = document.getElementById('letrasvivo');
  if(!el) return;
  var extra = derivados();
  var t = extra._letras.trim();
  el.textContent = t || 'Escribe el importe para verlo en letras (es lo que prevalece en la ley).';
}

/* Tamano de letra de cada clase (mm), igual que en css/estilos.css. */
var LETRA_BASE = { sm: 2.4, cab: 2.8, bg: 2.9 };
/* Por debajo de 1,6 mm (~4,5 pt) el texto ya no se lee bien en papel. */
var LETRA_MIN = 1.6;

/* Achica la letra hasta que el texto entre en su casilla. Devuelve true
   si ni con la letra minima entra (el texto saldria cortado). */
function ajustar(el, f){
  if(!el.textContent) return false;
  var base = 2.5;
  (f.cls || '').split(' ').forEach(function(c){
    if(LETRA_BASE[c]) base = LETRA_BASE[c];
  });
  var t = base;
  while(el.scrollWidth > el.clientWidth && t > LETRA_MIN + 0.001){
    t -= 0.1;
    el.style.fontSize = t.toFixed(1) + 'mm';
  }
  return el.scrollWidth > el.clientWidth;
}

/* Ancho en mm de un texto en Arial al tamano dado (mm). */
var lienzoMedida = null;
function anchoTexto(t, fontMm){
  if(!lienzoMedida) lienzoMedida = document.createElement('canvas').getContext('2d');
  lienzoMedida.font = '100px Arial, Helvetica, sans-serif';
  return lienzoMedida.measureText(t).width / 100 * fontMm;
}

/* Si un nombre no entra en una linea con letra legible (>= minMm),
   lo reparte en dos por palabras, lo mas parejo posible. Devuelve
   [linea1, linea2]; linea2 vacia si cabe en una sola. */
function partirEnDos(texto, anchoMm, baseMm, minMm){
  texto = String(texto || '').trim();
  if(!texto || anchoTexto(texto, baseMm) <= anchoMm) return [texto, ''];
  if(anchoTexto(texto, minMm) <= anchoMm * 0.98 && minMm >= baseMm) return [texto, ''];
  var p = texto.split(/\s+/);
  if(p.length < 2) return [texto, ''];
  var mejor = null;
  for(var i = 1; i < p.length; i++){
    var a = p.slice(0, i).join(' '), b = p.slice(i).join(' ');
    var peor = Math.max(anchoTexto(a, baseMm), anchoTexto(b, baseMm));
    if(!mejor || peor < mejor.peor) mejor = {a: a, b: b, peor: peor};
  }
  return [mejor.a, mejor.b];
}

/* Llena la primera linea con todas las palabras que entren (a la letra
   dada) y deja el resto para la segunda. Si ni la primera palabra entra,
   todo queda en la primera linea y ajustar() achica la letra. */
function partirAlAncho(texto, anchoMm, fontMm){
  texto = String(texto || '').trim();
  if(!texto || anchoTexto(texto, fontMm) <= anchoMm * 0.98) return [texto, ''];
  var p = texto.split(/\s+/), i = 0;
  while(i < p.length && anchoTexto(p.slice(0, i + 1).join(' '), fontMm) <= anchoMm * 0.98) i++;
  if(i === 0) return [texto, ''];
  return [p.slice(0, i).join(' '), p.slice(i).join(' ')];
}

function campo(id){
  return CAMPOS.filter(function(c){ return c.id === id; })[0];
}

/* "MZ A LT 4" + "LIMA" -> "MZ A LT 4 - LIMA" (el formato 100 x 215 no
   tiene linea de Localidad). */
function juntar(a, b, sep){
  return [a, b].filter(function(t){ return t; }).join(sep || ' - ');
}

/* Textos que se imprimen distintos a lo escrito (p. ej. el nombre del
   girador repartido en dos lineas si no se lleno "Continuacion"). */
function textosImpresos(){
  var o = {};
  if(!val('gdr_nom2')){
    var l = partirEnDos(val('gdr_nom'), campo('gdr_nom').w, LETRA_BASE.sm, LETRA_BASE.sm);
    o.gdr_nom = l[0]; o.gdr_nom2 = l[1];
  }
  /* Beneficiario: lo que no entra despues de "a la Orden de" sigue en
     la punteada de abajo. */
  var b = partirAlAncho(val('orden1'), campo('orden1').w, 2.5);
  o.orden1 = b[0]; o.orden2 = b[1];
  o.gdo_dom = juntar(val('gdo_dom'), val('gdo_loc'));
  o.av_dom  = juntar(val('av_dom'), val('av_loc'));
  /* Un solo renglon para el representante: nombre y D.O.I. */
  o.gdr_rep = juntar(val('gdr_rep'), val('gdr_rdoi') ? 'D.O.I. ' + val('gdr_rdoi') : '', '   ');
  return o;
}

function pintar(){
  var ox = parseFloat(val('ox'));
  var oy = parseFloat(val('oy'));
  if(isNaN(ox)) ox = CAL_DEF.ox;
  if(isNaN(oy)) oy = CAL_DEF.oy;

  document.documentElement.style.setProperty('--ox', ox + 'mm');
  document.documentElement.style.setProperty('--oy', oy + 'mm');
  hoja.classList.toggle('guias', document.getElementById('guias').checked);

  var extra = derivados();
  marco.innerHTML = '';
  var largos = [];
  var impresos = textosImpresos();

  CAMPOS.forEach(function(f){
    var txt = (f.id.charAt(0) === '_') ? (extra[f.id] || '')
            : (f.id in impresos) ? impresos[f.id] : textoCampo(f.id);
    var d = document.createElement('div');
    d.className = 'c ' + (f.cls || '');
    d.style.left   = f.x + 'mm';
    d.style.top    = f.y + 'mm';
    d.style.width  = f.w + 'mm';
    d.style.height = f.h + 'mm';
    d.textContent  = txt;
    marco.appendChild(d);
    if(ajustar(d, f)) largos.push(etiquetaCampo(f.id));
  });

  var avL = document.getElementById('avisoLargo');
  if(avL) avL.textContent = largos.length
    ? 'No entra completo en el formato (se cortaria al imprimir): ' + largos.join(', ') + '. Abrevia el texto.'
    : '';

  actualizarLetrasVivo();
  marcarFaltantes();
  guardar();
}

function etiquetaCampo(id){
  if(id === '_letras') return 'Importe en letras';
  if(id === '_imp') return 'Importe';
  if(id === 'orden2') return 'Beneficiario (segunda linea)';
  if(id === 'gdo_dom') return 'Girado - Domicilio y localidad';
  if(id === 'av_dom') return 'Aval - Domicilio y localidad';
  if(id === 'gdr_rep') return 'Representante legal y su D.O.I.';
  if(typeof CAMPOS_ETIQUETAS !== 'undefined' && CAMPOS_ETIQUETAS[id]) return CAMPOS_ETIQUETAS[id];
  var e = document.querySelector('label[for="' + id + '"]');
  return e ? e.textContent.replace('*', '').trim() : id;
}

function guardar(){
  try{
    var chk = document.getElementById('recordar');
    if(chk && !chk.checked) return;
    var o = {};
    CAMPOS_FIJOS.forEach(function(k){ o[k] = val(k); });
    o.formato = FORMATO;
    localStorage.setItem(CLAVE_ALMACEN, JSON.stringify(o));
    var ok = document.getElementById('calok');
    if(ok) ok.textContent = 'guardado';
  }catch(e){ /* private mode or blocked storage: ignore */ }
}

function cargar(){
  try{
    var o = JSON.parse(localStorage.getItem(CLAVE_ALMACEN) || '{}');
    /* Calibracion guardada para otro formato de papel (p. ej. el de
       100 x 210): no sirve para este, se arranca desde CAL_DEF. Los
       datos del girador y la cuenta si se conservan. */
    if(o.formato !== FORMATO){ delete o.ox; delete o.oy; }
    CAMPOS_FIJOS.forEach(function(k){
      var e = document.getElementById(k);
      if(e && o[k]) e.value = o[k];
    });
  }catch(e){ /* no saved data: keep HTML defaults */ }
}

/* "001" -> "002", "LC-12" -> "LC-13". Empty if there is no trailing number. */
function siguienteNumero(s){
  var m = /(\d+)$/.exec(String(s || ''));
  if(!m) return '';
  var n = String(parseInt(m[1], 10) + 1);
  while(n.length < m[1].length) n = '0' + n;
  return s.slice(0, m.index) + n;
}

function limpiarVariables(){
  intentoImprimir = false;
  var next = siguienteNumero(val('numero'));
  CAMPOS_VARIABLES.forEach(function(k){
    var e = document.getElementById(k);
    if(e) e.value = '';
  });
  if(next) setVal('numero', next);
  setVal('fgiro', hoyISO());
  pintar();
  var p = document.getElementById('numero');
  if(p) p.focus();
}

function nudge(id, delta){
  var n = parseFloat(val(id));
  if(isNaN(n)) n = 0;
  setVal(id, (n + delta).toFixed(1));
  pintar();
}

function restablecerCalibracion(){
  setVal('ox', String(CAL_DEF.ox));
  setVal('oy', String(CAL_DEF.oy));
  pintar();
}

function copiarCalibracion(){
  var txt = 'ox=' + val('ox') + '  oy=' + val('oy');
  function ok(){
    var n = document.getElementById('calok');
    if(n) n.textContent = 'copiado: ' + txt;
  }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(ok).catch(function(){ window.prompt('Copia estos valores y pégalos en la impresora', txt); });
  }else{
    window.prompt('Copia estos valores y pégalos en la impresora', txt);
  }
}

var CAMPOS_OBLIGATORIOS = [
  {id:'numero',  label:'Número',                      falta:function(){ return !val('numero'); }},
  {id:'fgiro',   label:'Fecha de giro',                falta:function(){ return !val('fgiro'); }},
  {id:'fvenc',   label:'Vencimiento',                  falta:function(){ return !val('fvenc'); }},
  {id:'importe', label:'Importe (número válido)',      falta:function(){ return isNaN(parseImporte(val('importe'))); }},
  {id:'orden1',  label:'Beneficiario (a la orden de)', falta:function(){ return !val('orden1'); }},
  {id:'gdo_nom', label:'Girado (quien debe pagar)',    falta:function(){ return !val('gdo_nom'); }},
  {id:'gdr_nom', label:'Girador (quien emite)',        falta:function(){ return !val('gdr_nom'); }}
];

function camposObligatoriosFaltantes(){
  var falta = [];
  CAMPOS_OBLIGATORIOS.forEach(function(c){
    if(c.falta()) falta.push(c.label);
  });
  return falta;
}

/* Only paints the red "falta" highlight after the first print attempt,
   so a blank new form doesn't look like it's full of errors. */
var intentoImprimir = false;

function marcarFaltantes(){
  if(!intentoImprimir) return;
  CAMPOS_OBLIGATORIOS.forEach(function(c){
    var e = document.getElementById(c.id);
    if(e) e.classList.toggle('falta', c.falta());
  });
}

function mostrarAviso(msg, tipo){
  var el = document.getElementById('aviso');
  if(!el) return;
  el.textContent = msg || '';
  el.className = 'aviso' + (tipo ? ' ' + tipo : '');
}

function descargarPlantillaExcel(){
  var fila = {};
  CAMPOS_VARIABLES.forEach(function(k){ fila[CAMPOS_ETIQUETAS[k]] = ''; });
  fila[CAMPOS_ETIQUETAS.numero]  = 'EJEMPLO';
  fila[CAMPOS_ETIQUETAS.fgiro]   = '17/11/2026';
  fila[CAMPOS_ETIQUETAS.fvenc]   = '18/11/2026';
  fila[CAMPOS_ETIQUETAS.importe] = '1000';
  fila[CAMPOS_ETIQUETAS.orden1]  = 'Nombre de quien recibe el pago (beneficiario)';
  fila[CAMPOS_ETIQUETAS.gdo_nom] = 'Nombre de quien debe pagar (girado)';

  var encabezados = CAMPOS_VARIABLES.map(function(k){ return CAMPOS_ETIQUETAS[k]; });
  var ws = XLSX.utils.json_to_sheet([fila], {header: encabezados});
  ws['!cols'] = encabezados.map(function(){ return {wch: 28}; });
  var wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Letras');
  XLSX.writeFile(wb, 'plantilla_letras.xlsx');
}

/* "17/11/2026" o un objeto Date de Excel -> "2026-11-17" (lo que acepta
   <input type="date">). Usa getUTC*: los Date que entrega SheetJS con
   cellDates representan medianoche UTC, y los getters locales corren el
   dia en zonas con offset negativo (Peru, UTC-5). */
function fechaCeldaAISO(v){
  if(v instanceof Date && !isNaN(v)){
    return v.getUTCFullYear() + '-' + String(v.getUTCMonth() + 1).padStart(2, '0') + '-' + String(v.getUTCDate()).padStart(2, '0');
  }
  var s = String(v == null ? '' : v).trim();
  var dmy = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/.exec(s);
  if(dmy) return dmy[3] + '-' + dmy[2].padStart(2, '0') + '-' + dmy[1].padStart(2, '0');
  var iso = /^(\d{4}-\d{2}-\d{2})/.exec(s);
  if(iso) return iso[1];
  return '';
}

function valorCeldaExcel(v, id){
  if(v === undefined || v === null) return '';
  if(id === 'fgiro' || id === 'fvenc') return fechaCeldaAISO(v);
  if(id === 'numero'){
    var t = String(v).trim();
    if(/^\d+$/.test(t) && t.length < 3) t = t.padStart(3, '0');
    return t;
  }
  return String(v).trim();
}

/* objetos: filas del Excel ya como {etiqueta: valor}, via XLSX.utils.sheet_to_json.
   Traduce etiquetas en espanol de vuelta a los ids internos y salta la fila
   de ejemplo de la plantilla y las filas sin numero. */
function procesarFilasExcel(objetos){
  var invertido = {};
  Object.keys(CAMPOS_ETIQUETAS).forEach(function(k){ invertido[CAMPOS_ETIQUETAS[k]] = k; });
  /* Encabezado de plantillas hechas para el formato de 100 x 210. */
  invertido['Beneficiario linea 1 (a la orden de)'] = 'orden1';

  var filas = [];
  objetos.forEach(function(obj){
    var numeroCelda = obj[CAMPOS_ETIQUETAS.numero];
    var numeroTxt = String(numeroCelda == null ? '' : numeroCelda).trim();
    if(!numeroTxt || numeroTxt.toUpperCase() === 'EJEMPLO') return;

    var fila = {};
    Object.keys(obj).forEach(function(etiqueta){
      var id = invertido[etiqueta];
      if(id) fila[id] = valorCeldaExcel(obj[etiqueta], id);
    });
    filas.push(fila);
  });
  return filas;
}

/* "001" + 59 -> "060" (conserva el ancho y los ceros a la izquierda).
   Sin digitos al final, no hay nada que incrementar: se repite igual. */
function numeroSerie(base, i){
  var m = /^(.*?)(\d+)$/.exec(String(base || ''));
  if(!m) return base;
  var ancho = m[2].length;
  var s = String(parseInt(m[2], 10) + i);
  while(s.length < ancho) s = '0' + s;
  return m[1] + s;
}

/* Suma meses/dias a una fecha ISO (yyyy-mm-dd) usando aritmetica UTC de
   Date, que ya normaliza el desborde de mes/dia solo. */
function isoSumar(iso, meses, dias){
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if(!m) return iso;
  var d = new Date(Date.UTC(+m[1], +m[2] - 1 + (meses || 0), +m[3] + (dias || 0)));
  return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
}

function actualizarSerieUI(){
  var dias = document.getElementById('serieDias');
  if(dias) dias.style.display = (val('serieVenc') === 'dias') ? '' : 'none';
}

function generarSerie(){
  var base = {};
  CAMPOS_VARIABLES.forEach(function(k){ base[k] = val(k); });

  var inicio = val('serieInicio') || base.numero || '001';
  var cantidad = parseInt(val('serieCantidad'), 10);
  if(isNaN(cantidad) || cantidad < 1) cantidad = 1;
  if(cantidad > 500) cantidad = 500;
  var modo = val('serieVenc');
  var dias = parseInt(val('serieDiasValor'), 10) || 0;

  var filas = [];
  for(var i = 0; i < cantidad; i++){
    var fila = {};
    CAMPOS_VARIABLES.forEach(function(k){ fila[k] = base[k]; });
    fila.numero = numeroSerie(inicio, i);
    if(modo === 'mensual') fila.fvenc = isoSumar(base.fvenc, i, 0);
    else if(modo === 'dias' && dias) fila.fvenc = isoSumar(base.fvenc, 0, i * dias);
    filas.push(fila);
  }

  loteFilas = filas;
  var info = document.getElementById('loteInfo');
  if(info) info.textContent = filas.length + ' letras generadas en serie (' + filas[0].numero + ' a ' + filas[filas.length - 1].numero + ').';
  cargarFilaLote(0);
}

function actualizarLoteUI(){
  var nav = document.getElementById('loteNav');
  var contador = document.getElementById('loteContador');
  if(!nav || !contador) return;
  if(!loteFilas.length){
    nav.style.display = 'none';
    return;
  }
  nav.style.display = '';
  contador.textContent = 'Letra ' + (loteIndice + 1) + ' de ' + loteFilas.length;
}

function cargarFilaLote(i){
  if(i < 0 || i >= loteFilas.length) return;
  loteIndice = i;
  var fila = loteFilas[i];
  CAMPOS_VARIABLES.forEach(function(campo){
    setVal(campo, Object.prototype.hasOwnProperty.call(fila, campo) ? fila[campo] : '');
  });
  intentoImprimir = false;
  pintar();
  actualizarLoteUI();
}

function loteSiguiente(){
  if(loteIndice + 1 < loteFilas.length) cargarFilaLote(loteIndice + 1);
}

function loteAnterior(){
  if(loteIndice - 1 >= 0) cargarFilaLote(loteIndice - 1);
}

function salirLote(){
  loteFilas = [];
  loteIndice = -1;
  actualizarLoteUI();
  var info = document.getElementById('loteInfo');
  if(info) info.textContent = '';
  var fileInput = document.getElementById('excelFile');
  if(fileInput) fileInput.value = '';
}

function imprimirLetra(){
  intentoImprimir = true;
  marcarFaltantes();
  var falta = camposObligatoriosFaltantes();
  if(falta.length){
    mostrarAviso('Falta: ' + falta.join(', ') + '.', 'warn');
    if(!window.confirm('Falta completar:\n- ' + falta.join('\n- ') + '\n\n¿Imprimir igual? El papel valorizado no se recupera.')){
      return;
    }
  }else{
    mostrarAviso('Abre el diálogo de Chrome: papel Letra 100x215, escala 100 %, márgenes Ninguno, encabezados desactivados.', 'ok');
  }
  window.print();
}

function normalizarImporte(){
  var el = document.getElementById('importe');
  if(!el) return;
  var n = parseImporte(el.value);
  if(!isNaN(n)) el.value = n.toFixed(2);
  pintar();
}

document.addEventListener('DOMContentLoaded', function(){
  marco = document.getElementById('marco');
  hoja  = document.getElementById('hoja');

  document.getElementById('ox').value = CAL_DEF.ox;
  document.getElementById('oy').value = CAL_DEF.oy;

  document.querySelectorAll('input,select,textarea').forEach(function(e){
    e.addEventListener('input',  pintar);
    e.addEventListener('change', pintar);
  });

  var imp = document.getElementById('importe');
  if(imp) imp.addEventListener('blur', normalizarImporte);

  var excelInput = document.getElementById('excelFile');
  if(excelInput) excelInput.addEventListener('change', function(e){
    var file = e.target.files && e.target.files[0];
    if(!file) return;
    var info = document.getElementById('loteInfo');
    var reader = new FileReader();
    reader.onload = function(ev){
      var libro, hoja0, objetos;
      try{
        libro = XLSX.read(new Uint8Array(ev.target.result), {type: 'array'});
        hoja0 = libro.Sheets[libro.SheetNames[0]];
        objetos = XLSX.utils.sheet_to_json(hoja0, {defval: '', raw: false, dateNF: 'dd/mm/yyyy'});
      }catch(err){
        if(info) info.textContent = 'No se pudo leer el Excel: ' + err.message;
        return;
      }
      loteFilas = procesarFilasExcel(objetos);
      if(!loteFilas.length){
        if(info) info.textContent = 'El Excel no tiene filas de datos (¿falta la columna "' + CAMPOS_ETIQUETAS.numero + '" o solo quedó la fila de ejemplo?).';
        return;
      }
      if(info) info.textContent = loteFilas.length + ' letras cargadas de "' + file.name + '".';
      cargarFilaLote(0);
    };
    reader.readAsArrayBuffer(file);
  });

  var serieVencSel = document.getElementById('serieVenc');
  if(serieVencSel) serieVencSel.addEventListener('change', actualizarSerieUI);
  actualizarSerieUI();

  /* CAL_DEF primero: cargar() solo pisa ox/oy si hay una calibracion
     guardada para este mismo formato de papel. */
  setVal('ox', String(CAL_DEF.ox));
  setVal('oy', String(CAL_DEF.oy));
  cargar();
  if(!val('fgiro')) setVal('fgiro', hoyISO());

  var err = verificarImporteEnLetras();
  if(err){
    mostrarAviso('Error interno en importe en letras: ' + err, 'warn');
    console.error(err);
  }

  pintar();

  window.addEventListener('beforeprint', function(){
    guiasAntesDeImprimir = document.getElementById('guias').checked;
    document.getElementById('guias').checked = false;
    pintar();
  });
  window.addEventListener('afterprint', function(){
    document.getElementById('guias').checked = guiasAntesDeImprimir;
    pintar();
    if(loteFilas.length && loteIndice < loteFilas.length - 1){
      loteSiguiente();
      mostrarAviso('Siguiente: Letra ' + (loteIndice + 1) + ' de ' + loteFilas.length + '. Carga la hoja y toca Imprimir.', 'ok');
    }else if(loteFilas.length){
      mostrarAviso('Lote terminado: ' + loteFilas.length + ' letras.', 'ok');
    }
  });
});
