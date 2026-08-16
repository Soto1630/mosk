// Aviso reutilizable para las acciones que un usuario invitado (sin cuenta)
// no puede hacer: guardar el diseño en la nube, o ver el costo de los
// muebles. Siempre da la opción de iniciar sesión o crear cuenta sin
// perder lo que ya armó (el diseño de invitado se guarda solo en el
// celular — ver guestStorage.js).
import { Alert } from 'react-native'

export function promptAuthRequired(navigation, { title = 'Creá una cuenta gratis', message } = {}) {
  Alert.alert(title, message, [
    { text: 'Ahora no', style: 'cancel' },
    { text: 'Iniciar sesión', onPress: () => navigation.navigate('Login') },
    { text: 'Crear cuenta', onPress: () => navigation.navigate('Register') },
  ])
}
