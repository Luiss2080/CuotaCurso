# Estado del código

## Ya funciona (versión web verificada en teléfono 412×915 y tablet 820×1180)
- [x] Editar y borrar registros: grupos (`app/nuevo.tsx`, `app/detalle/[id].tsx`), familias (`app/miembro.tsx`), colectas, pagos (anular desde el recibo) y gastos.
- [x] Cuotas y deudores (HU-01): `app/colecta.tsx`, `app/colecta/[id].tsx`, `app/pago.tsx`, `app/morosos.tsx`; reglas en `src/lib/cuotas.ts`.
- [x] Gastos con foto del respaldo (HU-02): `app/gasto.tsx`, `app/gastos.tsx`, `src/components/gastos/FotoComprobante.tsx`.
- [x] Estado por familia (HU-03): cuenta con rol familia (`app/index.tsx` → `EstadoFamilia`), recibos propios en `app/recibo/[id].tsx`.
- [x] Informe en PDF (HU-04): `app/informe.tsx` con PDF y CSV; reglas en `src/lib/rendicion.ts`.
- [x] Recordatorios (HU-05): `app/recordatorios.tsx`, avisos en `app/avisos.tsx`, notificación local en `src/ui/notificaciones.ts`.
- [x] Cuentas y roles, preferencias, respaldo y restauración, ayuda, reclamos, estadísticas e historial.

## Pendiente
- [ ] Enlace web público por familia (necesita servidor).
- [ ] Probar en un teléfono real y generar el APK.
- [ ] Piloto con 1 a 3 clientes.

## Cómo empezar
```bash
npm install
npm run web   # puerto 8094
```
Cuentas de prueba: [CREDENCIALES.md](CREDENCIALES.md). Cumplimiento detallado: [AUDITORIA.md](AUDITORIA.md).
