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

**CuotaCurso** es una app móvil para Android e iOS que funciona sin conexión: los datos quedan en el teléfono.

**Para:** tesorerías de cursos, comités, promociones y juntas vecinales · **Estado:** versión completa, sin piloto todavía.

## 🎬 Vista rápida

Capturas reales de la app en el navegador, a tamaño de celular, con datos de ejemplo ficticios.

<table>
 <tr>
  <td align="center" valign="top"><img src="docs/screenshots/login.png" width="240" alt="Inicio de sesión"><br><sub>Inicio de sesión</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/inicio.png" width="240" alt="Inicio del tesorero"><br><sub>Inicio del tesorero</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/colecta.png" width="240" alt="Colecta por familia"><br><sub>Colecta por familia</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/morosos.png" width="240" alt="Morosos"><br><sub>Morosos</sub></td>
 </tr>
 <tr>
  <td align="center" valign="top"><img src="docs/screenshots/pago.png" width="240" alt="Registrar pago"><br><sub>Registrar pago</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/gasto.png" width="240" alt="Gasto con foto"><br><sub>Gasto con foto</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/informe.png" width="240" alt="Rendición de cuentas"><br><sub>Rendición de cuentas</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/inicio-oscuro.png" width="240" alt="Inicio, tema oscuro"><br><sub>Inicio, tema oscuro</sub></td>
 </tr>
</table>

En tablet:

<table>
 <tr>
  <td align="center" valign="top"><img src="docs/screenshots/tablet-inicio.png" width="420" alt="Inicio"><br><sub>Inicio</sub></td>
 </tr>
</table>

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
3. O mírala en el navegador.
   ```bash
   npm run web    # http://localhost:8094
   ```

Cuentas de prueba (solo en desarrollo): [docs/CREDENCIALES.md](docs/CREDENCIALES.md).

## 🧪 Pruebas

```bash
npm test
npx tsc --noEmit
npm run lint
```

## 🔒 Seguridad

- Los datos se guardan solo en el dispositivo; las contraseñas, con hash y sal, y el inicio de sesión tiene límite de intentos.
- Una cuenta de familia nunca ve las deudas de otras familias (RP-03).
- El respaldo se exporta como archivo y se restaura desde la app.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).

## 🚧 Lo que todavía no existe

- Enlace web público por familia (necesita servidor): hoy la familia entra con su propia cuenta en el teléfono.
- APK, prueba en un teléfono real y piloto con clientes.

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md) · [Auditoría](docs/AUDITORIA.md)

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md) antes de abrir un pull request. Para errores o ideas abre un [issue](../../issues/new); los problemas de seguridad se informan según la [política de seguridad](SECURITY.md). Ayuda en [SUPPORT.md](SUPPORT.md) y cambios en el [CHANGELOG](CHANGELOG.md).

## 📄 Licencia

Distribuido bajo la licencia **MIT**. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · CuotaCurso</sub>
</div>
