export interface ManualSubsection {
  id: string;
  title: string;
  content: Record<string, any>;
}

export interface ManualSection {
  id: string;
  title: string;
  icon: string;
  subsections: ManualSubsection[];
}

export interface ManualContent {
  titulo: string;
  version: string;
  fecha: string;
  sections: ManualSection[];
}

export const academyManualContent: ManualContent = {
  titulo: "Guía de Producto MDC",
  version: "Enero 2026",
  fecha: "Enero 2026",
  sections: [
    // ==========================================
    // 1. GRUPO XCARET
    // ==========================================
    {
      id: "grupo-xcaret",
      title: "Grupo Xcaret",
      icon: "building",
      subsections: [
        {
          id: "mision-vision",
          title: "Misión, Visión y Valores",
          content: {
            vision: "Ser únicos en recreación turística sostenible",
            mision: "Crear y compartir Xueños",
            proposito: "Hacer más feliz al planeta, contagiando nuestro gran amor por México",
            eslogan: "Extraordinary All-Fun Inclusive Experiences",
            descripcion: "Compañía 100% mexicana, líder en recreación turística sustentable y socialmente responsable. Opera desde 1990 y atiende a más de 6 millones de turistas anualmente en el Caribe Mexicano.",
            valores: [
              "Seguridad ante todo",
              "Integridad absoluta",
              "Pasión por la innovación",
              "Alegría por servir",
              "Evolución Xostenible"
            ],
            principios_fundadores: [
              "La persona al centro",
              "El amor por México",
              "El cuidado por los detalles",
              "Hacer realidad los xueños",
              "Cuidar el planeta",
              "Prosperidad compartida"
            ]
          }
        }
      ]
    },

    // ==========================================
    // 2. HOTELES XCARET
    // ==========================================
    {
      id: "hoteles",
      title: "Hoteles Xcaret",
      icon: "hotel",
      subsections: [
        {
          id: "hotel-xcaret-mexico",
          title: "Hotel Xcaret México",
          content: {
            apertura: "Diciembre 2017",
            evolucion: "Julio 2025 integra 5 nuevas Casas, restaurantes, diversión, albercas, toboganes, juegos acuáticos y área de spa familiar",
            habitaciones: 1800,
            caracteristicas: [
              "Playas de arena blanca",
              "Ríos, caletas y playones",
              "Senderos en la selva",
              "Albercas infinity",
              "Spa & Wellness",
              "Canchas de tennis y paddle",
              "3 gimnasios",
              "Circuito de entrenamiento funcional en la naturaleza",
              "Business center",
              "Recinto ceremonial y capilla para celebraciones",
              "Tiendas",
              "20 restaurantes",
              "11 bares",
              "2 bares Wellness & Healthy",
              "2 Cafetecas",
              "Xiquillos Club de niños y adolescentes",
              "Lunateca ludoteca para niños de 0 a 4 años",
              "Xiquit Inn espacio para niños de 5 a 9 años",
              "Shuttle aeropuerto-hotel-aeropuerto con salidas programadas",
              "Room service 24 horas",
              "Wifi incluido",
              "Transportación a parques y tours de Experiencias Xcaret",
              "Ferry a Isla Mujeres y Cozumel incluido",
              "Concierge",
              "Pool Concierge y Mayordomo en Casa Fuego, Casa Tierra y Casa Agua",
              "Guest Service",
              "Centro de convenciones con salones Hun, Ka y Ox",
              "Capilla de Todos los Ángeles",
              "Hotel Pet friendly máx 10 Kg"
            ],
            casas: [
              { nombre: "Casa Agua", tipo: "Spa & Wellness - Familias", descripcion: "Suites con jacuzzi de piedra volcánica con vistas a la selva maya o al río. Acceso directo a Muluk Spa familiar y programa Wellness exclusivo." },
              { nombre: "Casa Fuego", tipo: "Adultos Premier", descripcion: "Ideal para parejas que buscan exclusividad, espacios privados y servicio de mayordomo. Cuenta con su propia recepción, gimnasio y restaurante de comida italo-mexicana." },
              { nombre: "Casa Tierra", tipo: "Premier para familias", descripcion: "Experiencia innovadora de descanso y diversión con actividades únicas y caletas semiprivadas, con las mejores vistas al mar Caribe." },
              { nombre: "Casa Espiral", tipo: "Orientada a Grupos", descripcion: "Ideal para hospedar grupos que asistan a un evento o celebren una boda. Playones con vistas a la pirámide Xpiral y albercas infinity en forma de diamante." },
              { nombre: "Casa Viento", tipo: "Familias", descripcion: "Ambiente con abundante esencia de la naturaleza y diversión. Próxima al club familiar, al club de niños, al embarcadero de las trajineras y al restaurante Chibalí." },
              { nombre: "Casa Luna", tipo: "Familias", descripcion: "Ideal para familias con niños pequeños. Espacios divertidos y didácticos como Lunateca, Xiquit Inn y una alberca infantil. Rooftop con cocina y bar." },
              { nombre: "Casa Cielo", tipo: "Familias", descripcion: "Ideal para grupos y familias multigeneracionales. Arquitectura eco-integradora con amplia oferta de restaurantes (Costero, Chi, Azul Nogada, Monarca y La Silla), bares (Bar Flamingo, Xupes y Pava Jarla), cafeteca y centros de negocios." },
              { nombre: "Casa Vida", tipo: "Familias", descripcion: "Espacio familiar con entretenimiento en el restaurante Xinema (snacks y cine), La Xentral (alimentos y cafeteca), emocionantes toboganes. Punto de partida hacia los parques." },
              { nombre: "Casa Sol", tipo: "Familias", descripcion: "Lugar perfecto para familias con adolescentes. Tres albercas, rooftop para jóvenes y espacios de entretenimiento como Dixtrito 1317 y La Paxanguería." },
              { nombre: "Casa Eclipse", tipo: "Adultos", descripcion: "Refugio para adultos, rodeado de agua. Combina elegancia y serenidad, acompañada por el restaurante de autor Arriba Baja y su espectacular cascada." }
            ]
          }
        },
        {
          id: "hotel-xcaret-arte",
          title: "Hotel Xcaret Arte",
          content: {
            apertura: "1 de julio 2021",
            descripcion: "Segundo hotel de Grupo Xcaret en la Riviera Maya. Majestuosa obra arquitectónica ubicada en una zona privilegiada frente al Mar Caribe, junto a Hotel Xcaret México.",
            suites: 901,
            tipo_huespedes: "Adultos jóvenes adultos de 16 años en adelante",
            caracteristicas: [
              "Arquitectura eco-integradora que fusiona diseño y naturaleza",
              "Inspirado en artistas de la cultura de México",
              "Hotel Pet friendly máx 10 Kg"
            ],
            concepto_all_fun_inclusive: [
              "Acceso ilimitado a todos los parques y tours de Grupo Xcaret",
              "Ferry a Isla Mujeres y Cozumel incluido",
              "Transportación aeropuerto-hotel-aeropuerto y hotel-parques-hotel"
            ],
            nota_precios: "Los Precios para Jóvenes Adultos de 16 y 17 años serán los mismos de los Adultos mayores de 18 años",
            casas: [
              {
                nombre: "Casa del Patrón",
                tipo: "Lobby",
                espacios: [
                  "Escenario de numerosos artistas regionales, nacionales y extranjeros",
                  "Centro de Convenciones y salones",
                  "Colectivo Gastronómico: Cantina VI.AI.PY.",
                  "Restaurante Mercado de San Juan",
                  "Restaurante Tah-Xido",
                  "Restaurante Chino Poblano",
                  "Cafeteca y Boutique"
                ]
              },
              {
                nombre: "Casa de los Artistas",
                espacios: [
                  "Taller de Pintura",
                  "Restaurante Kibi Kibi",
                  "Rooftop bar Casa de los Artistas",
                  "Biblioteca",
                  "Gimnasio",
                  "Boutique"
                ]
              },
              {
                nombre: "Casa de la Música",
                espacios: [
                  "Taller de Baile",
                  "Restaurante Encanta",
                  "Rooftop Bar Casa de la Música",
                  "Wet Bar Casa de la Música",
                  "Foro",
                  "Boutique"
                ]
              },
              {
                nombre: "Casa de la Paz",
                espacios: [
                  "Taller de Cocina Vegana",
                  "Rooftop Bar Casa de la Paz",
                  "Apapachoa",
                  "Speakeasy El Deseo",
                  "Muluk Spa",
                  "Gimnasio y Aero Yoga",
                  "Boutique"
                ]
              },
              {
                nombre: "Casa de la Pirámide",
                espacios: [
                  "Taller de Alfarería",
                  "Restaurante Xaak",
                  "Rooftop Bar Casa de la Pirámide",
                  "Wet Bar Casa de la Pirámide",
                  "Boutique"
                ]
              },
              {
                nombre: "Casa del Diseño",
                espacios: [
                  "Taller de Tejido",
                  "Restaurante Cayuco",
                  "Wet Bar Cayuco",
                  "Rooftop bar Casa de Diseño",
                  "Recepción",
                  "Boutique"
                ]
              }
            ]
          }
        },
        {
          id: "casa-de-la-playa",
          title: "La Casa de la Playa",
          content: {
            concepto: "Lo mejor de una casa con lo mejor de un hotel",
            apertura: "13 de diciembre 2021",
            disenador: "Arq. David Quintana Morones",
            tipo_huespedes: "Hotel para adultos y adolescentes a partir de 16 años",
            suites: 63,
            descripcion_suites: "Suites con personalidad propia y detalles elaborados a mano por artesanos mexicanos",
            edificios: ["Natural", "Fiesta", "Wellness", "Corazón (edificio principal)"],
            caracteristicas: [
              "Curaduría de experiencias diseñadas de la mano de mayordomos",
              "All-Fun Inclusive Premium",
              "Transportación privada aeropuerto-hotel-aeropuerto",
              "2 Piscinas infinity, una con Canal de nado de 40 metros que sobresale al mar",
              "Hotel Pet friendly máx 10 Kg",
              "Conexión para coches eléctricos en estacionamiento",
              "Bicicletas disponibles para clientes",
              "Cine en el rooftop bar las noches de determinados días",
              "Servicio de mayordomo 24/7",
              "Servicio de check in on the go",
              "Servicio de planchado de 3 prendas al día",
              "Menú de esencias",
              "Gimnasio",
              "Cancha de Paddle",
              "Menú de almohadas",
              "Muluk Spa",
              "Acceso al ritual de hidroterapia de Muluk Spa (Previa Reservación)",
              "Roof Top con bocinas dentro del agua"
            ],
            restaurantes: [
              { nombre: "Tuch de Luna", chef: "Martha Ortiz", concepto: "Pasión por el sabor mexicano" },
              { nombre: "Xal", chef: "Andoni Luis Aduriz", concepto: "Herencia gastronómica de México, Filipinas y País Vasco" },
              { nombre: "Restaurante DUAL", chefs: "Rodrigo, Daniel y Patricio Rivera-Río", concepto: "Centli (cocina del Sur de México) y Lumbre (cocina del Norte de México)" }
            ],
            bares: [
              "Bodega Mezcalería y Tequilería",
              "Cava Vinos y puros",
              "Sky Bar alta coctelería",
              "Lobby Bar alta coctelería",
              "Wet Bar Alta coctelería"
            ],
            experiencias_exclusivas_parques: [
              "Acceso ilimitado a parques naturales de Grupo Xcaret con actividades exclusivas y personalizadas",
              "Transportación Exclusiva en camionetas Mercedes Benz",
              "Multiacceso a Restaurantes en Parques",
              "Fast Pass en: Xplor, Xplor Fuego y Xenses (Vuelo de Pájaro)",
              "Xel Há ceremonia de purificación y armonía y/o Ceremonia de la Luz",
              "Cena en Xenote Río Azul",
              "Cena en Tlaxco",
              "Recorrido conociendo especies en peligro de extinción",
              "Desfile de Flamingos en Parque Xcaret",
              "Tour de backstage Tlaxco",
              "Taller interactivo de juego de pelota Pok ta'Pok",
              "Puente al Paraíso Xcaret",
              "Liberación de Medusas",
              "Ferry a Isla Mujeres y Cozumel incluido"
            ]
          }
        }
      ]
    },

    // ==========================================
    // 3. PARQUES TEMÁTICOS
    // ==========================================
    {
      id: "parques",
      title: "Parques Temáticos",
      icon: "trees",
      subsections: [
        {
          id: "xcaret",
          title: "Xcaret",
          content: {
            nombre: "Xcaret",
            descripcion: "Majestuoso Paraíso de México",
            tipo: "Parque temático y ecoturístico para toda la familia. Paisajes naturales, ríos subterráneos, gastronomía, tradiciones y cultura.",
            ubicacion: "Riviera Maya",
            opera_desde: "1990"
          }
        },
        {
          id: "xel-ha",
          title: "Xel-Há",
          content: {
            nombre: "Xel-Há",
            descripcion: "Donde nace el agua",
            tipo: "Snorkel libre e ilimitado en escenarios naturales de impactante belleza. Cenotes, caletas, senderos.",
            ubicacion: "Tulum",
            opera_desde: "1994"
          }
        },
        {
          id: "xplor",
          title: "Xplor",
          content: {
            nombre: "Xplor",
            descripcion: "Mundo de aventura en la selva maya",
            tipo: "Tirolesas más altas y sorprendentes. Recorridos por debajo de la tierra, sobre la superficie y desde las alturas. Nuevo TOBOGANXOTE: El único tobogán 5 en 1 en México con 41 metros de altura.",
            ubicacion: "Riviera Maya",
            opera_desde: "2009"
          }
        },
        {
          id: "xplor-fuego",
          title: "Xplor Fuego",
          content: {
            nombre: "Xplor Fuego",
            descripcion: "Único Parque nocturno de la Riviera Maya",
            tipo: "Adrenalina entre antorchas, tirolesas en la oscuridad, ríos subterráneos de lava y misteriosos caminos selváticos. Nuevo TOBOGANXOTE: El único tobogán 5 en 1 en México con 41 metros de altura.",
            ubicacion: "Riviera Maya",
            opera_desde: "2013"
          }
        },
        {
          id: "xoximilco",
          title: "Xoximilco",
          content: {
            nombre: "Xoximilco",
            descripcion: "La mejor y más tradicional fiesta mexicana",
            tipo: "Recorrido a través de coloridos paisajes a bordo de tradicionales trajineras. Diversidad musical y gastronómica.",
            ubicacion: "Cancún",
            opera_desde: "2013"
          }
        },
        {
          id: "xenses",
          title: "Xenses",
          content: {
            nombre: "Xenses",
            descripcion: "Reconectarse con los sentidos",
            tipo: "Actividades que desafían la mente, escenarios fantásticos e ilusiones ópticas que agudizan la percepción.",
            ubicacion: "Riviera Maya",
            opera_desde: "2016"
          }
        },
        {
          id: "xenotes",
          title: "Xenotes",
          content: {
            nombre: "Xenotes",
            descripcion: "Oasis Maya",
            tipo: "Tour exclusivo a cuatro diferentes tipos de cenotes en el corazón de la selva maya. Rappel, nado, tirolesas y kayak.",
            ubicacion: "Puerto Morelos",
            opera_desde: "2013"
          }
        }
      ]
    },

    // ==========================================
    // 4. TOURS Y EXPERIENCIAS
    // ==========================================
    {
      id: "tours",
      title: "Tours y Experiencias",
      icon: "compass",
      subsections: [
        {
          id: "xichen",
          title: "Xichén",
          content: {
            nombre: "Xichén",
            descripcion: "La magia del pasado, encanto del presente",
            destino: "Chichén Itzá y Valladolid con guías expertos",
            ubicacion: "Yucatán y Valladolid",
            opera_desde: "2010"
          }
        },
        {
          id: "tulum",
          title: "Tulum por Xcaret",
          content: {
            nombre: "Tulum por Xcaret",
            descripcion: "Tour a Tulum y Xel-Há",
            destino: "Zona arqueológica de Tulum y parque Xel-Há",
            opera_desde: "2013"
          }
        },
        {
          id: "coba",
          title: "Cobá por Xcaret",
          content: {
            nombre: "Cobá por Xcaret",
            descripcion: "Tour a Cobá y Xel-Há",
            destino: "Pirámide más alta de la Riviera Maya (Nohoch Muul, 42 metros de altura)",
            opera_desde: "2010"
          }
        },
        {
          id: "xavage",
          title: "Xavage",
          content: {
            nombre: "Xavage",
            descripcion: "Aventura en cuatrimoto diseñada para redescubrir la majestuosidad de la Selva Maya",
            opera_desde: "Enero 2025"
          }
        },
        {
          id: "xcaret-xailing",
          title: "Xcaret Xailing",
          content: {
            descripcion: "Ferry a Isla Mujeres y Cozumel incluido al estar hospedado en los Hoteles de Grupo Xcaret. Modernas embarcaciones.",
            experiencias: [
              "Tours de día con recorrido del arrecife El Meco (esculturas subacuáticas y peces de colores)",
              "Snorkel, ambiente caribeño, bebidas a bordo",
              "Tiempo libre para explorar el centro de Isla Mujeres",
              "Opción Prime: club de playa con buffet y bebidas nacionales ilimitadas",
              "Tour Catamarán Xunset: ver el atardecer a bordo",
              "Acceso sin costo a la Torre Escénica de Cancún"
            ]
          }
        },
        {
          id: "xcaret-yacht-club",
          title: "Xcaret Yacht Club",
          content: {
            descripcion: "Experiencia privada y exclusiva para vivir un día de lujo y confort navegando por las aguas azul turquesa de la Riviera Maya.",
            ubicacion: "Zarpa desde la Marina Destino Xcaret, ubicada en La Casa de la Playa"
          }
        }
      ]
    },

    // ==========================================
    // 5. MÉXICO DESTINATION CLUB
    // ==========================================
    {
      id: "mdc",
      title: "México Destination Club",
      icon: "award",
      subsections: [
        {
          id: "que-es-mdc",
          title: "¿Qué es MDC?",
          content: {
            descripcion: "Programa de lealtad de Grupo Xcaret. Ofrece a los Socios distinguidos una Membresía a su exclusivo club vacacional.",
            aclaracion_importante: "NO ES UN TIEMPO COMPARTIDO - No tiene cuotas de mantenimiento.",
            origen: "Surge de la idea de convertir al visitante de los Hoteles de Grupo Xcaret en un cliente leal y repetitivo.",
            total_membresias: 10
          }
        },
        {
          id: "circulo-beneficios",
          title: "Círculo de Beneficios",
          content: {
            descripcion: "MDC ofrece un círculo completo de beneficios que incluye:",
            beneficios: [
              "Hospedaje en los Hoteles de Grupo Xcaret",
              "Acceso a parques y tours",
              "Programas de intercambio (RCI, The Registry Collection)",
              "Certificados Premium y de crucero",
              "Lifestyle Xperiences 365",
              "Descuentos con proveedores externos",
              "Club Cash y beneficios especiales"
            ]
          }
        },
        {
          id: "tipos-brazaletes",
          title: "Tipos de Brazaletes",
          content: {
            descripcion: "Los brazaletes identifican el nivel de membresía del socio:",
            brazaletes: [
              { tipo: "Dorado", membresias: ["Coral", "Coral Plus", "Turquesa", "Perla", "Plata", "Oro"] },
              { tipo: "Negro", membresias: ["Platino", "Diamante"] },
              { tipo: "Azul Cobalto", membresias: ["Diamante Azul"] },
              { tipo: "Verde con Negro", membresias: ["Black"] }
            ]
          }
        }
      ]
    },

    // ==========================================
    // 6. MEMBRESÍAS
    // ==========================================
    {
      id: "membresias",
      title: "Membresías",
      icon: "gem",
      subsections: [
        {
          id: "coral",
          title: "Membresía Coral",
          content: {
            nombre: "Membresía Coral",
            precios_lista_usd: [6800],
            rangos_precio: [
              { nombre: "Coral", precio_usd: 6800 }
            ],
            costo_contrato_venta_nueva_usd: 349,
            costo_contrato_venta_nueva_sobreprecio_usd: 549,
            vigencia_anos: 3,
            brazalete: "Dorado",
            categoria: "Classic",
            habitaciones_tarifa_descuento: {
              hotel_xcaret_mexico: ["GV – Suite Garden"],
              hotel_xcaret_arte: [],
              la_casa_de_la_playa: [],
              nota: "Coral y Coral Plus NO tienen acceso a Hotel Xcaret Arte con tarifa de descuento"
            },
            habitaciones_certificados_premium: {
              hotel_xcaret_mexico: ["GV – Suite Garden"],
              hotel_xcaret_arte: [],
              nota: "Para uso de Certificados Premium, Noches Reward y Move In"
            },
            rci: {
              semanas_intercambio: 10,
              tpus_por_deposito: 9,
              maximo_tpus_deposito_adicional: 15,
              semanas_bono_rci: 2
            },
            certificados_premium_maximo: "4 noches",
            vigencia_certificados_pagado_100: 2,
            lifestyle_xperiences_365: {
              cruise_rewards_activacion_usd: 500,
              cruise_rewards_aniversario_usd: 500
            }
          }
        },
        {
          id: "coral-plus",
          title: "Membresía Coral Plus",
          content: {
            nombre: "Membresía Coral Plus",
            precios_lista_usd: [7900],
            rangos_precio: [
              { nombre: "Coral Plus", precio_usd: 7900 }
            ],
            costo_contrato_venta_nueva_usd: 349,
            costo_contrato_venta_nueva_sobreprecio_usd: 549,
            vigencia_anos: 5,
            brazalete: "Dorado",
            categoria: "Classic",
            habitaciones_tarifa_descuento: {
              hotel_xcaret_mexico: ["GV – Suite Garden"],
              hotel_xcaret_arte: [],
              la_casa_de_la_playa: [],
              nota: "Coral y Coral Plus NO tienen acceso a Hotel Xcaret Arte con tarifa de descuento"
            },
            habitaciones_certificados_premium: {
              hotel_xcaret_mexico: ["GV – Suite Garden"],
              hotel_xcaret_arte: [],
              nota: "Para uso de Certificados Premium, Noches Reward y Move In"
            },
            rci: {
              semanas_intercambio: 10,
              tpus_por_deposito: 9,
              maximo_tpus_deposito_adicional: 15,
              semanas_bono_rci: 2
            },
            certificados_premium_maximo: "5 noches",
            vigencia_certificados_pagado_100: 2,
            lifestyle_xperiences_365: {
              cruise_rewards_activacion_usd: 1000,
              cruise_rewards_aniversario_usd: 1000
            }
          }
        },
        {
          id: "turquesa",
          title: "Membresía Turquesa",
          content: {
            nombre: "Membresía Turquesa",
            precios_lista_usd: [8900, 10900],
            rangos_precio: [
              { nombre: "Turquesa 1", precio_usd: 8900 },
              { nombre: "Turquesa 2", precio_usd: 10900 }
            ],
            costo_contrato_venta_nueva_usd: 449,
            costo_contrato_venta_nueva_sobreprecio_usd: 649,
            costo_contrato_upgrade_usd: 949,
            vigencia_anos: 10,
            brazalete: "Dorado",
            categoria: "Luxury",
            habitaciones_tarifa_descuento: {
              hotel_xcaret_mexico: ["GV – Suite Garden", "RV – Suite River"],
              hotel_xcaret_arte: ["GV – Suite Garden", "RV – Suite River"],
              la_casa_de_la_playa: []
            },
            habitaciones_certificados_premium: {
              hotel_xcaret_mexico: ["RV – Suite River", "G5 – Suite Garden Spa"],
              hotel_xcaret_arte: ["GV – Suite Garden", "RV – Suite River"],
              nota: "Para uso de Certificados Premium, Noches Reward y Move In"
            },
            rci: {
              semanas_intercambio: 15,
              tpus_por_deposito: 10,
              maximo_tpus_deposito_adicional: 20,
              semanas_bono_rci: 2
            },
            certificados_premium_maximo: "6 noches (hasta 1 semana para precio de 10900 USD)",
            vigencia_certificados_pagado_100: 2,
            lifestyle_xperiences_365: {
              cruise_rewards_activacion_usd: 1500,
              cruise_rewards_aniversario_usd: 1500
            },
            temporadas_uso: "NO Semanas Festivas"
          }
        },
        {
          id: "perla",
          title: "Membresía Perla",
          content: {
            nombre: "Membresía Perla",
            precios_lista_usd: [11600, 13100, 14200, 16800],
            rangos_precio: [
              { nombre: "Perla 1", precio_usd: 11600 },
              { nombre: "Perla 2", precio_usd: 13100 },
              { nombre: "Perla 3", precio_usd: 14200 },
              { nombre: "Perla 4", precio_usd: 16800 }
            ],
            costo_contrato_venta_nueva_usd: 949,
            costo_contrato_venta_nueva_sobreprecio_usd: 1149,
            costo_contrato_upgrade_usd: 949,
            vigencia_anos: 10,
            brazalete: "Dorado",
            categoria: "Luxury",
            habitaciones_tarifa_descuento: {
              hotel_xcaret_mexico: ["GV – Suite Garden", "RV – Suite River"],
              hotel_xcaret_arte: ["GV – Suite Garden", "RV – Suite River"],
              la_casa_de_la_playa: []
            },
            habitaciones_certificados_premium: {
              hotel_xcaret_mexico: ["RV – Suite River", "G5 – Suite Garden Spa"],
              hotel_xcaret_arte: ["GV – Suite Garden", "RV – Suite River"],
              nota: "Para uso de Certificados Premium, Noches Reward y Move In"
            },
            rci: {
              semanas_intercambio: 20,
              tpus_por_deposito: 11,
              maximo_tpus_deposito_adicional: 25,
              semanas_bono_rci: 4
            },
            certificados_premium_maximo: "1 semana",
            lifestyle_xperiences_365: {
              cruise_rewards_activacion_usd: 2000,
              cruise_rewards_aniversario_usd: 2000
            },
            temporadas_uso: "NO Semanas Festivas"
          }
        },
        {
          id: "plata",
          title: "Membresía Plata",
          content: {
            nombre: "Membresía Plata",
            precios_lista_usd: [19400, 21500, 23600, 27900, 31900],
            rangos_precio: [
              { nombre: "Plata 1", precio_usd: 19400 },
              { nombre: "Plata 2", precio_usd: 21500 },
              { nombre: "Plata 3", precio_usd: 23600 },
              { nombre: "Plata 4", precio_usd: 27900 },
              { nombre: "Plata 5", precio_usd: 31900 }
            ],
            costo_contrato_venta_nueva_usd: 1239,
            costo_contrato_venta_nueva_sobreprecio_usd: 1539,
            costo_contrato_upgrade_usd: 949,
            vigencia_anos: 20,
            brazalete: "Dorado",
            categoria: "Superior",
            habitaciones_tarifa_descuento: {
              hotel_xcaret_mexico: [
                "GV – Suite Garden", "RV – Suite River", "GS – Suite Garden Spa",
                "RS – Suite River Spa", "OV – Suite Ocean View", "WG – Swim Up Garden",
                "FF – Suite Ocean Front Family"
              ],
              hotel_xcaret_arte: [
                "GV – Suite Garden", "RV – Suite River", "GS – Suite Garden Spa",
                "RS – Suite River Spa", "WG – Swim Up Garden", "OV – Suite Ocean View",
                "R2 – Suite River Adultos", "FF – Suite Ocean Front"
              ],
              la_casa_de_la_playa: []
            },
            rci: {
              semanas_intercambio: 40,
              tpus_por_deposito: 12,
              maximo_tpus_deposito_adicional: 30,
              semanas_bono_rci: 4
            },
            certificados_premium_maximo: "1-2 semanas según precio",
            lifestyle_xperiences_365: {
              cruise_rewards_activacion_usd: 2500,
              cruise_rewards_aniversario_usd: 2500
            },
            programas_adicionales: [
              "RCI Weeks (2 años incluidos)",
              "RCI Platinum (2 años incluidos)"
            ],
            temporadas_uso: "Todo el año"
          }
        },
        {
          id: "oro",
          title: "Membresía Oro",
          content: {
            nombre: "Membresía Oro",
            precios_lista_usd: [36600, 38800, 42900, 45500, 48600],
            rangos_precio: [
              { nombre: "Oro 1", precio_usd: 36600 },
              { nombre: "Oro 2", precio_usd: 38800 },
              { nombre: "Oro 3", precio_usd: 42900 },
              { nombre: "Oro 4", precio_usd: 45500 },
              { nombre: "Oro 5", precio_usd: 48600 }
            ],
            costo_contrato_venta_nueva_usd: 1239,
            costo_contrato_venta_nueva_sobreprecio_usd: 1739,
            costo_contrato_upgrade_usd: 949,
            vigencia_anos: 30,
            brazalete: "Dorado",
            categoria: "Elite",
            habitaciones_tarifa_descuento: {
              hotel_xcaret_mexico: [
                "GV – Suite Garden", "RV – Suite River", "GS – Suite Garden Spa",
                "RS – Suite River Spa", "OV – Suite Ocean View", "WG – Swim Up Garden",
                "FF – Suite Ocean Front Family", "R2J – Suite River Adultos",
                "WF – Swim Up Ocean Front Adultos"
              ],
              hotel_xcaret_arte: [
                "GV – Suite Garden", "RV – Suite River", "GS – Suite Garden Spa",
                "RS – Suite River Spa", "WG – Swim Up Garden", "RVJ – Suite River Jump",
                "OV – Suite Ocean View", "R2 – Suite River Adultos", "FF – Suite Ocean Front",
                "FA – Suite Ocean Front Adultos", "WD – Swim Up Ocean Front",
                "WF – Swim Up Ocean Front Adultos"
              ],
              la_casa_de_la_playa: []
            },
            rci: {
              semanas_intercambio: 60,
              tpus_por_deposito: 13,
              maximo_tpus_deposito_adicional: 40,
              semanas_bono_rci: 4
            },
            certificados_premium_maximo: "3-4 semanas según precio",
            lifestyle_xperiences_365: {
              cruise_rewards_activacion_usd: 3000,
              cruise_rewards_aniversario_usd: 3000
            },
            programas_adicionales: [
              "RCI Weeks (2 años incluidos)",
              "RCI Platinum (2 años incluidos)",
              "Prime Vacations MDC (toda la vigencia)"
            ],
            temporadas_uso: "Todo el año"
          }
        },
        {
          id: "platino",
          title: "Membresía Platino",
          content: {
            nombre: "Membresía Platino",
            precios_lista_usd: [52900, 55900, 58600, 61900, 64900, 67900],
            rangos_precio: [
              { nombre: "Platino 1", precio_usd: 52900 },
              { nombre: "Platino 2", precio_usd: 55900 },
              { nombre: "Platino 3", precio_usd: 58600 },
              { nombre: "Platino 4", precio_usd: 61900 },
              { nombre: "Platino 5", precio_usd: 64900 },
              { nombre: "Platino 6", precio_usd: 67900 }
            ],
            costo_contrato_venta_nueva_usd: 1875,
            costo_contrato_venta_nueva_sobreprecio_usd: 2675,
            costo_contrato_upgrade_usd: 1479,
            vigencia_anos: 30,
            brazalete: "Negro",
            categoria: "Premium",
            habitaciones_tarifa_descuento: {
              hotel_xcaret_mexico: [
                "GV – Suite Garden", "RV – Suite River", "GS – Suite Garden Spa",
                "RS – Suite River Spa", "OV – Suite Ocean View", "WG – Swim Up Garden",
                "RJ – Suite River Jump", "R2J – Suite River Adultos", "R2 – Suite River Adultos",
                "FF – Suite Ocean Front Family", "FA – Suite Ocean Front Adultos",
                "WF – Swim Up Ocean Front Adultos", "JS – Junior Suite", "J5 – Junior Suite Spa",
                "J2 – Junior Suite Adultos", "MS – Master Suite", "FG – Family Master Suite",
                "PR – Suite Presidencial", "PA – Suite Presidencial River Adultos",
                "PS – Suite Presidencial River Spa", "PO – Suite Presidencial Ocean View",
                "PF – Suite Presidencial Ocean Front Adultos"
              ],
              hotel_xcaret_arte: [
                "GV – Suite Garden", "RV – Suite River", "GS – Suite Garden Spa",
                "RS – Suite River Spa", "WG – Swim Up Garden", "RVJ – Suite River Jump",
                "OV – Suite Ocean View", "R2 – Suite River Adultos",
                "R2J – Suite River Jump Adultos", "FF – Suite Ocean Front",
                "FA – Suite Ocean Front Adultos", "WD – Swim Up Ocean Front",
                "WF – Swim Up Ocean Front Adultos", "JS – Junior Suite Ocean View",
                "J5 – Junior Suite River Spa", "J2 – Junior Suite Ocean Front Adultos",
                "FG – Master River", "M1 – Master Suite Ocean View",
                "M2 – Master Suite Ocean Front", "PR – Suite Presidencial River",
                "PO – Suite Presidencial Ocean View",
                "PF – Suite Presidencial Ocean Front Adultos"
              ],
              la_casa_de_la_playa: []
            },
            rci: {
              semanas_intercambio: 80,
              tpus_por_deposito: 14,
              maximo_tpus_deposito_adicional: 50
            },
            certificados_premium_maximo: "4-5 semanas según precio",
            lifestyle_xperiences_365: {
              cruise_rewards_activacion_usd: 4000,
              cruise_rewards_aniversario_usd: 4000
            },
            programas_adicionales: [
              "RCI Weeks (2 años incluidos)",
              "RCI Platinum (2 años incluidos)",
              "MDC Signature Selections (2 años incluidos)",
              "Prime Vacations MDC (toda la vigencia)",
              "Xcaret Yacht Club (50% descuento)"
            ],
            beneficios_especiales: [
              "100% descuento en 2 nados con delfines (por estadía)",
              "Transportación privada aeropuerto-hotel-aeropuerto",
              "Asignación de mayordomo",
              "100% descuento en fotografía digital",
              "50% descuento en actividades opcionales"
            ],
            temporadas_uso: "Todo el año"
          }
        },
        {
          id: "diamante",
          title: "Membresía Diamante",
          content: {
            nombre: "Membresía Diamante",
            precios_lista_usd: [69600, 71900, 75900, 77900, 81900, 83900, 87900],
            rangos_precio: [
              { nombre: "Diamante 1", precio_usd: 69600 },
              { nombre: "Diamante 2", precio_usd: 71900 },
              { nombre: "Diamante 3", precio_usd: 75900 },
              { nombre: "Diamante 4", precio_usd: 77900 },
              { nombre: "Diamante 5", precio_usd: 81900 },
              { nombre: "Diamante 6", precio_usd: 83900 },
              { nombre: "Diamante 7", precio_usd: 87900 }
            ],
            costo_contrato_venta_nueva_usd: 1875,
            costo_contrato_venta_nueva_sobreprecio_usd: 2875,
            costo_contrato_upgrade_usd: 1479,
            vigencia_anos: 30,
            brazalete: "Negro",
            categoria: "Premium",
            habitaciones_tarifa_descuento: {
              hotel_xcaret_mexico: "Todas las habitaciones disponibles",
              hotel_xcaret_arte: "Todas las habitaciones disponibles",
              la_casa_de_la_playa: []
            },
            rci: {
              semanas_intercambio: 100,
              tpus_por_deposito: 15,
              maximo_tpus_deposito_adicional: 60
            },
            certificados_premium_maximo: "5-7 semanas según precio",
            lifestyle_xperiences_365: {
              cruise_rewards_activacion_usd: 5000,
              cruise_rewards_aniversario_usd: 5000
            },
            programas_adicionales: [
              "RCI Weeks (2 años incluidos)",
              "RCI Platinum (2 años incluidos)",
              "MDC Signature Selections (2 años incluidos)",
              "Prime Vacations MDC (toda la vigencia)",
              "Xcaret Yacht Club (50% descuento)"
            ],
            beneficios_especiales: [
              "100% descuento en 2 nados con delfines (por estadía)",
              "Transportación privada aeropuerto-hotel-aeropuerto",
              "Asignación de mayordomo",
              "100% descuento en fotografía digital",
              "50% descuento en actividades opcionales"
            ],
            temporadas_uso: "Todo el año"
          }
        },
        {
          id: "diamante-azul",
          title: "Membresía Diamante Azul",
          content: {
            nombre: "Membresía Diamante Azul",
            precios_lista_usd: [176800, 182600, 188400, 194100, 199900],
            rangos_precio: [
              { nombre: "Diamante Azul 1", precio_usd: 176800 },
              { nombre: "Diamante Azul 2", precio_usd: 182600 },
              { nombre: "Diamante Azul 3", precio_usd: 188400 },
              { nombre: "Diamante Azul 4", precio_usd: 194100 },
              { nombre: "Diamante Azul 5", precio_usd: 199900 }
            ],
            costo_contrato_venta_nueva_usd: 1979,
            costo_contrato_venta_nueva_sobreprecio_usd: 2979,
            costo_contrato_upgrade_usd: 1549,
            vigencia_anos: 30,
            brazalete: "Azul Cobalto",
            categoria: "Premium",
            habitaciones_tarifa_descuento: {
              hotel_xcaret_mexico: "Todas las habitaciones disponibles",
              hotel_xcaret_arte: "Todas las habitaciones disponibles",
              la_casa_de_la_playa: [
                "Suite Wellness", "Suite Ocean View", "Suite Ocean View Wellness",
                "Suite Ocean Front", "Suite Ocean Front Wellness", "Suite Beach Front",
                "Master Suite Ocean Front", "Master Suite Ocean Front Wellness",
                "Suite Presidencial"
              ]
            },
            rci: {
              usa_the_registry_collection: true,
              nota: "No usa sistema RCI tradicional"
            },
            certificados_premium_maximo: "9-12 semanas según precio",
            lifestyle_xperiences_365: {
              cruise_rewards_activacion_usd: 6000,
              cruise_rewards_aniversario_usd: 6000
            },
            programas_adicionales: [
              "The Registry Collection (5 años incluidos)",
              "Prime Vacations MDC (toda la vigencia)",
              "Xcaret Yacht Club (50% descuento + 30 paseos en yate gratis)"
            ],
            beneficios_especiales: [
              "Noche Premium en La Casa de la Playa",
              "100% descuento en 2 nados con delfines (por estadía)",
              "Transportación privada aeropuerto-hotel-aeropuerto",
              "Asignación de mayordomo",
              "100% descuento en fotografía digital",
              "50% descuento en actividades opcionales",
              "100% descuento en consumos de restaurantes no incluidos en AFI",
              "25% descuento en botellas de vino",
              "1 cena privada por estancia servida en la alberca de su habitación (CDLP)",
              "Acceso al ritual de hidroterapia del SPA",
              "Botella de Mezcal (hospedándose en CDLP)",
              "Bata personalizada en habitación (hospedándose en CDLP)",
              "Transportación exclusiva dentro del Resort Xcaret"
            ],
            temporadas_uso: "Todo el año"
          }
        },
        {
          id: "black",
          title: "Membresía Black",
          content: {
            nombre: "Membresía Black",
            precios_lista_usd: [472500, 503900, 535400],
            rangos_precio: [
              { nombre: "Black 1", precio_usd: 472500 },
              { nombre: "Black 2", precio_usd: 503900 },
              { nombre: "Black 3", precio_usd: 535400 }
            ],
            costo_contrato_venta_nueva_usd: 1979,
            costo_contrato_venta_nueva_sobreprecio_usd: 2979,
            costo_contrato_upgrade_usd: 1649,
            vigencia_anos: 30,
            brazalete: "Verde con Negro",
            numero_maximo_beneficiarios: 12,
            categoria: "Premium",
            habitaciones_tarifa_descuento: {
              hotel_xcaret_mexico: "Todas las habitaciones disponibles",
              hotel_xcaret_arte: "Todas las habitaciones disponibles",
              la_casa_de_la_playa: [
                "Suite Wellness", "Suite Ocean View", "Suite Ocean View Wellness",
                "Suite Ocean Front", "Suite Ocean Front Wellness", "Suite Beach Front",
                "Master Suite Ocean Front", "Master Suite Ocean Front Wellness",
                "Suite Presidencial"
              ]
            },
            rci: {
              usa_the_registry_collection: true,
              nota: "No usa sistema RCI tradicional"
            },
            certificados_premium_maximo: "27-36 semanas según precio",
            lifestyle_xperiences_365: {
              cruise_rewards_activacion_usd: 10000,
              cruise_rewards_aniversario_usd: 10000,
              reward_credits_bono_activacion: 20000,
              descuento_cruceros_porcentaje: 30,
              shopping_boss: "Devolución de dinero en compras diarias - solo USD",
              national_car_rental: "Nivel Emerald Club Executive",
              priority_pass: "Acceso a 1500+ Salas VIP de aeropuerto"
            },
            programas_adicionales: [
              "The Registry Collection (10 años incluidos)",
              "Prime Vacations MDC (toda la vigencia)",
              "Xcaret Yacht Club (50% descuento + 30 paseos en yate gratis)"
            ],
            beneficios_especiales: [
              "30% descuento sobre la mejor tarifa pública disponible (en lugar de 25%)",
              "Noche Premium en La Casa de la Playa",
              "100% descuento en 2 nados con delfines (por estadía)",
              "Transportación privada aeropuerto-hotel-aeropuerto",
              "Asignación de mayordomo",
              "100% descuento en fotografía digital",
              "50% descuento en actividades opcionales",
              "100% descuento en consumos de restaurantes no incluidos en AFI",
              "25% descuento en botellas de vino",
              "1 cena privada por estancia servida en la alberca de su habitación (CDLP)",
              "Acceso al ritual de hidroterapia del SPA",
              "Botella de Mezcal (hospedándose en CDLP)",
              "Bata personalizada en habitación (hospedándose en CDLP)",
              "Transportación exclusiva dentro del Resort Xcaret",
              "Mascotas sin costo adicional en reservaciones",
              "Rondas de Golf ILIMITADAS con transportación terrestre (Campo El Camaleón)",
              "Garantía de reservación (hasta 5 habitaciones tipo Suite Garden)",
              "Acceso asegurado a los centros de consumo que requieren reservación",
              "Late Check Out garantizado hasta las 18:00 horas sin cargo",
              "Check in en habitación previamente asignada"
            ],
            temporadas_uso: "Todo el año"
          }
        }
      ]
    },

    // ==========================================
    // 7. PROGRAMAS DE INTERCAMBIO
    // ==========================================
    {
      id: "intercambio",
      title: "Programas de Intercambio",
      icon: "repeat",
      subsections: [
        {
          id: "rci-weeks",
          title: "RCI Weeks",
          content: {
            descripcion: "Resorts Condominiums International",
            suscripcion_gratuita: "2 años para Membresías Coral a Diamante",
            beneficios: [
              "Acceso a más de 4,000 desarrollos afiliados a RCI en más de 100 países",
              "Reservaciones sin restricción de fechas ni tamaños de unidad",
              "Todas las confirmaciones de RCI solo cubren el hospedaje (el All Inclusive debe pagarse por separado en caso de aplicar)",
              "Opción de hacer múltiples depósitos de semanas durante el año, siempre y cuando no excedan el Número de semanas para intercambio otorgadas por Contrato",
              "Opción de hacer reservaciones por noche utilizando las Unidades de Poder de Intercambio (TPU's) asignadas por RCI"
            ],
            tarifas_cuotas: {
              tarifa_gestion_procesamiento_usd: 250,
              nota_tarifa: "Por cada semana depositada",
              cuota_intercambio_residentes_eeuu_usd: 299,
              cuota_intercambio_residentes_mexico_domestico_usd: 329,
              cuota_intercambio_residentes_mexico_internacional_usd: 399,
              cuota_combinar_depositos_residentes_eeuu_usd: 169,
              cuota_combinar_depositos_residentes_mexico_usd: 59,
              renovacion_anual_residentes_eeuu_usd: 109,
              renovacion_anual_residentes_mexico_usd: 209
            },
            semanas_por_membresia: {
              Coral: 10, "Coral Plus": 10, Turquesa: 15, Perla: 20,
              Plata: 40, Oro: 60, Platino: 80, Diamante: 100,
              "Diamante Azul": "N/A", Black: "N/A"
            },
            tpus_por_membresia: {
              Coral: { por_deposito: 9, maximo_adicional: 15 },
              "Coral Plus": { por_deposito: 9, maximo_adicional: 15 },
              Turquesa: { por_deposito: 10, maximo_adicional: 20 },
              Perla: { por_deposito: 11, maximo_adicional: 25 },
              Plata: { por_deposito: 12, maximo_adicional: 30 },
              Oro: { por_deposito: 13, maximo_adicional: 40 },
              Platino: { por_deposito: 14, maximo_adicional: 50 },
              Diamante: { por_deposito: 15, maximo_adicional: 60 }
            }
          }
        },
        {
          id: "rci-platinum",
          title: "RCI Platinum",
          content: {
            descripcion: "Nivel superior de Membresía con beneficios adicionales",
            se_otorga_a: "Membresías Plata a Diamante por 2 años",
            beneficios: [
              "Oportunidades exclusivas de viaje y descuentos especiales",
              "ACCESO PRIORITARIO a destinos de mayor demanda (Hawái, San Antonio, Miami, San Diego, Houston, Montreal, etc.)",
              "ASCENSO DE HABITACIÓN si existe disponibilidad dentro de los 14 días previos a la fecha de viaje",
              "BONIFICACIONES PLATINUM (Member Rewards) por cada transacción: Intercambio, Combinación de Depósitos, Vacaciones Adicionales - Escápese, Certificados de Invitado"
            ]
          }
        },
        {
          id: "mdc-signature-selections",
          title: "MDC Signature Selections",
          content: {
            descripcion: "Programa mediante el cual el Socio obtiene acceso al inventario participante del Programa de Intercambio de The Registry Collection (TRC)",
            se_otorga_a: "Membresías Platino y Diamante por 2 años",
            condiciones: {
              reservaciones_maximas: "Hasta 2 reservaciones de 7 noches en un mismo año calendario",
              cuota_acceso_inventario_trc_usd: 1675,
              cuota_intercambio_usd: 295
            }
          }
        },
        {
          id: "the-registry-collection",
          title: "The Registry Collection",
          content: {
            descripcion: "Programa mediante el cual el Socio obtiene acceso para reservar semanas dentro de todo el inventario disponible en desarrollos exclusivos de gran demanda por un periodo mínimo de 7 noches",
            se_otorga_a: {
              "Diamante Azul": "5 años incluidos",
              Black: "10 años incluidos"
            },
            beneficios: [
              "Hasta 2 reservaciones en un año calendario",
              "Cuota de intercambio: 295 USD para residentes en EE.UU. y México",
              "Tarifas preferenciales en Hoteles, Actividades, Vuelos, Renta de autos",
              "Last Call Getaways",
              "RCI Extra Vacations",
              "Collection Partners",
              "Extra Getaways ilimitadas con tarifas fijas"
            ]
          }
        },
        {
          id: "semanas-bono-rci",
          title: "Semanas Bono RCI",
          content: {
            descripcion: "Beneficio que consiste en semanas de hospedaje con tarifa preferencial a través de RCI",
            disponible_para: "Membresías Coral a Diamante",
            por_membresia: {
              Coral: 2, "Coral Plus": 2, Turquesa: 2, Perla: 4,
              Plata: 4, Oro: 4, Platino: 4, Diamante: 4
            },
            vigencia: "2 años a partir de la fecha de activación del Contrato",
            cuota_activacion_usd: 339
          }
        }
      ]
    },

    // ==========================================
    // 8. LIFESTYLE XPERIENCES 365
    // ==========================================
    {
      id: "lifestyle",
      title: "Lifestyle Xperiences 365",
      icon: "star",
      subsections: [
        {
          id: "descripcion-general-lifestyle",
          title: "Descripción General",
          content: {
            descripcion: "Programa de MDC que ofrece más opciones, más oportunidades y más formas de ahorro en compras cotidianas y en viajes de primera calidad",
            beneficios: [
              "Acceso a miles de itinerarios de cruceros, resorts y proveedores de confianza a precios excepcionales"
            ],
            afiliacion: {
              coral_a_diamante_azul: "2 años incluidos",
              black: "10 años incluidos",
              renovacion_anual_usd: 299,
              nota: "Las cuotas de renovación son determinadas por Lifestyle Xperiences 365 y están sujetas a cambios"
            }
          }
        },
        {
          id: "cruise-rewards",
          title: "Cruise Rewards",
          content: {
            descripcion: "Créditos para cruceros otorgados al momento de adquirir una Membresía MDC",
            por_membresia: {
              Coral: { activacion: 500, aniversario: 500 },
              "Coral Plus": { activacion: 1000, aniversario: 1000 },
              Turquesa: { activacion: 1500, aniversario: 1500 },
              Perla: { activacion: 2000, aniversario: 2000 },
              Plata: { activacion: 2500, aniversario: 2500 },
              Oro: { activacion: 3000, aniversario: 3000 },
              Platino: { activacion: 4000, aniversario: 4000 },
              Diamante: { activacion: 5000, aniversario: 5000 },
              "Diamante Azul": { activacion: 6000, aniversario: 6000 },
              Black: { activacion: 10000, aniversario: 10000 }
            },
            caracteristicas: [
              "Se pueden utilizar como forma de pago parcial en una amplia variedad de viajes en Cruceros",
              "Contratados a través de la página web www.xperiences365.com o vía telefónica",
              "1 Cruise Reward = 1 dólar estadounidense",
              "Expiran un año después de su emisión",
              "Pueden compartirse con amigos y familiares desde la cuenta principal del Socio",
              "No son transferibles entre cuentas",
              "No tienen valor en efectivo fuera del programa Lifestyle Xperiences 365",
              "Cada año aniversario se otorgan Cruise Rewards de Aniversario si el Socio mantiene activa su cuenta"
            ]
          }
        },
        {
          id: "reward-credits",
          title: "Reward Credits",
          content: {
            otorgamiento: "1.25 Reward Credits por cada dólar gastado",
            equivalencia: "100 Reward Credits = 1 dólar estadounidense",
            expiracion: "10 años después de su adjudicación",
            uso_renovacion_anual_mdc: "14600 Reward Credits"
          }
        },
        {
          id: "usuarios-adicionales",
          title: "Usuarios Adicionales",
          content: {
            descripcion: "Cantidad de usuarios adicionales permitidos por membresía",
            por_membresia: {
              Coral: 2, "Coral Plus": 2, Turquesa: 2, Perla: 6,
              Plata: 6, Oro: 6, Platino: 6, Diamante: 8,
              "Diamante Azul": "Ilimitados", Black: "Ilimitados"
            }
          }
        },
        {
          id: "pases-invitado",
          title: "Pases de Invitado",
          content: {
            descripcion: "Cantidad de pases de invitado por membresía",
            por_membresia: {
              Coral: 2, "Coral Plus": 2, Turquesa: 2, Perla: 6,
              Plata: 6, Oro: 6, Platino: 6, Diamante: 8,
              "Diamante Azul": 10, Black: 10
            },
            pases_adicionales_usd: 29
          }
        },
        {
          id: "beneficios-exclusivos-black",
          title: "Beneficios Exclusivos Black",
          content: {
            beneficios: [
              "20000 Reward Credits como bono de activación",
              "30% de descuento en cruceros",
              "Shopping Boss (devolución de dinero en compras diarias - solo USD)",
              "Nivel Emerald Club Executive en National Car Rental",
              "Priority Pass (acceso a 1500+ Salas VIP de aeropuerto)",
              "Membresía anual sin costo durante la vigencia del Contrato",
              "Costo de 35 USD por persona por cada visita a una Sala VIP"
            ]
          }
        }
      ]
    },

    // ==========================================
    // 9. PROVEEDORES EXTERNOS
    // ==========================================
    {
      id: "proveedores",
      title: "Proveedores Externos",
      icon: "handshake",
      subsections: [
        {
          id: "hertz",
          title: "Hertz - Arrendadora de Autos",
          content: {
            nombre: "Hertz - Arrendadora de Autos",
            beneficios: [
              "25% de descuento en renta de auto sobre tarifas públicas",
              "Aplicable en arrendamiento de vehículos y kilometraje de recorrido",
              "Ascenso automático a la siguiente categoría (máximo Full Size)",
              "Aplicable en todas las localidades Hertz AVASA de México"
            ],
            exclusion: "Excluido del 15 de diciembre al 5 de enero de cada año"
          }
        },
        {
          id: "excursion-travel",
          title: "Excursion Travel",
          content: {
            nombre: "Excursion Travel",
            beneficios: [
              "10% a 20% de descuento en tours locales, excursiones guiadas y transportación terrestre privada",
              "Área del corredor Cancún-Tulum"
            ],
            contacto: {
              email: "reservaciones@excursion.travel",
              telefono: "+52 (998) 845-2085"
            }
          }
        },
        {
          id: "campo-golf",
          title: "Campo de Golf El Camaleón",
          content: {
            nombre: "Campo de Golf El Camaleón - Mayakoba",
            beneficios: [
              "30% descuento antes de las 10:00 a.m.",
              "40% descuento después de las 10:00 a.m.",
              "Membresía Black: Rondas de golf ilimitadas, sin costo, con transportación"
            ],
            descripcion: "Campo certificado por la PGA, diseñado por Greg Norman",
            contacto: {
              email: "golf@mayakoba.com",
              telefono: "+52 (984) 206-4653 ext. 102"
            }
          }
        },
        {
          id: "delphinus",
          title: "Delphinus - Nado con Delfines",
          content: {
            nombre: "Delphinus - Nado con Delfines",
            beneficios: [
              "40% descuento en nados con delfines Programa Interax",
              "50% descuento en Upgrade a nado Primax",
              "Membresías Platino a Black: 100% descuento en 2 nados con delfines por estadía"
            ]
          }
        }
      ]
    },

    // ==========================================
    // 10. BENEFICIOS Y CERTIFICADOS
    // ==========================================
    {
      id: "beneficios",
      title: "Beneficios y Certificados",
      icon: "gift",
      subsections: [
        {
          id: "acceso-hoteles",
          title: "Acceso a Hoteles de Grupo Xcaret",
          content: {
            descripcion: "De acuerdo con el Tipo de Membresía adquirida, el Socio se puede hospedar en los siguientes tipos de habitación dentro de los Hoteles de Grupo Xcaret.",
            categorias_por_hotel: {
              hotel_xcaret_mexico: {
                titulo: "Hotel Xcaret México - Tarifa de Descuento",
                subtitulo: "Accesos de Membresías MDC para reservaciones con tarifa de descuento (socios, invitados y referidos)",
                Classic: {
                  membresias: ["Coral", "Coral Plus"],
                  habitaciones: ["GV – Suite Garden"]
                },
                Luxury: {
                  membresias: ["Turquesa", "Perla"],
                  habitaciones: ["GV – Suite Garden", "RV – Suite River"]
                },
                Superior: {
                  membresias: ["Plata"],
                  habitaciones: [
                    "GV – Suite Garden", "RV – Suite River", "GS – Suite Garden Spa",
                    "RS – Suite River Spa", "OV – Suite Ocean View", "WG – Swim Up Garden",
                    "FF – Suite Ocean Front Family"
                  ]
                },
                Elite: {
                  membresias: ["Oro"],
                  habitaciones: [
                    "GV – Suite Garden", "RV – Suite River", "GS – Suite Garden Spa",
                    "RS – Suite River Spa", "OV – Suite Ocean View", "WG – Swim Up Garden",
                    "FF – Suite Ocean Front Family", "R2J – Suite River Adultos",
                    "WF – Swim Up Ocean Front Adultos"
                  ]
                },
                Premium: {
                  membresias: ["Platino", "Diamante", "Diamante Azul", "Black"],
                  habitaciones: [
                    "GV – Suite Garden", "RV – Suite River", "GS – Suite Garden Spa",
                    "RS – Suite River Spa", "OV – Suite Ocean View", "WG – Swim Up Garden",
                    "RJ – Suite River Jump", "R2J – Suite River Adultos",
                    "R2 – Suite River Adultos", "FF – Suite Ocean Front Family",
                    "FA – Suite Ocean Front Adultos", "WF – Swim Up Ocean Front Adultos",
                    "JS – Junior Suite", "J5 – Junior Suite Spa", "J2 – Junior Suite Adultos",
                    "MS – Master Suite", "FG – Family Master Suite", "PR – Suite Presidencial",
                    "PA – Suite Presidencial River Adultos", "PS – Suite Presidencial River Spa",
                    "PO – Suite Presidencial Ocean View", "PF – Suite Presidencial Ocean Front Adultos"
                  ]
                }
              },
              hotel_xcaret_arte: {
                titulo: "Hotel Xcaret Arte - Tarifa de Descuento",
                subtitulo: "Accesos de Membresías MDC para reservaciones con tarifa de descuento (socios, invitados y referidos)",
                nota_importante: "Coral y Coral Plus NO tienen acceso a Hotel Xcaret Arte con tarifa de descuento",
                Luxury: {
                  membresias: ["Turquesa", "Perla"],
                  habitaciones: ["GV – Suite Garden", "RV – Suite River"]
                },
                Superior: {
                  membresias: ["Plata"],
                  habitaciones: [
                    "GV – Suite Garden", "RV – Suite River", "GS – Suite Garden Spa",
                    "RS – Suite River Spa", "WG – Swim Up Garden", "OV – Suite Ocean View",
                    "R2 – Suite River Adultos", "FF – Suite Ocean Front"
                  ]
                },
                Elite: {
                  membresias: ["Oro"],
                  habitaciones: [
                    "GV – Suite Garden", "RV – Suite River", "GS – Suite Garden Spa",
                    "RS – Suite River Spa", "WG – Swim Up Garden", "RVJ – Suite River Jump",
                    "OV – Suite Ocean View", "R2 – Suite River Adultos", "FF – Suite Ocean Front",
                    "FA – Suite Ocean Front Adultos", "WD – Swim Up Ocean Front",
                    "WF – Swim Up Ocean Front Adultos"
                  ]
                },
                Premium: {
                  membresias: ["Platino", "Diamante", "Diamante Azul", "Black"],
                  habitaciones: [
                    "GV – Suite Garden", "RV – Suite River", "GS – Suite Garden Spa",
                    "RS – Suite River Spa", "WG – Swim Up Garden", "RVJ – Suite River Jump",
                    "OV – Suite Ocean View", "R2 – Suite River Adultos",
                    "R2J – Suite River Jump Adultos", "FF – Suite Ocean Front",
                    "FA – Suite Ocean Front Adultos", "WD – Swim Up Ocean Front",
                    "WF – Swim Up Ocean Front Adultos", "JS – Junior Suite Ocean View",
                    "J5 – Junior Suite River Spa", "J2 – Junior Suite Ocean Front Adultos",
                    "FG – Master River", "M1 – Master Suite Ocean View",
                    "M2 – Master Suite Ocean Front", "PR – Suite Presidencial River",
                    "PO – Suite Presidencial Ocean View",
                    "PF – Suite Presidencial Ocean Front Adultos"
                  ]
                }
              }
            },
            habitaciones_certificados_premium: {
              titulo: "Accesos para Certificados Premium, Noches Reward y Move In",
              hotel_xcaret_mexico: {
                "Coral y Coral Plus": ["GV – Suite Garden"],
                "Turquesa y Perla": ["RV – Suite River", "G5 – Suite Garden Spa"]
              },
              hotel_xcaret_arte: {
                "Turquesa y Perla": ["GV – Suite Garden", "RV – Suite River"]
              }
            }
          }
        },
        {
          id: "calendario-temporadas",
          title: "Calendario de Temporadas y Festividades",
          content: {
            descripcion: "Calendario 2025, 2026 y 2027. Estas fechas no aplican para reservaciones con tarifa de descuento de los Socios de las Membresías Coral, Coral Plus, Turquesa y Perla.",
            semanas_festivas_2025: [
              { nombre: "Semana del Día del Presidente", fechas: "14 - 22 Feb" },
              { nombre: "Semana Santa", fechas: "11 - 26 Abr" },
              { nombre: "Semana del Día de Gracias", fechas: "22 - 29 Nov" },
              { nombre: "Semana de Navidad y Año Nuevo", fechas: "24 Dic 2025 - 03 Ene 2026" }
            ],
            semanas_festivas_2026: [
              { nombre: "Semana del Día del Presidente", fechas: "13 - 21 Feb" },
              { nombre: "Semana Santa", fechas: "27 Mar - 11 Abr" },
              { nombre: "Semana del Día de Gracias", fechas: "21 - 28 Nov" },
              { nombre: "Semana de Navidad y Año Nuevo", fechas: "23 Dic 2026 - 02 Ene 2027" }
            ],
            semanas_festivas_2027: [
              { nombre: "Semana del Día del Presidente", fechas: "12 - 20 Feb" },
              { nombre: "Semana Santa", fechas: "19 Mar - 03 Abr" },
              { nombre: "Semana del Día de Gracias", fechas: "20 - 27 Nov" },
              { nombre: "Semana de Navidad y Año Nuevo", fechas: "23 Dic 2027 - 01 Ene 2028" }
            ],
            nota_fechas_restringidas: "Las fechas de 2026 no aplican para reservaciones utilizando Certificados Premium, Noches Premium, y Noches de Recompensa (Programa Xhare®)"
          }
        },
        {
          id: "fechas-restringidas",
          title: "Fechas Restringidas 2026",
          content: {
            descripcion: "Fechas Restringidas 2026 para Uso de Noches Premium y Rewards",
            hotel_xcaret_mexico: {
              dia_presidente: "13 - 21 Feb 2026",
              semana_santa: "27 Mar - 11 Abr 2026",
              vacaciones_verano: "N/A",
              dia_gracias: "N/A",
              navidad_ano_nuevo: "23 Dic 2026 - 02 Ene 2027"
            },
            hotel_xcaret_arte: {
              dia_presidente: "13 - 21 Feb 2026",
              semana_santa: "N/A",
              vacaciones_verano: "N/A",
              dia_gracias: "21 - 28 Nov 2026",
              navidad_ano_nuevo: "23 Dic 2026 - 02 Ene 2027"
            },
            la_casa_de_la_playa: {
              dia_presidente: "13 - 21 Feb 2026",
              semana_santa: "N/A",
              vacaciones_verano: "N/A",
              dia_gracias: "21 - 28 Nov 2026",
              navidad_ano_nuevo: "23 Dic 2026 - 02 Ene 2027"
            }
          }
        },
        {
          id: "certificados-premium",
          title: "Certificados Premium",
          content: {
            por_membresia: {
              Coral: "4 noches",
              "Coral Plus": "5 noches",
              Turquesa: "6 noches (hasta 1 semana para precio de 10500 USD)",
              Perla: "1 semana",
              Plata: "1-2 semanas según precio",
              Oro: "3-4 semanas según precio",
              Platino: "4-5 semanas según precio",
              Diamante: "5-7 semanas según precio",
              "Diamante Azul": "9-12 semanas según precio",
              Black: "27-36 semanas según precio"
            }
          }
        },
        {
          id: "certificados-crucero-select",
          title: "Certificados Crucero Select",
          content: {
            disponible_para: "Membresías Perla o superior",
            incluye: "1 semana de hospedaje (7 noches) en crucero para 2 personas",
            lineas: ["Carnival", "Costa", "Royal Caribbean"],
            travesias: ["Caribe", "Europa/Mediterráneo", "Riviera Mexicana"],
            cabinas: "balcony o inferior",
            sustitucion: "1 Premium por 1 Select"
          }
        },
        {
          id: "certificados-crucero-elite",
          title: "Certificados Crucero Elite",
          content: {
            disponible_para: "Membresías Plata o superior",
            incluye: "1 semana de hospedaje (7 noches) en crucero para 2 personas",
            lineas: [
              "Carnival", "Celebrity", "Costa", "Cunard", "Disney",
              "Holland America", "MSC", "Norwegian", "Princess Cruises",
              "Royal Caribbean", "Viking River Cruises"
            ],
            travesias: [
              "Alaska", "Australia/Nueva Zelanda", "Caribe", "Europa/Mediterráneo",
              "Hawái", "Riviera Mexicana", "Canal de Panamá"
            ],
            cabinas: "balcony o vista al mar",
            sustitucion: "2 Premium por 1 Elite"
          }
        },
        {
          id: "certificado-turquia",
          title: "Certificado Viaje a Turquía",
          content: {
            disponible_para: "Membresías Perla o superior",
            maximo: "1 certificado por Membresía",
            duracion: "8 días / 6 noches para 2 adultos",
            incluye: [
              "3 noches en Estambul (desayunos incluidos) - Hotel 5 estrellas",
              "3 noches en Capadocia (media pensión) - Hotel 5 estrellas",
              "Transportación Aeropuerto-Hotel-Aeropuerto",
              "Acceso a lugares del itinerario con guía",
              "Visa electrónica de Turquía (nacionalidad mexicana)"
            ],
            no_incluye: "Vuelos, almuerzos, bebidas y tours no incluidos",
            propina_obligatoria_usd: "45 por persona por todo el recorrido",
            cuota_activacion_usd: 150,
            plazo_activar: "60 días naturales desde la activación del Contrato",
            plazo_viajar: "12 meses desde la activación del Contrato"
          }
        },
        {
          id: "certificados-travel-viajes",
          title: "Certificados Travel Viajes (Madrid, París, Roma)",
          content: {
            destinos: ["Madrid", "París", "Roma"],
            duracion: "Alojamiento para 2 adultos por 8 días / 7 noches",
            incluye: [
              "7 noches en hoteles de 5 estrellas",
              "Transportación privada Aeropuerto-Hotel-Aeropuerto"
            ],
            no_incluye: "Vuelos, almuerzos, bebidas y tours no incluidos, propinas",
            vigencia: "2 años a partir de la fecha de liberación",
            temporadas_uso: "Todo el año excepto junio, julio, agosto, semanas festivas y eventos especiales",
            activacion: "50 USD con TVG dentro de 6 meses de la liberación"
          }
        },
        {
          id: "noche-premium",
          title: "Noche Premium",
          content: {
            descripcion: "Beneficio incorporado a partir del 01 de enero de 2020, para los Socios de MDC. En todas las Membresías se otorga una Noche Premium.",
            liberacion: "Al 50% de avance del capital pagado al precio de la Membresía",
            vigencia: "2 años a partir de su liberación",
            tipo_habitacion: "Suite Garden o similar",
            ubicacion: {
              "Coral a Diamante": "Hotel Xcaret México u Hotel Xcaret Arte",
              "Diamante Azul y Black": "La Casa de la Playa (Noche Premium CDLP)"
            },
            condiciones: [
              "No incluye ni ampara cualquier otro cargo o gasto de los Socios, como pudieran ser tarifas aéreas, impuestos, cuotas de golf, gastos personales",
              "La fecha de viaje confirmada debe estar dentro de la vigencia estipulada y de la Membresía",
              "La reservación se debe realizar a través del Centro de Reservaciones y Atención a Socios MDC",
              "Pueden ser reservadas todo el año, excepto en días y fines de semana festivos",
              "Un Socio que realiza Upgrade puede acumular la(s) Noche(s) Premium de su(s) Contrato(s) anterior(es)"
            ]
          }
        },
        {
          id: "club-cash",
          title: "Club Cash",
          content: {
            tipo: "Incentivo de primera visita",
            disponible_para: "Todas las Membresías",
            descripcion: "Billetes con valor nominal equivalente a dólares americanos",
            uso: "Productos y servicios en Hoteles de Grupo Xcaret",
            packeo: {
              "Inhouse Enganche 10 a 49%": "3 a 1",
              "Inhouse Enganche 50 a 99%": "2 a 1",
              "Programas Externos": "1 a 1",
              "Ventas Contado 100%": "1 a 1"
            },
            validez: "Únicamente durante la estancia actual del Socio",
            consideraciones: [
              "Los términos y condiciones se encuentran impresos al reverso de cada billete",
              "No puede ser intercambiado por ningún otro regalo",
              "No se puede otorgar el beneficio a Membresías con estatus 'Pendiente'",
              "En caso de no cubrir el pack requerido, se aplica cargo al personal de Ventas"
            ]
          }
        },
        {
          id: "move-in",
          title: "Move In y Extensión de Estancias",
          content: {
            descripcion: "Con la finalidad de que los nuevos Socios de MDC comiencen a disfrutar de los servicios de los Hoteles de Grupo Xcaret, se puede ofrecer el beneficio de 'Move In' o 'Extensión de estancia' que consiste en una reservación de estancia con la tarifa convenio con los Hoteles de Grupo Xcaret.",
            disponible_para: "Membresías Plata a Black",
            packeo: "El costo del Move In, considerando número total de noches y de personas, se packea 1 a 1",
            tarifas_usd: {
              hotel_xcaret_mexico: {
                tarifa_habitacion_2_personas_noche: 443.96,
                tarifa_pppn_adulto_adicional: 166.49,
                tarifa_ocupacion_sencilla_1_pax: 332.97
              },
              hotel_xcaret_arte: {
                tarifa_habitacion_2_personas_noche: 547.60,
                tarifa_pppn_adulto_adicional: 205.35,
                tarifa_ocupacion_sencilla_1_pax: 410.70
              },
              la_casa_de_la_playa: {
                tarifa_habitacion_2_personas_noche: 1743.95,
                tarifa_pppn_adulto_adicional: 653.98,
                tarifa_ocupacion_sencilla_1_pax: 1743.95,
                nota: "Solo Membresía Diamante Azul y Black"
              }
            },
            edades: {
              infante: "0 a 5 años",
              menor_de_edad: "6 a 17 años",
              adultos: "18 años en adelante",
              nota: "En el Hotel Xcaret Arte y La Casa de la Playa las tarifas para Jóvenes Adultos de 16 y 17 años serán las mismas de los Adultos mayores de 18 años"
            },
            restricciones: [
              "Para Membresías Turquesa, Perla y Plata con Enganche financiado y con incentivos de Uso Inmediato como reservaciones de Move In, el costo no podrá exceder el 50% del monto recibido",
              "Para Membresías Coral y Coral Plus, se podrá ofrecer el Enganche financiado siempre y cuando el costo de incentivos de Uso Inmediato no sea mayor al 50% del monto recibido. No se puede ofrecer Move In para estas membresías"
            ]
          }
        },
        {
          id: "flyback",
          title: "Flyback",
          content: {
            disponible_para: "Membresías Turquesa a Black",
            beneficio: "Reembolso de 500 USD por boletos aéreos cada año por 10 años",
            costo_afiliacion: {
              sin_costo_para_socio: "Packeo 2 a 1 (1353.72 USD)",
              con_costo_para_socio: "1353.72 USD pagado directamente a FBGS"
            },
            condiciones: [
              "Primer reembolso disponible 12 meses después de la activación",
              "Viaje por avión llegando al aeropuerto de Cancún o Tulum",
              "Documentación enviada dentro de 45 días naturales de la fecha de abordaje",
              "Pago en 60 días naturales posteriores a la validación"
            ],
            contacto: {
              email: "info@flyback.mx",
              telefono: "984 803 0978"
            }
          }
        },
        {
          id: "xhare",
          title: "Xhare",
          content: {
            disponible_para: "Membresías Plata a Black",
            descripcion: "Programa de recomendación para referir nuevos socios",
            beneficio: "Bonificaciones por cada referido que se convierta en socio"
          }
        }
      ]
    },

    // ==========================================
    // 11. CUOTAS Y FINANCIAMIENTO
    // ==========================================
    {
      id: "cuotas",
      title: "Cuotas y Financiamiento",
      icon: "calculator",
      subsections: [
        {
          id: "cuotas-administrativas",
          title: "Cuotas Administrativas",
          content: {
            descripcion: "Cuotas que debe pagar el Socio, establecidas en dólares americanos. Se pueden pagar en pesos mexicanos de acuerdo con el tipo de cambio vigente.",
            cuota_renovacion_anual: {
              monto_usd: 146,
              descripcion: "Cada año aniversario, contado a partir del día de la activación del Contrato (cuando el enganche ha sido pagado en su totalidad)"
            },
            cuota_procesamiento_beneficios_especiales: {
              monto_usd: 20,
              aplica_para: [
                "Cada reservación solicitada a nombre de terceros (incluyendo las realizadas a través del Programa Xhare®)",
                "Cada depósito solicitado para el Programa de Intercambio RCI",
                "Cada cambio solicitado en una reservación previamente confirmada"
              ]
            }
          }
        },
        {
          id: "precios-lista",
          title: "Precios de Lista y Costos de Contrato",
          content: {
            descripcion: "Actualmente, ofrecemos 10 distintos Tipos de Membresías. Cada una tiene diferentes Precios de Lista, Costo de Contrato ('Cuota de Apertura de Contratación'), y Vigencia.",
            nota_sobreprecio: "El Costo de Contrato podrá tener un Sobreprecio, a discreción del equipo de Ventas, excepto en Ventas Upgrade.",
            nota_moneda: "Los Precios de Lista y cuotas están estipulados en dólares americanos, sin embargo, se pueden realizar contratos con precio y financiamiento en pesos mexicanos, realizando la conversión al tipo de cambio del día.",
            membresias: [
              { nombre: "Coral", precio_lista: 6500, costo_contrato: 349, costo_sobreprecio: 549, costo_upgrade: "N/A", vigencia: 3 },
              { nombre: "Coral Plus", precio_lista: 7500, costo_contrato: 349, costo_sobreprecio: 549, costo_upgrade: "N/A", vigencia: 5 },
              { nombre: "Turquesa", precio_lista: "$8,500 / $10,500", costo_contrato: 449, costo_sobreprecio: 649, costo_upgrade: 949, vigencia: 10 }
            ],
            sobreprecio_ventas_nuevas: {
              "Coral, Coral Plus, Turquesa": {
                sp1_usd: 500,
                sp2_usd: 750
              },
              nota: "El Sobreprecio puede ser comisionable siempre y cuando el estado de la Membresía sea 'Activo' o 'Pagado'"
            }
          }
        },
        {
          id: "vigencia-certificados",
          title: "Vigencia de Certificados",
          content: {
            descripcion: "Vigencia en años de certificados (para membresías liquidadas al 100%)",
            por_membresia: {
              Coral: 2, "Coral Plus": 2, Turquesa: 2, Perla: 2,
              Plata: 2, Oro: 2, Platino: 2, Diamante: 2,
              "Diamante Azul": 2, Black: 2
            }
          }
        },
        {
          id: "ocupacion-hotel",
          title: "Ocupación por Hotel",
          content: {
            hotel_xcaret_mexico: {
              ocupacion_maxima: "Varía según tipo de suite",
              suites_familiares: "Hasta 6 personas",
              suites_adultos: "2 adultos"
            },
            hotel_xcaret_arte: {
              ocupacion_maxima: "Varía según tipo de suite",
              nota: "Hotel para adultos de 16 años en adelante"
            },
            la_casa_de_la_playa: {
              ocupacion_maxima: "Varía según tipo de suite",
              nota: "Hotel para adultos de 16 años en adelante"
            }
          }
        },
        {
          id: "costos-excepciones",
          title: "Costos por Excepciones a Reglamento",
          content: {
            descripcion: "Se pueden otorgar beneficios no considerados en reglamento, siempre y cuando el costo sea con cargo al ejecutivo(s) de Ventas Closer registrados en la línea de ventas.",
            costos: [
              { beneficio: "Semana Premium, Registry, Crucero Select y TVG (Madrid, París o Roma)", costo_usd: 3500 },
              { beneficio: "Crucero Elite", costo_usd: 7000 },
              { beneficio: "Move In HXA – Extensión de estancia 2 adultos", costo_usd: 547.60 },
              { beneficio: "Move In HXA – Extensión de estancia adulto adicional", costo_usd: 205.35 },
              { beneficio: "Move In HXA – Extensión de estancia 1 adulto habitación sencilla", costo_usd: 410.70 },
              { beneficio: "Move In HXM – Extensión de estancia 2 adultos", costo_usd: 443.96 },
              { beneficio: "Move In HXM – Extensión de estancia menor / adulto adicional", costo_usd: 166.49 },
              { beneficio: "Move In HXM – Extensión de estancia 1 adulto habitación sencilla", costo_usd: 332.97 },
              { beneficio: "Move In CDLP – Extensión de estancia 2 adultos", costo_usd: 1743.95 },
              { beneficio: "Move In CDLP – Extensión de estancia adulto adicional", costo_usd: 653.98 },
              { beneficio: "Move In CDLP – Extensión de estancia 1 adulto habitación sencilla", costo_usd: 1743.95 },
              { beneficio: "Semanas Bono RCI", costo_usd: 60 },
              { beneficio: "Recurrimiento de mensualidades", costo_usd: 50 },
              { beneficio: "Certificado de Acceso Ilimitado", costo_usd: 30 },
              { beneficio: "Certificado de Acceso Ilimitado CDLP", costo_usd: 30 },
              { beneficio: "Cena en Restaurante Ha o Xaak (2 pax)", costo_usd: 400 },
              { beneficio: "Cena en Restaurante Ha o Xaak (1 pax)", costo_usd: 200 },
              { beneficio: "Certificado Ronda de Golf Twilight (10 a.m.)", costo_usd: 159 },
              { beneficio: "Taxi", costo_usd: "De acuerdo con tarifario" }
            ]
          }
        }
      ]
    },

    // ==========================================
    // 12. PRIME VACATIONS MDC
    // ==========================================
    {
      id: "prime-vacations",
      title: "Prime Vacations MDC",
      icon: "plane",
      subsections: [
        {
          id: "descripcion-prime",
          title: "Descripción del Programa",
          content: {
            descripcion: "Programa exclusivo para acceder a plataforma en línea con amplio inventario de semanas vacacionales para renta en selectos destinos alrededor del mundo con precios preferenciales",
            se_otorga_a: "Membresías Oro a Black durante toda la vigencia de la Membresía",
            renovacion_anual: "Sin renovación anual",
            caracteristicas: [
              "Acceso a rentar vacaciones directamente de los propietarios",
              "Renta en línea o con un agente",
              "Rentas vacacionales, resorts o propiedades no disponibles para el público",
              "Precios asequibles para alojamientos premium",
              "El proceso tarda de 2 a 5 días (renta no garantizada)"
            ]
          }
        }
      ]
    }
  ]
};
