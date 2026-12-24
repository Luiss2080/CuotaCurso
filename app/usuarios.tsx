import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { Selector } from '../src/components/Selector';
import {
  Aparece,
  Aviso,
  BotonDegradado,
  BotonRedondo,
  Avatar,
  Campo,
  Cargando,
  Chips,
  EncabezadoApp,
  Hoja,
  HojaApp,
  Insignia,
  OpcionHoja,
  Pantalla,
  Separador,
  TituloSeccion,
  useDialogos,
} from '../src/components/ui';
import { opcionesFamilias } from '../src/db/miembros';
import { cambiarActivoUsuario, cambiarClaveUsuario, crearUsuario, listarUsuarios, MENSAJE_USUARIO_EXISTE, type Usuario } from '../src/db/cuentas';
import { NOMBRE_ROL, validarClave, validarUsuario, type Rol } from '../src/lib/roles';
import { validarNombre } from '../src/lib/validacion';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

type Formulario = { nombre: string; usuario: string; clave: string; rol: Rol; familia: number | null };
type Errores = Partial<Record<'nombre' | 'usuario' | 'clave' | 'familia', string>>;

/** El tesorero crea las cuentas del colaborador y de las familias (mismo espacio), las desactiva y les cambia la contraseña. */
export default function Usuarios() {
  const { cuentas, usuario: yo } = useSesion();
  const db = useSQLiteContext();
  const { confirmar, avisar } = useDialogos();
  const [familias, setFamilias] = useState<{ id: number; nombre: string; alumno: string | null; grupo: string }[]>([]);
  const [lista, setLista] = useState<Usuario[] | null>(null);
  const [form, setForm] = useState<Formulario | null>(null);
  const [errores, setErrores] = useState<Errores>({});
  const [elegido, setElegido] = useState<Usuario | null>(null);
  const [claveNueva, setClaveNueva] = useState('');
  const [errorClave, setErrorClave] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    if (!yo) return;
    const [u, c] = await Promise.all([listarUsuarios(cuentas, yo.espacio), opcionesFamilias(db)]);
    setLista(u);
    setFamilias(c);
  }, [cuentas, db, yo]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function crear() {
    if (!form || !yo) return;
    const e: Errores = {};
    const eN = validarNombre(form.nombre, { minimo: 3 });
    const eU = validarUsuario(form.usuario.trim().toLowerCase());
    const eC = validarClave(form.clave);
    if (eN) e.nombre = eN;
    if (eU) e.usuario = eU;
    if (eC) e.clave = eC;
    if (form.rol === 'familia' && !form.familia) e.familia = 'Elige la familia para que vea su estado';
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      await crearUsuario(cuentas, { nombre: form.nombre.trim(), usuario: form.usuario.trim().toLowerCase(), clave: form.clave, rol: form.rol, espacio: yo.espacio, miembro_id: form.familia });
      setForm(null);
      await cargar();
      void avisar({ titulo: 'Cuenta creada', mensaje: `Ya puede entrar con el usuario «${form.usuario.trim().toLowerCase()}» en este teléfono.`, tipo: 'exito' });
    } catch (err) {
      if (err instanceof Error && err.message === MENSAJE_USUARIO_EXISTE) setErrores({ usuario: MENSAJE_USUARIO_EXISTE });
      else void avisar({ titulo: 'No se pudo crear', mensaje: 'Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function alternar(u: Usuario) {
    const desactivar = !!u.activo;
    setElegido(null); // la hoja se cierra para que el diálogo quede adelante
    const ok = await confirmar({
      titulo: desactivar ? `¿Desactivar a ${u.nombre}?` : `¿Activar a ${u.nombre}?`,
      mensaje: desactivar ? 'No podrá entrar a la app. Lo que registró se conserva.' : 'Podrá volver a entrar con su contraseña.',
      icono: desactivar ? 'person-remove-outline' : 'person-add-outline',
      textoAceptar: desactivar ? 'Desactivar' : 'Activar',
      peligro: desactivar,
    });
    if (!ok) {
      setElegido(u);
      return;
    }
    await cambiarActivoUsuario(cuentas, u.id, !desactivar);
    await cargar();
  }

  async function nuevaClave() {
    if (!elegido) return;
    const e = validarClave(claveNueva);
    setErrorClave(e);
    if (e) return;
    await cambiarClaveUsuario(cuentas, elegido.id, claveNueva);
    setElegido(null);
    setClaveNueva('');
    void avisar({ titulo: 'Contraseña cambiada', mensaje: 'Pásale la contraseña nueva en persona.', tipo: 'exito' });
  }

  const abrirNuevo = () => {
    setErrores({});
    setForm({ nombre: '', usuario: '', clave: '', rol: 'colaborador', familia: null });
  };
  const encabezado = (
    <EncabezadoApp
      titulo="Usuarios"
      subtitulo="Colaborador y familias"
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))}
      acciones={<BotonRedondo icono="person-add" etiqueta="Nuevo usuario" onPress={abrirNuevo} />}
    />
  );
  const otros = (lista ?? []).filter((u) => u.id !== yo?.id);

  return (
    <Pantalla encabezado={encabezado}>
      {!lista ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.m}>
              {lista.map((u, i) => (
                <View key={u.id}>
                  {i > 0 ? <Separador /> : null}
                  <OpcionHoja
                    icono={u.rol === 'familia' ? 'home' : u.rol === 'colaborador' ? 'clipboard' : 'wallet'}
                    texto={u.id === yo?.id ? `${u.nombre} (tú)` : u.nombre}
                    detalle={`@${u.usuario} · ${NOMBRE_ROL[u.rol]}${u.rol === 'familia' ? ` · ${familias.find((c) => c.id === u.miembro_id)?.nombre ?? 'sin ficha'}` : ''}`}
                    derecha={u.activo ? <Insignia texto="Activo" tono="exito" /> : <Insignia texto="Inactivo" tono="neutro" />}
                    onPress={
                      u.id === yo?.id
                        ? undefined
                        : () => {
                            setErrorClave(null);
                            setClaveNueva('');
                            setElegido(u);
                          }
                    }
                  />
                </View>
              ))}
            </Hoja>
          </Aparece>
          {otros.length === 0 ? (
            <Aviso
              titulo="Todavía no hay otros usuarios"
              mensaje="Crea una cuenta para un colaborador (registra pagos y gastos, pero no borra ni crea grupos) o para una familia (solo ve su propio estado)."
              imagen={imagenes.vacios.usuarios}
              accion="Crear usuario"
              iconoAccion="person-add"
              onAccion={abrirNuevo}
            />
          ) : (
            <Aparece indice={1} style={{ gap: espacios.m }}>
              <TituloSeccion titulo="Quién puede hacer qué" subtitulo="El colaborador registra pagos y gastos; la familia solo ve su estado" />
              <BotonDegradado texto="Crear otro usuario" icono="person-add" variante="contorno" onPress={abrirNuevo} />
            </Aparece>
          )}
        </>
      )}

      <HojaApp visible={!!form} titulo="Nuevo usuario" subtitulo="Entra en este mismo teléfono" onCerrar={() => setForm(null)}>
        {form ? (
          <View style={{ gap: espacios.l, paddingTop: espacios.m }}>
            <Chips<Rol>
              etiqueta="Rol"
              valor={form.rol}
              onCambiar={(r) => setForm({ ...form, rol: r })}
              opciones={[
                { valor: 'colaborador', texto: 'Colaborador', icono: 'clipboard' },
                { valor: 'familia', texto: 'Familia', icono: 'home' },
              ]}
            />
            {form.rol === 'familia' ? (
              <Selector
                etiqueta="Familia"
                icono="person"
                vacio="Elegir familia"
                items={familias.map((c) => ({ id: c.id, texto: c.nombre, detalle: `${c.alumno ? `${c.alumno} · ` : ''}${c.grupo}`, inicio: <Avatar nombre={c.nombre} /> }))}
                valor={form.familia}
                onCambiar={(id) => setForm({ ...form, familia: id, nombre: form.nombre || (familias.find((c) => c.id === id)?.nombre ?? '') })}
                error={errores.familia}
              />
            ) : null}
            <Campo
              etiqueta="Nombre completo"
              icono="person"
              placeholder="Ej.: Lucía Vaca"
              value={form.nombre}
              onChangeText={(t) => setForm({ ...form, nombre: t })}
              error={errores.nombre}
              autoCapitalize="words"
            />
            <Campo
              etiqueta="Usuario"
              icono="at"
              placeholder="Ej.: lucia"
              value={form.usuario}
              onChangeText={(t) => setForm({ ...form, usuario: t })}
              error={errores.usuario}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Campo etiqueta="Contraseña" icono="lock-closed" placeholder="Mínimo 6 caracteres" value={form.clave} onChangeText={(t) => setForm({ ...form, clave: t })} error={errores.clave} secreto />
            <BotonDegradado texto="Crear usuario" icono="checkmark" onPress={crear} cargando={guardando} />
          </View>
        ) : null}
      </HojaApp>

      <HojaApp visible={!!elegido} titulo={elegido?.nombre ?? ''} subtitulo={elegido ? `@${elegido.usuario}` : undefined} onCerrar={() => setElegido(null)}>
        {elegido ? (
          <View style={{ gap: espacios.l, paddingTop: espacios.m }}>
            <Campo etiqueta="Contraseña nueva" icono="key" placeholder="Mínimo 6 caracteres" value={claveNueva} onChangeText={setClaveNueva} error={errorClave} secreto />
            <BotonDegradado texto="Cambiar contraseña" icono="key" onPress={nuevaClave} />
            <BotonDegradado
              texto={elegido.activo ? 'Desactivar cuenta' : 'Activar cuenta'}
              icono={elegido.activo ? 'person-remove-outline' : 'person-add-outline'}
              variante={elegido.activo ? 'peligro' : 'contorno'}
              onPress={() => void alternar(elegido)}
            />
          </View>
        ) : null}
      </HojaApp>
    </Pantalla>
  );
}
