# Cuentas de prueba

Se crean solas solo en desarrollo (`__DEV__`); en una compilación de producción no existen. En el login aparecen en «Acceso rápido de prueba», que completa los campos sin entrar.

Contraseña de todas: `cuota123`

| Usuario | Rol | Espacio | Para probar |
|---|---|---|---|
| `lucia` | Tesorera | demo | Todo: grupos, colectas, pagos, gastos, rendición, usuarios, respaldo |
| `marco` | Colaborador (delegado) | demo | Registrar pagos y gastos, ver grupos; sin borrar ni administrar |
| `rosa` | Familia | demo (Rosa Quispe) | Solo su estado: sus cuotas, sus pagos, sus recibos y el saldo del grupo |
| `ana` | Tesorera | vacío | Los estados vacíos de cada pantalla |

Datos de ejemplo del espacio demo: 3 grupos, 17 familias, 7 colectas con pagos parciales y gastos con y sin comprobante.

Web: `npm run web` en el puerto 8094.
