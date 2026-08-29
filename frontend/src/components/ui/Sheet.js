// Chrome compartido por todos los paneles tipo "hoja" (catálogo,
// propiedades, cuartos): fondo con blur real (equivalente nativo del
// backdrop-blur CSS del original), agarradera arriba, encabezado con
// título/subtítulo + botón de cerrar. Cada panel solo aporta su contenido.
import { useMemo } from 'react'
import { Modal, View, Text, Pressable, StyleSheet, Platform, KeyboardAvoidingView } from 'react-native'
import { BlurView } from 'expo-blur'
import { SafeAreaView } from 'react-native-safe-area-context'
import IconButton from './IconButton'
import { useAppTheme } from '../../context/SettingsContext'
import { spacing } from '../../theme/theme'
import { scale } from '../../theme/responsive'

export default function Sheet({ visible, onClose, title, subtitle, icon, maxHeight = '86%', children }) {
  const { colors, type, radius, shadow, scheme } = useAppTheme()
  const styles = useMemo(() => makeStyles(colors, type, radius, shadow), [colors, type, radius, shadow])
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.sheetWrap, { maxHeight }]}
        pointerEvents="box-none"
      >
        <BlurView intensity={Platform.OS === 'ios' ? 60 : 90} tint={scheme === 'dark' ? 'dark' : 'light'} style={styles.blur}>
          <SafeAreaView edges={['bottom']}>
            <View style={styles.handle} />
            {(title || icon) && (
              <View style={styles.head}>
                <View style={styles.headText}>
                  <Text style={styles.title}>
                    {icon ? `${icon} ` : ''}
                    {title}
                  </Text>
                  {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
                </View>
                <IconButton name="close" onPress={onClose} size={32} />
              </View>
            )}
            {children}
          </SafeAreaView>
        </BlurView>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const makeStyles = (colors, type, radius, shadow) =>
  StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: 'rgba(15,17,23,0.38)' },
    sheetWrap: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      borderTopLeftRadius: radius.xl,
      borderTopRightRadius: radius.xl,
      overflow: 'hidden',
      ...shadow.lg,
    },
    blur: {
      // En tablets (app.json tiene ios.supportsTablet) una hoja de borde a
      // borde se ve desmedida — se limita el ancho y se centra dentro de
      // `sheetWrap` (que sigue ocupando todo el ancho de pantalla), como un
      // panel flotante. En celulares angostos `maxWidth` nunca entra en juego.
      alignSelf: 'center',
      width: '100%',
      maxWidth: 480,
      backgroundColor: colors.surfaceGlass,
      borderTopLeftRadius: radius.xl,
      borderTopRightRadius: radius.xl,
      borderWidth: 1,
      borderColor: colors.border,
      borderBottomWidth: 0,
    },
    handle: {
      alignSelf: 'center',
      width: scale(40),
      height: scale(4.5),
      borderRadius: radius.pill,
      backgroundColor: colors.borderStrong,
      marginTop: spacing(2.5),
      marginBottom: spacing(1),
    },
    head: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      paddingHorizontal: spacing(5),
      paddingTop: spacing(2),
      paddingBottom: spacing(1),
    },
    headText: { flex: 1, paddingRight: spacing(3) },
    title: { ...type.title, color: colors.text },
    subtitle: { ...type.body, color: colors.textMuted, marginTop: 2 },
  })
