# Agua Los Aromos

Visor isométrico del consumo de agua. Sin dependencias ni Python.

**Local:** con Node.js 24, ejecuta `node scripts/serve.mjs` y abre <http://127.0.0.1:8765>. Consulta Google Sheets al abrir y cada 30 segundos. Si abres el HTML con doble clic, muestra una copia fija.

**GitHub:** sube por Git el repo `hspencer/agua-los-aromos`. En Settings → Pages, publica desde `main` y `/ (root)`. En Settings → Secrets and variables → Actions, crea `AROMOS_CSV_URL` con la URL de `source.local.txt`. Ese archivo está excluido por Git: no lo subas a mano. En Actions → Actualizar consumos, ejecuta Run workflow para verificar la configuración.

El flujo JavaScript consulta Sheets cada 10 minutos (GitHub puede atrasar la ejecución) y actualiza solo el CSV sin apellidos: parcela, mes y m³. La página publicada lee el CSV actualizado sin volver a publicar el HTML.
