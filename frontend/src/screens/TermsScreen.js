// Términos y condiciones. Contenido real (no placeholder) — se actualiza acá
// mismo si cambian las condiciones del servicio.
import { View, Text, ScrollView, StyleSheet } from 'react-native'
import { useAppTheme } from '../context/SettingsContext'
import ScreenHeader from '../components/ui/ScreenHeader'
import { spacing } from '../theme/theme'
import { moderateScale } from '../theme/responsive'

const LAST_UPDATED = '13 de agosto de 2026'

const SECTIONS = [
  {
    title: '1. Aceptación de los términos',
    body:
      'Al usar Mosk — sea como invitado o con una cuenta registrada — aceptás estos términos y condiciones. Si no estás de acuerdo, por favor no uses la aplicación.',
  },
  {
    title: '2. Qué es Mosk',
    body:
      'Mosk es una aplicación gratuita para diseñar cuartos y espacios en 3D: armás la planta de tu cuarto, lo amueblás desde un catálogo y ves el resultado en una vista 3D, con herramientas como calculadora de pintura y ajuste de puertas/ventanas. Es gratuita para todos los usuarios y no cobra por su uso.',
  },
  {
    title: '3. Tiendas y catálogos de terceros',
    body:
      'Parte del objetivo de Mosk es mostrar y promocionar catálogos de muebles, electrodomésticos y otros artículos de tiendas de terceros — funcionando como vidriera/promoción, no como tienda propia. Mosk no vende directamente esos productos, no procesa pagos por ellos ni actúa como intermediario en la compra. Los precios mostrados en la app son de referencia y pueden no coincidir con el precio final de la tienda; para comprar un producto siempre vas a ser dirigido al negocio correspondiente.',
  },
  {
    title: '4. Cuentas y modo invitado',
    body:
      'Podés usar el editor 3D sin crear una cuenta ("modo invitado"): en ese caso tu diseño se guarda solo en tu celular, no en nuestros servidores, y se puede perder si desinstalás la app o cambiás de equipo. Para guardar tus diseños en la nube, verlos desde otro dispositivo, o ver el costo estimado de los muebles, necesitás crear una cuenta gratuita con tu email. Sos responsable de mantener la confidencialidad de tu contraseña y de la actividad que ocurra en tu cuenta.',
  },
  {
    title: '5. Tus diseños y contenido',
    body:
      'Los cuartos, muebles y diseños que armás son tuyos. Nos das permiso únicamente para almacenarlos y mostrártelos a vos como parte del servicio (por ejemplo, para sincronizarlos entre tus dispositivos). No los compartimos públicamente ni los usamos con otro fin sin tu consentimiento.',
  },
  {
    title: '6. Uso aceptable',
    body:
      'No está permitido usar Mosk para actividades ilegales, intentar vulnerar la seguridad de la app o de otras cuentas, ni sobrecargar el servicio deliberadamente (por ejemplo, con automatizaciones abusivas).',
  },
  {
    title: '7. Propiedad intelectual',
    body:
      'El código, diseño, marca y catálogo de muebles paramétricos de Mosk son propiedad de sus desarrolladores. Las imágenes/marcas de tiendas de terceros que eventualmente se muestren siguen siendo propiedad de esas tiendas.',
  },
  {
    title: '8. Sin garantías',
    body:
      'Mosk se ofrece "tal cual". Hacemos lo posible para que el editor, las medidas y los cálculos (como la calculadora de pintura) sean útiles y precisos, pero no garantizamos resultados exactos — verificá siempre medidas y presupuestos reales antes de una compra o reforma.',
  },
  {
    title: '9. Cambios en estos términos',
    body:
      'Podemos actualizar estos términos a medida que la app evoluciona (por ejemplo, al sumar la integración real con tiendas). Si hay cambios importantes, te lo vamos a avisar dentro de la app.',
  },
  {
    title: '10. Contacto',
    body: 'Para dudas sobre estos términos, o para reportar un problema, usá la sección "Soporte y ayuda" o "Reportes y recomendaciones" dentro de Configuración.',
  },
]

export default function TermsScreen({ navigation }) {
  const { colors, type } = useAppTheme()
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader title="Términos y condiciones" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={[type.caption, { color: colors.textFaint }]}>Última actualización: {LAST_UPDATED}</Text>
        {SECTIONS.map((s) => (
          <View key={s.title} style={{ gap: spacing(1.5) }}>
            <Text style={[type.subtitle, { color: colors.text, fontSize: moderateScale(15) }]}>{s.title}</Text>
            <Text style={[type.body, { color: colors.textMuted, lineHeight: moderateScale(21) }]}>{s.body}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: spacing(5), paddingBottom: spacing(14), gap: spacing(4) },
})
