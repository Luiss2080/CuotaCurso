# Imágenes para generar con Codex — CuotaCurso

> Objetivo: que CuotaCurso tenga el mismo acabado visual que **CrucePass**: logo 3D con escena, cabecera de login con
> escena a la derecha y zona libre a la izquierda, pie de login con ola oscura, cabecera de inicio con curva, curva
> decorativa de las hojas, ilustraciones de bienvenida y de estados vacíos, y un catálogo propio (tipos de grupo y
> categorías de gasto de un curso o comité).

## Cómo usar este archivo

1. Cada prompt (bloque de código) se pega tal cual en Codex, seguido de las **restricciones comunes** (sección 1).
2. Se genera con el **tamaño de generación** indicado y se recorta o redimensiona al **tamaño final**.
3. Se guarda con el nombre exacto en `assets/images/<tipo>/` (una subcarpeta por tipo). Cada PNG pesa menos de 500 KB.
4. Se revisa la lista de control del final antes de hacer commit (un commit por imagen: «Imagen: <nombre>»).

## 1. Restricciones comunes (van al final de cada prompt)

```
Restricciones: sin texto, sin letras, sin números, sin logos ni marcas reales (tampoco en cuadernos, mochilas,
carteles, pizarras, billetes, monedas ni ropa: los billetes y monedas son lisos y genéricos, la pizarra está en blanco),
sin rostros realistas identificables (personas pequeñas, de espaldas o estilizadas sin rasgos), sin marcas de agua.
El verde no debe ser el color dominante (es el de CrucePass). Alta definición, bordes limpios.
```

## 2. Concepto visual

Un **curso o comité de padres de un colegio boliviano** que junta plata para algo en común (paseo, fiesta de
aniversario, material del aula): una **alcancía rosada con un check**, una **libreta de cuotas** con renglones lisos,
billetes y monedas genéricos, un aula luminosa con pupitres y una pizarra en blanco, y familias pequeñas estilizadas.
Luz de mañana cálida, ambiente amable y de confianza (la rendición es transparente).

## 3. Paleta (de `src/theme.ts`)

| Token | Hex | Uso en las imágenes |
|---|---|---|
| `primario` | `#EC4899` | Rosa: alcancía, libreta, brillos |
| `secundario` | `#9D174D` | Rosa profundo: sombras, inicio del degradado |
| `claro` | `#F9A8D4` | Brillos y reflejos |
| `suave` | `#FCE7F3` | Cielo claro, fondos suaves |
| `oscuro` | `#2A0E1F` | Ciruela muy oscuro: olas oscuras y siluetas (equivale al petróleo de CrucePass) |
| `fondo` | `#F8FAFC` | Color al que se funden las curvas inferiores |
| acento | `#8B5CF6` | Solo en pequeños detalles (lápices, lazos, destellos) |

## 4. La fórmula CrucePass, adaptada

| Pieza en CrucePass | Medida | Equivalente en CuotaCurso |
|---|---|---|
| `logo.png` (bus 3D en cuadrado redondeado, arco verde) | 512×512 | `marca/icon.png`: alcancía rosada 3D con check y una libreta, arco ciruela |
| `cabecera_login.png` | 841×535 | `cabeceras/cabecera-login.png`: aula con pizarra en blanco, pupitres y alcancía a la derecha |
| `pie_login.png` (ola petróleo con skyline) | 841×255 | `cabeceras/pie-login.png`: ola ciruela con silueta de colegio |
| `cabecera_estudiante.png` | 841×375 | `cabeceras/cabecera-inicio.png`: mesa de tesorería con libreta, alcancía y monedas a la derecha |
| Ola verde en la esquina de las tarjetas | — | `decor/card-curve.png` (ola rosa) |
| Ilustraciones de bienvenida y vacíos | — | `bienvenida/*`, `ilustraciones/*` y `vacios/*` |
| Catálogo propio | — | `tipos/*` (4 tipos de grupo) y `categorias/*` (10 categorías de gasto) |

**Diferencia con CrucePass:** las imágenes no llevan texto: `NOMBRE` y `ESLOGAN` de `src/theme.ts` los pone el
código, así no hay faltas de ortografía generadas por la IA.

---

## 5. Marca

### 5.1 Ícono de la app — `marca/icon.png`

- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** opaco
- **Uso:** `app.json` (`icon`), logo del login, del Inicio y de la rendición en PDF.

```
Ícono de aplicación móvil para "CuotaCurso", una app de colectas de curso y comités de padres. Estilo ilustración 3D
semirrealista, brillante y limpio, como un ícono premium de iOS/Android.

Composición: cuadrado con esquinas muy redondeadas (radio ~22%) que ocupa todo el lienzo. En primer plano, de tres
cuartos, una alcancía con forma de cerdito rosa #EC4899 con reflejos #F9A8D4 y una moneda dorada lisa entrando por la
ranura. A su lado, una libreta rosa profundo #9D174D entreabierta con un check blanco grueso en la tapa.

Fondo del cuadrado: degradado diagonal de rosa profundo #9D174D (abajo a la izquierda) a rosa #EC4899 (arriba a la
derecha), con un brillo suave arriba. Un arco grueso ciruela #2A0E1F con un filo brillante rosa claro recorre el borde
inferior izquierdo y sube por la derecha, como el arco del logo de CrucePass.

Iluminación de estudio suave. Se tiene que entender a 48 px: la alcancía y la libreta con check son lo principal.
```

### 5.2 Primer plano del ícono adaptable (Android) — `marca/adaptive-icon.png`

- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** transparente
- **Uso:** `app.json` → `android.adaptiveIcon.foregroundImage` con `backgroundColor: "#9D174D"`.

```
El mismo símbolo del ícono de CuotaCurso: una alcancía cerdito rosa #EC4899 de tres cuartos con una moneda lisa en la
ranura y una libreta rosa profundo con check blanco al lado, estilo 3D semirrealista brillante. Fondo completamente
transparente (PNG con canal alfa): sin cuadrado ni degradado. El símbolo centrado ocupa como máximo el 60% central.
```

### 5.3 Pantalla de carga — `marca/splash.png`

- **Generación:** 1024×1536 · **Final:** 1284×2778 · **Fondo:** opaco
- **Uso:** `app.json` → plugin `expo-splash-screen` (fondo `#9D174D`).

```
Pantalla de carga vertical para la app móvil "CuotaCurso". Fondo en degradado vertical de rosa profundo #9D174D
(abajo) a rosa #EC4899 (arriba), con ondas curvas sutiles y un brillo claro en el centro. En el centro exacto, el
ícono de la app (cuadrado redondeado con la alcancía rosa y la libreta con check) con un halo de luz #FCE7F3. En el
tercio inferior, la silueta muy tenue de un colegio con su patio y un mástil, en rosa oscuro, y una línea curva fina
ciruela #2A0E1F que cruza de lado a lado.
```

### 5.4 Favicon (web) — `marca/favicon.png`

No se genera: se deriva del ícono (48×48) con Pillow.

### 5.5 Marca de la rendición (PDF) — `marca/recibo-marca.png`

- **Generación:** 1536×1024 · **Final:** 1200×300 · **Fondo:** transparente
- **Uso:** encabezado de la rendición de cuentas y del recibo de pago.

```
Franja decorativa horizontal muy ancha para el encabezado de un informe impreso. Estilo vectorial limpio y sobrio.
A la izquierda, espacio libre. En la mitad derecha, ondas curvas suaves que entran desde el borde derecho: una rosa
#EC4899, una rosa profundo #9D174D con transparencia y una línea fina ciruela #2A0E1F. Detrás, el contorno lineal muy
tenue de una alcancía y una moneda en #FCE7F3. Fondo completamente transparente. Debe verse bien impreso en gris.
```

---

## 6. Cabeceras

### 6.1 Cabecera del login — `cabeceras/cabecera-login.png`

- **Generación:** 1536×1024 · **Final:** 1536×977 · **Fondo:** opaco

```
Ilustración de cabecera horizontal para el inicio de sesión de una app de colectas de curso, estilo fotografía
semirrealista muy pulida, como un render publicitario.

Mitad derecha: un aula de colegio luminosa por la mañana: una pizarra completamente en blanco, pupitres de madera, una
mochila rosa lisa apoyada en una silla y, sobre el escritorio del frente, una alcancía cerdito rosa #EC4899 junto a una
libreta abierta y una pila de monedas lisas. Ventanas con luz cálida.

Mitad izquierda: casi vacía. Cielo o pared en degradado de #FCE7F3 a blanco, muy suave. Esta zona queda reservada para
el logo, el nombre y el eslogan: no debe haber objetos ahí.

Parte inferior (25% de la altura): una curva diagonal amplia blanca #FFFFFF que sube de izquierda a derecha y tapa la
base de la escena. Sobre el borde de la curva, una franja fina rosa #EC4899 y otra rosa profundo #9D174D con brillo.
```

### 6.2 Pie del login — `cabeceras/pie-login.png`

- **Generación:** 1536×1024 · **Final:** 1536×466 · **Fondo:** opaco

```
Banda decorativa horizontal para el pie de una pantalla móvil, estilo vectorial pulido con volumen suave. Arriba:
color #F8FAFC liso. Desde la izquierda nace una ola amplia que llena la parte inferior con un degradado de ciruela
#2A0E1F (abajo a la izquierda) a rosa muy oscuro #500724 (derecha). Sobre el borde superior corren dos líneas curvas
finas brillantes: una rosa #EC4899 y otra rosa claro #F9A8D4. Dentro de la ola, a la derecha, la silueta muy tenue de
un colegio con su torre de reloj sin números y un mástil, al 20% de opacidad. Centro de la zona oscura liso y
despejado. Proporción final muy panorámica (aprox. 3,3:1).
```

### 6.3 Cabecera de Inicio y de las secciones — `cabeceras/cabecera-inicio.png`

- **Generación:** 1536×1024 · **Final:** 1536×685 · **Fondo:** opaco

```
Banner horizontal para la cabecera de la pantalla principal de una app de colectas de curso, estilo fotografía
semirrealista muy pulida. Lado derecho (40%): una mesa de tesorería con una libreta de cuotas abierta con renglones
lisos, una alcancía cerdito rosa #EC4899, un frasco con monedas lisas, un teléfono boca arriba con la pantalla en blanco
y un sobre. Luz cálida. Lado izquierdo y centro (60%): fondo amplio y limpio en degradado de rosa profundo #9D174D
(arriba a la izquierda) a rosa #DB2777 hacia la derecha, sin objetos, con contraste suficiente para texto blanco.
Borde inferior: una curva suave y amplia en #F8FAFC que sube levemente hacia la derecha, con una línea fina rosa claro
#F9A8D4 encima.
```

### 6.4 Curva decorativa de las hojas — `decor/card-curve.png`

- **Generación:** 1536×1024 · **Final:** 1000×400 · **Fondo:** transparente

```
Elemento decorativo vectorial: una ola suave que entra desde la esquina inferior derecha y sube en curva hacia la
izquierda, ocupando el cuarto inferior derecho del lienzo. Degradado de rosa #EC4899 a rosa claro #F9A8D4, con un borde
superior brillante y una segunda ola más fina y transparente detrás. El resto del lienzo completamente transparente.
Estilo plano con volumen sutil, bordes nítidos.
```

---

## 7. Ilustraciones y bienvenida (800×500 y 800×800, fondo transparente)

```
Ilustración para una app de colectas de curso y comités de padres, estilo 3D suave de ícono (volumen redondeado,
brillos sutiles), fondo completamente transparente (PNG con alfa). Paleta estricta: rosa #EC4899, rosa profundo
#9D174D, rosa claro #F9A8D4, rosa muy suave #FCE7F3, ciruela #2A0E1F para detalles oscuros y violeta #8B5CF6 solo en
pequeños detalles. Composición centrada con margen del 10%.

Escena: {ESCENA}
```

| Archivo | Medida | Escena |
|---|---|---|
| `bienvenida/bienvenida-colecta.png` | 800×800 | Una alcancía cerdito rosa grande con monedas lisas cayendo y, alrededor, tres siluetas pequeñas de familias estilizadas sin rostro. Paso 1: arma la colecta con el monto por persona. |
| `bienvenida/bienvenida-pagos.png` | 800×800 | Una libreta rosa abierta con una lista de renglones lisos, unos con check y otros con un reloj, y un teléfono con un globo de chat. Paso 2: registra quién pagó y recuerda a los morosos. |
| `bienvenida/bienvenida-rendicion.png` | 800×800 | Un documento con un gráfico de barras liso, un recibo con una foto pequeña adjunta con clip y una lupa. Paso 3: gastos con comprobante y rendición en PDF. |
| `ilustraciones/grupo-nuevo.png` | 800×500 | Un pupitre con una mochila rosa, una libreta con check y una alcancía. Uso: registro de tesorero y curso nuevo. |
| `ilustraciones/rendicion.png` | 800×500 | Un informe de papel con renglones lisos, un sello circular con check y una alcancía pequeña al lado. Uso: rendición de cuentas. |
| `ilustraciones/respaldo.png` | 800×500 | Una libreta rosa entrando en una nube con una flecha y un escudo con check. Uso: respaldo. |
| `ilustraciones/familia.png` | 800×500 | Una silueta estilizada de familia (adulto y niño sin rostro) delante de una tarjeta con un check grande. Uso: estado de la familia. |

## 8. Estados vacíos (600×600, fondo transparente)

```
Ilustración de estado vacío para una app móvil de colectas de curso, estilo 3D suave de ícono, amigable y simple, que
se lea a 140 px. Fondo completamente transparente (PNG con alfa). Paleta estricta: rosa #EC4899, rosa profundo
#9D174D, rosa claro #F9A8D4, rosa muy suave #FCE7F3 y ciruela #2A0E1F. Composición centrada con 12% de margen.

Escena: {ESCENA}
```

| Archivo | Escena |
|---|---|
| `vacios/vacio-grupos.png` | Un pupitre vacío con una silla y un signo «+» suave. |
| `vacios/vacio-miembros.png` | Dos siluetas estilizadas de familia sin rostro con un signo «+». |
| `vacios/vacio-colectas.png` | Una alcancía cerdito rosa vacía con la ranura arriba y una moneda flotando. |
| `vacios/vacio-pagos.png` | Una libreta rosa abierta con renglones vacíos, un lápiz y una moneda. |
| `vacios/vacio-gastos.png` | Un recibo en blanco con un clip y una cámara pequeña. |
| `vacios/vacio-morosos.png` | Una alcancía rosa con un check pequeño y confeti: todos al día. |
| `vacios/vacio-busqueda.png` | Una lupa rosa sobre una libreta con un signo de pregunta suave. |
| `vacios/vacio-reporte.png` | Un gráfico de barras vacío con una hoja de calendario. |
| `vacios/vacio-avisos.png` | Una campanita rosa tranquila con un check pequeño y estrellitas suaves. |
| `vacios/vacio-favoritos.png` | Una estrella rosa grande sobre una libreta, con un signo «+» suave. |
| `vacios/vacio-ayuda.png` | Un globo de chat rosa con un signo de pregunta suave y un lápiz al lado. |
| `vacios/vacio-usuarios.png` | Un gafete rosa con la silueta de una persona y un signo «+». |

## 9. Catálogo propio (400×400, fondo transparente)

```
Ícono de catálogo para una app de colectas de curso, estilo 3D suave brillante, como una familia de íconos coherente:
objetos agrupados sobre un disco rosa muy suave #FCE7F3 con sombra suave. Todo genérico, sin texto ni marcas. Fondo
completamente transparente fuera del disco. Composición centrada con 10% de margen.

Objeto: {OBJETO}
```

| Archivo | Objeto |
|---|---|
| `tipos/curso.png` | Un pupitre pequeño con una mochila rosa y un cuaderno liso. |
| `tipos/comite.png` | Una mesa redonda con tres sillas y una carpeta rosa encima. |
| `tipos/promocion.png` | Un birrete negro con una borla rosa sobre un diploma enrollado con lazo. |
| `tipos/junta.png` | Una casita de barrio rosa con un árbol pequeño al lado. |
| `categorias/material.png` | Un vaso con lápices de colores, una tijera y un pegamento liso. |
| `categorias/eventos.png` | Globos rosados y violeta con serpentinas y un pastel pequeño sin velas con números. |
| `categorias/regalos.png` | Una caja de regalo rosa con lazo violeta. |
| `categorias/comida.png` | Un refrigerio: una bolsa de papel, una manzana y un jugo en caja lisa. |
| `categorias/transporte.png` | Un bus escolar pequeño genérico rosa claro, sin letreros. |
| `categorias/decoracion.png` | Una guirnalda de banderines lisos y una estrella de papel. |
| `categorias/impresiones.png` | Una impresora pequeña con una hoja en blanco saliendo. |
| `categorias/aula.png` | Un balde, un trapeador y un frasco de pintura rosa con brocha. |
| `categorias/donaciones.png` | Dos manos sosteniendo un corazón rosa. |
| `categorias/otros.png` | Una caja de cartón cerrada con una etiqueta lisa. |

---

## Lista de control al recibir las imágenes

- [ ] Colores de la paleta (rosa, rosa profundo, rosa suave y ciruela), sin verde dominante.
- [ ] Sin texto, logos reales ni caracteres en pizarras, billetes o cuadernos.
- [ ] Zonas libres despejadas (izquierda de las cabeceras, centro del pie).
- [ ] Las curvas inferiores terminan en `#F8FAFC` o en blanco, según la imagen.
- [ ] Los PNG transparentes tienen alfa real (sin cuadriculado ni fondo blanco); esquinas negras redondeadas → se rellenan.
- [ ] Cada archivo pesa menos de 500 KB.
- [ ] Un commit por imagen («Imagen: <nombre>») y otro por cada cambio de código que la use.
