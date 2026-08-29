// Menú "≡" del editor — portado de TopBar.jsx del proyecto de referencia,
// pero como bottom sheet (reusa el componente Sheet) en vez de un dropdown
// anclado: es el equivalente mobile más natural. Junta acciones que antes
// eran botones sueltos (Cuarto, Guardar) más las que no existían (Nuevo
// proyecto, Guardar como, Mis proyectos, Vaciar espacio, y los dos
// placeholders de exportar).
import { useMemo } from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import Feather from '@expo/vector-icons/Feather'
import { useAppTheme } from '../context/SettingsContext'
import { haptics } from '../lib/haptics'
import Sheet from './ui/Sheet'
import { spacing } from '../theme/theme'
import { scale, moderateScale } from '../theme/responsive'

function MenuRow({ styles, colors, icon, label, danger, onPress, onClose }) {
  return (
    <Pressable
      onPress={() => {
        haptics.tap()
        // Cierra el menú ANTES de disparar la acción — si no, la acción
        // (que casi siempre abre otro Sheet, como Cuarto o Guardar como…)
        // queda apilada arriba de este Modal todavía visible. Dos <Modal>
        // nativos abiertos a la vez es una causa típica de freezes/crashes
        // en Android.
        onClose()
        onPress()
      }}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <View style={[styles.rowIcon, danger && styles.rowIconDanger]}>
        <Feather name={icon} size={moderateScale(15)} color={danger ? colors.danger : colors.primaryDark} />
      </View>
      <Text style={[styles.rowLabel, danger && styles.rowLabelDanger]}>{label}</Text>
    </Pressable>
  )
}

export default function EditorMenuSheet({
  open,
  onClose,
  guest,
  onOpenRoom,
  onOpenPaint,
  onNewProject,
  onSave,
  onSaveAs,
  onOpenProjects,
  onExportImage,
  onExportFile,
  onEmptySpace,
}) {
  const { colors, type, radius, shadow, fonts } = useAppTheme()
  const styles = useMemo(() => makeStyles(colors, type, radius, shadow, fonts), [colors, type, radius, shadow, fonts])
  return (
    <Sheet visible={open} onClose={onClose} icon="☰" title="Menú">
      <View style={styles.body}>
        <MenuRow styles={styles} colors={colors} icon="grid" label="Cuarto" onPress={onOpenRoom} onClose={onClose} />
        <MenuRow styles={styles} colors={colors} icon="droplet" label="Pintura" onPress={onOpenPaint} onClose={onClose} />

        <View style={styles.sep} />

        <MenuRow styles={styles} colors={colors} icon="file-plus" label="Nuevo proyecto" onPress={onNewProject} onClose={onClose} />
        {!guest && (
          <>
            <MenuRow styles={styles} colors={colors} icon="save" label="Guardar" onPress={onSave} onClose={onClose} />
            <MenuRow styles={styles} colors={colors} icon="folder-plus" label="Guardar como…" onPress={onSaveAs} onClose={onClose} />
            <MenuRow styles={styles} colors={colors} icon="folder" label="Mis proyectos" onPress={onOpenProjects} onClose={onClose} />
          </>
        )}
        {guest && <MenuRow styles={styles} colors={colors} icon="save" label="Guardar" onPress={onSave} onClose={onClose} />}

        <View style={styles.sep} />

        <MenuRow styles={styles} colors={colors} icon="image" label="Descargar imagen" onPress={onExportImage} onClose={onClose} />
        <MenuRow styles={styles} colors={colors} icon="download" label="Exportar archivo" onPress={onExportFile} onClose={onClose} />

        <View style={styles.sep} />

        <MenuRow styles={styles} colors={colors} icon="trash-2" label="Vaciar espacio" danger onPress={onEmptySpace} onClose={onClose} />
      </View>
    </Sheet>
  )
}

const makeStyles = (colors, type, radius, shadow, fonts) =>
  StyleSheet.create({
    body: { paddingHorizontal: spacing(5), paddingTop: spacing(1), paddingBottom: spacing(7), gap: spacing(1) },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing(3), paddingVertical: spacing(2.75) },
    rowPressed: { opacity: 0.6 },
    rowIcon: {
      width: scale(32),
      height: scale(32),
      borderRadius: radius.pill,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rowIconDanger: { backgroundColor: colors.dangerSoft },
    rowLabel: { ...type.body, color: colors.text, flex: 1 },
    rowLabelDanger: { color: colors.danger, fontFamily: fonts.bold },
    sep: { height: 1, backgroundColor: colors.border, marginVertical: spacing(2) },
  })
