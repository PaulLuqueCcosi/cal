# 🚀 Despliegue en Vercel

## Pasos para desplegar

### 1. Preparar el proyecto

Asegúrate de que todos los archivos estén commiteados:

```bash
git add .
git commit -m "Configuración para Vercel"
git push
```

### 2. Opción A: Desplegar desde la CLI de Vercel

#### Instalar Vercel CLI
```bash
npm install -g vercel
```

#### Login en Vercel
```bash
vercel login
```

#### Desplegar
```bash
# Primera vez (configuración)
vercel

# Siguientes despliegues
vercel --prod
```

### 3. Opción B: Desplegar desde el Dashboard de Vercel

1. Ve a [vercel.com](https://vercel.com)
2. Haz clic en "Add New Project"
3. Importa tu repositorio de GitHub/GitLab/Bitbucket
4. Vercel detectará automáticamente la configuración
5. Haz clic en "Deploy"

## 📁 Estructura del proyecto para Vercel

```
proyecto/
├── api/
│   └── index.js          # Entry point para Vercel
├── src/
│   ├── app.js            # Express app
│   ├── models/           # Modelos de datos
│   ├── routes/           # Rutas de la API
│   └── services/         # Lógica de negocio
├── public/
│   ├── index.html        # Frontend
│   ├── app.js            # JavaScript del frontend
│   └── styles.css        # Estilos
├── vercel.json           # Configuración de Vercel
└── package.json
```

## ⚙️ Configuración

### vercel.json
```json
{
  "version": 2,
  "builds": [
    {
      "src": "api/index.js",
      "use": "@vercel/node"
    },
    {
      "src": "public/**",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "api/index.js"
    },
    {
      "src": "/(.*)",
      "dest": "public/$1"
    }
  ]
}
```

## 🌐 URLs después del despliegue

Una vez desplegado, tendrás:

- **Frontend**: `https://tu-proyecto.vercel.app/`
- **API**: `https://tu-proyecto.vercel.app/api/`

### Endpoints disponibles:

```
GET  https://tu-proyecto.vercel.app/api/products
GET  https://tu-proyecto.vercel.app/api/products/:productId
GET  https://tu-proyecto.vercel.app/api/products/:productId/options
POST https://tu-proyecto.vercel.app/api/simulate

GET  https://tu-proyecto.vercel.app/api/config/products
GET  https://tu-proyecto.vercel.app/api/config/amounts
GET  https://tu-proyecto.vercel.app/api/config/terms
GET  https://tu-proyecto.vercel.app/api/config/fees
GET  https://tu-proyecto.vercel.app/api/config/fee-configs
GET  https://tu-proyecto.vercel.app/api/config/discounts
GET  https://tu-proyecto.vercel.app/api/config/discount-configs
```

## 🔧 Variables de entorno (opcional)

Si necesitas variables de entorno:

1. En el dashboard de Vercel, ve a tu proyecto
2. Settings → Environment Variables
3. Agrega las variables necesarias

## 🧪 Probar localmente con Vercel

```bash
# Instalar Vercel CLI
npm install -g vercel

# Ejecutar en modo desarrollo (simula Vercel)
vercel dev
```

Esto iniciará el servidor en `http://localhost:3000` simulando el entorno de Vercel.

## 📝 Notas importantes

### Limitaciones de Vercel (Plan Free)

- ✅ Funciones serverless con timeout de 10 segundos
- ✅ 100 GB de ancho de banda por mes
- ✅ Despliegues ilimitados
- ⚠️ No hay base de datos persistente (usamos datos en memoria)
- ⚠️ Las funciones son stateless (se reinician)

### Datos en memoria

Este proyecto usa datos en memoria (arrays en JavaScript). Esto significa:

- ✅ Funciona perfectamente en Vercel
- ✅ No necesita base de datos
- ⚠️ Los datos se resetean en cada despliegue
- ⚠️ Los datos no persisten entre requests (pero está bien para este caso)

Si necesitas persistencia, considera:
- Vercel KV (Redis)
- Vercel Postgres
- MongoDB Atlas
- Supabase

## 🔄 Actualizar el despliegue

### Automático (recomendado)
Cada vez que hagas push a tu rama principal, Vercel desplegará automáticamente.

```bash
git add .
git commit -m "Actualización"
git push
```

### Manual
```bash
vercel --prod
```

## 🐛 Troubleshooting

### Error: "Module not found"
- Verifica que todas las dependencias estén en `package.json`
- Ejecuta `npm install` localmente

### Error: "Function timeout"
- Las funciones en Vercel tienen timeout de 10s (plan free)
- Optimiza el código si es necesario

### Frontend no carga
- Verifica que `public/index.html` exista
- Revisa las rutas en `vercel.json`

### API no responde
- Verifica que `api/index.js` exista
- Revisa los logs en el dashboard de Vercel

## 📊 Monitoreo

En el dashboard de Vercel puedes ver:
- Logs en tiempo real
- Métricas de uso
- Errores
- Analytics

## 🎉 ¡Listo!

Tu aplicación estará disponible en:
```
https://tu-proyecto.vercel.app
```

El frontend consumirá automáticamente la API del mismo dominio.
