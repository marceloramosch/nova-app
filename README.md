# nova-app — Top 5 diario de clips deportivos para Instagram

Pipeline que arma automáticamente un reel "Top 5" con clips de deporte
**con licencia** y lo publica cada día en Instagram.

## Requisito legal, no opcional

Este proyecto **solo funciona con fuentes de clips que tengas licencia o
autorización para redistribuir**: una API oficial de una liga, una
plataforma de licenciamiento de contenido deportivo, o clips propios/con
permiso explícito del creador. No está pensado para descargar ni
reempaquetar contenido ajeno de otras cuentas, y `selectTopClips` descarta
cualquier clip sin `license.grantedUse` documentado.

## Cómo funciona

1. **`src/providers/httpClipProvider.ts`** — obtiene candidatos del día
   desde tu proveedor licenciado (configura `CLIP_PROVIDER_BASE_URL`).
2. **`src/pipeline/selectTopClips.ts`** — ordena por score y toma el Top N.
3. **`src/video/composeReel.ts`** — descarga los clips, los normaliza a
   vertical 1080x1920, les quema el rótulo "#N Título" y los concatena en
   un solo reel con ffmpeg.
4. **`src/storage/upload.ts`** — sube el reel renderizado a tu storage
   público (S3, GCS, Cloudinary, etc.), porque la Graph API de Instagram
   publica por URL, no por subida binaria directa.
5. **`src/publish/instagram.ts`** — crea el contenedor de media, espera a
   que Instagram lo procese, y lo publica como Reel.
6. **`.github/workflows/daily-post.yml`** — corre todo lo anterior una vez
   al día vía GitHub Actions (cron), o manualmente con `workflow_dispatch`.

## Configuración

1. Copia `.env.example` a `.env` y completa las variables.
2. Necesitas:
   - Una cuenta de Instagram **Business o Creator** vinculada a una
     Página de Facebook.
   - Una App de Meta con el permiso `instagram_content_publish` y un
     access token de larga duración para esa cuenta de IG.
   - Credenciales de tu proveedor de clips licenciado.
   - Un endpoint/servicio de storage público para alojar el video final.
3. En GitHub, agrega esas mismas variables como *Secrets* del repo para
   que el workflow diario pueda usarlas.

## Desarrollo local

```bash
npm install
cp .env.example .env   # y completa los valores
npm run dev
```

## Limitaciones conocidas

- No incluye un proveedor de clips real: `HttpClipProvider` es un cliente
  REST genérico que debes apuntar a una API con la que tengas acuerdo de
  licencia. Ajusta `mapResponse` si el esquema de tu proveedor difiere.
- El renderizado usa `ffmpeg-static`, así que no necesitas instalar ffmpeg
  en el sistema.
- La publicación en Reels vía Graph API requiere que el video esté
  accesible públicamente por HTTPS antes de publicarlo.
