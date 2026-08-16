// Panel de cuartos, portado de RoomPanel.jsx: lista de cuartos, edición de
// medidas/posición/colores del cuarto activo, y la calculadora de pintura.
import { View, Text, Pressable, TextInput, ScrollView, Alert, StyleSheet } from 'react-native'
import Slider from '@react-native-community/slider'
import { useMemo } from 'react'
import { useNavigation } from '@react-navigation/native'
import { useStore } from '../store/useStore'
import { useAuth } from '../context/AuthContext'
import { getDef } from '../catalog'
import { formatPrice } from '../lib/format'
import { promptAuthRequired } from '../lib/authGate'
import Sheet from './ui/Sheet'
import Button from './ui/Button'
import { colors, radius, spacing, shadow, type, fonts } from '../theme/theme'
import { scale, moderateScale } from '../theme/responsive'

const WALL_COLORS = ['#eef2f7', '#e7e1d6', '#dfe7e4', '#e8e2ea', '#f3e6e6', '#1f2733']
const FLOOR_COLORS = ['#cdb89a', '#b5895f', '#8a8f99', '#d8d2c4', '#7a6a58', '#3f4750']

function SliderRow({ label, unit, min, max, step, value, onChange }) {
  return (
    <View style={styles.ctrl}>
      <View style={styles.ctrlTop}>
        <Text style={styles.ctrlLabel}>{label}</Text>
        <Text style={styles.gauge}>
          {value.toFixed(1)} {unit}
        </Text>
      </View>
      <Slider
        minimumValue={min}
        maximumValue={max}
        step={step}
        value={value}
        onValueChange={onChange}
        minimumTrackTintColor={colors.primary}
        maximumTrackTintColor={colors.border}
        thumbTintColor={colors.primary}
      />
    </View>
  )
}

function ColorRow({ value, options, onChange }) {
  return (
    <View style={styles.swatches}>
      {options.map((c) => (
        <Pressable
          key={c}
          onPress={() => onChange(c)}
          style={[styles.swatch, { backgroundColor: c }, value === c && styles.swatchActive]}
        />
      ))}
    </View>
  )
}

export default function RoomPanel({ open, onClose }) {
  const rooms = useStore((s) => s.rooms)
  const selectedRoomId = useStore((s) => s.selectedRoomId)
  const furniture = useStore((s) => s.furniture)
  const selectRoom = useStore((s) => s.selectRoom)
  const addRoom = useStore((s) => s.addRoom)
  const removeRoom = useStore((s) => s.removeRoom)
  const furnitureCountForRoom = useStore((s) => s.furnitureCountForRoom)
  const updateRoom = useStore((s) => s.updateRoom)
  const { isAuthenticated } = useAuth()
  const navigation = useNavigation()

  const room = rooms.find((r) => r.id === selectedRoomId) ?? rooms[0]

  const paintCalc = useMemo(() => {
    if (!room) return { paintArea: 0, paintLiters: 0, doorCount: 0, windowCount: 0 }
    const doorCount = furniture.filter((i) => i.type === 'puerta' && i.roomId === room.id).length
    const windowCount = furniture.filter((i) => i.type === 'ventana' && i.roomId === room.id).length
    const wallArea = 2 * (room.width + room.length) * room.height
    const paintArea = Math.max(0, wallArea - doorCount * 1.8 - windowCount * 1.2)
    return { paintArea, paintLiters: Math.ceil(paintArea / 10), doorCount, windowCount }
  }, [furniture, room])

  const roomFurniture = useMemo(() => (room ? furniture.filter((i) => i.roomId === room.id) : []), [furniture, room])
  const totalCost = useMemo(() => roomFurniture.reduce((sum, i) => sum + (getDef(i.type).price || 0), 0), [roomFurniture])

  if (!room) return null

  const confirmDelete = () => {
    const count = furnitureCountForRoom(room.id)
    const msg = count > 0 ? `Este cuarto tiene ${count} mueble${count === 1 ? '' : 's'}. Se van a borrar junto con el cuarto.` : '¿Borrar este cuarto?'
    Alert.alert('Borrar cuarto', msg, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Borrar', style: 'destructive', onPress: () => removeRoom(room.id) },
    ])
  }

  return (
    <Sheet visible={open} onClose={onClose} icon="🏠" title="Cuartos">
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <View style={styles.roomList}>
          {rooms.map((r) => (
            <Pressable
              key={r.id}
              onPress={() => selectRoom(r.id)}
              style={({ pressed }) => [styles.roomRow, r.id === selectedRoomId && styles.roomRowActive, pressed && styles.pressed]}
            >
              <View style={[styles.roomDot, { backgroundColor: r.floorColor }]} />
              <Text style={styles.roomName} numberOfLines={1}>
                {r.name}
              </Text>
              <Text style={styles.roomSize}>
                {r.width.toFixed(1)}×{r.length.toFixed(1)}
              </Text>
            </Pressable>
          ))}
          <Pressable style={({ pressed }) => [styles.addRoom, pressed && styles.pressed]} onPress={addRoom}>
            <Text style={styles.addRoomText}>＋ Añadir cuarto</Text>
          </Pressable>
        </View>

        <View style={styles.sep} />

        <View style={styles.ctrl}>
          <Text style={styles.ctrlLabel}>Nombre</Text>
          <TextInput
            value={room.name}
            maxLength={24}
            onChangeText={(name) => updateRoom(room.id, { name })}
            style={styles.input}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Medidas</Text>
          <SliderRow label="Ancho" unit="m" min={2} max={12} step={0.1} value={room.width} onChange={(width) => updateRoom(room.id, { width })} />
          <SliderRow label="Largo" unit="m" min={2} max={12} step={0.1} value={room.length} onChange={(length) => updateRoom(room.id, { length })} />
          <SliderRow label="Alto" unit="m" min={2} max={4} step={0.1} value={room.height} onChange={(height) => updateRoom(room.id, { height })} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Posición del plano</Text>
          <SliderRow label="Eje X" unit="m" min={-12} max={12} step={0.1} value={room.x} onChange={(x) => updateRoom(room.id, { x })} />
          <SliderRow label="Eje Z" unit="m" min={-12} max={12} step={0.1} value={room.z} onChange={(z) => updateRoom(room.id, { z })} />
        </View>

        <View style={styles.ctrl}>
          <Text style={styles.ctrlLabel}>Paredes</Text>
          <ColorRow value={room.wallColor} options={WALL_COLORS} onChange={(wallColor) => updateRoom(room.id, { wallColor })} />
        </View>

        <View style={styles.ctrl}>
          <Text style={styles.ctrlLabel}>Piso</Text>
          <ColorRow value={room.floorColor} options={FLOOR_COLORS} onChange={(floorColor) => updateRoom(room.id, { floorColor })} />
        </View>

        <View style={styles.paintCard}>
          <View style={[styles.paintSwatch, { backgroundColor: room.wallColor }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.paintTitle}>🎨 Calculadora de pintura</Text>
            <Text style={styles.paintText}>
              Necesitás <Text style={styles.paintStrong}>{paintCalc.paintLiters} litros</Text>
            </Text>
            <Text style={styles.paintMeta}>
              Área {paintCalc.paintArea.toFixed(1)} m² · {paintCalc.doorCount} puerta{paintCalc.doorCount === 1 ? '' : 's'} · {paintCalc.windowCount} ventana
              {paintCalc.windowCount === 1 ? '' : 's'}
            </Text>
          </View>
        </View>

        <View style={styles.areaRow}>
          <Text style={styles.areaLabel}>Área total</Text>
          <Text style={styles.areaValue}>{(room.width * room.length).toFixed(1)} m²</Text>
        </View>

        {roomFurniture.length > 0 &&
          (isAuthenticated ? (
            <View style={styles.costCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.costTitle}>💰 Costo estimado del cuarto</Text>
                <Text style={styles.costMeta}>
                  {roomFurniture.length} mueble{roomFurniture.length === 1 ? '' : 's'}
                </Text>
              </View>
              <Text style={styles.costValue}>{formatPrice(totalCost)}</Text>
            </View>
          ) : (
            <Pressable
              style={styles.costCardLocked}
              onPress={() =>
                promptAuthRequired(navigation, { message: 'Para ver el costo estimado de tu cuarto necesitás iniciar sesión o crear una cuenta gratis.' })
              }
            >
              <Text style={styles.costLockedText}>🔒 Iniciá sesión para ver el costo estimado del cuarto</Text>
            </Pressable>
          ))}

        <Button label="Borrar cuarto" icon="🗑" variant="danger" onPress={confirmDelete} disabled={rooms.length <= 1} fullWidth />
        <Text style={styles.hint}>Movés los cuartos con los sliders de posición para armar tu plano.</Text>
      </ScrollView>
    </Sheet>
  )
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: spacing(5), paddingTop: spacing(2), paddingBottom: spacing(6), gap: spacing(4.5) },
  roomList: { gap: spacing(2) },
  roomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(2.5),
    padding: spacing(3),
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  roomRowActive: { backgroundColor: colors.primarySoft },
  pressed: { opacity: 0.7 },
  roomDot: { width: scale(16), height: scale(16), borderRadius: radius.pill, ...shadow.sm },
  roomName: { flex: 1, ...type.subtitle, color: colors.text },
  roomSize: { ...type.caption, color: colors.textMuted },
  addRoom: {
    padding: spacing(3),
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  addRoomText: { ...type.subtitle, color: colors.primary },
  sep: { height: 1, backgroundColor: colors.border },
  section: { gap: spacing(3.5) },
  sectionLabel: { ...type.label, color: colors.textFaint, textTransform: 'uppercase', letterSpacing: 0.6 },
  ctrl: { gap: spacing(2) },
  ctrlTop: { flexDirection: 'row', justifyContent: 'space-between' },
  ctrlLabel: { ...type.label, color: colors.text },
  gauge: { ...type.caption, color: colors.textMuted, fontVariant: ['tabular-nums'] },
  input: {
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(3),
    fontSize: moderateScale(14.5),
    fontFamily: fonts.regular,
    color: colors.text,
  },
  swatches: { flexDirection: 'row', gap: spacing(2.5), flexWrap: 'wrap' },
  swatch: { width: scale(32), height: scale(32), borderRadius: radius.pill, borderWidth: 2.5, borderColor: 'transparent', ...shadow.sm },
  swatchActive: { borderColor: colors.text },
  paintCard: {
    flexDirection: 'row',
    gap: spacing(3),
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing(3.5),
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  paintSwatch: { width: scale(40), height: scale(40), borderRadius: radius.sm, ...shadow.sm },
  paintTitle: { ...type.caption, color: colors.textFaint, marginBottom: 2 },
  paintText: { fontSize: moderateScale(14), color: colors.text, fontFamily: fonts.regular },
  paintStrong: { fontFamily: fonts.extraBold, color: colors.primary },
  paintMeta: { ...type.caption, color: colors.textMuted, marginTop: 2 },
  areaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(3),
  },
  areaLabel: { ...type.subtitle, color: colors.primaryDark },
  areaValue: { ...type.title, fontSize: moderateScale(16), color: colors.primaryDark },
  hint: { ...type.caption, color: colors.textFaint, textAlign: 'center' },
  costCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(3),
    backgroundColor: colors.surface,
    padding: spacing(3.5),
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  costTitle: { ...type.caption, color: colors.textFaint, marginBottom: 2 },
  costMeta: { ...type.caption, color: colors.textMuted },
  costValue: { ...type.title, fontSize: moderateScale(16), color: colors.primaryDark ?? colors.primary },
  costCardLocked: {
    alignItems: 'center',
    padding: spacing(3.5),
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderStyle: 'dashed',
  },
  costLockedText: { ...type.caption, color: colors.textMuted, textAlign: 'center' },
})
