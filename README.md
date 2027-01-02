<div align="center">
  <img src="assets/images/marca/icon.png" width="96" alt="Logo de CuotaCurso" />
  <h1>CuotaCurso</h1>
  <p><b>Cuotas claras, rendición transparente: cada gasto con foto y cada familia ve su estado.</b></p>
  <img src="https://img.shields.io/badge/estado-en%20desarrollo-orange?style=for-the-badge" alt="estado en desarrollo" />
  <img src="https://img.shields.io/badge/Expo-58-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo 58" />
  <img src="https://img.shields.io/badge/React%20Native-0.88-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native 0.88" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/NativeWind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="NativeWind 4" />
  <img src="https://img.shields.io/badge/SQLite-local-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite local" />
  <img src="https://img.shields.io/badge/tests-31%20pasan-339933?style=for-the-badge&logo=jest&logoColor=white" alt="31 pruebas con Jest, todas en verde" />
  <img src="https://img.shields.io/github/actions/workflow/status/Luiss2080/CuotaCurso/ci.yml?branch=main&style=for-the-badge&label=CI" alt="Estado de CI" />
  <img src="https://img.shields.io/badge/licencia-MIT-green?style=for-the-badge" alt="licencia MIT" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/CuotaCurso?style=for-the-badge&color=0ea5e9" alt="Último commit" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

**CuotaCurso** es una app móvil (Expo / React Native) para Android e iOS que funciona **sin conexión**: los datos quedan en el teléfono, en SQLite. Sirve para que la tesorería de un curso, comité, promoción o junta vecinal cobre cuotas por familia, registre pagos completos o en partes, avise a los morosos por WhatsApp, guarde cada gasto con la foto de su comprobante y presente una rendición de cuentas en PDF y CSV. Cada familia entra con su propia cuenta y ve solo lo suyo.

**Para:** tesorerías de cursos, comités, promociones y juntas vecinales · **Estado:** funcional y revisado en el navegador; sin piloto con clientes todavía. **No** tiene servidor ni sincronización entre teléfonos (ver [limitaciones](#-lo-que-todavía-no-existe)).

## 🎬 Vista rápida

<p align="center">
  <img src="docs/screenshots/inicio.png" width="85%" alt="Inicio de la tesorera con el saldo de sus grupos en bolivianos, lo que falta por cobrar, accesos a colecta, pago y gasto, y las colectas abiertas con su avance" />
</p>

<sub>Capturas reales de la versión web de la app (`npm run web`, Chromium headless) a tamaño de celular, 390×844 con densidad ×2, con los datos de ejemplo ficticios de desarrollo. Los textos con «…» son recortes de la propia interfaz.</sub>

| Colecta con su estado por familia | Morosos con aviso por WhatsApp |
|---|---|
| <img src="docs/screenshots/colecta.png" width="340" alt="Colecta Material del aula con el monto recaudado, barra de avance, botón Registrar pago y la lista de familias que pagaron, pagaron en parte o deben" /> | <img src="docs/screenshots/morosos.png" width="340" alt="Pantalla de morosos con el total por cobrar, familias con su deuda y el botón de WhatsApp para cada recordatorio" /> |
| **Gastos con comprobante** | **Rendición de cuentas** |
| <img src="docs/screenshots/gastos.png" width="340" alt="Lista de gastos con filtros por comprobante y categoría, y cada gasto marcado con foto o sin respaldo" /> | <img src="docs/screenshots/informe.png" width="340" alt="Rendición de cuentas con saldo inicial, ingresos, gastos y saldo final del período" /> |
| **Estadísticas** | **Grupos** |
| <img src="docs/screenshots/estadisticas.png" width="340" alt="Estadísticas con lo recaudado, gastos, diferencia, porcentaje de cobranza y gráfico de barras por mes" /> | <img src="docs/screenshots/grupos.png" width="340" alt="Lista de grupos con buscador, familias, saldo y monto por cobrar de cada uno" /> |

**Más pantallas (390×844)**

| Inicio de sesión | Tema oscuro | Vista de una familia |
|---|---|---|
| <img src="docs/screenshots/movil-login.png" width="260" alt="Inicio de sesión con usuario, contraseña y acceso rápido de prueba por rol" /> | <img src="docs/screenshots/movil-inicio-oscuro.png" width="260" alt="Inicio de la tesorera en tema oscuro con saldo, accesos y colectas abiertas" /> | <img src="docs/screenshots/movil-familia.png" width="260" alt="Cuenta de familia que ve lo que le falta pagar, lo pagado y sus cuotas por colecta" /> |

```text
Grupo y familias → colecta → pagos con recibo → morosos y recordatorios
   → gastos con foto → rendición en PDF y CSV
```

## ✨ Características

| Función | Qué hace |
|---|---|
| Grupos | Cursos, comités, promociones y juntas con buscador, favoritos, cuota sugerida y días de aviso |
| Familias | Responsable, alumno y celular; desactivar, borrar y ficha con su estado |
| Colectas (HU-01) | Monto por persona y fecha límite; avance, quién pagó y quién debe |
| Pagos (RP-01) | Pagos completos o en partes, nunca por encima de lo que falta; recibo en PDF y por WhatsApp |
| Morosos | Deuda agrupada por familia con recordatorio individual por WhatsApp (solo su propia deuda) |
| Gastos (HU-02, RP-02) | Foto del comprobante con cámara o galería y visor; sin foto queda «sin respaldo» |
| Estado por familia (HU-03, RP-03) | Cuenta de familia que ve solo sus cuotas, sus pagos y el saldo del grupo |
| Rendición (HU-04, RP-04) | Período, saldo inicial, ingresos, gastos, saldo final, por categoría y deudores; PDF y CSV |
| Recordatorios (HU-05, RP-05) | Avisos en la app y notificación local antes del vencimiento; se cancela cuando pagan todos |
| Cuenta | Roles (tesorero, colaborador, familia), usuarios, preferencias (tema y tamaño de letra), respaldo y restauración, ayuda, reclamos, estadísticas e historial |

## 🏗️ Arquitectura

```mermaid
flowchart LR
    P["Pantallas<br/>app/ (Expo Router)"] --> C["Componentes y reglas<br/>src/components y src/lib"]
    C --> D["Consultas y migraciones<br/>src/db"]
    D --> S[("SQLite<br/>en el dispositivo")]
```

- Expo SDK 58, expo-router con rutas protegidas por rol, NativeWind (Tailwind) y fuente Nunito.
- expo-sqlite: una base de cuentas y una base de datos por espacio del tesorero, con migraciones idempotentes.
- Lógica de negocio pura en `src/lib/` (con pruebas), consultas en `src/db/` y componentes en `src/components/`.
- Imágenes de marca e ilustraciones en `assets/images/` ([prompts](docs/IMAGENES-CODEX.md)).

<details>
<summary><b>Módulos</b></summary>

| Módulo | Ubicación | Qué contiene |
|---|---|---|
| Pantallas | `app/` | Rutas de Expo Router: inicio, colectas, gastos, morosos, informe, recordatorios, usuarios, respaldo, ajustes y ayuda |
| Componentes | `src/components/` | Colectas, familia, gastos, grupo, informe, inicio y piezas de interfaz |
| Base de datos | `src/db/` | Esquema, migraciones y consultas (cuentas, cuotas, gastos, grupos, miembros, avisos, reportes) |
| Lógica de negocio | `src/lib/` | Cuotas, rendición, avisos, respaldo, roles, validación y formato, con pruebas en `__tests__` |
| Diseño | `src/ui/` | Paleta, escala, categorías, imágenes y notificaciones |

</details>

<details>
<summary><b>Estructura de carpetas</b></summary>

```text
CuotaCurso/
├── app/          # Pantallas (Expo Router)
├── src/
│   ├── components/
│   ├── db/
│   ├── lib/
│   └── ui/
├── assets/       # Imágenes de marca e ilustraciones
├── docs/         # Especificación, plan, pruebas y capturas
├── android/      # Proyecto nativo
└── package.json
```

</details>

## 🚀 Inicio rápido

| Requisito | Versión |
|---|---|
| Node.js | 20 o superior |
| Teléfono o emulador | Expo Go, o un emulador de Android o iOS |

1. Clona el repositorio e instala las dependencias.
   ```bash
   git clone https://github.com/Luiss2080/CuotaCurso.git
   cd CuotaCurso
   npm install
   ```
2. Levanta la app y escanea el código QR con Expo Go. La base local se crea sola en el primer arranque.
   ```bash
   npx expo start
   ```
3. O mírala en el navegador (la primera compilación tarda cerca de un minuto).
   ```bash
   npm run web    # http://localhost:8094 (puerto fijo del script)
   ```

Cuentas de prueba (solo en desarrollo): [docs/CREDENCIALES.md](docs/CREDENCIALES.md).

<details>
<summary><b>Variables de entorno</b></summary>

No se necesitan claves ni servicios externos. Solo existe una variable opcional (nombre únicamente):

- `EXPO_PUBLIC_DEMO`

</details>

## 🧪 Pruebas

```bash
npm test            # Jest: 6 suites, 31 pruebas (cuotas, formato, rendición, escala, paleta y preferencias)
npx tsc --noEmit    # tipos
npm run lint        # ESLint (expo lint)
```

Última ejecución local: 31 de 31 pruebas en verde, `tsc` y `lint` sin errores. Las pruebas cubren la lógica pura de `src/lib` y `src/ui`; las pantallas se revisan a mano en el navegador. El CI de GitHub Actions corre `tsc` y `jest`.

## 🔒 Seguridad

- Los datos se guardan solo en el dispositivo; las contraseñas, con hash y sal, y el inicio de sesión tiene límite de intentos.
- Una cuenta de familia nunca ve las deudas de otras familias (RP-03).
- El respaldo se exporta como archivo y se restaura desde la app.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).

## 🚧 Lo que todavía no existe

- Enlace web público por familia (necesita servidor): hoy la familia entra con su propia cuenta en el teléfono.
- Prueba en un teléfono real y piloto con clientes: hasta ahora se verificó en el navegador (hay un APK de preview en `apk/`, sin probar en dispositivo).
- Pruebas automáticas de las pantallas y de la base de datos (hoy solo hay de la lógica pura).
- Sincronización entre dispositivos: cada teléfono tiene su propia base.

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md) · [Auditoría](docs/AUDITORIA.md)

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md) antes de abrir un pull request. Para errores o ideas abre un [issue](../../issues/new); los problemas de seguridad se informan según la [política de seguridad](SECURITY.md). Ayuda en [SUPPORT.md](SUPPORT.md) y cambios en el [CHANGELOG](CHANGELOG.md).

## 📄 Licencia

Distribuido bajo la licencia **MIT**. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · CuotaCurso</sub>
</div>
