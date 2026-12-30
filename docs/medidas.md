# Medidas del formato preimpreso — 115 × 210 mm

Formato vigente desde el 2026-12-14. Todas las cifras salen del escaneo
`NUEVA LETRA.jpeg` (hoja A4 a ~137 dpi, 5,386 px/mm), girado a orientación de lectura.
El escaneo recorta ~2 mm de dos bordes del papel; esos bordes se reconstruyeron a
partir de las marcas de corte. Error estimado: ±0,5 mm (lo absorbe la calibración).

El origen (0,0) es la **esquina del papel** (este formato no tiene un marco impreso
alrededor de todo, como el de 100 × 210).

- Eje **x**: a lo largo. 0 = extremo "Cláusulas Especiales", 210 = extremo "Moneda e Importe".
- Eje **y**: a lo ancho. 0 = borde del lado de la cabecera NUMERO, 115 = borde "No escribir debajo".

## Diferencias con el formato anterior (100 × 210)

- Papel 15 mm más ancho.
- En la cabecera **FECHA DE GIRO va antes que LUGAR DE GIRO** (estaban al revés).
- "A la orden de" tiene **una sola línea** (ya no hay campo de continuación).
- El importe en letras va en **una sola línea** de 135 mm, después de "La cantidad de".
- El bloque del girado se llama **Aceptante** y suma **Localidad**. El teléfono ahora
  tiene ~28 mm (antes 7 mm).
- El **Aval** suma Localidad y pierde "Nombre del representante" (ahora hay Firma a mano).
- El **girador** suma "Nombre del Representante Legal" y su D.O.I.
- Hay una caja vacía arriba de la cabecera (y 6,5–15,6) y dos firmas de ACEPTANTE
  junto a las cláusulas: no se llenan.

## Líneas horizontales (y, en mm)

| y | Qué es |
|---|---|
| 6,5 – 15,6 | Caja vacía superior |
| 16,9 | Borde superior de la cabecera |
| 21,4 | Línea bajo los títulos de columna |
| 25,9 | Línea bajo DIA/MES/AÑO (Fecha de giro y Vencimiento) |
| 34,2 | Borde inferior de la cabecera |
| 38,5 | Punteada "...a la Orden de" (x 139,3 a 201,4) |
| 40,4 – 45,7 | Caja "La cantidad de" (la etiqueta termina en x 65,7) |
| 50,3 | Borde superior de la caja Aceptante / banco |
| 57,3 · 60,6 | Punteadas: nombre del Aceptante y continuación |
| 64,0 | Punteada: Domicilio |
| 67,3 | Punteada: (continuación) · Localidad |
| 70,8 | Punteada: D.O.I. · Teléfono |
| 71,6 | Borde inferior de la caja Aceptante |
| 55,9 / 59,7 / 63,9 | Tabla del banco: borde superior / bajo títulos / borde inferior |
| 73,5 – 95,5 | Caja Aval Permanente |
| 80,9 · 84,3 · 87,7 | Punteadas: nombre · Domicilio · continuación |
| 91,1 · 94,5 | Punteadas: Localidad · Teléfono / D.O.I. · Firma |
| 65,5 – 96 | Caja del girador |
| 70,2 · 73,2 | Base de "Nombre o Razón Social del Girador" · "D.O.I." |
| 81,4 | Líneas de firma (a mano) |
| 89,5 · 92,0 | Base de "Nombre del Representante Legal" · "D.O.I." |
| 98,1 | Línea "No escribir ni firmar debajo de esta línea" |

## Líneas verticales (x, en mm)

### Cabecera
| x | Qué es |
|---|---|
| 47,4 | Borde izquierdo |
| 72,5 | NUMERO \| REF. DEL GIRADOR |
| 99,2 | REF. DEL GIRADOR \| FECHA DE GIRO |
| 125,9 | FECHA DE GIRO \| LUGAR DE GIRO |
| 152,5 | LUGAR DE GIRO \| FECHA DE VENCIMIENTO |
| 179,2 | FECHA DE VENCIMIENTO \| MONEDA E IMPORTE |
| 201,9 | Borde derecho |

### Tabla del banco
| x | Qué es |
|---|---|
| 125,4 | Borde izquierdo (también borde de la caja del girador) |
| 139,0 | BANCO \| OFICINA |
| 154,5 | OFICINA \| NUMERO DE CUENTA |
| 185,0 | NUMERO DE CUENTA \| DC |
| 201,9 | Borde derecho |

## Regla de posición de los campos sobre punteadas

Campos con `cls:'compacto'` (h 2,4): `y = punteada − 2,4`. La base del texto queda
sobre los puntos, igual que en el formato anterior confirmado en PRUEBA5.

## Calibración

(Histórico) `CAL_DEF = {ox: 57, oy: 0.5}` fue el primer punto de partida, con el parche A4.
Sale de la calibración confirmada del formato anterior (61 / 5,5 con el marco a
3,9 / 4,95 mm del papel → la impresora corre +2,9 mm a lo largo y −0,55 mm a lo ancho).
La calibración guardada del papel de 100 × 210 se descarta sola al abrir la página.

**2026-12-17:** `oy` pasa a **−2,5** (`CAL_DEF = {ox: 57, oy: -2.5}`, `FORMATO = '115x210-v2'`
para descartar el 0,5 guardado). En `letranuevamala.pdf` la cabecera y la tabla del banco
cayeron ~3 mm hacia el borde "No escribir debajo". Esa hoja tenía dos impresiones encimadas,
así que el ajuste es aproximado: falta confirmarlo en hoja limpia.

**2026-12-18 — causa real encontrada.** En `BRN94DDF8B97B57_000008.pdf` todo el contenido
salió al **65,6 %** (= 210 / 320): la impresora ya tiene el papel de 115 × 210, y la página
de 320 mm del parche A4 (`BASE_OX = −60`) se encogía para entrar y se centraba a lo ancho.
Por eso las fechas caían en la línea "a la Orden de" y todo se veía diminuto; ningún
offset lo podía arreglar. Se quitó el parche: `@page` 115 × 210, sin `BASE_OX`.
Deshaciendo la escala sobre esa hoja, la impresora corre ~+0,6 mm a lo largo y entre
−0,9 y +0,8 mm a lo ancho → `CAL_DEF = {ox: 0.5, oy: 0}`, `FORMATO = '115x210-v3'`.
Los números de offset ya **no** son comparables con los de antes (57 / −2,5).
Al imprimir: escala **100 %**, márgenes **Ninguno**.

Legibilidad (mismo día): cabecera a 2,8 mm, importe 2,9 mm en negrita, girador 2,4 mm.
`ajustar()` no baja de 1,6 mm; si un texto no entra ni así, la pantalla avisa qué campo abreviar.

**2026-12-18, `BRN94DDF8B97B57_000014.pdf`** (primera hoja al 100 %, con 0,5 / 0): todo bien salvo
el girador. Las bases del texto salen más arriba que lo diseñado, y más cuanto más cerca del
extremo del importe (−0,1 mm en x 60, −0,9 mm en x 190): la hoja entra ~0,4° torcida. En la caja
del girador eso dejaba el nombre 1,1 mm y el D.O.I. 0,6 mm por encima de sus etiquetas (bases
medidas en el formato: 70,5 y 73,5). Se bajaron esos campos y los del representante 0,9–1,3 mm,
el ancho termina 1 mm antes del borde, y si no se llena "Continuación" un nombre largo se
reparte solo en dos líneas (nombre arriba, resto en la línea del D.O.I.).

## Limitaciones conocidas

1. **Zona muerta de impresión**: la Epson L5590 no imprime los últimos ~14 mm del borde
   de salida. El recibo entra con "Cláusulas Especiales" al final; el primer dato
   está en x 47.
2. **Beneficiario en una sola línea de 62 mm**: un nombre largo se imprime con letra
   más chica (mínimo 1,6 mm; por debajo la pantalla avisa).

## Formato 100 × 215 mm (2026-12-30)

En `nuevaletra.pdf` se vio que la letra cambió de diseño y de tamaño: **100 × 215 mm**, con
LUGAR DE GIRO antes que FECHA DE GIRO, el beneficiario en dos punteadas ("a la Orden de" y la
de "La cantidad de"), sin líneas de Localidad y con el representante del girador en un solo
renglón. Esa hoja se imprimió con la plantilla de 115 × 210 y con encabezados de Chrome
activados (salió el título "Letra de Cambio — 115 x 210 mm"), así que no sirve para medir el
desfase de la impresora.

Medidas tomadas del escaneo a 300 dpi (la hoja mide 1178 × 2557 px; el eje largo del escáner
estira ~0,6 % y se corrigió a 215 mm). El mapa completo está en `js/campos.js`.
`@page` y `.hoja` pasan a 100 × 215, `FORMATO = '100x215-v1'`, `CAL_DEF = {ox: 0.5, oy: 0}`
(el desfase aprobado de la impresora en la hoja 000014).

- Localidad del girado y del aval se imprime después del domicilio ("MZ A LT 4 - LIMA").
- Beneficiario: lo que no entra en los 68 mm después de "a la Orden de" pasa a la punteada de abajo.
- Representante del girador: nombre y D.O.I. juntos en el renglón "Representante(s)".
