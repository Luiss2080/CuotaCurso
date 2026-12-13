#!/usr/bin/env bash
# Crea los issues del plan de CuotaCurso. Ejecutar una sola vez dentro del repo.
set -e
gh issue create --title "[F1-T1] Probar la base en un teléfono" --body "Fase 1: Completar la base. Criterio: Creo y consulto registros en modo avión sin errores. Ver docs/PLANNING.md."
gh issue create --title "[F1-T2] Editar y borrar registros" --body "Fase 1: Completar la base. Criterio: Corrijo o elimino un registro, con confirmación antes de borrar. Ver docs/PLANNING.md."
gh issue create --title "[F2-T1] Cuotas y deudores" --body "Fase 2: Núcleo de la propuesta. Criterio: Veo quién debe cada cuota y cuánto. Ver docs/PLANNING.md."
gh issue create --title "[F2-T2] Gastos con foto del respaldo" --body "Fase 2: Núcleo de la propuesta. Criterio: Cada gasto puede llevar la foto de su recibo. Ver docs/PLANNING.md."
gh issue create --title "[F2-T3] Estado por familia" --body "Fase 2: Núcleo de la propuesta. Criterio: Una familia ve sus pagos y el saldo del grupo. Ver docs/PLANNING.md."
gh issue create --title "[F3-T1] Informe en PDF" --body "Fase 3: Diferenciador. Criterio: El informe cuadra ingresos, gastos y saldo. Ver docs/PLANNING.md."
gh issue create --title "[F3-T2] Recordatorios" --body "Fase 3: Diferenciador. Criterio: Recibo un aviso antes del vencimiento de la cuota. Ver docs/PLANNING.md."
gh issue create --title "[F4-T1] Piloto con 1 a 3 clientes" --body "Fase 4: Piloto y lanzamiento. Criterio: Usan la app dos semanas y anoto qué falta. Ver docs/PLANNING.md."
gh issue create --title "[F4-T2] APK y release v1.0.0" --body "Fase 4: Piloto y lanzamiento. Criterio: El APK instala y funciona en un teléfono limpio. Ver docs/PLANNING.md."
