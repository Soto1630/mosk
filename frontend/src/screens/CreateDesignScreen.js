// Pestaña central "Crear" del tab bar (ver MainTabs.js). No es una pantalla
// con contenido propio: apenas se enfoca, pide el nombre del proyecto nuevo
// (mismo diálogo que antes vivía como botón flotante en la lista) y en
// cuanto el usuario decide, se va — a Editor si confirmó, de vuelta a Inicio
// si canceló. Así el tab bar no se queda "trabado" en una pantalla vacía.
import { useCallback, useState } from 'react'
import { View, Alert, StyleSheet } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { projectsApi } from '../api/client'
import { haptics } from '../lib/haptics'
import { useAppTheme } from '../context/SettingsContext'
import PromptModal from '../components/ui/PromptModal'

export default function CreateDesignScreen({ navigation }) {
  const { colors } = useAppTheme()
  const [open, setOpen] = useState(false)

  useFocusEffect(
    useCallback(() => {
      setOpen(true)
      return () => setOpen(false)
    }, [])
  )

  const cancel = () => {
    setOpen(false)
    navigation.navigate('Home')
  }

  const create = async (name) => {
    try {
      const project = await projectsApi.create(name)
      setOpen(false)
      haptics.success()
      navigation.navigate('Editor', { projectId: project.id })
    } catch (e) {
      haptics.error()
      Alert.alert('No se pudo crear el proyecto', e.message)
    }
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <PromptModal
        visible={open}
        title="Nuevo diseño"
        subtitle="Elegí un nombre para tu proyecto"
        label="Nombre del proyecto"
        placeholder="Ej: Casa de la playa"
        confirmLabel="Crear"
        onCancel={cancel}
        onSubmit={create}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
})
