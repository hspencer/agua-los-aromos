# Agua Los Aromos

Visor 3D del consumo mensual de agua por parcela, en m³ facturados. Es una sola página HTML sin dependencias, sin paso de compilación y sin Python.

## Uso

- Arrastra para girar en 3D: horizontal da la vuelta completa, vertical inclina desde el frente hasta la vista cenital. Con el gráfico enfocado, las flechas también lo giran.
- Pellizca con el trackpad o usa el control Zoom para acercar hacia el cursor; desliza con dos dedos para mover el gráfico.
- Toca un mes o una parcela en los ejes para abrir sus valores en una ventana flotante que puedes arrastrar; ciérrala con × o Escape.
- Pasa el puntero sobre una columna para ver su valor abajo a la izquierda.
- El botón «i» abre la leyenda y las notas sobre los datos. Los otros botones restablecen la vista y activan la pantalla completa.

## Local

Con Node.js 24, ejecuta `node scripts/serve.mjs` y abre <http://127.0.0.1:8765>. El servidor consulta Google Sheets al abrir y cada 30 segundos, usando la URL guardada en `source.local.txt` (excluido de Git).

Si abres `index.html` con doble clic, muestra la copia de datos incluida en el archivo.

## Publicar en GitHub Pages

1. Crea el repositorio público `hspencer/agua-los-aromos` y sube `main`.
2. En Settings → Pages, publica desde `main` y `/ (root)`.
3. En Settings → Secrets and variables → Actions, crea el secreto `AROMOS_CSV_URL` con la URL de `source.local.txt`. Tiene la forma `https://docs.google.com/spreadsheets/d/…/export?format=csv&gid=…`, y la planilla debe estar compartida como «Cualquier persona con el enlace puede ver».
4. En Actions → Actualizar consumos, ejecuta Run workflow para comprobar que todo funciona.

El flujo consulta la planilla cada 10 minutos (GitHub puede atrasarlo), valida los datos y, solo si cambiaron, guarda `consumo.csv` en un commit. El CSV contiene únicamente parcela, mes y m³, sin nombres. La página publicada lee ese CSV cada 30 segundos, así que no hace falta volver a publicar el HTML.

## A tener en cuenta

- `index.html` lee el CSV desde `raw.githubusercontent.com/hspencer/agua-los-aromos`. Si cambias el dueño o el nombre del repositorio, edita esa URL. Si no la editas, la página usará el `consumo.csv` publicado junto a ella, que se actualiza en cada despliegue de Pages.
- GitHub desactiva los flujos programados después de 60 días sin actividad en el repositorio. Si la planilla deja de cambiar por ese tiempo, reactívalo en Actions.
- En el plan gratuito, Pages solo publica repositorios públicos: el CSV y el historial quedan visibles para cualquiera.
