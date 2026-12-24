/** Foto del comprobante: tomar con la cámara o elegir de la galería, verla en grande y quitarla. */
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Modal, Pressable, View } from 'react-native';

import { elegirFoto, type OrigenFoto } from '../../lib/foto';
import { MENSAJE_RP02 } from '../../lib/rendicion';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { BotonDegradado, Pulsa, useDialogos } from '../ui';

export function FotoComprobante({ foto, onCambiar }: { foto: string | null; onCambiar: (f: string | null) => void }) {
  const pal = usePaleta();
  const { avisar } = useDialogos();
  const [grande, setGrande] = useState(false);

  async function tomar(origen: OrigenFoto) {
    const r = await elegirFoto(origen);
    if (r === 'sin-permiso') {
      void avisar({ titulo: 'Falta el permiso', mensaje: origen === 'camara' ? 'Permite el uso de la cámara en los ajustes del teléfono.' : 'Permite el acceso a tus fotos en los ajustes del teléfono.', tipo: 'aviso' });
    } else if (r) onCambiar(r);
  }

  if (!foto) {
    return (
      <View className="gap-m">
        <View className="items-center gap-s rounded-campo border border-dashed border-linea bg-fondo p-xl">
          <Ionicons name="camera-outline" size={34} color={pal.gris} />
          <Text className="text-center text-[13.5px] text-gris">{MENSAJE_RP02}</Text>
        </View>
        <View className="flex-row gap-m">
          <BotonDegradado className="flex-1" texto="Tomar foto" icono="camera-outline" onPress={() => void tomar('camara')} />
          <BotonDegradado className="flex-1" texto="Galería" icono="images-outline" variante="contorno" onPress={() => void tomar('galeria')} />
        </View>
      </View>
    );
  }

  return (
    <View className="gap-m">
      <Pulsa onPress={() => setGrande(true)} accessibilityLabel="Ver la foto del comprobante en grande" className="overflow-hidden rounded-campo">
        <Image source={{ uri: foto }} style={{ width: '100%', height: 220 }} resizeMode="cover" accessibilityIgnoresInvertColors />
        <View className="absolute bottom-s right-s flex-row items-center gap-xs rounded-pildora bg-black/55 px-m py-xs">
          <Ionicons name="expand" size={14} color="#fff" />
          <Text className="text-[12px] font-negrita text-white">Ver en grande</Text>
        </View>
      </Pulsa>
      <View className="flex-row gap-m">
        <BotonDegradado className="flex-1" texto="Cambiar foto" icono="camera-reverse-outline" variante="contorno" onPress={() => void tomar('camara')} />
        <BotonDegradado className="flex-1" texto="Quitar" icono="close-circle-outline" variante="contorno" onPress={() => onCambiar(null)} />
      </View>
      <Modal visible={grande} transparent animationType="fade" onRequestClose={() => setGrande(false)}>
        <Pressable className="flex-1 items-center justify-center bg-black/90 p-l" onPress={() => setGrande(false)} accessibilityLabel="Cerrar la foto">
          <Image source={{ uri: foto }} style={{ width: '100%', height: '80%' }} resizeMode="contain" accessibilityIgnoresInvertColors />
          <Text className="mt-l text-[13px] text-white">Toca para cerrar</Text>
        </Pressable>
      </Modal>
    </View>
  );
}
