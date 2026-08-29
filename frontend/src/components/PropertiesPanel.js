// Panel de propiedades del mueble seleccionado. Portado de Properties.jsx
// del proyecto de referencia (mosc.space): arranca como una tarjeta chica
// flotante (ícono+nombre, X, Editar/Duplicar/›) y "Editar" (o la flecha)
// expande los controles completos.
//
// A propósito NO usa el componente `Sheet` (que es un `Modal`): un modal
// cubre toda la pantalla con un backdrop que capta cualquier toque, así que
// mientras estuviera abierto no se podía seguir arrastrando el mueble en el
// canvas de atrás (aunque el propio texto de ayuda decía que sí se podía).
// Acá es una `View` flotante normal con `pointerEvents="box-none"` en el
// contenedor: los toques fuera de la tarjeta le llegan directo al canvas.
import { useMemo, useState } from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import Slider from '@react-native-community/slider'
import { BlurView } from 'expo-blur'
import { useNavigation } from '@react-navigation/native'
import Ionicons from '@expo/vector-icons/Ionicons'
import Feather from '@expo/vector-icons/Feather'
import { useStore } from '../store/useStore'
import { useAuth } from '../context/AuthContext'
import { useAppTheme } from '../context/SettingsContext'
import { getDef } from '../catalog'
import { formatPrice } from '../lib/format'
import { promptAuthRequired } from '../lib/authGate'
import { spacing } from '../theme/theme'
import { scale, moderateScale } from '../theme/responsive'

const SWATCHES = ['#6b7280', '#1f2937', '#8b5a2b', '#7c8aa8', '#3f7d4f', '#b5651d', '#e5e7eb']

function Stepper({ styles, label, value, onDec, onInc, decLabel = '◀', incLabel = '▶' }) {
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

export default function PropertiesPanel({ bottomOffset = 0 }) {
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
  const { colors, type, radius, shadow, fonts, scheme } = useAppTheme()
  const styles = useMemo(() => makeStyles(colors, type, radius, shadow, fonts), [colors, type, radius, shadow, fonts])

  // Arranca cerrado (mini menú) cada vez que cambia el mueble seleccionado
  // — mismo patrón que Properties.jsx: comparar contra el id anterior en el
  // render en vez de un useEffect, así no hay parpadeo de un frame abierto.
  const [expanded, setExpanded] = useState(false)
  const [expandedFor, setExpandedFor] = useState(selectedId)
  if (selectedId !== expandedFor) {
    setExpandedFor(selectedId)
    setExpanded(false)
  }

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
    <View style={[styles.floatWrap, { bottom: bottomOffset }]} pointerEvents="box-none">
      <BlurView intensity={95} tint={scheme === 'dark' ? 'dark' : 'light'} style={styles.card}>
        <View style={styles.head}>
          <Text style={styles.headTitle} numberOfLines={1}>
            {def.emoji} {def.name}
          </Text>
          <Pressable onPress={() => select(null)} hitSlop={8} style={styles.closeBtn}>
            <Ionicons name="close" size={moderateScale(16)} color={colors.textMuted} />
          </Pressable>
        </View>

        <View style={styles.btnRow}>
          <Pressable
            style={[styles.miniBtn, expanded && styles.miniBtnActive]}
            onPress={() => setExpanded((v) => !v)}
          >
            <Feather name="edit-2" size={moderateScale(13)} color={expanded ? colors.primaryDark : colors.text} />
            <Text style={[styles.miniBtnText, expanded && styles.miniBtnTextActive]}>Editar</Text>
          </Pressable>
          <Pressable style={styles.miniBtn} onPress={() => duplicate(item.id)}>
            <Feather name="copy" size={moderateScale(13)} color={colors.text} />
            <Text style={styles.miniBtnText}>Duplicar</Text>
          </Pressable>
          <Pressable
            style={styles.chevBtn}
            onPress={() => setExpanded((v) => !v)}
            hitSlop={8}
            aria-expanded={expanded}
          >
            <Ionicons name="chevron-forward" size={moderateScale(16)} color={colors.textMuted} style={expanded && styles.chevOpen} />
          </Pressable>
        </View>

        {expanded && (
          <View style={styles.expanded}>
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
                  minimumTrackTintColor={colors.primaryDark}
                  maximumTrackTintColor={colors.border}
                  thumbTintColor={colors.primaryDark}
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
              <Stepper styles={styles} label="Girar" value={`${deg}°`} onDec={() => rotate(-15)} onInc={() => rotate(15)} decLabel="−15°" incLabel="+15°" />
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
                minimumTrackTintColor={colors.primaryDark}
                maximumTrackTintColor={colors.border}
                thumbTintColor={colors.primaryDark}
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

            <Pressable style={({ pressed }) => [styles.deleteBtn, pressed && styles.pressed]} onPress={() => remove(item.id)}>
              <Feather name="trash-2" size={moderateScale(14)} color={colors.danger} />
              <Text style={styles.deleteBtnText}>Borrar</Text>
            </Pressable>
          </View>
        )}
      </BlurView>
    </View>
  )
}

const makeStyles = (colors, type, radius, shadow, fonts) =>
  StyleSheet.create({
    floatWrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
    card: {
      width: '92%',
      maxWidth: 420,
      marginBottom: spacing(6),
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surfaceGlass,
      overflow: 'hidden',
      paddingHorizontal: spacing(4),
      paddingTop: spacing(3),
      paddingBottom: spacing(3.5),
      gap: spacing(3),
      ...shadow.lg,
    },
    head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    headTitle: { ...type.subtitle, fontSize: moderateScale(15), color: colors.text, flex: 1 },
    closeBtn: {
      width: scale(26),
      height: scale(26),
      borderRadius: radius.pill,
      backgroundColor: colors.surfaceAlt,
      alignItems: 'center',
      justifyContent: 'center',
    },
    btnRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(2) },
    miniBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing(1.5),
      paddingVertical: spacing(2.5),
      borderRadius: radius.md,
      backgroundColor: colors.surfaceAlt,
    },
    miniBtnActive: { backgroundColor: colors.primarySoft },
    miniBtnText: { fontSize: moderateScale(12.5), fontFamily: fonts.bold, color: colors.text },
    miniBtnTextActive: { color: colors.primaryDark },
    chevBtn: {
      width: scale(34),
      height: scale(34),
      borderRadius: radius.pill,
      backgroundColor: colors.surfaceAlt,
      alignItems: 'center',
      justifyContent: 'center',
    },
    chevOpen: { transform: [{ rotate: '90deg' }] },
    expanded: { gap: spacing(3.5) },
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
    dimsRow: { alignItems: 'center' },
    dims: { ...type.caption, color: colors.textFaint },
    deleteBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing(1.5),
      paddingVertical: spacing(3),
      borderRadius: radius.md,
      backgroundColor: colors.dangerSoft,
    },
    deleteBtnText: { fontSize: moderateScale(13), fontFamily: fonts.bold, color: colors.danger },
  })
