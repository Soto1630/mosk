import { ActivityIndicator, View, StyleSheet } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { NavigationContainer, DefaultTheme } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { StatusBar } from 'expo-status-bar'
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
} from '@expo-google-fonts/poppins'
import { AuthProvider, useAuth } from './src/context/AuthContext'
import { ToastProvider } from './src/context/ToastContext'
import { SettingsProvider, useAppTheme } from './src/context/SettingsContext'
import WelcomeScreen from './src/screens/WelcomeScreen'
import LoginScreen from './src/screens/LoginScreen'
import RegisterScreen from './src/screens/RegisterScreen'
import EditorScreen from './src/screens/EditorScreen'
import MainTabs from './src/navigation/MainTabs'
import ProductDetailScreen from './src/screens/ProductDetailScreen'
import SettingsScreen from './src/screens/SettingsScreen'
import TermsScreen from './src/screens/TermsScreen'
import HelpScreen from './src/screens/HelpScreen'
import ReportsScreen from './src/screens/ReportsScreen'
import { colors as staticColors } from './src/theme/theme'

const Stack = createNativeStackNavigator()

function RootNavigator() {
  const { isAuthenticated, booting } = useAuth()
  const { colors } = useAppTheme()

  if (booting) {
    return (
      <View style={[styles.boot, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <>
          {/* Las 3 secciones (Tiendas / Cuarto-Editor / Perfil) viven dentro
              de MainTabs — el editor es una pestaña más, con el tab bar
              siempre visible. Settings y lo que cuelga de Configuración
              quedan afuera, como pantallas del Stack: al abrirlas se
              pushean encima y tapan el tab bar (no forman parte de ese
              navegador). */}
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="Terms" component={TermsScreen} />
          <Stack.Screen name="Help" component={HelpScreen} />
          <Stack.Screen name="Reports" component={ReportsScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          {/* Mismo EditorScreen que usan los usuarios logueados, en modo
              invitado (el diseño se guarda solo en el celular, no contra el
              backend — ver EditorScreen.js). Nombre de ruta DISTINTO a
              "Editor" a propósito: si un nombre de pantalla se repite entre
              las dos ramas (autenticado / no autenticado), React Navigation
              no resetea la navegación al loguearse — se queda con la
              pantalla y los params viejos en vez de pasar a "Projects". */}
          <Stack.Screen name="GuestEditor" component={EditorScreen} />
        </>
      )}
    </Stack.Navigator>
  )
}

// Envuelve NavigationContainer para que su tema (fondo/borde/texto detrás de
// las pantallas durante las transiciones) y el color de la barra de estado
// seudo sigan la configuración de tema del usuario (ver SettingsContext),
// no la paleta clara fija.
function ThemedApp() {
  const { colors, scheme } = useAppTheme()
  const navTheme = {
    ...DefaultTheme,
    colors: { ...DefaultTheme.colors, background: colors.bg, card: colors.surface, border: colors.border, text: colors.text, primary: colors.primary },
  }
  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <RootNavigator />
    </NavigationContainer>
  )
}

export default function App() {
  // Poppins se carga acá antes de mostrar cualquier pantalla — son archivos
  // locales (no red), así que tarda apenas un instante. Sin esto, la primera
  // pantalla parpadearía con la tipografía del sistema y después "saltaría"
  // a Poppins apenas termine de cargar.
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  })

  if (!fontsLoaded) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator size="large" color={staticColors.primary} />
      </View>
    )
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <SettingsProvider>
          <AuthProvider>
            <ToastProvider>
              <ThemedApp />
            </ToastProvider>
          </AuthProvider>
        </SettingsProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}

const styles = StyleSheet.create({
  boot: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: staticColors.bg },
})
