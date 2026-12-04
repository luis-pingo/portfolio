const BASE = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
export const u = (p: string) => `${BASE}${p.startsWith('/') ? p : `/${p}`}`;

// Datos principales del portafolio y casos de estudio.
export const site = {
  name: 'Luis Pingo',
  fullName: 'Luis Fernando Pingo Eche',
  description: 'Luis Fernando Pingo Eche (Luis Pingo): ingeniero de sistemas en Perú. Diseño de páginas web, ERP con Odoo, inventarios de activos TI y servidores. Cuatro años de experiencia, sobre todo en el rubro minero. Trabajo freelance: cotiza tu proyecto.',
  role: 'Ingeniero de sistemas · Diseño web',
  timezone: 'America/Lima',
  location: 'Perú',
  email: 'luispingoeche@gmail.com',
  // Redes públicas (reemplaza '#' por tus enlaces reales).
  links: [
    ['LinkedIn', 'https://www.linkedin.com/in/luis-pingo/'],
    ['Instagram', 'https://www.instagram.com/luiisfer.pe/'],
    ['WhatsApp', 'https://wa.me/51922066417'],
  ],
  nav: [['Inicio', '/'], ['Trabajos', '/work'], ['Contacto', '/contact']],
  projects: [
    {
      slug: 'erp-minerales-ayabaca', title: 'Minerales de Ayabaca · ERP', tag: 'ERP · Odoo 19', year: 2026, theme: 'ink', img: '/projects/erp-minerales-ayabaca.webp',
      devices: { desktop: '/projects/erp-dashboard.webp', desktopAr: '3782/1840', tablet: '/projects/erp-tablet.webp', tabletAr: '1278/1716', phone: '/projects/erp-movil.webp', phoneAr: '787/1716' },
      scene: 'balanza',
      case: {
        kicker: 'ERP a medida',
        label: 'ERP · ODOO 19',
        stack: ['Odoo 19', 'Python', 'PostgreSQL 16', 'Docker Compose', 'Nginx', 'Cloudflare Tunnel', 'Playwright', 'Servidor virtual'],
        stats: [['50+', 'Addons instalados'], ['5', 'Servicios en Docker'], ['2', 'Microservicios propios']],
        decisionTitle: 'Nada se ve sin que tú lo autorices',
        decision: [
          'El sistema parte de una regla de oro: cada persona solo ve lo que se le autoriza, módulo por módulo y por área.',
          'Los permisos se asignan por grupos de cada módulo, así que dar de alta a un trabajador es decidir exactamente qué puede abrir, aprobar o editar.',
          'Además, el entorno completo está montado y administrado a medida: máquina virtual, servidor, Docker, backups programados y acceso seguro.',
        ],
        statement: 'De la balanza a la factura, en un solo flujo.',
        modules: [
          ['Balanza y recepción', ['Captura de peso en balanza con un botón', 'Peso de cada camión en un tablero LED conectado', 'Trazabilidad de lotes', 'Reportes de acopio']],
          ['Dashboards e informes', ['Panel de inicio con indicadores del módulo', 'Actividad por hora del día y trabajo por tipo', 'Ranking de operadores y lotes procesados']],
          ['Celular, tablet y escritorio', ['Tablero de aplicaciones adaptado a cada pantalla', 'Mismo sistema en computadora, tablet y celular']],
          ['Acopio', ['Tarifas de transportistas', 'Descuento de transporte automático', 'Muestras referenciales']],
          ['Laboratorio', ['Análisis ciego de muestras', 'Humedad y leyes', 'Consumos']],
          ['Liquidaciones y campañas', ['Liquidaciones comerciales', 'Gestión de campañas']],
          ['Planta', ['Avisos de lotes listos para procesar', 'Lotes liquidados o en descarte']],
          ['Pagos', ['Órdenes de pago desde liquidaciones aprobadas', 'Factura anexada al expediente']],
          ['Facturación SUNAT', ['Factura electrónica con Greenter', 'Guía de remisión remitente']],
          ['Compras', ['Requerimientos por área', 'Cotización comparativa multi-proveedor', 'Órdenes de compra y de servicio']],
          ['Portal del minero', ['Seguimiento de lotes con login por teléfono', 'Invitación y avisos por WhatsApp', 'Aviso de muestras listas']],
          ['Servidor y respaldo', ['Máquina virtual y servidor configurados', 'Backups programados', 'Entorno completo en Docker y acceso seguro']],
        ],
      },
    },
    {
      slug: 'minerales-de-ayabaca-web', title: 'Minerales de Ayabaca · Web', tag: 'Web corporativa', year: 2026, theme: 'red', img: '/projects/mda-web.webp', img2: '/projects/mda-oro.webp',
      devices: { desktop: '/projects/mda-escritorio.webp', desktopAr: '3759/2049', tablet: '/projects/mda-tablet.webp', tabletAr: '1272/1730', phone: '/projects/mda-movil.webp', phoneAr: '469/1024' },
      case: {
        kicker: 'Web corporativa',
        label: 'WEB CORPORATIVA',
        stack: ['React 18', 'Vite · TypeScript', 'Tailwind CSS v4', 'Node · Express', 'Prisma', 'Directus CMS', 'PostgreSQL 15', 'Nginx'],
        stats: [['10', 'Páginas'], ['4', 'Servicios en Docker'], ['1', 'CMS headless']],
        decisionTitle: 'El contenido lo maneja la empresa',
        decision: [
          'Con Directus montado sobre PostgreSQL, el equipo edita noticias, carruseles y popups desde un panel, sin tocar código.',
          'Las subidas viven en una carpeta persistente: aunque Docker se apague, nada se pierde.',
        ],
        statement: 'Una web corporativa que se actualiza sin pedirle nada al programador.',
        modules: [
          ['Totalmente responsive', ['Se adapta a celular, tablet y escritorio', 'Menú que pasa a botón en pantallas pequeñas', 'Mismo contenido en todos los tamaños']],
          ['Inicio', ['Presentación de la empresa', 'Accesos a operaciones y noticias', 'Botón flotante de WhatsApp']],
          ['Empresa', ['Quiénes somos', 'Gerencia']],
          ['Operaciones', ['Compra de mineral', 'Maquila y procesamiento']],
          ['Sostenibilidad', ['Medio ambiente', 'Programas con comunidades']],
          ['Precios LBMA', ['Histórico del oro', 'Datos de mercado']],
          ['Noticias', ['Listado y detalle', 'Gestionadas desde el CMS']],
          ['Contacto', ['Formulario de contacto', 'Esquema gestionado en el CMS']],
          ['CMS Directus', ['Noticias y carruseles editables', 'Popups y webhooks', 'Subidas persistentes']],
          ['Infraestructura', ['Docker Compose', 'Nginx como proxy', 'Prisma para casos propios']],
        ],
      },
    },
    {
      slug: 'inventario-ti-minerales-ayabaca', title: 'Minerales de Ayabaca · Inventario TI', tag: 'Inventario de activos TI', year: 2026, theme: 'sand',
      // La captura del menú abierto se recorta (phone2Ar) para no mostrar el nombre de una persona que aparece más abajo.
      devices: { desktop: '/projects/ti-escritorio.webp', desktopAr: '16/10', phone: '/projects/ti-movil-tablero.webp', phoneAr: '775/1577', phone2: '/projects/ti-movil-menu.webp', phone2Ar: '773/1300' },
      img: '/projects/inventario-ti-tablero.webp', img2: '/projects/inventario-ti-activos.webp',
      case: {
        kicker: 'Inventario de activos TI',
        label: 'INVENTARIO TI',
        stack: ['Snipe-IT', 'PHP · Laravel', 'Tema corporativo', 'Servidor virtual'],
        stats: [['47', 'Activos registrados'], ['16', 'Personas'], ['17', 'Accesorios']],
        decisionTitle: 'Cada equipo, con su historial',
        decision: [
          'Cada activo se registra con código, serie, modelo, categoría, estado e imagen, y se puede ingresar o asignar a una persona desde la misma tabla.',
          'El tablero resume el estado del parque (utilizable, en mantenimiento, con restricciones) y avisa de lo que necesita atención.',
          'Incluye la máquina virtual, el servidor y los backups programados: todo el entorno necesario para que funcione.',
        ],
        statement: 'Todo el parque de equipos de TI, bajo control.',
        modules: [
          ['Celular y escritorio', ['Menú lateral que se despliega en el celular', 'Búsqueda por placa del activo en cualquier pantalla', 'Totales de activos, accesorios, componentes y personas en tarjetas']],
          ['Tablero', ['Resumen de activos, licencias y accesorios', 'Activos por estado', 'Alertas que necesitan atención']],
          ['Activos', ['Código, serie, modelo y categoría', 'Estado: utilizable, mantenimiento, restringido', 'Ingresar y asignar a personas']],
          ['Mantenimientos', ['Registro de mantenimientos', 'Activos en mantenimiento']],
          ['Licencias', ['Control de licencias', 'Vencimientos en 30 días']],
          ['Accesorios y consumibles', ['Accesorios y consumibles', 'Inventario bajo con alerta']],
          ['Componentes y kits', ['Componentes', 'Kits predefinidos']],
          ['Personas', ['Personas y asignaciones', 'Altas y bajas de empleados']],
          ['Importar e informes', ['Importación masiva', 'Informes']],
          ['Solicitudes', ['Solicitudes pendientes', 'Artículos que se pueden solicitar']],
          ['Servidor y respaldo', ['Máquina virtual y servidor configurados', 'Backups programados']],
        ],
      },
    },
    {
      slug: 'generador-de-oficios-odanc', title: 'Generador de Oficios ODANC', tag: 'Automatización documental', year: 2026, theme: 'ink', img: '/projects/odanc-generador.webp',
      scene: 'oficios',
      case: {
        kicker: 'Automatización documental',
        label: 'GENERADOR DE OFICIOS',
        stack: ['Python', 'Flask', 'python-docx', 'pdfplumber', 'Plantillas Word'],
        stats: [['2', 'Formatos de entrada: Word y PDF'], ['Local', 'Funciona sin internet'], ['Lote', 'Varios documentos a la vez']],
        decisionTitle: 'Los datos del documento, sin volver a escribirlos',
        decision: [
          'La herramienta lee la resolución de fondo (Word o PDF con texto), detecta si es una queja o una investigación y extrae el expediente, los involucrados, el número y la fecha de la resolución y el texto de la decisión.',
          'Cada dato se revisa y se corrige en pantalla, y el oficio se genera en Word a partir de plantillas. Se pueden procesar varios documentos a la vez.',
        ],
        statement: 'Del documento de fondo al oficio, sin reescribir nada.',
        modules: [
          ['Lectura de documentos', ['Resoluciones en Word (.docx) y PDF con texto', 'Varios documentos a la vez', 'Detección de queja o investigación']],
          ['Extracción de datos', ['Expediente, involucrados y resolución', 'Fecha y texto de la decisión', 'Revisión y corrección en pantalla']],
          ['Tipos de oficio', ['Sanciona y absuelve', 'Consentir (firme y consentida)', 'Conceder apelación']],
          ['Ayudas al usuario', ['Fecha de hoy por defecto', 'Número de resolución sugerido', 'Misma fecha para todos los documentos']],
          ['Salida', ['Oficio en Word a partir de plantillas', 'Descarga o apertura directa en Word', 'Copia en la carpeta de salidas']],
          ['Instalación en equipos restringidos', ['Sin permisos de administrador', 'Paquetes para instalar sin internet', 'Acceso directo con ícono']],
          ['Seguridad y privacidad', ['Funciona solo en el equipo', 'No envía información a internet', 'Código en texto plano y revisable']],
          ['Ampliable', ['Un nuevo tipo de documento se agrega con una plantilla nueva', 'Se cierra solo al dejar de usarse']],
        ],
      },
    },
    {
      slug: 'inventario-ti-rio-blanco-copper', title: 'Río Blanco Copper · Inventario TI', tag: 'Inventario TI · Hostinger', year: 2025, theme: 'red', img: '',
      case: {
        kicker: 'Inventario de activos TI',
        label: 'INVENTARIO TI',
        stack: ['Snipe-IT', 'PHP · Laravel', 'Hostinger'],
        stats: [['Snipe-IT', 'Plataforma base'], ['Hostinger', 'Servidor y hosting'], ['De cero', 'Instalación y configuración']],
        decisionTitle: 'Levantado desde cero para la empresa',
        decision: [
          'Instalación y configuración desde cero en Hostinger: servidor, plataforma y subdominio propio de la empresa.',
          'El sistema controla activos, licencias, accesorios, consumibles y personas, con asignaciones y estados por equipo.',
        ],
        statement: 'El parque de equipos de TI, siempre a mano.',
        modules: [
          ['Tablero', ['Resumen del inventario', 'Alertas que necesitan atención']],
          ['Activos', ['Código, serie, modelo y categoría', 'Ingresar y asignar a personas']],
          ['Licencias', ['Control de licencias', 'Vencimientos próximos']],
          ['Accesorios y consumibles', ['Accesorios y consumibles', 'Inventario bajo con alerta']],
          ['Personas', ['Personas y asignaciones']],
          ['Informes', ['Informes e importación masiva']],
        ],
      },
    },
    {
      slug: 'compras-rio-blanco-copper', title: 'Río Blanco Copper · Compras', tag: 'Órdenes de compra · Hostinger', year: 2025, theme: 'sand', img: '/projects/rbc-compras-login.webp',
      scene: 'compras',
      case: {
        kicker: 'Órdenes de compra',
        label: 'COMPRAS · ODOO',
        stack: ['Odoo Community', 'Python', 'PostgreSQL', 'Hostinger'],
        stats: [['Odoo', 'Plataforma base'], ['Hostinger', 'Servidor y hosting'], ['De cero', 'Instalación y configuración']],
        decisionTitle: 'Las órdenes de compra, en un solo flujo',
        decision: [
          'Instalación y configuración de Odoo Community desde cero en Hostinger para que la empresa emita sus órdenes de compra.',
          'Todo el sistema (servidor, base de datos y módulo de compras) quedó montado y configurado de principio a fin.',
        ],
        statement: 'De la necesidad de compra a la orden emitida.',
        modules: [
          ['Órdenes de compra', ['Emisión de órdenes de compra']],
          ['Servidor', ['Odoo Community instalado desde cero', 'Alojado en Hostinger']],
        ],
      },
    },
    {
      slug: 'david-gas', title: 'David Gas', tag: 'App móvil de gestión', year: 2025, theme: 'ink', phone: true, fit: 'contain', bg: '#1d4d30', shotLabels: ['Ventas', 'Cuadre de balones'],
      img: '/projects/david-gas-ventas.webp', img2: '/projects/david-gas-cuadre.webp',
      case: {
        kicker: 'App móvil para un negocio',
        label: 'DAVID GAS · APP',
        stack: ['App para celular', 'Modo administrador', 'Dictado por voz', 'Control de inventario'],
        stats: [['4', 'Secciones: ventas, compras, cuadre y deudores'], ['3', 'Tipos de envase controlados'], ['Celular', 'Uso diario en el negocio']],
        decisionTitle: 'Cada balón, contado',
        decision: [
          'La app registra las ventas con el cliente y los productos entregados, y las compras del negocio, todo desde el celular.',
          'El cuadre muestra, por tipo de envase, cuántos balones están llenos y vacíos en el local, el total en el piso y cuántos están en la calle con los clientes.',
        ],
        statement: 'Del reparto al cuadre, desde el celular.',
        modules: [
          ['Ventas', ['Cliente por nombre o dirección, con dictado por voz', 'Productos a entregar con contadores', 'Gas por marca y agua en bidones']],
          ['Compras', ['Registro de las compras del negocio']],
          ['Cuadre de balones', ['Llenos y vacíos en el local', 'Total en el piso y balones en la calle', 'Cuadre por tipo: 10 kg, 45 kg y bidones de agua']],
          ['Deudores', ['Seguimiento de los clientes con deuda']],
          ['Administración', ['Modo administrador', 'Fierro propio por tipo de envase']],
          ['Uso en el celular', ['Botones grandes y fáciles de tocar', 'Navegación por pestañas inferiores']],
        ],
      },
    },
    {
      slug: 'lp-studio', title: 'LP Studio', tag: 'Open Source · Web app', year: 2026, theme: 'red',
      img: '/projects/lp-studio-home.webp', img2: '/projects/lp-studio-catalogo.webp',
      devices: { desktop: '/projects/lp-studio-editor.webp', desktopAr: '1600/897', phone: '/projects/lp-studio-movil.webp', phoneAr: '800/1769' },
      links: [
        ['Ver en vivo ↗', 'https://luis-pingo.github.io/lp-studio/'],
        ['Código en GitHub ↗', 'https://github.com/luis-pingo/lp-studio'],
      ],
      case: {
        kicker: 'Proyecto Open Source',
        label: 'LP STUDIO · OPEN SOURCE',
        stack: ['JavaScript ES Modules', 'SVG determinístico', 'Canvas → PNG', 'HTML / CSS', 'IA opcional (BYOK)', 'Licencia MIT'],
        stats: [['0', 'Servidores ni base de datos'], ['100 %', 'Procesamiento en el navegador'], ['MIT', 'Código abierto en GitHub']],
        decisionTitle: 'Marca exacta sin distorsión',
        decision: [
          'En lugar de depender de imágenes generadas por IA donde el logo y los teléfonos se deforman, cada plantilla se dibuja en SVG determinístico y se exporta a PNG exacto (1080×1080, 1080×1920 o 1200×630).',
          'Todo corre 100 % en el navegador con módulos ES estáticos, sin backend ni costo de servidor; la IA con Gemini es opcional usando la propia API key del usuario.',
        ],
        statement: 'Flyers y señalización con tu marca exacta, directo en el navegador.',
        modules: [
          ['Motor SVG y exportación', ['Renderizado determinístico a PNG en tamaño exacto', 'Descarga individual y exportación masiva en ZIP']],
          ['Campañas de publicidad', ['Plantillas por rubro y calendario de fechas peruanas', 'Personalización con logo, colores, eslogan y teléfonos']],
          ['Señalización SSOMA', ['Álbumes de seguridad ISO 7010 / SGA / NFPA 704', 'Búsqueda rápida y paneles por área de trabajo']],
          ['Editor en vivo', ['Edición de textos, ajuste de fotos y fundido de bordes', 'Modo claro/oscuro e historial local en el navegador']],
        ],
      },
    },
  ],
  // Lado Back: tecnologías y piezas de arquitectura que realmente uso (según mis proyectos).
  stack: [
    { t: 'Odoo 19', icon: 'erp', tag: 'ERP', short: 'ERP a medida · Python', long: 'ERP a medida con más de 50 addons: balanza, acopio, laboratorio, liquidaciones, pagos, compras y portal del minero.' },
    { t: 'PostgreSQL', icon: 'db', tag: 'Datos', short: 'Datos del ERP y de las webs', long: 'La base de datos relacional del ERP y de las webs, con copias de seguridad programadas.' },
    { t: 'Docker', icon: 'docker', tag: 'Infra', short: 'Entornos reproducibles', long: 'Todo corre en contenedores (Odoo, Nginx, base de datos y microservicios) y se levanta con un solo comando.' },
    { t: 'Nginx · Cloudflare', icon: 'proxy', tag: 'Red', short: 'Proxy y túnel seguro', long: 'Nginx como puerta de entrada y un túnel de Cloudflare para exponer el sistema de forma segura, incluido el tiempo real.' },
    { t: 'Node · Prisma', icon: 'code', tag: 'API', short: 'APIs tipadas · TypeScript', long: 'APIs con Express y TypeScript, Prisma sobre PostgreSQL, validación con zod y autenticación con JWT.' },
    { t: 'Directus', icon: 'cms', tag: 'CMS', short: 'Contenido sin tocar código', long: 'Un panel para que la empresa gestione noticias, carruseles y popups sin depender del programador.' },
    { t: 'Microservicios', icon: 'micro', tag: 'Servicios', short: 'Balanza y facturación SUNAT', long: 'Un receptor de la balanza y un servicio de facturación electrónica SUNAT que corren aparte del ERP.' },
    { t: 'Playwright', icon: 'test', tag: 'Automatización', short: 'Extracción de datos', long: 'Un navegador real automatizado que extrae precios de mercado de fuentes que bloquean peticiones simples.' },
    { t: 'Seguridad', icon: 'shield', tag: 'Seguridad', short: 'JWT · zod · helmet', long: 'JWT, validación con zod, helmet y límite de peticiones en las APIs, más permisos por grupos en el ERP.' },
  ],
  since: 2023,
  stats: [['4', 'Años de experiencia'], ['2023', 'Desde'], ['50+', 'Addons Odoo'], ['PE', 'Ubicación']],
  bio: [
    'Ingeniero de sistemas: páginas web completas y sistemas a medida, del diseño a producción.',
    'Cuatro años de experiencia, casi todos en el rubro minero: ERP sobre Odoo Community, inventarios y sitios web para empresas del sector.',
    'Un front cuidado en cada detalle y un back que aguanta el trabajo de cada día.',
  ],
  // Cada misión enlaza con trabajos reales (slugs de "projects") y las tecnologías usadas en ellos.
  missions: [
    { key: 'web', title: 'Diseño web', text: 'Sitios corporativos completos, del diseño a la publicación, con contenido que la empresa puede editar sin depender del programador.', chips: ['React', 'TypeScript', 'Tailwind CSS', 'Directus CMS'], projects: ['minerales-de-ayabaca-web'] },
    { key: 'erp', title: 'ERP con Odoo', text: 'ERP a medida sobre Odoo Community: módulos para la operación real de la empresa, de la balanza a la factura electrónica, y sistemas de compras.', chips: ['Odoo Community', 'Python', 'PostgreSQL', 'Docker'], projects: ['erp-minerales-ayabaca', 'compras-rio-blanco-copper'] },
    { key: 'ti', title: 'Inventario de activos TI', text: 'Control de equipos, licencias, accesorios y personas, con asignaciones, estados y alertas, listo para usar en la empresa.', chips: ['Snipe-IT', 'PHP · Laravel', 'Servidor virtual', 'Hostinger'], projects: ['inventario-ti-minerales-ayabaca', 'inventario-ti-rio-blanco-copper'] },
    { key: 'infra', title: 'Servidores y respaldo', text: 'Máquinas virtuales, servidores, entornos en Docker y backups programados para que los sistemas funcionen todos los días.', chips: ['Docker Compose', 'Nginx', 'Cloudflare Tunnel', 'Backups'], projects: ['erp-minerales-ayabaca', 'inventario-ti-minerales-ayabaca'] },
    { key: 'auto', title: 'Automatización y apps', text: 'Herramientas a medida y proyectos Open Source: automatizan documentos y generan piezas gráficas o control móvil sin depender de terceros.', chips: ['Python', 'Flask', 'JavaScript', 'SVG'], projects: ['generador-de-oficios-odanc', 'lp-studio', 'david-gas'] },
  ],
};

site.nav = site.nav.map(([l, h]) => [l, u(h)]);
site.projects.forEach((p: any) => {
  if (p.img) p.img = u(p.img);
  if (p.img2) p.img2 = u(p.img2);
  if (p.devices) {
    for (const k of ['desktop', 'tablet', 'phone', 'phone2'] as const) {
      if (p.devices[k]) p.devices[k] = u(p.devices[k]);
    }
  }
});
