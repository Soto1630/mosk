// Panel de propiedades del mueble seleccionado. Portado de Properties.jsx.
// Mover el mueble es arrastre directo sobre la escena (Furniture3D.js),
// igual que en el original. Rotar sigue con botones de paso (±15°), igual
// que el original ya hacía en su propia variante mobile (rotation-stepper).
import { View, Text, Pressable, StyleSheet } from 'react-native'
import Slider from '@react-native-community/slider'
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

const SWATCHES = ['#6b7280', '#1f2937', '#8b5a2b', '#7c8aa8', '#3f7d4f', '#b5651d', '#e5e7eb']

function Stepper({ label, value, onDec, onInc, decLabel = '◀', incLabel = '▶' }) {
  return (
    <View style={styles.ctrl}>
      <View style={styles.ctrlTop}>
        <Text style={styles.ctrlLabel}>{label}</Text>
        {!!value && <Text style={styles.gauge}>{value}</Text>}
      </View>
      <View style={styles.stepperBtns}>
        <Pressable style={({ pressed }) => [styles.stepperBtn, pressed && styles.pressed]} onPress={onDec}>
          <Text style={styles.stepperBtnText}>{decLabel}</Text>
        </Pressable>
        <Pressable style={({ pressed }) => [styles.stepperBtn, pressed && styles.pressed]} onPress={onInc}>
          <Text style={styles.stepperBtnText}>{incLabel}</Text>
        </Pressable>
      </View>
    </View>
  )
}

export default function PropertiesPanel() {
  const selectedId = useStore((s) => s.selectedId)
  const furniture = useStore((s) => s.furniture)
  const rooms = useStore((s) => s.rooms)
  const selectedRoomId = useStore((s) => s.selectedRoomId)
  const update = useStore((s) => s.updateFurniture)
  const remove = useStore((s) => s.removeFurniture)
  const duplicate = useStore((s) => s.duplicate)
  const select = useStore((s) => s.select)
  const { isAuthenticated } = useAuth()
  const navigation = useNavigation()

  const item = furniture.find((f) => f.id === selectedId)
  if (!item) return null

  const def = getDef(item.type)
  const deg = Math.round((item.rotationY * 180) / Math.PI)
  const [w, h, d] = def.footprint
  const isWindow = item.type === 'ventana'
  const isDoor = item.type === 'puerta'
  const room = rooms.find((r) => r.id === (item.roomId ?? selectedRoomId)) ?? rooms[0]
  const maxSill = room ? Math.max(0.3, room.height - h * item.scale) : 2

  const rotate = (deltaDeg) => {
    const delta = (deltaDeg * Math.PI) / 180
    const newRotation = ((item.rotationY + delta) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)
    update(item.id, { rotationY: newRotation })
  }

  return (
    <Sheet visible onClose={() => select(null)} icon={def.emoji} title={def.name} maxHeight="70%">
      <View style={styles.body}>
        <View style={styles.hintRow}>
          <Text style={styles.hintIcon}>👆</Text>
          <Text style={styles.hint}>Tocá y arrastrá el mueble en la escena para moverlo</Text>
        </View>

        {isWindow ? (
          <View style={styles.ctrl}>
            <View style={styles.ctrlTop}>
              <Text style={styles.ctrlLabel}>Altura desde el piso</Text>
              <Text style={styles.gauge}>{item.position.y.toFixed(2)} m</Text>
            </View>
            <Slider
              minimumValue={0.3}
              maximumValue={maxSill}
              step={0.05}
              value={item.position.y}
              onValueChange={(v) => update(item.id, { position: { ...item.position, y: v } })}
              minimumTrackTintColor={colors.primary}
              maximumTrackTintColor={colors.border}
              thumbTintColor={colors.primary}
            />
            <View style={styles.hintRow}>
              <Text style={styles.hintIcon}>🧲</Text>
              <Text style={styles.hint}>Se pega sola a la pared más cercana al arrastrarla</Text>
            </View>
          </View>
        ) : isDoor ? (
          <View style={styles.ctrl}>
            <View style={styles.ctrlTop}>
              <Text style={styles.ctrlLabel}>Orientación</Text>
              <Text style={styles.gauge}>{deg}°</Text>
            </View>
            <View style={styles.hintRow}>
              <Text style={styles.hintIcon}>🧲</Text>
              <Text style={styles.hint}>Se pega sola a la pared más cercana al arrastrarla</Text>
            </View>
          </View>
        ) : (
          <Stepper label="Girar" value={`${deg}°`} onDec={() => rotate(-15)} onInc={() => rotate(15)} decLabel="−15°" incLabel="+15°" />
        )}

        <View style={styles.ctrl}>
          <View style={styles.ctrlTop}>
            <Text style={styles.ctrlLabel}>Tamaño</Text>
            <Text style={styles.gauge}>{item.scale.toFixed(2)}×</Text>
          </View>
          <Slider
            minimumValue={0.5}
            maximumValue={2.5}
            step={0.05}
            value={item.scale}
            onValueChange={(v) => update(item.id, { scale: v })}
            minimumTrackTintColor={colors.primary}
            maximumTrackTintColor={colors.border}
            thumbTintColor={colors.primary}
          />
        </View>

        <View style={styles.ctrl}>
          <Text style={styles.ctrlLabel}>Color</Text>
          <View style={styles.swatches}>
            {SWATCHES.map((c) => (
              <Pressable
                key={c}
                onPress={() => update(item.id, { color: c })}
                style={[styles.swatch, { backgroundColor: c }, item.color === c && styles.swatchActive]}
              />
            ))}
          </View>
        </View>

        <View style={styles.priceRow}>
          {isAuthenticated ? (
            <Text style={styles.priceValue}>{formatPrice(def.price)}</Text>
          ) : (
            <Pressable
              onPress={() =>
                promptAuthRequired(navigation, { message: 'Para ver el precio de este mueble necesitás iniciar sesión o crear una cuenta gratis.' })
              }
            >
              <Text style={styles.priceLocked}>🔒 Iniciá sesión para ver el precio</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.dimsRow}>
          <Text style={styles.dims}>
            {(w * item.scale).toFixed(2)} × {(d * item.scale).toFixed(2)} × {(h * item.scale).toFixed(2)} m
          </Text>
        </View>

        <View style={styles.btnRow}>
          <Button label="Duplicar" icon="📋" variant="secondary" onPress={() => duplicate(item.id)} style={styles.flex1} />
          <Button label="Borrar" icon="🗑" variant="danger" onPress={() => remove(item.id)} style={styles.flex1} />
        </View>
      </View>
    </Sheet>
  )
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: spacing(5), paddingTop: spacing(2), paddingBottom: spacing(4), gap: spacing(4) },
  hintRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(1.5) },
  hintIcon: { fontSize: moderateScale(13) },
  hint: { ...type.caption, color: colors.textMuted, flex: 1 },
  ctrl: { gap: spacing(2) },
  ctrlTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ctrlLabel: { ...type.label, color: colors.text },
  gauge: { ...type.caption, color: colors.textMuted, fontVariant: ['tabular-nums'] },
  stepperBtns: { flexDirection: 'row', gap: spacing(2) },
  stepperBtn: {
    flex: 1,
    paddingVertical: spacing(3),
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
  },
  pressed: { opacity: 0.65 },
  stepperBtnText: { fontFamily: fonts.bold, color: colors.text, fontSize: moderateScale(13.5) },
  swatches: { flexDirection: 'row', gap: spacing(2.5) },
  swatch: {
    width: scale(32),
    height: scale(32),
    borderRadius: radius.pill,
    borderWidth: 2.5,
    borderColor: 'transparent',
    ...shadow.sm,
  },
  swatchActive: { borderColor: colors.text },
  priceRow: { alignItems: 'center' },
  priceValue: { ...type.title, fontSize: moderateScale(17), color: colors.primaryDark ?? colors.primary },
  priceLocked: { ...type.caption, color: colors.textMuted, fontFamily: fonts.medium },
  dimsRow: { alignItems: 'center', paddingVertical: spacing(1) },
  dims: { ...type.caption, color: colors.textFaint },
  btnRow: { flexDirection: 'row', gap: spacing(2.5) },
  flex1: { flex: 1 },
})
