# Invitación con Login + SQLite (Render ready)

## Requisitos
- Node.js 18+ (recomendado)

## Instalar y correr en local
```bash
npm install
npm start
```
Abre: http://localhost:3000/login

## Archivos de medios
Copia tus imágenes y audio dentro de `public/` con estos nombres (según tu HTML/CSS):
- karlangas.jpeg, karf.jpeg, kar.jpg
- uni.jpg, karli1.jpg, karlis2.jpg ... karlis10.jpg
- gat.jpg, ard.jpg, cier.jpg
- lana.mp3

## Render
- Build Command: `npm install`
- Start Command: `node server.js`
- Env vars:
  - NODE_ENV=production
  - SESSION_SECRET=una_clave_larga
