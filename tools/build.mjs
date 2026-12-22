// Збирає гру з game/ у public/ і додає telegram/shim.js перед скриптами гри.
// Файли в game/ не змінюються, тому нову версію гри можна просто покласти зверху (tools/sync.sh).
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const FILES = ['page.html', 'body.js', 'head.js', 'rig.js', 'photo.js', 'world.js', 'maps.js', 'thumbs.js', 'crowd.js', 'game.js'];
if (process.argv.includes('--list')) {
  console.log(FILES.join('\n'));
  process.exit();
}

const root = fileURLToPath(new URL('..', import.meta.url));
const src = Object.fromEntries(FILES.map(f => [f, readFileSync(`${root}/game/src/${f}`, 'utf8')]));

// Той самий порядок і ті самі переноси рядків, що й у src/build.py
let html = src['page.html'] + ['body.js', 'head.js', 'rig.js', 'photo.js'].map(f => src[f]).join('\n') + '\n'
  + src['world.js'] + '\n' + src['maps.js'] + src['thumbs.js'] + src['crowd.js'] + src['game.js']
  + '\n}</script>\n</body></html>\n';
if (process.argv.includes('--raw')) {
  writeFileSync(1, html);
  process.exit();
}

// Поза Claude немає кнопки «поділитися» і підбору одягу з фото, тож прибираємо згадки про них.
const TEXT = [
  ['<title>Сокс у колі: нова версія</title>', '<title>Сокс у колі</title>'],
  ['<claude-share></claude-share>', ''],
  ['а Claude підбере зачіску, одяг і кольори.', 'а зачіску й одяг обереш у вкладках.'],
  ['Тепер підбираю зачіску й одяг, це до хвилини…', 'Ще мить…'],
  ['Відкрий гру в Chrome або в застосунку Claude.', 'Онови Telegram або відкрий гру в Chrome.'],
];
for (const [from, to] of TEXT) {
  if (!html.includes(from)) console.warn(`Увага: у грі вже немає тексту «${from}», онови список у tools/build.mjs`);
  html = html.replaceAll(from, to);
}
html = html.replace(/<meta name="claude:[^>]*>\n?/g, '');

if (!html.includes('</title>')) throw new Error('Не знайшов </title>: нікуди вставити shim.js');
html = html.replace('</title>', '</title>\n<script src="shim.js"></script>');

const out = `${root}/public`;
rmSync(out, { recursive: true, force: true });
mkdirSync(out);
writeFileSync(`${out}/index.html`, html);
cpSync(`${root}/telegram/shim.js`, `${out}/shim.js`);
for (const d of ['face', 'tiles', 'music']) cpSync(`${root}/game/${d}`, `${out}/${d}`, { recursive: true });
console.log('Готово: public/');
