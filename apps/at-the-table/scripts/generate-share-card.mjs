import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const root = new URL('../',import.meta.url);
async function embed(file, type) {
  const bytes = await readFile(new URL(file,root));
  return 'data:'+type+';base64,'+bytes.toString('base64');
}
const art = await embed('src/assets/church/glass-day.webp','image/webp');
const roman = await embed('public/fonts/cormorant-garamond-latin-wght-normal.woff2','font/woff2');
const italic = await embed('public/fonts/cormorant-garamond-latin-wght-italic.woff2','font/woff2');
const browser = await chromium.launch({channel:'chrome',headless:true});
try {
  const page = await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1});
  await page.setContent(`<!doctype html><html><head><style>
    @font-face {font-family:Cover;src:url("${roman}");font-weight:300 700}
    @font-face {font-family:Cover;src:url("${italic}");font-weight:300 700;font-style:italic}
    body {margin:0;color:#0e2b50;padding:92px 74px}
    img {position:absolute;inset:0;width:100%;height:100%;z-index:-1}
    small {font:700 18px system-ui;letter-spacing:4px;text-transform:uppercase;color:#93301a}
    h1 {font:600 122px/1 Cover;margin:28px 0 20px;letter-spacing:-.06em}
    p {font:italic 560 49px/1.1 Cover;letter-spacing:-.035em;color:#992f16;margin:0}
  </style></head><body>
    <img src="${art}" alt=""/>
    <small>✦ &nbsp;An OCIA companion</small>
    <h1>At the Table</h1><p>A place to learn.<br>A place to pray.</p>
  </body></html>`);
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:fileURLToPath(new URL('public/share-card.png',root))});
} finally {await browser.close()}
