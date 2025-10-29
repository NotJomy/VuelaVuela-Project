// Archivo de componentes de estilo reutilizables usando Tailwind CSS
// Inspirado en los patrones de Material-UI pero usando utility-first classes

export const TailwindStyles = {
  // === CONTAINERS Y LAYOUTS ===
  gradientBackground: `
    min-h-screen w-full bg-cover bg-center bg-no-repeat
    flex items-center justify-center p-2.5
    relative overflow-y-auto overflow-x-hidden
    md:p-4
  `,

  // Overlay para fondos con imagen
  backgroundOverlay: `
    absolute inset-0 
    bg-gradient-to-br from-sky-500/30 via-blue-600/30 to-blue-800/30
    pointer-events-none
  `,

  // Container principal responsive
  mainContainer: `
    relative z-10 w-full max-w-7xl mx-auto
    px-2 md:px-4
  `,

  // Paper/Card principal con glassmorphism
  glassPaper: `
    bg-white/95 backdrop-blur-xl rounded-3xl
    p-4 md:p-8 lg:p-10
    border border-white/20
    shadow-2xl shadow-black/20
    w-full max-w-full min-h-fit h-fit overflow-visible
    md:rounded-3xl
  `,

  // === INPUTS Y FORMULARIOS ===
  // Input base con iconos
  inputContainer: `
    relative space-y-1
  `,

  inputField: `
    w-full px-4 py-3 pl-12 rounded-xl border-2
    bg-slate-50/80 border-gray-200
    transition-all duration-300 ease-in-out
    hover:bg-slate-50 hover:border-gray-300 hover:-translate-y-0.5
    hover:shadow-lg hover:shadow-sky-200/50
    focus:bg-white focus:border-sky-500 focus:outline-none
    focus:shadow-xl focus:shadow-sky-200/25
    placeholder:text-gray-400
  `,

  inputFieldError: `
    border-red-400 bg-red-50 shadow-lg shadow-red-200/50
    animate-pulse
    focus:border-red-500
  `,

  inputFieldConflict: `
    border-red-600 bg-red-50 shadow-lg shadow-red-200/50
    animate-pulse border-2
    focus:border-red-600
  `,

  // Iconos dentro de inputs
  inputIcon: `
    absolute left-3 top-1/2 -translate-y-1/2
    text-slate-600 pointer-events-none z-10
  `,

  // Labels
  inputLabel: `
    block text-sm font-medium text-slate-700 mb-1
  `,

  // Helper text normal
  helperText: `
    text-sm text-gray-600 mt-1
  `,

  // Helper text de error
  helperTextError: `
    text-sm text-red-600 mt-1 font-medium
  `,

  // Helper text de conflicto
  helperTextConflict: `
    text-sm text-red-600 mt-1 font-bold
  `,

  // === BOTONES ===
  // Botón primario con gradiente
  primaryButton: `
    px-8 py-3 bg-gradient-to-r from-blue-800 to-blue-900
    hover:from-blue-900 hover:to-blue-950
    disabled:from-gray-400 disabled:to-gray-500
    text-white font-semibold text-lg rounded-xl
    shadow-lg hover:shadow-xl
    transform hover:-translate-y-1 transition-all duration-200
    disabled:transform-none disabled:cursor-not-allowed
    focus:outline-none focus:ring-4 focus:ring-blue-300
  `,

  // Botón secundario
  secondaryButton: `
    px-6 py-2.5 border-2 border-sky-500 text-sky-600
    hover:bg-sky-500 hover:text-white
    rounded-lg font-medium transition-all duration-200
    focus:outline-none focus:ring-4 focus:ring-sky-300
  `,

  // === TIPOGRAFÍA ===
  // Título principal
  mainTitle: `
    text-3xl md:text-4xl font-bold text-slate-800 text-center
    tracking-tight drop-shadow-sm
  `,

  // Subtítulo
  subtitle: `
    text-lg text-slate-600 text-center
  `,

  // Título de sección
  sectionTitle: `
    text-xl font-bold text-blue-600 text-center mb-4
  `,

  // === AVATARES Y IMÁGENES ===
  // Avatar container
  avatarContainer: `
    relative inline-block
  `,

  // Avatar principal
  avatar: `
    w-32 h-32 rounded-full border-4 border-gray-200
    shadow-lg transition-all duration-300
    hover:shadow-xl hover:shadow-sky-200/25 hover:border-sky-500
    object-cover
  `,

  // Avatar placeholder
  avatarPlaceholder: `
    w-32 h-32 rounded-full border-4 border-gray-200
    shadow-lg transition-all duration-300
    hover:shadow-xl hover:shadow-sky-200/25 hover:border-sky-500
    bg-sky-500 flex items-center justify-center text-white text-2xl
    cursor-pointer
  `,

  // Botón de editar avatar
  avatarEditButton: `
    absolute -bottom-1 -right-1 w-10 h-10
    bg-sky-600 hover:bg-blue-700 text-white
    rounded-full flex items-center justify-center
    shadow-lg hover:shadow-xl transition-all duration-200
    hover:scale-110 cursor-pointer
  `,

  // === GRIDS Y LAYOUTS ===
  // Grid responsive para formularios
  formGrid: `
    grid grid-cols-1 md:grid-cols-2 gap-4
  `,

  formGridSingle: `
    grid grid-cols-1 gap-4
  `,

  // === SECCIONES ===
  // Sección del formulario
  formSection: `
    space-y-4 mb-6
  `,

  // === NOTIFICACIONES ===
  // Notificación de éxito
  successNotification: `
    fixed top-4 right-4 z-50 bg-green-500 text-white
    px-6 py-4 rounded-lg shadow-lg flex items-center
    animate-slide-in-right
  `,

  // Notificación de error
  errorNotification: `
    fixed top-4 right-4 z-50 bg-red-500 text-white
    px-6 py-4 rounded-lg shadow-lg flex items-center
    animate-slide-in-right
  `,

  // Botón cerrar notificación
  notificationCloseButton: `
    ml-4 text-white hover:text-gray-200 cursor-pointer
    transition-colors duration-200
  `,

  // === LOADING Y ESTADOS ===
  // Spinner loading
  loadingSpinner: `
    animate-spin rounded-full border-b-2 border-white
  `,

  loadingSpinnerPrimary: `
    animate-spin rounded-full border-b-2 border-sky-500
  `,

  // Loading container
  loadingContainer: `
    min-h-screen flex items-center justify-center
    bg-gradient-to-br from-sky-500 via-blue-600 to-blue-800
  `,

  // === PROGRESS BARS ===
  // Progress bar container
  progressContainer: `
    w-full bg-gray-200 rounded-lg h-2 mt-2
  `,

  // Progress bar fill
  progressBar: `
    h-2 rounded-lg transition-all duration-300 ease-out
  `,

  // === SELECTS Y DROPDOWNS ===
  // Select field
  selectField: `
    w-full px-4 py-3 pl-12 rounded-xl border-2
    bg-slate-50/80 border-gray-200
    transition-all duration-300 ease-in-out
    hover:bg-slate-50 hover:border-gray-300 hover:-translate-y-0.5
    hover:shadow-lg hover:shadow-sky-200/50
    focus:bg-white focus:border-sky-500 focus:outline-none
    focus:shadow-xl focus:shadow-sky-200/25
    cursor-pointer
  `,

  // === RESPONSIVE UTILITIES ===
  // Contenedor móvil
  mobileContainer: `
    md:hidden w-full px-2
  `,

  // Contenedor desktop
  desktopContainer: `
    hidden md:block
  `,

  // === ANIMACIONES PERSONALIZADAS ===
  fadeIn: `
    animate-fade-in
  `,

  slideInRight: `
    animate-slide-in-right
  `,

  shake: `
    animate-shake
  `,

  // === UTILS COMUNES ===
  // Centrar contenido
  centerContent: `
    flex items-center justify-center
  `,

  // Espaciado vertical
  verticalSpacing: `
    space-y-4
  `,

  // Espaciado horizontal
  horizontalSpacing: `
    space-x-4
  `,

  // === COMPONENTES ESPECÍFICOS ===
  // Logo container
  logoContainer: `
    flex flex-col items-center gap-4 mb-8
  `,

  logoIcon: `
    w-12 h-12 object-contain hidden sm:block
  `,

  logoText: `
    text-2xl md:text-3xl font-extrabold text-slate-800
    tracking-wide drop-shadow-sm
  `,

  logoSubtext: `
    text-lg text-slate-600 text-center
  `,

  // Upload zone
  uploadZone: `
    flex flex-col items-center gap-4 p-6
    border-2 border-dashed border-gray-300 rounded-xl
    hover:border-sky-500 hover:bg-sky-50/50
    transition-all duration-300 cursor-pointer
  `,

  // Tabs o navegación
  tabsContainer: `
    flex border-b border-gray-200 mb-6
  `,

  tabActive: `
    px-4 py-2 border-b-2 border-sky-500 text-sky-600
    font-medium transition-colors duration-200
  `,

  tabInactive: `
    px-4 py-2 text-gray-500 hover:text-gray-700
    transition-colors duration-200 cursor-pointer
  `,

  // === CARRITO DE COMPRAS ===
  // Card de vuelo en el carrito
  cartFlightCard: `
    bg-white rounded-2xl shadow-lg border-2 border-gray-100
    overflow-hidden transition-all duration-300
    hover:shadow-xl hover:border-sky-200 hover:-translate-y-1
  `,

  cartFlightCardSelected: `
    border-sky-500 ring-2 ring-sky-200
  `,

  // Imagen de vuelo
  cartFlightImage: `
    w-full h-48 object-cover
    md:w-48 md:h-auto
  `,

  // Panel de resumen
  cartSummaryPanel: `
    bg-white/95 backdrop-blur-xl rounded-2xl
    p-6 border-2 border-gray-100
    shadow-lg sticky top-24
  `,

  // Título de resumen
  cartSummaryTitle: `
    text-2xl font-bold text-slate-800 mb-6
  `,

  // Badge de descuento
  discountBadge: `
    flex items-center justify-between bg-green-50 
    border-2 border-green-200 rounded-xl p-3
    shadow-sm
  `,

  // Input de código de descuento
  discountInput: `
    flex-1 px-4 py-2.5 rounded-lg border-2 border-gray-200
    bg-slate-50 transition-all duration-300
    focus:bg-white focus:border-sky-500 focus:outline-none
    focus:shadow-lg focus:shadow-sky-200/50
    placeholder:text-gray-400
  `,

  // Botón de aplicar descuento
  discountButton: `
    px-4 py-2.5 bg-sky-500 hover:bg-sky-600
    text-white rounded-lg font-medium
    transition-all duration-200
    disabled:bg-gray-300 disabled:cursor-not-allowed
    shadow-md hover:shadow-lg
  `,

  // Línea de precio
  priceLine: `
    flex justify-between items-center py-2
    text-slate-700
  `,

  priceLineTotal: `
    flex justify-between items-center py-3 text-xl font-bold
    text-blue-600 font-extrabold border-t-2 border-gray-200 mt-2 pt-4
  `,

  // Botón de checkout
  checkoutButton: `
    w-full px-6 py-4 mt-6
    bg-gradient-to-r from-blue-800 to-blue-900
    hover:from-blue-900 hover:to-blue-950
    disabled:from-gray-400 disabled:to-gray-500
    text-white font-bold text-lg rounded-xl
    shadow-xl hover:shadow-2xl
    transform hover:-translate-y-1 transition-all duration-300
    disabled:transform-none disabled:cursor-not-allowed
  `,

  // Carrito vacío
  emptyCart: `
    bg-white/95 backdrop-blur-xl rounded-2xl
    p-12 text-center border-2 border-gray-100
    shadow-lg
  `,

  emptyCartIcon: `
    w-24 h-24 text-gray-300 mx-auto mb-6
  `,

  emptyCartTitle: `
    text-2xl font-semibold text-slate-700 mb-3
  `,

  emptyCartText: `
    text-gray-500 text-lg
  `,

  // === ADMIN PANEL STYLES ===
  // Fondo gradiente para admin panel
  adminGradientBackground: `
    min-h-screen w-full
    bg-gradient-to-br from-emerald-200 via-green-300 to-emerald-400
  `,

  // Fondo gradiente verde para loading
  adminLoadingBackground: `
    min-h-screen bg-gradient-to-br from-emerald-200 via-green-300 to-emerald-400
    flex items-center justify-center
  `,

  // Card principal del dashboard admin
  adminDashboardCard: `
    bg-white/95 backdrop-blur-xl rounded-3xl 
    border border-white/20 shadow-lg p-8 mb-8
  `,

  // Card de loading centrado
  adminLoadingCard: `
    bg-white/95 backdrop-blur-xl rounded-3xl 
    border border-white/20 shadow-lg p-8 text-center
  `,

  // Título de bienvenida con gradiente
  adminWelcomeTitle: `
    text-4xl font-bold text-transparent bg-clip-text 
    bg-gradient-to-r from-emerald-500 to-green-500 mb-2
  `,

  // Descripción bajo el título de bienvenida
  adminWelcomeDescription: `
    text-base text-slate-500
  `,

  // Container de acciones rápidas
  adminActionsContainer: `
    bg-white/95 backdrop-blur-xl rounded-3xl 
    border border-white/20 shadow-lg p-8
  `,

  // Título de la sección de acciones
  adminActionsTitle: `
    text-2xl font-semibold text-slate-700 mb-6
  `,

  // Grid para las tarjetas de acción
  adminActionsGrid: `
    grid grid-cols-1 md:grid-cols-2 gap-6
  `,

  // Tarjeta individual de acción
  adminActionCard: `
    bg-white/90 backdrop-blur-xl rounded-2xl border border-slate-200 
    shadow-md hover:shadow-xl transition-all duration-300 
    cursor-pointer hover:-translate-y-1
  `,

  // Contenido de la tarjeta de acción
  adminActionCardContent: `
    p-6 pb-2
  `,

  // Header de la tarjeta con icono
  adminActionCardHeader: `
    flex items-center mb-4
  `,

  // Container del icono
  adminActionIconContainer: `
    w-12 h-12 rounded-xl flex items-center justify-center mr-4
  `,

  // Título de la acción
  adminActionTitle: `
    text-lg font-semibold text-slate-700
  `,

  // Descripción de la acción
  adminActionDescription: `
    text-sm text-slate-500
  `,

  // Footer de la tarjeta con el botón
  adminActionCardFooter: `
    px-6 pb-6 pt-0
  `,

  // Botón de acceder en las tarjetas
  adminActionButton: `
    text-sm font-semibold flex items-center gap-2 
    hover:gap-3 transition-all
  `,

  // Container del avatar en el header
  adminAvatarContainer: `
    flex items-center
  `,

  // Avatar del usuario admin
  adminAvatar: `
    w-16 h-16 mr-6 border-4 border-emerald-200
  `,

  // Container de la info del usuario
  adminUserInfo: `
    flex-1
  `,

  // Spinner de loading
  adminLoadingSpinner: `
    animate-spin rounded-full h-16 w-16 border-b-2 border-emerald-600 mx-auto mb-4
  `,

  // Texto de loading
  adminLoadingText: `
    text-slate-700
  `,

  // Filtros y acciones
  filterPanel: `
    bg-white rounded-xl shadow-sm border-2 border-gray-100 p-4 mb-6
    flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between
  `,

  // Checkbox de selección
  cartCheckbox: `
    w-5 h-5 rounded border-2 border-white shadow-lg
    cursor-pointer transition-all duration-200
    checked:bg-sky-500 checked:border-sky-500
  `,

  // Badge de contador
  cartCountBadge: `
    bg-blue-600 text-white px-2.5 py-1 rounded-full
    text-sm font-bold shadow-md
  `,

  // Información de beneficios
  cartBenefitsBox: `
    mt-4 p-4 bg-blue-50 rounded-xl border border-blue-100
  `,

  cartBenefitItem: `
    text-sm text-blue-700 font-semibold flex items-center gap-2
  `,

  // === HEADER COMPONENT STYLES ===
  // Container principal del toolbar
  headerToolbar: `
    py-2 px-4 sm:px-6
  `,

  // Logo container responsivo
  headerLogoContainer: `
    flex items-center flex-1 cursor-pointer
  `,

  // Logo pequeño para móvil
  headerLogoMobile: `
    block md:hidden
  `,

  // Logo completo para desktop
  headerLogoDesktop: `
    hidden md:block
  `,

  // Menú desktop
  headerDesktopMenu: `
    hidden md:flex gap-4 items-center
  `,

  // Menú móvil
  headerMobileMenu: `
    flex md:hidden items-center
  `,

  // Container de botones de usuario
  headerUserSection: `
    flex items-center gap-2
  `,

  // Box de información del usuario en dropdown
  headerProfileDropdownHeader: `
    p-4 border-b border-gray-100
  `,

  headerProfileDropdownUserInfo: `
    flex items-center gap-3
  `,

  headerProfileDropdownUserDetails: `
    flex-1
  `,

  headerProfileDropdownUserName: `
    font-semibold text-sm
  `,

  headerProfileDropdownUserEmail: `
    text-gray-500 text-xs
  `,

  // Container de icono en menuitems
  headerProfileDropdownIconContainer: `
    mr-3 text-blue-500 font-medium
  `,

  headerProfileDropdownLogoutIcon: `
    mr-3 text-red-600
  `,

  // === MAIN PAGE STYLES ===
  // Container principal de la página
  mainPageContainer: `
    min-h-screen flex flex-col
  `,

  // Sección de búsqueda
  searchSection: `
    bg-slate-50 py-10 px-5 border-b border-gray-200
  `,

  // Título principal de búsqueda
  searchTitle: `
    text-3xl md:text-4xl font-bold text-blue-800 text-center mb-4
  `,

  // Subtítulo de búsqueda
  searchSubtitle: `
    text-gray-600 text-center max-w-lg mx-auto mb-8
  `,

  // Container del formulario de búsqueda
  searchFormContainer: `
    max-w-6xl mx-auto
  `,

  // Botón de búsqueda principal
  searchMainButton: `
    h-14 min-w-48 px-8 bg-gradient-to-r from-yellow-400 to-amber-500
    hover:from-amber-500 hover:to-orange-500 text-blue-800 font-bold
    rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1
    transition-all duration-300 disabled:transform-none
  `,

  // TextField de búsqueda personalizado
  searchTextField: {
    "& .MuiOutlinedInput-root": {
      backgroundColor: "white",
      borderRadius: "12px",
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
      "& fieldset": {
        borderColor: "rgba(0, 0, 0, 0.23)",
        borderWidth: "1px",
      },
      "&:hover fieldset": {
        borderColor: "rgba(0, 0, 0, 0.5)",
        borderWidth: "1px",
      },
      "&.Mui-focused fieldset": {
        borderColor: "#058ED0",
        borderWidth: "2px",
      },
      "& input": {
        color: "#1f2937",
        fontSize: "0.95rem",
      },
      "& .MuiInputBase-input": {
        color: "#1f2937",
        fontSize: "0.95rem",
      },
    },
    "& .MuiInputLabel-root": {
      color: "#374151",
      fontSize: "0.9rem",
      fontWeight: "500",
      "&.Mui-focused": {
        color: "#058ED0",
      },
      "&.MuiInputLabel-shrink": {
        color: "#374151",
      },
    },
    "& .MuiAutocomplete-inputRoot": {
      color: "#1f2937",
    },
  },

  // DatePicker específico con el mismo estilo
  searchDatePicker: {
    "& .MuiOutlinedInput-root": {
      backgroundColor: "white",
      borderRadius: "12px",
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
      "& fieldset": {
        borderColor: "rgba(0, 0, 0, 0.23)",
        borderWidth: "1px",
        borderRadius: "12px",
      },
      "&:hover fieldset": {
        borderColor: "rgba(0, 0, 0, 0.5)",
        borderWidth: "1px",
      },
      "&.Mui-focused fieldset": {
        borderColor: "#058ED0",
        borderWidth: "2px",
      },
      "& input": {
        color: "#1f2937",
        fontSize: "0.95rem",
      },
    },
    "& .MuiInputLabel-root": {
      color: "#374151",
      fontSize: "0.9rem",
      fontWeight: "500",
      "&.Mui-focused": {
        color: "#058ED0",
      },
      "&.MuiInputLabel-shrink": {
        color: "#374151",
      },
    },
  },

  // Contenido principal
  mainContent: `
    flex-1 py-12 bg-slate-50
  `,

  // Container de destinos populares
  popularDestinationsContainer: `
    max-w-6xl mx-auto px-4
  `,

  // Título de destinos populares
  popularDestinationsTitle: `
    text-3xl md:text-4xl font-bold text-gray-800 text-center mb-8
  `,

  // Card de destino popular
  destinationCard: `
    rounded-2xl overflow-hidden transition-all duration-300
    hover:-translate-y-2 hover:shadow-xl cursor-pointer
  `,

  // Header de usuario autenticado
  userWelcomeCard: `
    mb-12 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800
    text-white rounded-3xl overflow-hidden shadow-2xl
    border border-blue-500/20 backdrop-blur-sm
    transform hover:scale-[1.02] transition-all duration-300
  `,

  userWelcomeCardContent: `
    p-10
  `,

  userWelcomeAvatar: `
    w-24 h-24 shadow-xl
  `,

  userWelcomeInfo: `
    flex-1
  `,

  userWelcomeTitle: `
    text-3xl md:text-4xl font-bold mb-3 text-white
    drop-shadow-lg
  `,

  userWelcomeSubtitle: `
    text-lg opacity-90 mb-3 font-medium text-white
  `,

  userWelcomeLocation: `
    flex items-center gap-2 opacity-80 text-base text-white
  `,

  userWelcomeActions: `
    flex flex-col gap-4 items-center md:items-end
  `,

  userWelcomeActionTitle: `
    text-lg font-semibold text-center md:text-right text-yellow-200
    drop-shadow-sm
  `,

  userWelcomeButtonGroup: `
    flex gap-3 flex-wrap justify-center md:justify-end items-center
  `,

  // Footer
  mainFooter: `
    bg-gradient-to-r from-blue-800 to-blue-900 text-white py-8 mt-auto
  `,

  footerContainer: `
    max-w-6xl mx-auto px-4
  `,

  footerGrid: `
    grid grid-cols-1 md:grid-cols-5 gap-8
  `,

  footerLogoSection: `
    md:col-span-1
  `,

  footerLogoContainer: `
    flex items-center mb-4
  `,

  footerDescription: `
    text-sm opacity-80 leading-relaxed
  `,

  footerSection: `
    md:col-span-1
  `,

  footerSectionTitle: `
    text-lg font-bold mb-4
  `,

  footerLinkList: `
    flex flex-col gap-2
  `,

  footerLink: `
    text-sm opacity-80 cursor-pointer hover:opacity-100 transition-opacity
  `,

  footerBottom: `
    border-t border-white/20 mt-8 pt-6 text-center
  `,

  footerCopyright: `
    text-sm opacity-70
  `,
};

// Función helper para combinar clases
export const cn = (...classes: (string | undefined | false)[]): string => {
  return classes.filter(Boolean).join(' ');
};

// Función para generar clases dinámicas basadas en estados
export const getInputClasses = (
  hasError: boolean = false, 
  hasConflict: boolean = false,
  isDisabled: boolean = false
): string => {
  const baseClasses = TailwindStyles.inputField;
  
  if (hasConflict) return cn(baseClasses, TailwindStyles.inputFieldConflict);
  if (hasError) return cn(baseClasses, TailwindStyles.inputFieldError);
  if (isDisabled) return cn(baseClasses, 'opacity-50 cursor-not-allowed');
  
  return baseClasses;
};

// Función para generar clases de helper text
export const getHelperTextClasses = (
  hasError: boolean = false,
  hasConflict: boolean = false
): string => {
  if (hasConflict) return TailwindStyles.helperTextConflict;
  if (hasError) return TailwindStyles.helperTextError;
  return TailwindStyles.helperText;
};

// Función para progress bars dinámicos
export const getProgressBarClasses = (
  score: number,
  color?: string
): string => {
  const baseClasses = TailwindStyles.progressBar;
  const width = `w-[${score}%]`;
  
  let colorClass = 'bg-gray-300';
  if (color) {
    // Mapear colores hex a clases de Tailwind
    const colorMap: Record<string, string> = {
      '#ef4444': 'bg-red-500',
      '#f97316': 'bg-orange-500', 
      '#FFD731': 'bg-yellow-400',
      '#eab308': 'bg-yellow-500',
      '#22c55e': 'bg-green-500',
    };
    colorClass = colorMap[color] || 'bg-gray-300';
  }
  
  return cn(baseClasses, width, colorClass);
};

// === ESTILOS PARA MATERIAL-UI ===
// Estilos reutilizables para componentes MUI que pueden ser usados en cualquier página

export const MuiStyles = {
  // === TYPOGRAPHY STYLES ===
  // Título del logo principal
  logoTitle: {
    fontSize: { xs: '1.25rem', sm: '1.5rem', md: '1.875rem' }, // 20px, 24px, 30px
    fontWeight: 'bold',
    color: '#1e3a8a',
    letterSpacing: '0.025em',
    marginBottom: 2
  },

  // Subtítulo descriptivo
  subtitle: {
    fontSize: { xs: '0.875rem', sm: '1rem' }, // 14px en móvil, 16px en desktop
    color: '#64748b',
    marginBottom: 1
  },

  // Título de sección
  sectionTitle: {
    fontSize: { xs: '1.125rem', sm: '1.25rem', md: '1.5rem' }, // 18px, 20px, 24px
    fontWeight: 600,
    color: '#1e40af',
    marginBottom: 2
  },

  // === TEXTFIELD STYLES ===
  // TextField base con animaciones y hover effects
  baseTextField: {
    '& .MuiOutlinedInput-root': {
      backgroundColor: 'rgba(248, 250, 252, 0.8)',
      borderRadius: '12px',
      transition: 'all 0.3s ease',
      '&:hover': {
        backgroundColor: 'rgba(248, 250, 252, 1)',
        transform: 'translateY(-2px)',
        boxShadow: '0 4px 12px rgba(5, 142, 208, 0.2)',
      },
      '&.Mui-focused': {
        backgroundColor: 'white',
        boxShadow: '0 6px 20px rgba(5, 142, 208, 0.25)',
      },
    },
    '& .MuiInputLabel-root': {
      color: '#64748b',
      '&.Mui-focused': {
        color: '#058ED0',
      },
    },
  },

  // TextField con estado de error (credenciales incorrectas, validaciones, etc.)
  errorTextField: {
    '& .MuiOutlinedInput-root': {
      '& fieldset': {
        borderColor: '#dc2626 !important',
        borderWidth: '2px',
      },
      '&:hover fieldset': {
        borderColor: '#dc2626 !important',
      },
    },
  },

  // TextField para profile/admin pages (tema azul pastel)
  profileTextField: {
    '& .MuiOutlinedInput-root': {
      backgroundColor: 'rgba(219, 234, 254, 0.3)', // blue-100/30
      borderRadius: '12px',
      transition: 'all 0.3s ease',
      '&:hover': {
        backgroundColor: 'rgba(219, 234, 254, 0.5)', // blue-100/50
        transform: 'translateY(-1px)',
        boxShadow: '0 4px 12px rgba(59, 130, 246, 0.15)',
      },
      '&.Mui-focused': {
        backgroundColor: 'white',
        boxShadow: '0 6px 20px rgba(59, 130, 246, 0.25)',
      },
    },
    '& .MuiInputLabel-root': {
      color: '#3b82f6',
      '&.Mui-focused': {
        color: '#1d4ed8',
      },
    },
  },

  // === BUTTON STYLES ===
  // Botón primario con gradiente azul (para acciones principales)
  primaryButton: {
    borderRadius: '12px',
    padding: '12px 24px',
    textTransform: 'none',
    fontSize: '1.1rem',
    fontWeight: '600',
    background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)',
    transition: 'all 0.3s ease',
    '&:hover': {
      background: 'linear-gradient(135deg, #1e40af 0%, #2563eb 100%)',
      transform: 'translateY(-2px)',
      boxShadow: '0 8px 25px rgba(30, 58, 138, 0.4)',
    },
    '&:disabled': {
      background: 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)',
      transform: 'none',
      boxShadow: 'none',
    },
  },

  // Botón secundario con borde (para acciones secundarias)
  secondaryButton: {
    borderRadius: '8px',
    padding: '8px 16px',
    textTransform: 'none',
    fontSize: '0.875rem',
    fontWeight: '500',
    border: '2px solid #3b82f6',
    color: '#3b82f6',
    backgroundColor: 'transparent',
    transition: 'all 0.3s ease',
    '&:hover': {
      backgroundColor: '#3b82f6',
      color: 'white',
      transform: 'translateY(-1px)',
    },
  },

  // Botón de texto (para enlaces/acciones sutiles)
  textButton: {
    textTransform: 'none',
    fontSize: '0.875rem',
    fontWeight: '400',
    color: '#64748b',
    padding: '4px 8px',
    borderRadius: '6px',
    transition: 'all 0.2s ease',
    '&:hover': {
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      color: '#2563eb',
    },
  },

  // Botón de peligro (para acciones destructivas)
  dangerButton: {
    borderRadius: '8px',
    padding: '8px 16px',
    textTransform: 'none',
    fontSize: '0.875rem',
    fontWeight: '500',
    backgroundColor: '#fef2f2',
    color: '#dc2626',
    border: '1px solid #fecaca',
    transition: 'all 0.2s ease',
    '&:hover': {
      backgroundColor: '#fee2e2',
      borderColor: '#fca5a5',
      transform: 'translateY(-1px)',
      boxShadow: '0 4px 12px rgba(220, 38, 38, 0.2)',
    },
  },

  // === ADMIN PANEL SPECIFIC STYLES ===
  // IconButton para el menú del perfil
  adminProfileMenuButton: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    '&:hover': {
      backgroundColor: 'rgba(16, 185, 129, 0.2)',
    }
  },

  // Menú dropdown del perfil
  adminProfileMenu: {
    "& .MuiPaper-root": {
      backgroundColor: "white",
      color: "#1f2937",
      minWidth: 320,
      borderRadius: "16px",
      boxShadow: "0 8px 32px rgba(0, 0, 0, 0.15)",
      border: "1px solid rgba(0, 0, 0, 0.08)",
    }
  },

  // Header del menú de perfil
  adminProfileMenuHeader: {
    p: 2.5, 
    borderBottom: "1px solid rgba(0, 0, 0, 0.08)"
  },

  // Container de avatar y info en el menú
  adminProfileMenuUserInfo: {
    display: "flex", 
    alignItems: "center", 
    gap: 2, 
    mb: 2
  },

  // Avatar en el menú
  adminProfileMenuAvatar: {
    width: 56, 
    height: 56,
    fontSize: "1.3rem",
    fontWeight: "bold"
  },

  // Container de detalles del usuario
  adminProfileMenuDetails: {
    display: "flex", 
    flexDirection: "column", 
    gap: 1
  },

  // Nombre de usuario en el menú
  adminProfileMenuName: {
    fontWeight: "bold", 
    fontSize: "1.1rem"
  },

  // Username en el menú
  adminProfileMenuUsername: {
    color: "#64748b", 
    fontSize: "0.85rem"
  },

  // Información adicional (email, país)
  adminProfileMenuInfo: {
    display: "flex", 
    alignItems: "center", 
    gap: 1.5
  },

  // Texto de información
  adminProfileMenuInfoText: {
    color: "#64748b", 
    fontSize: "0.85rem"
  },

  // === HEADER COMPONENT STYLES ===
  // AppBar con gradiente principal
  headerAppBar: {
    background: "linear-gradient(135deg, #058ED0 0%, #0369a1 50%, #1e40af 100%)",
    boxShadow: "0 4px 20px rgba(5, 142, 208, 0.3)",
  },

  // Botones del menú desktop
  headerMenuButton: {
    color: "white",
    fontSize: "0.9rem",
    fontWeight: "500",
    textTransform: "none",
    px: 2,
    py: 1,
    borderRadius: "6px",
    "&:hover": { 
      backgroundColor: "rgba(255, 255, 255, 0.15)",
      transform: "translateY(-1px)"
    }
  },

  // Chip del usuario autenticado
  headerUserChip: {
    color: "white",
    borderColor: "rgba(255, 255, 255, 0.3)",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    "& .MuiChip-label": {
      color: "white",
      fontWeight: "500",
    },
    "&:hover": {
      backgroundColor: "rgba(255, 255, 255, 0.2)",
    }
  },

  // Chip del usuario en móvil
  headerUserChipMobile: {
    color: "white",
    borderColor: "rgba(255, 255, 255, 0.3)",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    mr: 1,
    "& .MuiChip-label": {
      color: "white",
      fontWeight: "500",
      fontSize: "0.75rem",
    },
    "&:hover": {
      backgroundColor: "rgba(255, 255, 255, 0.2)",
    }
  },

  // Avatar del usuario en header
  headerUserAvatar: {
    bgcolor: "#fbbf24", 
    color: "#1e3a8a"
  },

  // Avatar del usuario en móvil
  headerUserAvatarMobile: {
    bgcolor: "#fbbf24", 
    color: "#1e3a8a", 
    width: 24, 
    height: 24, 
    fontSize: "0.8rem"
  },

  // Botón de login
  headerLoginButton: {
    backgroundColor: "#1e40af",
    color: "white",
    fontSize: "0.9rem",
    fontWeight: "600",
    textTransform: "none",
    px: 3,
    py: 1,
    borderRadius: "8px",
    boxShadow: "0 2px 8px rgba(30, 64, 175, 0.3)",
    "&:hover": { 
      backgroundColor: "#1e3a8a",
      transform: "translateY(-1px)",
      boxShadow: "0 4px 12px rgba(30, 58, 138, 0.4)"
    }
  },

  // Botón de login en móvil
  headerLoginButtonMobile: {
    backgroundColor: "#1e40af",
    color: "white",
    fontSize: "0.8rem",
    fontWeight: "600",
    textTransform: "none",
    px: 2,
    py: 0.5,
    borderRadius: "6px",
    mr: 1,
    minWidth: "auto",
    boxShadow: "0 2px 8px rgba(30, 64, 175, 0.3)",
    "&:hover": { 
      backgroundColor: "#1e3a8a",
    }
  },

  // Botón del carrito
  headerCartButton: {
    color: "white",
    minWidth: "48px",
    width: "48px",
    height: "48px",
    borderRadius: "8px",
    "&:hover": { 
      backgroundColor: "rgba(255, 255, 255, 0.15)",
      transform: "translateY(-1px)"
    }
  },

  // Botón del carrito en móvil
  headerCartButtonMobile: {
    color: "white",
    minWidth: "40px",
    width: "40px",
    height: "40px",
    borderRadius: "6px",
    "&:hover": { 
      backgroundColor: "rgba(255, 255, 255, 0.15)",
    }
  },

  // Menú desplegable del perfil
  headerProfileMenu: {
    "& .MuiPaper-root": {
      backgroundColor: "white",
      color: "#1f2937",
      minWidth: 200,
      borderRadius: "12px",
      boxShadow: "0 8px 32px rgba(0, 0, 0, 0.15)",
      border: "1px solid rgba(0, 0, 0, 0.08)",
    }
  },

  // MenuItem del menú de perfil
  headerProfileMenuItem: {
    py: 1.5,
    px: 2,
    "&:hover": {
      backgroundColor: "rgba(5, 142, 208, 0.05)",
    }
  },

  // MenuItem de logout
  headerProfileMenuLogout: {
    py: 1.5,
    px: 2,
    color: "#dc2626",
    "&:hover": {
      backgroundColor: "rgba(220, 38, 38, 0.05)",
    }
  },

  // Avatar en el menú de perfil
  headerProfileMenuAvatar: {
    bgcolor: "#058ED0", 
    width: 40, 
    height: 40
  },

  // MenuItem del perfil
  adminProfileMenuItem: {
    py: 1.5,
    px: 2.5,
    "&:hover": {
      backgroundColor: "rgba(16, 185, 129, 0.05)",
    }
  },

  // MenuItem de logout
  adminProfileMenuLogout: {
    py: 1.5,
    px: 2.5,
    color: "#dc2626",
    "&:hover": {
      backgroundColor: "rgba(220, 38, 38, 0.05)",
    }
  },

  // Chips de rol
  adminRoleChipRoot: {
    bgcolor: "#dc2626", 
    color: "white", 
    fontSize: "0.7rem",
    height: "20px",
    fontWeight: "bold"
  },

  adminRoleChipAdmin: {
    bgcolor: "#7c3aed", 
    color: "white", 
    fontSize: "0.7rem",
    height: "20px",
    fontWeight: "bold"
  },

  adminRoleChipCliente: {
    bgcolor: "#10b981", 
    color: "white", 
    fontSize: "0.7rem",
    height: "20px",
    fontWeight: "bold"
  },

  // === PROFILE PAGE SPECIFIC STYLES ===
  // Avatar principal del perfil
  profileAvatar: {
    width: 160, 
    height: 160,
    border: '4px solid #93c5fd',
    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)'
  },

  // TextField editable (modo edición)
  profileTextFieldEditable: {
    '& .MuiOutlinedInput-root': {
      borderRadius: '12px',
      backgroundColor: '#fffbeb', // Fondo amarillo muy claro (yellow-50)
      border: '2px solid #fbbf24', // Marco amarillo (yellow-400)
      boxShadow: '0 0 0 3px rgba(251, 191, 36, 0.1)', // Sombra amarilla sutil
      transition: 'all 0.3s ease',
      '& fieldset': {
        borderRadius: '12px',
        borderColor: 'transparent', // Hacer transparente el borde del fieldset para que se vea el borde personalizado
      },
      '&:hover': {
        backgroundColor: '#fef3c7', // Amarillo más intenso en hover (yellow-100)
        border: '2px solid #f59e0b', // Marco amarillo más oscuro en hover (yellow-500)
        boxShadow: '0 0 0 3px rgba(245, 158, 11, 0.2)',
      },
      '&.Mui-focused': {
        backgroundColor: 'white',
        border: '2px solid #d97706', // Marco amarillo aún más oscuro cuando está enfocado (yellow-600)
        boxShadow: '0 0 0 3px rgba(217, 119, 6, 0.3)',
        '& fieldset': {
          borderColor: 'transparent',
        },
      },
    },
    '& .MuiInputLabel-root': {
      color: '#d97706', // Label amarillo oscuro (yellow-600)
      fontWeight: '600',
      fontSize: '0.95rem',
      letterSpacing: '0.01em',
      textShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
      '&.Mui-focused': {
        color: '#b45309', // Amarillo más oscuro cuando está enfocado (yellow-700)
        fontWeight: '700',
      },
      '&.MuiInputLabel-shrink': {
        fontSize: '0.85rem',
        fontWeight: '700',
        transform: 'translate(14px, -9px) scale(0.9)',
      },
    },
    '& .MuiFormHelperText-root': {
      fontSize: '0.8rem',
      marginTop: '6px',
      '&.Mui-error': {
        color: '#dc2626',
      },
    },
  },

  // TextField solo lectura
  profileTextFieldReadOnly: {
    '& .MuiOutlinedInput-root': {
      borderRadius: '12px',
      backgroundColor: '#f8fafc', // Fondo gris más suave (slate-50)
      border: '1px solid #e2e8f0', // Borde gris sutil (slate-200)
      opacity: '0.9',
      '& fieldset': {
        borderRadius: '12px',
        borderColor: 'transparent', // Usar el borde personalizado
      },
      '&:hover': {
        backgroundColor: '#f1f5f9', // Ligero cambio en hover
        opacity: '1',
      },
    },
    '& .MuiInputLabel-root': {
      color: '#64748b', // Label gris (slate-500)
      fontWeight: '500',
      fontSize: '0.9rem',
      '&.MuiInputLabel-shrink': {
        fontSize: '0.8rem',
        color: '#475569',
      },
    },
    '& .MuiInputBase-input': {
      color: '#475569', // Texto gris oscuro (slate-600)
      fontWeight: '400',
    },
    '& .MuiFormHelperText-root': {
      color: '#64748b',
      fontSize: '0.75rem',
    },
  },

  // Progress bar de contraseña
  passwordProgressBar: {
    '& .MuiLinearProgress-bar': {
      borderRadius: 3,
    },
  },
};

// === FUNCIONES HELPER PARA MUI ===
// Función para combinar estilos de MUI
export const combineMuiStyles = (...styleObjects: any[]): any => {
  return styleObjects.reduce((acc, style) => {
    if (!style) return acc;
    
    // Merge nested objects properly (like sx styles)
    Object.keys(style).forEach(key => {
      if (typeof style[key] === 'object' && !Array.isArray(style[key]) && style[key] !== null) {
        acc[key] = { ...acc[key], ...style[key] };
      } else {
        acc[key] = style[key];
      }
    });
    
    return acc;
  }, {});
};

// Función para obtener estilos de TextField basados en estado
export const getTextFieldStyles = (
  variant: 'base' | 'profile' = 'base',
  hasError: boolean = false,
  additionalStyles: any = {}
): any => {
  const baseStyle = variant === 'profile' ? MuiStyles.profileTextField : MuiStyles.baseTextField;
  
  return combineMuiStyles(
    baseStyle,
    hasError ? MuiStyles.errorTextField : {},
    additionalStyles
  );
};

// Función para obtener estilos de Typography responsivos
export const getTypographyStyles = (
  variant: 'logoTitle' | 'subtitle' | 'sectionTitle',
  additionalStyles: any = {}
): any => {
  return combineMuiStyles(MuiStyles[variant], additionalStyles);
};

// Función para obtener estilos de Button basados en variante
export const getButtonStyles = (
  variant: 'primary' | 'secondary' | 'text' | 'danger' = 'primary',
  additionalStyles: any = {}
): any => {
  const styleMap = {
    primary: MuiStyles.primaryButton,
    secondary: MuiStyles.secondaryButton,
    text: MuiStyles.textButton,
    danger: MuiStyles.dangerButton,
  };
  
  return combineMuiStyles(styleMap[variant], additionalStyles);
};

// Función para obtener estilos de TextField específicos del perfil
export const getProfileTextFieldStyles = (
  isEditable: boolean = true,
  hasError: boolean = false,
  additionalStyles: any = {}
): any => {
  const baseStyle = isEditable ? MuiStyles.profileTextFieldEditable : MuiStyles.profileTextFieldReadOnly;
  
  return combineMuiStyles(
    baseStyle,
    hasError ? MuiStyles.errorTextField : {},
    additionalStyles
  );
};

// Función para obtener estilos dinámicos del progress bar de contraseña
export const getPasswordProgressBarStyles = (color: string): any => {
  return combineMuiStyles(MuiStyles.passwordProgressBar, {
    '& .MuiLinearProgress-bar': {
      backgroundColor: color,
    },
  });
};