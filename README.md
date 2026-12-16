# Debbie's Bakery

Plataforma web de encargos bajo pedido (sin pasarela de pagos en línea) y panel de administración para **Debbie's Bakery** (San Salvador, El Salvador).

## Características principales

- **Catálogo artesanal:** Postres de temporada y clásicos con variantes (ej. Roles de canela de 4, 6, 8 y 12; Galletas con chispas de chocolate o M&M; Cheesecake con toppings estándar o premium +$2.00; Cupcakes a cotización).
- **Constructor de pasteles por capas (5 pasos):** Selección de tamaño/porciones, bizcocho, hasta 2 rellenos, cobertura, dedicatoria y subida opcional de imagen de referencia.
- **Reglas de negocio en servidor (USD):**
  - Solo envío a domicilio: **gratis en el AMSS** y **+$3.00 USD** fuera del AMSS.
  - Mínimo **48 horas** de anticipación (zona horaria `America/El_Salvador`, UTC-6) y respeto de fechas bloqueadas.
  - **Anticipo del 50%** por transferencia bancaria para pasteles personalizados, ítems a cotizar o pedidos grandes (>= $40.00 USD por defecto).
- **Flujo WhatsApp + Seguimiento:** Código único por pedido (`DB-YYYY-XXXX`), consulta pública en `/seguimiento` y botones de 1 clic para enviar o responder por WhatsApp.
- **Panel de administración (`/admin`):** Lista y agenda por fecha de entrega, ciclo de estados (`Pendiente → Aceptado → En preparación → En camino → Entregado` o `Rechazado`), edición de precio final, verificación de anticipo 50%, CRUD de catálogo, opciones del constructor y configuración del negocio.

---

## Arranque en local

```bash
# 1. Instalar dependencias
npm install

# 2. Copiar variables de entorno (ya incluido .env listo para desarrollo local)
cp .env.example .env

# 3. Sincronizar base de datos SQLite y cargar catálogo inicial
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts

# 4. Iniciar en desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) para ver la tienda pública y [http://localhost:3000/admin/login](http://localhost:3000/admin/login) para el panel administrador.

### Credenciales iniciales del panel `/admin`

- **Correo:** `admin@debbiesbakery.sv`
- **Contraseña:** `Debbie2026!`

*(Definidas en `.env` como `ADMIN_EMAIL` y `ADMIN_PASSWORD`; cámbialas antes de desplegar a producción).*

---

## Guía de despliegue gratuito ($0/mes) en Vercel

1. **Base de datos gratuita en la nube (elige una):**
   - **Neon (PostgreSQL Free Tier):** Crea un proyecto en Neon, cambia `provider = "postgresql"` en `prisma/schema.prisma`, configura `DATABASE_URL` con tu connection string y ejecuta `npx prisma db push && npx tsx prisma/seed.ts`.
   - **Turso (libSQL Free Tier):** Compatible con SQLite mediante `@prisma/adapter-libsql`.
2. **Almacenamiento de imágenes gratuito (Cloudinary Free Tier):**
   - Crea una cuenta gratuita en Cloudinary y agrega `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` y `CLOUDINARY_API_SECRET` en las variables de entorno de Vercel. *(En local, si se dejan vacías, las fotos se guardan en `public/uploads/`).*
3. **Correo automático gratuito con Gmail (`deb.bakery23@gmail.com`):**
   - Activa la **Verificación en 2 pasos** en la cuenta de Google `deb.bakery23@gmail.com`.
   - Entra a **Cuenta de Google → Seguridad → Contraseñas de aplicaciones** (o busca `App passwords` en el buscador de la cuenta), crea una contraseña para `"Debbie's Bakery"` y copia los 16 caracteres.
   - Agrega `GMAIL_USER="deb.bakery23@gmail.com"`, `GMAIL_APP_PASSWORD="tu-clave-de-16-caracteres"`, `ADMIN_NOTIFICATION_EMAIL="deb.bakery23@gmail.com"` y `NEXT_PUBLIC_SITE_URL="https://tu-proyecto.vercel.app"` en `.env` (local) y en Vercel.
4. **Despliegue en Vercel Hobby:**
   - Conecta el repositorio `TheMoys/Debbie-s-Bakery` en Vercel.
   - Configura las variables `DATABASE_URL`, `ADMIN_SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CLOUDINARY_*` y `GMAIL_*` / `NEXT_PUBLIC_SITE_URL`.
   - Vercel ejecutará `npm run build` (`prisma generate && next build`) automáticamente.
