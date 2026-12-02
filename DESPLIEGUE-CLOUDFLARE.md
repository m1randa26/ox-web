# Despliegue en Cloudflare Pages

El sitio es **estático** (Astro genera `dist/`) y el formulario usa una **Pages Function** en `functions/api/contacto.ts`, que Cloudflare detecta sola. Todo entra en el plan gratuito de Pages.

## Configuración del proyecto

| Campo en Cloudflare | Valor |
|---|---|
| Repositorio | `m1randa26/ox-web` |
| Rama de producción | `main` |
| Framework preset | Astro |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | (vacío) |
| Variable `NODE_VERSION` | `22` (Astro 6 necesita Node ≥ 22.12; también está en `.node-version`) |
| Variable `CONTACT_WEBHOOK_URL` | Opcional. URL que recibe cada prospecto en JSON |

## Pasos

1. **Cloudflare → Workers & Pages → Create → pestaña Pages → Connect to Git.**
   Autoriza GitHub y elige `m1randa26/ox-web`.
2. **Set up builds and deployments:** usa la tabla de arriba. En *Environment variables* agrega `NODE_VERSION = 22`.
3. **Save and Deploy.** Al terminar queda en `https://<nombre-del-proyecto>.pages.dev`. Revisa ahí el sitio completo (videos, formulario, descarga de la ficha).
4. **Dominio propio:** proyecto → **Custom domains → Set up a custom domain** → `www.oxresidencial.com`, y repite con `oxresidencial.com`.
   - Si el DNS del dominio ya está en Cloudflare, los registros se crean solos.
   - Si no, primero agrega el dominio a Cloudflare (*Add a site*) y cambia los nameservers en el registrador, o crea en el DNS actual un `CNAME www → <proyecto>.pages.dev`.
   - ⚠️ Hoy `oxresidencial.com` apunta a Vercel. Al mover el DNS, el tráfico pasa a Cloudflare; no borres el proyecto de Vercel hasta confirmar que todo funciona.
5. **Redirección del dominio sin www:** el sitio usa `https://www.oxresidencial.com` como dirección principal. En la zona del dominio: **Rules → Redirect Rules** → `oxresidencial.com/*` → `https://www.oxresidencial.com/${1}` (301).

## Después del despliegue

- Cada push a `main` publica automáticamente; otras ramas generan una URL de vista previa.
- **Prospectos del formulario:** sin `CONTACT_WEBHOOK_URL` se registran en los logs de la función (proyecto → *Functions* → *Real-time logs*). Para guardarlos, configura esa variable (Zapier, Make, n8n, Google Apps Script, un CRM…) y vuelve a desplegar.
- `public/_headers` define la caché: archivos de `/_astro/*` un año; videos y descargas una semana.
- Límite de Pages: 25 MB por archivo. Los videos actuales pesan 14.7 MB y 5.8 MB.

## Probar localmente como en Cloudflare

```
npm run build
npm run preview:cf     # http://localhost:8788 (sitio + función /api/contacto)
```
