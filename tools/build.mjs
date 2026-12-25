// Збирає гру з game/ у public/ і додає telegram/shim.js перед скриптами гри.
// Файли в game/ не змінюються, тому нову версію гри можна просто покласти зверху (tools/sync.sh).
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const FILES = ['page.html', 'body.js', 'head.js', 'rig.js', 'photo.js', 'world.js', 'maps.js', 'gost.js', 'mick.js', 'thumbs.js', 'crowd.js', 'emote.js', 'spec.js', 'jump.js', 'friends.js', 'stats.js', 'level.js', 'match.js', 'game.js'];
if (process.argv.includes('--list')) {
  console.log(FILES.join('\n'));
  process.exit();
}

const root = fileURLToPath(new URL('..', import.meta.url));
const src = Object.fromEntries(FILES.map(f => [f, readFileSync(`${root}/game/src/${f}`, 'utf8')]));

// Той самий порядок і ті самі переноси рядків, що й у src/build.py
let html = src['page.html'] + ['body.js', 'head.js', 'rig.js', 'photo.js'].map(f => src[f]).join('\n') + '\n'
  + src['world.js'] + '\n' + src['maps.js'] + src['gost.js'] + src['mick.js'] + src['thumbs.js'] + src['crowd.js'] + src['emote.js'] + src['spec.js'] + src['jump.js']
  + src['game.js'].replace('/*FRIENDS*/', () => src['friends.js'] + src['stats.js'] + src['level.js'] + src['match.js'])
  + '\n}</script>\n</body></html>\n';
if (process.argv.includes('--raw')) {
  writeFileSync(1, html);
  process.exit();
}

// Поза Claude немає кнопки «поділитися» і підбору одягу з фото, тож прибираємо згадки про них.
const TEXT = [
  ['<title>Сокс у колі: нова версія</title>', '<title>Сокс у колі</title>'],
  ['<claude-share></claude-share>', ''],
  ['Гра зніме з фото форму обличчя, очей, носа й губ, а Claude підбере зачіску, одяг і кольори. Найкраще фото: прямо в камеру, при світлі. Воно ніде не зберігається.',
    'Гра зніме з фото форму обличчя, очей, носа й губ просто на телефоні. Перш ніж надсилати фото кудись, щоб підібрати зачіску й одяг, вона спитає. Найкраще фото: прямо в камеру, при світлі.'],
  ['Тепер підбираю зачіску й одяг, це до хвилини…', 'Ще мить…'],
  ['Відкрий гру в Chrome або в застосунку Claude.', 'Онови Telegram або відкрий гру в Chrome.'],
];
for (const [from, to] of TEXT) {
  if (!html.includes(from)) console.warn(`Увага: у грі вже немає тексту «${from}», онови список у tools/build.mjs`);
  html = html.replaceAll(from, to);
}
html = html.replace(/<meta name="claude:[^>]*>\n?/g, '');

if (!html.includes('</title>')) throw new Error('Не знайшов </title>: нікуди вставити shim.js');
// Розділ меню «Друзі» бачить лише той, у кого друзі вже є: гра ставить клас fr на <html>.
if (html.split('data-p="fr"').length !== 3) console.warn('Увага: змінився розділ data-p="fr", перевір, чи «Друзі» сховані');
html = html.replace('</title>', '</title>\n<script src="shim.js"></script>\n<style>html:not(.fr) :is(#pgs,#pgn) [data-p=fr]{display:none!important}</style>');

// Запит до Claude про фото беремо з самої гри, але живе він на сервері: інакше через наш ключ
// можна було б питати що завгодно. Списки зачісок та одягу підставляємо з коду гри.
const js = FILES.filter(f => f.endsWith('.js')).map(f => src[f]).join('\n');
function options(name) {
  const start = js.search(new RegExp(`[\\s,;]${name}=\\{`));
  if (start < 0) throw new Error(`Не знайшов у грі список ${name}`);
  const from = js.indexOf('{', start);
  let depth = 0, quote = '';
  for (let i = from; i < js.length; i++) {
    const c = js[i];
    if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; }
    else if (c === "'" || c === '"' || c === '`') quote = c;
    else if (c === '{') depth++;
    else if (c === '}' && !--depth) {
      // список може включати інший, як ...ROCK у PRINTS
      const text = js.slice(from, i + 1), parts = {};
      for (const [, part] of text.matchAll(/\.\.\.(\w+)/g)) parts[part] = Object.fromEntries(options(part).map(k => [k, '']));
      return Object.keys(vm.runInNewContext(`(${text})`, parts));
    }
  }
  throw new Error(`Список ${name} не закінчується`);
}
const ask = js.match(/s\.json\(`([^`]+)`,\{images:/);
if (!ask) throw new Error('Не знайшов у грі запит про фото (s.json)');
const prompt = ask[1].replace(/\$\{keys\((\w+)\)\}/g, (_, name) => JSON.stringify(options(name)));
if (prompt.includes('${')) throw new Error('У запиті про фото лишилась непідставлена змінна');
writeFileSync(`${root}/worker/prompt.gen.js`, `export default ${JSON.stringify(prompt)};\n`);

const out = `${root}/public`;
rmSync(out, { recursive: true, force: true });
mkdirSync(out);
writeFileSync(`${out}/index.html`, html);
cpSync(`${root}/telegram/shim.js`, `${out}/shim.js`);
for (const d of ['face', 'tiles', 'music']) cpSync(`${root}/game/${d}`, `${out}/${d}`, { recursive: true });
console.log('Готово: public/');
