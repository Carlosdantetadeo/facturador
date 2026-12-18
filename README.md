# Llenado de letras de cambio — formato 115 × 210 mm

Plantilla para imprimir sobre letras de cambio preimpresas (formato autorizado,
11,5 × 21 cm; hasta el 2026-12-14 era de 10 × 21 cm) con una Epson L5590 por la bandeja posterior.

No usa Word. Cada dato se posiciona en milímetros absolutos sobre la hoja, de modo
que cae siempre en el mismo sitio sin importar la fuente, la versión del navegador
ni la PC. Las coordenadas salen de medir el formato escaneado a 300 dpi.

## Uso diario

1. Doble clic en `abrir.bat` (abre Chrome). O abrir `index.html` en Chrome.
2. Completar **una vez** los datos del girador y la cuenta. Quedan guardados en esta PC.
3. Llenar número, fechas, importe, beneficiario y girado. El importe en letras se arma solo;
   revísalo bajo el campo Importe antes de imprimir.
4. Botón **Imprimir**. Si falta un dato clave, avisa y pide confirmación.
5. En el diálogo de Chrome usa la tabla de abajo. **Escala 100 %** y **márgenes Ninguno**.
6. Botón **Letra nueva**: limpia lo variable, pone la fecha de hoy y sube el número (001 → 002).

El importe en letras se genera solo a partir del monto y la moneda.

## Configuración de impresión (una sola vez)

En el driver: Panel de control → Dispositivos e impresoras → L5590 → Preferencias →
Definido por el usuario → crear **"Letra 115x210"** con 115 × 210 mm.

En el diálogo de Chrome:

| Opción | Valor |
|---|---|
| Destino | EPSON L5590 |
| Tamaño de papel | Letra 115x210 |
| Escala | **100 %** — nunca "Ajustar al área de impresión" |
| Márgenes | Ninguno |
| Origen del papel | Alimentación posterior |
| Calidad | Estándar, papel normal |
| Encabezados y pies | **Desactivado** (en "Más opciones") |

Si "Encabezados y pies" queda activado, Chrome imprime el título de la pestaña arriba de
la hoja y la URL abajo, y para hacerles espacio corre y achica todo el contenido real. Si
la impresión sale con un espacio en blanco arriba o corrida de su sitio, revisa esto antes
que la calibración (`--ox`/`--oy`).

**El recibo entra con el lado de "Cláusulas Especiales" al final.** La L5590 no imprime
los últimos ~14 mm del borde de salida, y ese extremo es el único que no lleva datos.

## Calibración (una sola vez)

1. Marcar **Mostrar guías**. Aparecen recuadros rojos punteados donde irá cada dato.
2. Imprimir sobre una **hoja blanca cortada a 11,5 × 21 cm**. No sobre una letra valorizada.
3. Superponer esa hoja a la letra amarilla a contraluz.
4. Si está corrido, ajustar **Offset largo** y **Offset ancho** los milímetros que falten
   y repetir. Son los dos únicos valores que se tocan.
5. Desmarcar las guías. La calibración queda guardada en el navegador.

Al pasar del papel de 10 × 21 al de 11,5 × 21 la calibración guardada se descarta sola
y arranca en **0,5 / 0** (estimado del 2026-12-18), que todavía hay que confirmar con este paso.

Anotar los dos números finales en un papel pegado a la impresora: si alguien borra los
datos de navegación de Chrome, se pierden y hay que volver a escribirlos.

## Imprimir en lote

Dos formas, en la sección "Imprimir en lote" del formulario:

**A. Generar serie** — para varias letras con los mismos datos (mismo girado, girador,
importe, beneficiario) y solo el número y el vencimiento correlativos. Completa el
formulario una vez con el dato común, elegí número inicial, cantidad (p. ej. 001 a 060)
y si el vencimiento avanza 1 mes o una cantidad fija de días por letra, y tocá
**Generar serie**.

**B. Cargar un Excel** — para letras con datos distintos entre sí. Botón
**Descargar plantilla Excel**: trae las columnas en español (no los nombres internos
de `campos.js`) y una fila de EJEMPLO que se ignora sola al importar. Completa una fila
por letra y cargá el archivo con **Cargar Excel**. Las fechas van como texto
`DD/MM/AAAA`; el importe, solo el número.

En ambos casos queda un navegador **Anterior / Siguiente** para repasar cada letra antes
de imprimir, y al imprimir una pasa sola a la siguiente del lote.

## Estructura

```
letra-de-cambio/
├── index.html              formulario + vista previa
├── css/
│   └── estilos.css         geometría de la hoja y calibración (--ox, --oy)
├── js/
│   ├── campos.js           mapa de coordenadas de cada casilla + etiquetas del Excel
│   ├── importe-letras.js   conversión de importe a letras
│   ├── app.js              render, calibración, persistencia, lote y serie
│   └── vendor/
│       └── xlsx.full.min.js   SheetJS, para leer/escribir el Excel del lote sin servidor
└── docs/
    ├── medidas.md          todas las medidas del formato y cómo se obtuvieron
    ├── calibrador.html     grilla de 5 mm, por si hace falta remedir
    └── formato-escaneado.pdf
```

## Para mover un campo

Editar su línea en `js/campos.js`. `x` e `y` son milímetros desde la esquina superior
izquierda del **papel** (el formato 115 × 210 no tiene marco impreso alrededor); `w` y `h` el tamaño de la casilla. Las medidas de
referencia están en `docs/medidas.md`.

## Limitaciones

- **"A la orden de" tiene una sola línea** (62 mm). Un nombre largo sale con letra más
  chica; el campo la reduce solo.
- **Firmas y aceptación van a mano**, siempre.
- **La bandeja posterior de la L5590 toma una hoja a la vez.** Para varias letras el
  cuello de botella es la alimentación, no la plantilla.
- **La tinta de inyección sobre papel delgado tarda en secar.** Calidad Estándar y dejar
  secar unos segundos antes de apilar.

