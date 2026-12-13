import type { Config } from './lib/modelo';

// Formularios y consultas propios de esta app.
export const config: Config = {
  uno: "grupo",
  resumen: {"etiqueta":"Total gastado","dinero":true,"sql":"SELECT COALESCE(SUM(monto),0) AS v FROM gastos WHERE grupo_id = ?"},
  campos: [{"etiqueta":"Nombre del curso o comité","tipo":"texto"},{"etiqueta":"Cuota (Bs)","tipo":"positivo"}],
  insertar: [{"sql":"INSERT INTO grupos (nombre, cuota) VALUES (?, ?)","args":[0,1]}],
  listar: "SELECT id, nombre AS titulo, 'Cuota Bs ' || cuota || ' · ' || periodo AS detalle FROM grupos ORDER BY id DESC",
  secciones: [{"titulo":"Miembros","campos":[{"etiqueta":"Nombre","tipo":"texto"},{"etiqueta":"Teléfono","tipo":"texto?"}],"insertar":{"sql":"INSERT INTO miembros (grupo_id, nombre, telefono) VALUES (?, ?, ?)","args":["id",0,1]},"listar":"SELECT id, nombre AS titulo, COALESCE(telefono,'') AS detalle FROM miembros WHERE grupo_id = ? ORDER BY nombre"},{"titulo":"Gastos","campos":[{"etiqueta":"Concepto","tipo":"texto"},{"etiqueta":"Monto (Bs)","tipo":"positivo"}],"insertar":{"sql":"INSERT INTO gastos (grupo_id, concepto, monto, fecha) VALUES (?, ?, ?, ?)","args":["id",0,1,"hoy"]},"listar":"SELECT id, concepto AS titulo, fecha || ' · Bs ' || monto AS detalle FROM gastos WHERE grupo_id = ? ORDER BY id DESC"}],
};
