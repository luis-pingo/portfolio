// Páginas de servicios (una por búsqueda importante). Todo el contenido sale de trabajos reales ya publicados en el sitio:
// no hay precios, plazos ni cifras inventadas. La cotización depende del alcance y se pide por el formulario de contacto.
export type Servicio = {
  slug: string; mission: string; corto: string; h1: string; metaTitle: string; metaDesc: string; keywords: string[];
  intro: string[]; incluye: [string, string][]; pasos: [string, string][]; casos: string[]; faq: [string, string][];
};

export const servicios: Servicio[] = [
  {
    slug: 'diseno-de-paginas-web', mission: 'web', corto: 'Diseño de páginas web',
    h1: 'Diseño y desarrollo de páginas web para empresas',
    metaTitle: 'Diseño de páginas web en Perú · Freelance | Luis Pingo',
    metaDesc: 'Diseño y desarrollo de páginas web a medida para empresas en Perú: rápidas, adaptadas a celular y con panel para editar el contenido. Freelance. Cotiza.',
    keywords: ['diseño de páginas web', 'crear página web', 'página web para empresas', 'desarrollo web freelance', 'cotizar página web', 'sitio web corporativo'],
    intro: [
      'Páginas web corporativas completas, del diseño a la publicación. Rápidas, adaptadas a celular, tablet y computadora, y con un panel para que la empresa edite sus noticias, carruseles y avisos sin depender del programador.',
      'El trabajo es freelance, desde Perú, y puede incluir también el servidor donde se publica la página: configuración, copias de seguridad programadas y acceso seguro.',
    ],
    incluye: [
      ['Diseño y desarrollo a medida', 'Cada sitio se diseña y se programa según la identidad y las necesidades de la empresa, no a partir de una plantilla genérica.'],
      ['Adaptado a cualquier pantalla', 'El mismo sitio se ve bien en celular, tablet y computadora, con menú y contenido que se ajustan a cada tamaño.'],
      ['Contenido que la empresa edita', 'Un panel (CMS) para publicar noticias, cambiar carruseles y avisos sin tocar código ni pedir cambios al programador.'],
      ['Publicación y servidor', 'Servidor o VPS configurado con Docker, copias de seguridad programadas y acceso seguro. También el dominio y la conexión con Cloudflare.'],
      ['Aparecer en Google', 'Base técnica de posicionamiento (SEO): títulos y descripciones, mapa del sitio, datos estructurados y velocidad de carga.'],
      ['Conexión con otros sistemas', 'La web puede conectarse con un ERP o con un sistema interno, por ejemplo para mostrar información de la empresa en tiempo real.'],
    ],
    pasos: [
      ['Conversación y alcance', 'Se cuenta qué necesita la empresa y qué debe lograr la página. Con eso se define el alcance y se prepara la cotización.'],
      ['Diseño', 'Se propone la estructura y el diseño de las páginas, con la identidad de la empresa, para aprobarlo antes de programar.'],
      ['Desarrollo', 'Se programa el sitio y el panel de contenido, y se prueba en celular, tablet y computadora.'],
      ['Publicación', 'Se publica en el servidor, con dominio, respaldo y configuración de seguridad, y se entrega el acceso al panel.'],
    ],
    casos: ['minerales-de-ayabaca-web'],
    faq: [
      ['¿Cuánto cuesta una página web?', 'Depende del alcance: cantidad de páginas, si lleva panel de contenido y qué funciones a medida necesita. Se cotiza a partir de una descripción del proyecto; basta con escribirla en el formulario de contacto.'],
      ['¿Se puede editar el contenido sin saber programar?', 'Sí. El sitio incluye un panel para publicar noticias, cambiar carruseles y avisos sin tocar código.'],
      ['¿La página funciona bien en el celular?', 'Sí. Todos los sitios se desarrollan para verse y funcionar bien en celular, tablet y computadora.'],
      ['¿Dónde se aloja la página?', 'Puede publicarse en un servidor propio de la empresa o en un VPS (por ejemplo Hostinger), con Docker, copias de seguridad programadas y acceso seguro.'],
      ['¿Se puede conectar la web con un sistema de la empresa?', 'Sí. Hay experiencia conectando sitios con ERP y sistemas internos.'],
    ],
  },
  {
    slug: 'erp-odoo-a-medida', mission: 'erp', corto: 'ERP Odoo a medida',
    h1: 'ERP con Odoo a medida para minería y acopio de minerales',
    metaTitle: 'ERP Odoo a medida en Perú · Desarrollo para minería | Luis Pingo',
    metaDesc: 'ERP con Odoo Community a medida en Perú: balanza, acopio, laboratorio, liquidaciones, compras y facturación SUNAT. Experiencia en minería. Cotiza.',
    keywords: ['ERP Odoo a medida', 'desarrollo Odoo Perú', 'ERP para minería', 'sistema de acopio de minerales', 'módulos Odoo personalizados', 'facturación electrónica SUNAT Odoo', 'programa ERP'],
    intro: [
      'Desarrollo de módulos a medida sobre Odoo Community para la operación real de la empresa, de la balanza a la factura electrónica. La experiencia está sobre todo en el rubro minero: acopio, recepción de lotes, laboratorio, liquidaciones, pagos y compras.',
      'Además del sistema, se configura todo el entorno donde corre: máquina virtual, servidor, Docker, copias de seguridad programadas y acceso seguro.',
    ],
    incluye: [
      ['Balanza y recepción de lotes', 'Captura del peso con un botón, ticket de pesaje, trazabilidad de cada lote y peso de cada camión en un tablero LED conectado.'],
      ['Acopio y laboratorio', 'Tarifas de transportistas, descuentos automáticos, muestras, humedad y leyes químicas y metalúrgicas.'],
      ['Liquidaciones, pagos y campañas', 'Liquidaciones comerciales con su comprobante, órdenes de pago desde liquidaciones aprobadas y gestión de campañas.'],
      ['Facturación electrónica SUNAT', 'Factura electrónica con Greenter y guía de remisión remitente, integradas al flujo del ERP.'],
      ['Compras', 'Requerimientos por área, cotización comparativa entre varios proveedores y emisión de órdenes de compra y de servicio.'],
      ['Portal del minero', 'Seguimiento de lotes con acceso por teléfono, invitación y avisos por WhatsApp y aviso de muestras listas.'],
      ['Permisos por persona y área', 'Cada trabajador ve y hace solo lo que se le autoriza, módulo por módulo, con permisos por grupos.'],
      ['Dashboards, informes y celular', 'Paneles con indicadores, informes y tableros adaptados a celular y tablet.'],
    ],
    pasos: [
      ['Análisis del proceso', 'Se revisa cómo trabaja la empresa hoy: qué se pesa, qué se registra, qué se aprueba y qué documentos se emiten.'],
      ['Módulos a medida', 'Se desarrollan sobre Odoo Community los módulos que faltan, conectados con el resto del ERP.'],
      ['Servidor y respaldo', 'Se prepara el servidor o la máquina virtual con Docker, copias de seguridad programadas y acceso seguro.'],
      ['Puesta en marcha', 'Se cargan los permisos por persona y se acompaña el inicio del uso con el equipo.'],
    ],
    casos: ['erp-minerales-ayabaca', 'compras-rio-blanco-copper'],
    faq: [
      ['¿Se trabaja con Odoo Community o Enterprise?', 'Se trabaja sobre Odoo Community (la versión libre), agregando módulos propios a medida en lugar de depender de licencias por usuario.'],
      ['¿El ERP emite facturas electrónicas de SUNAT?', 'En el ERP de acopio de minerales se emiten facturas electrónicas con Greenter y guías de remisión remitente.'],
      ['¿Solo sirve para minería?', 'La experiencia está en minería (acopio, balanza, laboratorio y liquidaciones), compras e inventarios, pero Odoo se adapta a otros rubros.'],
      ['¿Quién configura el servidor?', 'También se encarga: máquina virtual, servidor, Docker, copias de seguridad programadas y acceso seguro, de modo que el sistema funcione todos los días.'],
      ['¿Cómo se cotiza un ERP a medida?', 'Depende de los módulos y procesos que se necesiten. Se cotiza tras conocer el proceso; basta con describirlo en el formulario de contacto.'],
    ],
  },
  {
    slug: 'inventario-de-activos-ti', mission: 'ti', corto: 'Inventario de activos TI',
    h1: 'Software de inventario de activos TI para empresas',
    metaTitle: 'Inventario de activos TI (Snipe-IT) en Perú | Luis Pingo',
    metaDesc: 'Inventario de activos TI con Snipe-IT en Perú: equipos, licencias, accesorios y personas, con asignaciones y alertas. Cotiza tu proyecto.',
    keywords: ['inventario de activos TI', 'software de inventario de equipos', 'Snipe-IT Perú', 'control de equipos de cómputo', 'gestión de activos informáticos'],
    intro: [
      'Sistema para llevar el control de los equipos de una empresa: computadoras, celulares, accesorios, licencias y las personas que los usan, con asignaciones, estados y alertas, listo para usar desde el primer día.',
      'Está basado en Snipe-IT, se instala en un servidor de la empresa o en un VPS y se personaliza con los colores y datos de cada organización.',
    ],
    incluye: [
      ['Equipos, licencias y accesorios', 'Un registro único de cada activo, con su código, su estado y quién lo tiene asignado.'],
      ['Asignación a personas', 'Ingresar y asignar un equipo a un trabajador con un clic, con historial de quién lo tuvo y cuándo.'],
      ['Tablero y alertas', 'Resumen de activos, licencias y accesorios, activos por estado y alertas que necesitan atención.'],
      ['Adaptado al celular', 'Menú y tablero que se ajustan al celular, con búsqueda por placa del activo.'],
      ['Imagen de la empresa', 'Tema con los colores y el logo de la organización.'],
      ['Servidor y respaldo', 'Instalación en servidor o VPS, con Docker, copias de seguridad programadas y acceso seguro.'],
    ],
    pasos: [
      ['Qué se va a controlar', 'Se definen los tipos de activos, los estados y las áreas o personas que los usan.'],
      ['Instalación y personalización', 'Se instala el sistema en el servidor y se adapta a la imagen de la empresa.'],
      ['Carga de datos', 'Se cargan los activos existentes, con su código y su responsable.'],
      ['Uso diario', 'Se entrega el acceso y se explica cómo asignar, recibir y consultar equipos.'],
    ],
    casos: ['inventario-ti-minerales-ayabaca', 'inventario-ti-rio-blanco-copper'],
    faq: [
      ['¿Qué es Snipe-IT?', 'Es un sistema de código abierto para el control de activos de TI: equipos, licencias, accesorios, consumibles y personas.'],
      ['¿Dónde se instala?', 'En un servidor de la empresa o en un VPS (por ejemplo Hostinger), configurado con Docker, copias de seguridad programadas y acceso seguro.'],
      ['¿Se puede ver desde el celular?', 'Sí. El menú y el tablero se adaptan al celular y permiten buscar un activo por su placa.'],
      ['¿Cómo se cotiza?', 'Depende de la cantidad de activos y de la personalización. Se cotiza describiendo la necesidad en el formulario de contacto.'],
    ],
  },
];
