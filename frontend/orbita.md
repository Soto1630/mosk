# Cámara del editor 3D: gestos táctiles (rotar / zoom)

Documento de estado para retomar en otra sesión/lugar. Cubre el comportamiento
pedido, lo que se probó, lo que quedó andando, y lo que sigue pendiente.

## Spec pedida por el usuario (literal)

> "si el usuario utiliza 2 dedos... significa que quiere acercar o alejar la
> cámara, si usa uno significa que quiere mover la cámara a otra posición"

Interpretación final, confirmada con el usuario vía pregunta directa:
- **1 dedo** → orbitar/rotar la cámara alrededor del cuarto (el comportamiento
  original de `OrbitControls`, no "pan"). Solo tiene sentido en 3D — en 2D
  (vista de planta desde arriba) está apagado.
- **2 dedos (pellizco)** → acercar/alejar (zoom / dolly).

## Estado actual (el que está en el repo ahora mismo)

**El pellizco de 2 dedos es la parte que el usuario confirmó explícitamente
que anda bien ("muy bien ni lo toques") — NO tocar esa pieza sin que lo pida.**

- `frontend/src/screens/EditorScreen.js`: el `Canvas` está envuelto en un
  `<GestureDetector gesture={pinchGesture}>` de `react-native-gesture-handler`.
  `pinchGesture = Gesture.Pinch()` con `onStart`/`onUpdate` que calculan un
  factor incremental (`e.scale` de RNGH es acumulativo desde que arrancó el
  gesto, así que se divide contra el último valor visto) y llaman
  `useStore.getState().zoomByFactor?.(factor)`.
- `frontend/src/components/scene/Scene3D.js`: `<OrbitControls>` tiene
  `enableZoom={false}` (el zoom táctil nativo de OrbitControls queda
  completamente apagado — todo el zoom pasa por `zoomByFactor`, registrado en
  un `useEffect` ahí mismo). `enableRotate={!view2d}` y
  `touches={{ ONE: TOUCH.ROTATE, TWO: TOUCH.DOLLY_PAN }}` (el `TWO` no importa
  mucho ya que `enableZoom={false}` apaga esa mitad, pero se deja así).
  `enableDamping` + `dampingFactor={0.12}`.
- `frontend/src/store/useStore.js`: expone `zoomByFactor(factor)` (>1 acerca,
  <1 aleja) y `setZoomHandler`, usado tanto por el pellizco como por los
  botones +/- flotantes del editor.
- `App.js` ya tiene `<GestureHandlerRootView>` envolviendo toda la app (raíz),
  necesario para que `GestureDetector` funcione.

## Bug pendiente (sin resolver)

**Síntoma reportado por el usuario:** con esta misma combinación (pellizco vía
`react-native-gesture-handler` + `touches.ONE = ROTATE` para 1 dedo), al
orbitar con 1 dedo funciona la PRIMERA vez, pero después de hacer un pellizco
(acercar/alejar), la cámara deja de responder a 1 dedo — "vuelve a como si
estuviera en la opción de antes [pan] y ahora mismo ni se mueve la cámara".

**Hipótesis de la causa** (no confirmada, no se pudo probar en dispositivo
real): `react-native-gesture-handler` usa su PROPIO reconocedor de gestos
nativo, separado del "Responder System" clásico de React Native que usa
`react-three-fiber` para alimentarle toques al `Canvas` (y por lo tanto a
`OrbitControls`). Cuando `GestureDetector` reclama el pellizco de 2 dedos, es
posible que quede "dueño" de los toques después, y el primer dedo (para
rotar) deje de llegarle al `Canvas` normalmente.

## Intentos ya hechos (para no repetirlos)

1. **Solo tuning de `OrbitControls` nativo** (zoomSpeed bajo + damping, sin
   nada externo interceptando toques): el zoom seguía sintiéndose brusco/
   "teletransportado" — descartado por el usuario ("sigue estando mal").
2. **RNGH (`Gesture.Pinch` + `GestureDetector`) + `enableZoom={false}` +
   `touches.ONE = PAN`**: el usuario confirmó que el zoom quedó bien
   ("muy bien ni lo toques"). Es el estado actual del pellizco.
3. Pedido de volver 1 dedo a **rotar** (en vez de pan) con la MISMA base de
   RNGH para el pellizco → apareció el bug de arriba (rotar se rompe después
   de pellizcar).
4. **Reemplazo de RNGH por el Responder System nativo de RN** (`View` con
   `onStartShouldSetResponderCapture`/`onMoveShouldSetResponderCapture` que
   solo reclama el toque con 2+ dedos) para el pellizco, dejando
   `OrbitControls` con `enableZoom={false}` igual: el usuario reportó
   "sigue igual" — mismo bug, no se arregló. **Revertido.**
5. **`OrbitControls` manejando TODO nativamente** (rotar Y zoom, sin nada
   externo interceptando toques en absoluto — `enableZoom={true}`,
   `zoomSpeed` bajo): el usuario reportó que la cámara "ni se aleja bien ni
   se mueve" — peor que antes. **Revertido.**
6. **Freno de velocidad manual por cuadro** (`useFrame` en `Scene3D.js`
   clampeando cuánto puede cambiar `camera.zoom`/la distancia cámara-target
   por cuadro, para limar cualquier salto sin tocar el sistema de toques):
   probablemente entró en conflicto con el propio bucle de `enableDamping` de
   `OrbitControls` (que recalcula `spherical.radius` a partir de
   `camera.position` en cada `update()`) — resultado: cámara prácticamente
   congelada. **Revertido, no volver a probar esta táctica sin poder testear
   en vivo.**

Después de 4, 5 y 6, se volvió al estado descrito en "Estado actual" (RNGH +
`enableZoom={false}` + `touches.ONE = ROTATE`), que es donde queda el repo
ahora — con el bug de "rotar se rompe después de pellizcar" todavía sin
resolver, pero con el pellizco (zoom) intacto tal cual el usuario lo aprobó.

## Ideas no probadas para seguir (para la próxima sesión)

- Investigar si el problema es realmente RNGH vs. Responder System, o si es
  algo más específico de cómo `OrbitControls`/three.js trackea `pointerId`s
  internamente (`this.pointers`/`this.pointerPositions` en
  `OrbitControls.js` de three.js) y si `GestureDetector` interrumpe la
  entrega de `pointerup`/`pointercancel` al `Canvas` para los dedos que
  participaron del pellizco, dejando un pointer "fantasma" registrado.
- Probar a mano, en un dispositivo real (esto no se pudo hacer en esta
  sesión — solo se verificó que el bundle de Metro compila sin errores de
  sintaxis, nunca el comportamiento táctil real), qué pasa EXACTAMENTE
  cuadro a cuadro: ¿el evento de `onUpdate` de RNGH deja de disparar? ¿deja de
  dispararse el pointermove de 1 dedo en el `Canvas`? Encender
  `console.log`/algún overlay de depuración temporal para diferenciar "no me
  llega el toque" de "me llega pero OrbitControls no reacciona".
- Alternativa más radical (no intentada): implementar el ROTAR de 1 dedo
  también a mano (matemática esférica manual sobre `camera.position` +
  `controls.target`, sin usar el `enableRotate` nativo de OrbitControls en
  absoluto), unificando el manejo de gestos con lo que ya hace el pellizco —
  así ningún gesto depende del puente táctil nativo de OrbitControls/R3F.
  Es más trabajo y más riesgo de reintroducir bugs de matemática (gimbal,
  clamps de `maxPolarAngle`, etc.), pero elimina la dependencia del puente
  táctil nativo por completo.

## Archivos relevantes

- `frontend/src/screens/EditorScreen.js` — `GestureDetector`/`Gesture.Pinch`,
  botones +/- de zoom.
- `frontend/src/components/scene/Scene3D.js` — `<OrbitControls>` y el
  registro de `zoomByFactor`.
- `frontend/src/store/useStore.js` — `zoomByFactor`/`setZoomHandler`.
- `frontend/App.js` — `<GestureHandlerRootView>` en la raíz.
