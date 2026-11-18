# 🎬 YourTicket — Private Screening Club & Cinema Boutique SPA

Una aplicación web SPA diferencial y de autor desarrollada con **React + Vite**, **Tailwind CSS**, **Framer Motion** y **Lucide Icons**. 

Lejos de plantillas predecibles, su dirección de arte fusiona la pureza editorial de **Apple Design**, el carácter visual de productoras cinematográficas independientes como **A24 y Criterion Collection**, y la precisión táctil de interfaces premiadas en Awwwards.

---

## 🌓 Selector de Pantalla Dinámico: Modo Sala (Dark) & Modo Galería (Light)

La interfaz cuenta con un selector de tema háptico en el Navbar flotante (`ThemeToggle.jsx`) con persistencia en `localStorage`:

- 🌑 **Modo Sala (Midnight Cinema Noir)**:
  - Fondo negro obsidiana (`#07080B`) con atmósfera envolvente de cine de autor.
  - Resplandores ámbar cálidos simulando las lámparas de cortesía y el haz de luz del proyector de 70mm.
  - Paneles en vidrio esmerilado con contraste calibrado para no fatigar la vista.

- ☀️ **Modo Galería (Editorial Cream & Paper)**:
  - Fondo papel marfil cálido (`#F8F7F4`), con superficies de revista de arte (`#FFFFFF`) y sombras editoriales suaves (`#E5E1D8`).
  - No es un blanco clínico genérico; emula el tacto de un catálogo de cine de lujo o un pase de prensa impreso en cartulina de algodón.

---

## 🌟 Rasgos Diferenciales de Diseño & UX

1. **Tipografía con Personalidad de Autor**:
   - Títulos y marcas con **Syne** (geometría expresiva de cartel de cine).
   - Metadatos, coordenadas de asientos y números de serie con **JetBrains Mono**.
   - Textos de lectura rápida con **Plus Jakarta Sans**.

2. **Atenuador de Luces en Sala (Cinema Dimmer)**:
   - En la vista de selección de asientos, un botón interactivo *"Atenuar Luces"* permite atenuar toda la sala para concentrar la atención en la pantalla curva y las butacas iluminadas.

3. **Mapa de Asientos 2D (Lógica Estricta de 10 Butacas VIP)**:
   - Sala privada de proyección para exactamente 10 espectadores:
     - **Fila A (5)**: `A1`, `A2`, `A3`, `A4`, `A5` (VIP Premiere Club)
     - **Fila B (5)**: `B1`, `B2`, `B3`, `B4`, `B5` (VIP Suite Loungers)
   - 3 estados hápticos animados con Framer Motion: **Libre** (interactivo con micro-elevación), **Seleccionado** (oro radiante con rebote elástico) y **Ocupado** (atenuado con candado).
   - Haz de luz de celuloide proyectado sobre la pantalla curva.

4. **Pase Coleccionable & Flujo Asíncrono Realista**:
   - Buzón del usuario con tickets de diseño troquelado con muescas circulares laterales.
   - Al reservar, el ticket inicia en estado **"Procesando"** con cuenta regresiva de 7 segundos simulando el worker de backend (AWS EC2).
   - Al pasar a **"Disponible"**, celebra con confeti y desbloquea el botón de **"Descargar PDF"** abriendo el pase con código QR, código de barras e impresión directa (`window.print()`).

5. **Caja de Críticas con Subida de Imagen Analógica**:
   - Componente de subida de capturas/fotogramas con barra de progreso animada, spinner y vista previa local con lightbox ampliable.

---

## 🏗️ Estructura del Código

```text
c:\Archivos\cloud\project\
├── src/
│   ├── context/
│   │   ├── ThemeContext.jsx   # Gestor de estado Light/Dark con sincronización en HTML
│   │   ├── AuthContext.jsx    # Autenticación de usuario con nickname y token
│   │   └── TicketContext.jsx  # Gestión de compras, buzón y temporizador asíncrono
│   ├── components/
│   │   ├── common/
│   │   │   ├── Navbar.jsx          # Barra superior con acceso a Mis Entradas y perfil
│   │   │   ├── ProtectedRoute.jsx  # Control y aviso visual de sesión requerida
│   │   │   └── ...
│   │   ├── tickets/
│   │   │   ├── TicketCard.jsx      # Butaca, película y estado actual
│   │   │   └── ...
│   ├── pages/
│   │   ├── LoginPage.jsx       # Acceso VIP con nickname y contrasenya
│   │   ├── RegisterPage.jsx    # Registro con nickname y contrasenya
│   │   ├── TicketsInboxPage.jsx# Sección "Mis Entradas" con perfil y estado asíncrono
│   │   └── ...
│   └── services/
│       └── api.js              # Integración con FastAPI EC2 (POST /login, /register, GET /entrades)
```

---

## 🚀 Comandos

```bash
# Iniciar en desarrollo
npm run dev

# Compilar para producción
npm run build
```
