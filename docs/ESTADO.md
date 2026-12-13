# Estado del código

## Ya funciona
- Listado y alta de grupo: `app/index.tsx`, `app/nuevo.tsx`.
- Detalle con miembros, gastos y "total gastado": `app/detalle/[id].tsx`.
- Validación de formularios con pruebas: `src/lib/modelo.ts`.
- Formularios y consultas de esta app: `src/config.ts`.

Falta probarlo en un teléfono o emulador. Todavía no se puede editar ni borrar.

## Siguiente (ver [PLAN.md](PLAN.md))
- [ ] Editar y borrar registros
- [ ] Cuotas y deudores
- [ ] Gastos con foto del respaldo
- [ ] Estado por familia
- [ ] Informe en PDF
- [ ] Recordatorios

## Cómo empezar
```bash
npm install
npx expo start
```
