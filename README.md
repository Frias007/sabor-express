# Sabor Express

> Dónde comer en Barinas, según la gente. Qué cocinar, con lo que tienes.

Sabor Express es una **PWA** (aplicación web progresiva): una página web que se puede instalar en el teléfono como una app, sin pasar por Play Store ni App Store. Responde dos preguntas de todos los días:

- **¿Dónde comemos hoy?** Restaurantes de Barinas con menú, precios en $ y Bs, opiniones de la comunidad, distancia y ruta.
- **¿Qué cocino con lo que tengo?** Recetas que se buscan por los ingredientes que hay en casa.

Proyecto de la materia Arquitecturas Software, sección FS-01, UNELLEZ (Barinas).

## Estado

**Fases 6 y 7 · Pruebas y publicación.** La app está en <https://sabor-express-barinas.netlify.app>. Las 16 pantallas trabajan con datos de verdad: React le pide todo a Django, que lo busca en Supabase. El dueño ya maneja su local desde su panel, y el administrador aprueba, modera y cuida el contenido. La app se puede instalar en el teléfono y en la computadora. Los 25 requisitos funcionales están probados, y la [tabla de pruebas](docs/pruebas/README.md) dice cómo y qué falta comprobar. El avance se sigue en [docs/fases](docs/fases/README.md).

## Cómo está hecho

La arquitectura es **cliente-servidor por capas**: cada capa tiene un solo trabajo y solo habla con la de al lado. Funciona como un restaurante:

| En el restaurante | En Sabor Express | Tecnología | Dónde se publica |
|---|---|---|---|
| El mesonero, que atiende | Capa de presentación (lo que se ve y se toca) | React con Vite, Tailwind CSS v4, PWA | Netlify |
| La ventanilla, por donde pasan los pedidos | API REST (mensajes JSON sobre HTTPS) | Django REST Framework | Render |
| El cocinero, que prepara | Capa de lógica (aplica las reglas de negocio) | Python 3.13, Django 5.2 LTS, GeoDjango | Render |
| La despensa, donde se guarda todo | Capa de datos | PostgreSQL con PostGIS | Supabase |

Servicios externos: OpenStreetMap con Leaflet (mapa), Google Maps (ruta) y Cloudinary (fotos).

El porqué de cada elección está en [docs/decisiones](docs/decisiones/README.md).

## Cómo está organizado

```text
sabor-express/
├── README.md            Qué es el proyecto y cómo está organizado
├── CLAUDE.md            Reglas que lee cada hilo de Claude
├── .gitignore           Lo que nunca se sube (por ejemplo, .env)
├── .env.example         Nombres de las claves, sin valores
├── netlify.toml        Cómo publica Netlify el frontend
├── .github/
│   └── pull_request_template.md
├── backend/             Capa de lógica (Django)
│   ├── config/          Configuración de Django
│   ├── usuarios/        Usuarios y sesiones
│   ├── restaurantes/    Restaurantes y menú
│   ├── resenas/         Reseñas y moderación
│   ├── recetas/         Recetas e ingredientes
│   ├── ubicacion/       Ubicación (GeoDjango)
│   └── administracion/  Administración
├── frontend/            Capa de presentación (React, PWA)
└── docs/
    ├── REGLAS_DEL_EQUIPO.md
    ├── decisiones/      Por qué elegimos cada tecnología
    ├── diagramas/       Figuras que cambiaron con la base de datos
    ├── diseno/          Tokens de diseño y guía de textos
    ├── fases/           Plan y avance de las fases 0 a 8
    ├── pruebas/         Cada requisito, cómo se probó y su resultado
    └── qr/              Código QR de la app
```

Las carpetas de `backend/` son las cajas del diagrama de componentes (Figura 19): lo que se señala en el diagrama se encuentra en el código con el mismo nombre.

## Cómo se trabaja

Nada entra directo a `main`, la versión buena del proyecto. Cada cambio se hace en su propia rama y llega por un **pull request** (solicitud para unir un cambio) que se revisa antes de unirse. Las reglas completas están en [docs/REGLAS_DEL_EQUIPO.md](docs/REGLAS_DEL_EQUIPO.md).

## Equipo

- **Jhonny Frías**, Product Owner (decide qué se construye y en qué orden)
- **Carlos Laguna**, Scrum Master (cuida que se cumpla la forma de trabajo)
- **Carlos Azuaje**
