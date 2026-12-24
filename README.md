<div align="center">

<img src="docs/assets/logo.svg" alt="CuotaCurso" width="96" height="96"/>

# CuotaCurso

**Rendición transparente: cada gasto con foto y cada familia ve su estado.**

<p>
<img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo" alt="Expo"/>
<img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react" alt="React_Native"/>
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript"/>
<img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite"/>
<img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia-MIT"/>
</p>

[💡 Propuesta](#-propuesta) · [📱 Capturas](#-capturas) · [🚀 Características](#-características) · [📝 Cómo se usa](#-cómo-se-usa) · [🧰 Stack](#-stack) · [📂 Estructura](#-estructura) · [🔧 Configuración](#-configuración) · [🧪 Pruebas](#-pruebas) · [🤝 Contribuir](#-contribuir) · [📄 Licencia](#-licencia)

</div>

---

## 💡 Propuesta

Rendición transparente: cada gasto con foto y cada familia ve su estado.

**Para:** Cursos, promociones y juntas vecinales · **Estado:** en desarrollo (base programada y ejecutada en versión web, sin probar en teléfono)

## 📱 Capturas

| Inicio | Formulario | Detalle |
|:---:|:---:|:---:|
| <img src="docs/screenshots/inicio.png" width="240" alt="Lista de registros de CuotaCurso"/> | <img src="docs/screenshots/nuevo.png" width="240" alt="Formulario para registrar grupo"/> | <img src="docs/screenshots/detalle.png" width="240" alt="Detalle de un registro de CuotaCurso"/> |

Capturas de la app ejecutada en su versión web, a tamaño de teléfono y con datos de ejemplo. En Android o iOS puede verse con pequeñas diferencias.

## 🚀 Características

### Ya programado
- Lista y alta, pantalla de detalle y formularios: grupos con miembros, gastos y total gastado.
- Base de datos local SQLite y validaciones con pruebas.

### Planificado
- [ ] Editar y borrar registros
- [ ] Cuotas y deudores
- [ ] Gastos con foto del respaldo
- [ ] Estado por familia (requiere servidor)
- [ ] Informe en PDF
- [ ] Recordatorios

## 📝 Cómo se usa

1. En **Inicio**, toca **Registrar grupo** y completa el formulario.
2. Toca un registro de la lista para volver a abrirlo; al guardar uno nuevo se abre solo.
3. En el detalle se ve **total gastado** y se agregan: miembros, gastos.

### Datos que registra

**Grupo**

| Campo | Tipo | Obligatorio |
|---|---|---|
| Nombre del curso o comité | Texto | Sí |
| Cuota (Bs) | Número mayor que cero | Sí |

**Miembros**

| Campo | Tipo | Obligatorio |
|---|---|---|
| Nombre | Texto | Sí |
| Teléfono | Texto | No |

**Gastos**

| Campo | Tipo | Obligatorio |
|---|---|---|
| Concepto | Texto | Sí |
| Monto (Bs) | Número mayor que cero | Sí |

### Reglas que aplica la app

- El total gastado suma todos los gastos del grupo.
- Se guarda la cuota del grupo, pero todavía no se registran pagos ni deudores.
- Los datos se guardan solo en el dispositivo: no hay cuentas, servidor ni copia de seguridad.

## 🧰 Stack

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Pruebas | Jest |

## 🗺️ Roadmap

1. Completar la base (4 días)
2. Núcleo de la propuesta (11 días)
3. Diferenciador (5 días)
4. Piloto y lanzamiento (12 días)

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md)

## 📂 Estructura

```
CuotaCurso/
├── app/        # Pantallas y rutas
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes y estado
└── .github/    # CI y plantillas
```

## 🔧 Configuración

Requisitos: Node.js 20+ y Expo Go o un emulador.

```bash
git clone https://github.com/Luiss2080/CuotaCurso.git
cd CuotaCurso
npm install
npx expo start
```

## 🧪 Pruebas

```bash
npm test
npx tsc --noEmit
```

## 🤝 Contribuir

Leé la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## 📄 Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

---

<div align="center">

Hecho por [Luiss2080](https://github.com/Luiss2080)

</div>
