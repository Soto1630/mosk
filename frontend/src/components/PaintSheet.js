// Calculadora de pintura — antes era una sección dentro de RoomPanel, ahora
// es su propio panel (ítem "Pintura" del menú del editor), igual que en el
// proyecto de referencia (PaintPanel.jsx).
import { useMemo } from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { useStore } from '../store/useStore'
import { useAppTheme } from '../context/SettingsContext'
import Sheet from './ui/Sheet'
import { spacing } from '../theme/theme'
import { scale } from '../theme/responsive'

export default function PaintSheet({ open, onClose }) {
  const rooms = useStore((s) => s.rooms)
  const selectedRoomId = useStore((s) => s.selectedRoomId)
  const furniture = useStore((s) => s.furniture)
  const { colors, type, radius, shadow, fonts } = useAppTheme()
  const styles = useMemo(() => makeStyles(colors, type, radius, shadow, fonts), [colors, type, radius, shadow, fonts])

  const room = rooms.find((r) => r.id === selectedRoomId) ?? rooms[0]

  const paintCalc = useMemo(() => {
    if (!room) return { paintArea: 0, paintLiters: 0, doorCount: 0, windowCount: 0 }
    const doorCount = furniture.filter((i) => i.type === 'puerta' && i.roomId === room.id).length
    const windowCount = furniture.filter((i) => i.type === 'ventana' && i.roomId === room.id).length
    const wallArea = 2 * (room.width + room.length) * room.height
    const paintArea = Math.max(0, wallArea - doorCount * 1.8 - windowCount * 1.2)
    return { paintArea, paintLiters: Math.ceil(paintArea / 10), doorCount, windowCount }
  }, [furniture, room])

  if (!room) return null

  return (
    <Sheet visible={open} onClose={onClose} icon="🎨" title="Pintura" subtitle={`Para las paredes de "${room.name}"`}>
      <View style={styles.body}>
        <View style={styles.card}>
          <View style={[styles.swatch, { backgroundColor: room.wallColor }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Necesitás</Text>
            <Text style={styles.liters}>{paintCalc.paintLiters} litros</Text>
            <Text style={styles.meta}>
              Área {paintCalc.paintArea.toFixed(1)} m² · {paintCalc.doorCount} puerta{paintCalc.doorCount === 1 ? '' : 's'} · {paintCalc.windowCount} ventana
              {paintCalc.windowCount === 1 ? '' : 's'}
            </Text>
          </View>
        </View>
        <Text style={styles.hint}>
          Calculado sobre el perímetro y la altura del cuarto, descontando el espacio de puertas y ventanas. El color de
          referencia es el de las paredes que elegiste en "Cuarto".
        </Text>
      </View>
    </Sheet>
  )
}

const makeStyles = (colors, type, radius, shadow, fonts) =>
  StyleSheet.create({
    body: { paddingHorizontal: spacing(5), paddingTop: spacing(2), paddingBottom: spacing(6), gap: spacing(4) },
    card: {
      flexDirection: 'row',
      gap: spacing(3.5),
      alignItems: 'center',
      backgroundColor: colors.surface,
      padding: spacing(4),
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    swatch: { width: scale(48), height: scale(48), borderRadius: radius.sm, ...shadow.sm },
    title: { ...type.caption, color: colors.textFaint },
    liters: { ...type.title, fontSize: 22, color: colors.primaryDark ?? colors.primary, fontFamily: fonts.extraBold, marginTop: 2 },
    meta: { ...type.caption, color: colors.textMuted, marginTop: spacing(1) },
    hint: { ...type.caption, color: colors.textFaint, textAlign: 'center' },
  })
