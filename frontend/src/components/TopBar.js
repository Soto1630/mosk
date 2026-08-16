// Barra superior del editor, con blur real sobre el canvas 3D (equivalente
// nativo del ".glass" backdrop-blur del original).
import { View, Text, Pressable, StyleSheet, ActivityIndicator, Platform } from 'react-native'
import { BlurView } from 'expo-blur'
import IconButton from './ui/IconButton'
import { haptics } from '../lib/haptics'
import { colors, radius, spacing, shadow, type, fonts } from '../theme/theme'
import { scale, moderateScale } from '../theme/responsive'

function TBtn({ label, icon, onPress, active }) {
  return (
    <Pressable
      onPress={() => {
        haptics.tap()
        onPress()
      }}
      style={({ pressed }) => [styles.btn, active && styles.btnActive, pressed && styles.pressed]}
    >
      <Text style={styles.btnIcon}>{icon}</Text>
      <Text style={styles.btnLabel}>{label}</Text>
    </Pressable>
  )
}

export default function TopBar({
  projectName,
  guest,
  onBack,
  onToggleRoom,
  roomOpen,
  onAddRoom,
  view2d,
  onToggleView,
  onSave,
  saving,
  dirty,
}) {
  return (
    <BlurView intensity={Platform.OS === 'ios' ? 55 : 90} tint="light" style={styles.blur}>
      <View style={styles.wrap}>
        <View style={styles.row}>
          <IconButton name="arrow-back" onPress={onBack} size={34} />
          <View style={styles.title}>
            <View style={styles.titleRow}>
              <Text style={styles.titleText} numberOfLines={1}>
                {projectName}
              </Text>
              {guest && (
                <View style={styles.guestBadge}>
                  <Text style={styles.guestBadgeText}>👤 Invitado</Text>
                </View>
              )}
            </View>
            <View style={styles.statusRow}>
              {guest ? (
                <Text style={styles.subtitle}>Guardado solo en este celular</Text>
              ) : (
                <>
                  <View style={[styles.dot, dirty ? styles.dotDirty : styles.dotClean]} />
                  <Text style={styles.subtitle}>{dirty ? 'Cambios sin guardar' : 'Todo guardado'}</Text>
                </>
              )}
            </View>
          </View>
          <Pressable
            onPress={() => {
              haptics.tap()
              onSave()
            }}
            disabled={saving}
            style={({ pressed }) => [styles.saveBtn, pressed && styles.pressed, saving && styles.disabled]}
          >
            {saving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveIcon}>💾</Text>}
            <Text style={styles.saveLabel}>Guardar</Text>
          </Pressable>
        </View>

        <View style={styles.row}>
          <TBtn label="Cuarto" icon="＋" onPress={onAddRoom} />
          <TBtn label={view2d ? 'Vista 3D' : 'Vista 2D'} icon={view2d ? '📦' : '🗺️'} onPress={onToggleView} />
          <TBtn label="Cuartos" icon="🏠" onPress={onToggleRoom} active={roomOpen} />
        </View>
      </View>
    </BlurView>
  )
}

const styles = StyleSheet.create({
  blur: {
    // Igual que Sheet.js: en tablets se limita el ancho y se centra en vez
    // de estirarse de borde a borde.
    alignSelf: 'center',
    width: '100%',
    maxWidth: 640,
    overflow: 'hidden',
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderTopWidth: 0,
    backgroundColor: colors.surfaceGlass,
    ...shadow.sm,
  },
  wrap: {
    paddingHorizontal: spacing(4),
    paddingTop: spacing(2),
    paddingBottom: spacing(3),
    gap: spacing(2.5),
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing(2) },
  title: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(2) },
  titleText: { ...type.subtitle, fontSize: moderateScale(16), color: colors.text, flexShrink: 1 },
  guestBadge: { backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: spacing(2), paddingVertical: 2 },
  guestBadgeText: { fontSize: moderateScale(10.5), fontFamily: fonts.bold, color: colors.primaryDark ?? colors.primary },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(1.5) },
  dot: { width: scale(6), height: scale(6), borderRadius: radius.pill },
  dotDirty: { backgroundColor: '#f59e0b' },
  dotClean: { backgroundColor: colors.success },
  subtitle: { fontSize: moderateScale(11.5), color: colors.textMuted, fontFamily: fonts.medium },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1.5),
    backgroundColor: colors.primary,
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(2.5),
    borderRadius: radius.pill,
    ...shadow.glow,
  },
  saveIcon: { fontSize: moderateScale(13) },
  saveLabel: { fontSize: moderateScale(13), fontFamily: fonts.bold, color: '#fff' },
  disabled: { opacity: 0.6 },
  pressed: { opacity: 0.75 },
  btn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing(1.5),
    paddingVertical: spacing(2.5),
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  btnActive: { backgroundColor: colors.primarySoft },
  btnIcon: { fontSize: moderateScale(13) },
  btnLabel: { fontSize: moderateScale(12.5), fontFamily: fonts.bold, color: colors.text },
})
