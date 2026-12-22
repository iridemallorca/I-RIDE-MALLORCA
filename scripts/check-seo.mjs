import assert from 'node:assert/strict';
import { readFile, stat, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
const origin = 'https://www.iridemallorca.com';
const sitemap=await readFile('dist/sitemap.xml','utf8');
const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const guidePaths = ['/cycling-guide/', '/cycling-guide/coffee-stops/', '/cycling-guide/bike-hire/', '/cycling-guide/bike-shops-repairs/', '/cycling-guide/official-cycling-routes/', '/cycling-guide/mtb-routes/', '/cycling-guide/gravel-routes/'];
assert.equal(urls.length,24,'Expected home, route/jersey hubs, ten routes, three products, about and seven cycling guide pages');
for (const slug of ['mallorca-312-2025','orient-loop','4-ermitas','ermites-del-pla']) assert.ok(urls.includes(origin+'/routes/'+slug+'/'), 'Missing additional route '+slug);
for (const path of guidePaths) assert.ok(urls.includes(origin + path), `Missing guide page ${path}`);
const titles=new Set(), descriptions=new Set();
for(const url of urls){
 const path=new URL(url).pathname;
 const html=await readFile(resolve('dist','.'+path,'index.html'),'utf8');
 assert.equal((html.match(/<h1\b/g)||[]).length,1,`${path}: exactly one H1`);
 assert.equal((html.match(/data-jersey-promo=/g)||[]).length,1,`${path}: one shared jersey promotion`);
 const title=html.match(/<title>(.*?)<\/title>/)?.[1];assert.ok(title);assert.ok(!titles.has(title));titles.add(title);
 const desc=html.match(/<meta name="description" content="([^"]+)"/ )?.[1];assert.ok(desc);assert.ok(!descriptions.has(desc));descriptions.add(desc);
 assert.ok(html.includes(`<link rel="canonical" href="${url}"`),`${path}: self canonical`);
 assert.ok(!html.includes('noindex'),`${path}: indexable`);
 assert.ok(html.match(/<div id="root"><(?:main|div)/),`${path}: real pre-rendered content`);
 const data=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
 assert.equal(data['@context'],'https://schema.org');
 if(path.startsWith('/routes/')&&path!=='/routes/'){ const article=data['@graph'].find(x=>x['@type']==='Article');assert.ok(article);assert.ok(article.associatedMedia?.contentUrl.startsWith(origin+'/routes/gpx/'));assert.ok(html.includes(article.associatedMedia.contentUrl.replace(origin,''))); }
 if(path.startsWith('/jerseys/')&&path!=='/jerseys/'){
  const product=data['@graph'].find(x=>x['@type']==='Product');assert.ok(product);assert.equal(product.offers.priceCurrency,'EUR');assert.ok(html.includes(`€${product.offers.price}`));assert.ok(!product.aggregateRating,'No invented ratings');assert.ok(!product.offers.availability,'No unverified stock claims');
 }
 for(const match of html.matchAll(/(?:href|src)="(\/[^"#]*)(?:#[^"]*)?"/g)){
  const target=match[1]; if(target.startsWith('//'))continue;
  let file=resolve('dist','.'+target);if(target.endsWith('/'))file=resolve(file,'index.html');
  assert.ok((await stat(file).catch(()=>null))?.isFile(),`${path}: broken local reference ${target}`);
 }
}
const official=await readFile('dist/cycling-guide/official-cycling-routes/index.html','utf8');
for(const region of ['a','c','m','p']) for(const grade of [1,2,3,4]) assert.ok(official.includes('id="'+region+grade+'"'), 'Missing official route '+region+grade);
assert.equal((official.match(/GPS track archive \(ZIP\)/g)||[]).length,16);
assert.equal((official.match(/GPX \(external source\)/g)||[]).length,8);
assert.ok(official.includes('difficulty-ranking.svg'), 'Missing difficulty infographic');
assert.ok(official.includes('Complete cycling network map'), 'Missing official map section');
assert.ok(official.includes('Select an individual route'), 'Missing route map selector');
assert.equal((official.match(/Show on map/g)||[]).length,16);
const rankSvg=await readFile('dist/cycling-guide/difficulty-ranking.svg','utf8');
for (const region of ['A','C','M','P']) for (const grade of [1,2,3,4]) assert.ok(rankSvg.includes('>'+region+grade+'<'), 'Ranking graphic missing '+region+grade);
const coll=await readFile('dist/routes/coll-de-soller/index.html','utf8');assert.ok(coll.includes('21.4 km'));assert.ok(coll.includes('Approximately 534 m'));assert.ok(coll.includes('Tomvan on Wikiloc'));assert.ok(!coll.includes('Do not use it for turn-by-turn navigation'));
const home=await readFile('dist/index.html','utf8');for(const slug of ['sa-calobra','cap-de-formentor','puig-major','coll-de-soller','andratx-pollenca','calvia-loop','mallorca-312-2025','orient-loop','4-ermitas','ermites-del-pla'])assert.ok(home.includes(`/routes/${slug}/`));
for(const slug of ['sunset','pink','white'])assert.ok(home.includes(`/jerseys/${slug}/`));
const notFound=await readFile('dist/404.html','utf8');assert.ok(notFound.includes('noindex,follow'));
const config=await readFile('netlify.toml','utf8');assert.ok(config.includes('status = 404'));assert.ok(config.includes('/gpx-api/*'),'Existing GPX proxy preserved');
const robots=await readFile('dist/robots.txt','utf8');assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));assert.ok(robots.includes('User-agent: OAI-SearchBot\nAllow: /'));
for(const path of ['/legal/','/privacy/','/cookies/','/ordering/']){const html=await readFile(resolve('dist','.'+path,'index.html'),'utf8');assert.ok(html.includes('noindex,follow'),`${path}: legal page should not be indexed`);}
for(const path of ['/legal/','/privacy/','/ordering/']){const html=await readFile(resolve('dist','.'+path,'index.html'),'utf8');assert.ok(html.includes('EMS International Kft.'),`${path}: brand owner missing`);}
console.log(`SEO checks passed: ${urls.length} prerendered pages, unique metadata, structured data, internal links, images, GPX links, sitemap and 404 configuration.`);

for (const directory of ['dist/routes', 'dist/jerseys']) {
 for (const name of await readdir(directory)) {
  if (name.endsWith('.webp')) assert.ok((await stat(`${directory}/${name}`)).size > 1000, `Empty or truncated image: ${name}`);
 }
}
