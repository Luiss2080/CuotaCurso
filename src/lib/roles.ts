/**
 * Roles y permisos. El tesorero administra todo; el colaborador (delegado o ayudante) registra pagos y
 * gastos; la familia solo ve su propio estado y el saldo del grupo (RP-03).
 */
export type Rol = 'tesorero' | 'colaborador' | 'familia';

export type Accion = 'registrar' | 'administrar' | 'borrar' | 'ver_grupos' | 'usuarios' | 'respaldo' | 'configurar';

const PERMISOS: Record<Rol, readonly Accion[]> = {
  tesorero: ['registrar', 'administrar', 'borrar', 'ver_grupos', 'usuarios', 'respaldo', 'configurar'],
  colaborador: ['registrar', 'ver_grupos'],
  familia: [],
};

export function puede(rol: Rol | null | undefined, accion: Accion): boolean {
  return !!rol && PERMISOS[rol].includes(accion);
}

export const NOMBRE_ROL: Record<Rol, string> = { tesorero: 'Tesorero', colaborador: 'Colaborador', familia: 'Familia' };

export const esRol = (valor: string): valor is Rol => valor === 'tesorero' || valor === 'colaborador' || valor === 'familia';

/** Usuario: letras, números, punto, guion o guion bajo; de 3 a 30 caracteres. */
export function validarUsuario(usuario: string): string | null {
  const limpio = usuario.trim();
  if (!limpio) return 'Completa este campo';
  if (limpio.length < 3) return 'Usa al menos 3 caracteres';
  if (limpio.length > 30) return 'Usa como máximo 30 caracteres';
  if (!/^[a-z0-9._-]+$/i.test(limpio)) return 'Solo letras, números, punto, guion o guion bajo (sin espacios ni tildes)';
  return null;
}

export const CLAVE_MIN = 6;

export function validarClave(clave: string): string | null {
  if (!clave) return 'Completa este campo';
  if (clave.length < CLAVE_MIN) return `Usa al menos ${CLAVE_MIN} caracteres`;
  return null;
}
