# 🚀 Despliegue Rápido en Vercel

## Opción 1: Desde GitHub (Recomendado)

### Paso 1: Subir a GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/tu-usuario/tu-repo.git
git push -u origin main
```

### Paso 2: Conectar con Vercel
1. Ve a [vercel.com](https://vercel.com)
2. Haz clic en "Add New Project"
3. Selecciona tu repositorio
4. Haz clic en "Deploy"

✅ ¡Listo! Tu app estará en `https://tu-proyecto.vercel.app`

---

## Opción 2: Desde la CLI

### Paso 1: Instalar Vercel CLI
```bash
npm install -g vercel
```

### Paso 2: Login
```bash
vercel login
```

### Paso 3: Desplegar
```bash
vercel --prod
```

✅ ¡Listo! Vercel te dará la URL de tu app

---

## 🧪 Probar localmente antes de desplegar

```bash
# Opción 1: Modo normal
npm run dev

# Opción 2: Simular Vercel
npm run vercel-dev
```

---

## 📝 Checklist antes de desplegar

- [ ] Todos los archivos están commiteados
- [ ] `vercel.json` existe
- [ ] `api/index.js` existe
- [ ] `package.json` tiene todas las dependencias
- [ ] El frontend usa URLs relativas (`/api` en producción)

---

## 🔄 Actualizar después del primer despliegue

### Automático (con GitHub)
```bash
git add .
git commit -m "Actualización"
git push
```
Vercel desplegará automáticamente.

### Manual (con CLI)
```bash
vercel --prod
```

---

## 🌐 URLs de tu app

- **Frontend**: `https://tu-proyecto.vercel.app/`
- **API**: `https://tu-proyecto.vercel.app/api/simulate`

---

## ⚡ Comandos útiles

```bash
# Desarrollo local
npm run dev

# Simular Vercel localmente
npm run vercel-dev

# Desplegar a producción
npm run deploy

# Ver logs en Vercel
vercel logs
```

---

## 🐛 Si algo falla

1. Revisa los logs en el dashboard de Vercel
2. Verifica que `node_modules` NO esté en git
3. Asegúrate de que todas las dependencias estén en `package.json`
4. Prueba localmente con `npm run vercel-dev`

---

## 💡 Tips

- Vercel despliega automáticamente cada push a `main`
- Puedes crear preview deployments con otras ramas
- Los logs están disponibles en el dashboard
- El plan free incluye 100 GB de bandwidth/mes

---

¡Eso es todo! 🎉
