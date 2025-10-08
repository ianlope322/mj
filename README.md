# 📺 Reproductor de TV - Controles en Negro

Un reproductor de televisión web moderno y elegante con **controles completamente negros**, diseñado para reproducir canales de TV en streaming desde archivos M3U.

## ✨ Características Principales

### 🎮 **Controles en Color Negro**
- Todos los botones de control son de **color negro puro** con bordes grises
- Botón play/pausa principal con borde rojo
- Efecto hover que cambia a gris oscuro
- Diseño minimalista y elegante

### 📺 Funcionalidades
- ✅ Reproducción de streams HLS (.m3u8)
- ✅ Lista de canales desde archivo M3U
- ✅ Búsqueda de canales en tiempo real
- ✅ Filtrado por categorías
- ✅ Control de volumen con slider
- ✅ Pantalla completa
- ✅ Picture-in-Picture (PiP)
- ✅ Controles que se auto-ocultan
- ✅ Indicador de estado de conexión
- ✅ Estadísticas de calidad del stream

## 🚀 Instalación y Uso

### Opción 1: Python (Recomendado)
```bash
# Dar permisos de ejecución
chmod +x server.py

# Iniciar el servidor
python3 server.py
```

### Opción 2: Node.js
```bash
# Instalar dependencias (primera vez)
npm install

# Iniciar con npm
npm start

# O usar directamente http-server
npx http-server -p 8080 --cors
```

### Opción 3: Abrir directamente
Simplemente abre `index.html` en tu navegador (algunos canales pueden no funcionar por CORS)

## 📱 Controles del Reproductor

### 🖱️ Controles con Mouse
- **Play/Pausa**: Botón central grande (negro con borde rojo)
- **Stop**: Detener completamente la reproducción
- **Volumen**: Click en el icono para mutear, hover para mostrar slider
- **Canal anterior/siguiente**: Flechas para navegar entre canales
- **Pantalla completa**: Expandir a pantalla completa
- **PiP**: Modo Picture-in-Picture
- **Configuración**: Ajustes del reproductor

### ⌨️ Atajos de Teclado
- `Espacio` o `K`: Play/Pausa
- `F`: Pantalla completa
- `M`: Silenciar/Activar sonido
- `↑/↓`: Subir/Bajar volumen
- `←/→`: Retroceder/Avanzar 10 segundos
- `P`: Canal anterior
- `N`: Canal siguiente

## 🎨 Diseño de Controles Negros

Los controles están diseñados con un esquema de color negro elegante:

- **Fondo de controles**: Negro con transparencia (rgba(0, 0, 0, 0.95))
- **Botones**: Fondo negro puro (#000000) con borde gris (#333333)
- **Hover en botones**: Fondo gris oscuro (#1a1a1a) con borde blanco
- **Botón principal**: Negro con borde rojo (#ff0000)
- **Barra de progreso**: Fondo gris oscuro, progreso en rojo

## 📋 Estructura del Proyecto

```
/workspace/
├── index.html          # Estructura HTML principal
├── styles.css          # Estilos con controles negros
├── script.js           # Lógica del reproductor
├── lista.m3u           # Lista de canales
├── server.py           # Servidor Python con CORS
├── package.json        # Configuración npm
└── README.md          # Esta documentación
```

## 🔧 Personalización

### Cambiar canales
Edita el archivo `lista.m3u` para agregar o modificar canales siguiendo el formato:
```
#EXTINF:-1 tvg-name="Nombre Canal" tvg-logo="URL_logo" group-title="Categoría",Nombre
http://url.del.stream.m3u8
```

### Modificar colores de controles
Los colores de los controles están en `styles.css`. Busca la sección "CONTROLES DE VIDEO - NEGRO PURO" para personalizar:
- `.control-btn`: Estilo base de botones
- `.control-btn:hover`: Efecto al pasar el mouse
- `.control-btn.large`: Botón principal de play/pausa

## 📝 Notas Importantes

- Algunos streams pueden no funcionar debido a restricciones CORS o geobloqueo
- Se recomienda usar Chrome o Edge para mejor compatibilidad
- Los streams requieren conexión a internet estable
- El reproductor usa HLS.js para máxima compatibilidad

## 🐛 Solución de Problemas

1. **El canal no carga**: Verifica que la URL del stream sea válida y accesible
2. **Error CORS**: Usa el servidor Python incluido
3. **Sin sonido**: Verifica que el volumen no esté en 0 y que el navegador permita audio
4. **Controles no visibles**: Mueve el mouse sobre el video para mostrar los controles

## 📄 Licencia

Este proyecto es de código abierto para uso personal y educativo.

---

💡 **Tip**: Para una mejor experiencia, usa el modo pantalla completa (F) y ajusta el volumen con las teclas ↑/↓