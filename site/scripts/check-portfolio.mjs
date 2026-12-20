import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { join } from "node:path";

const root = ".sites-public";
const origin = "https://abdiel.works";
const sitemap = await readFile(join(root, "sitemap.xml"), "utf8");
const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([,url])=>new URL(url).pathname);
assert.equal(new Set(paths).size,paths.length);
assert.equal(paths.filter(p=>p.startsWith("/projects/") && p!=="/projects/").length,7);
const pages = new Map(await Promise.all(paths.map(async path=>[path, await readFile(join(root,path,"index.html"),"utf8")])));
const titles = new Set();
const descriptions = new Set();
const links = new Map();
for (const [path,html] of pages) {
  assert.doesNotMatch(html,/awam|95% less time|berkurang 95%/i,path);
  const url = origin+path;
  const title = html.match(/<title>(.+?)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title),path);
  titles.add(title);
  assert.ok(html.includes('<link rel="canonical" href="'+url+'"'),path);
  assert.equal(html.match(/<h1[\s>]/g)?.length,1,path);
  assert.doesNotMatch(html,/noindex|undefined|NaN/);
  assert.doesNotMatch(html,/\bSDM\b|\*\*|30 articles|30 pasal|86% less|latency fell 47%/,path);
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  const person = data["@graph"].find(x=>x["@type"]==="Person");
  assert.equal(person["@id"],origin+"/#person");
  assert.equal(new Set(person.sameAs).size,8);
  const id = path.startsWith("/id/");
  const route = path==="/id/manajemen-proyek-ai/" ? "/ai-project-manager/" : id ? path.slice(3) : path;
  const pageLang = id ? "id" : "en";
  assert.ok(html.includes(`<html lang="${pageLang}">`),path);
  if(id) {
    const page = data["@graph"].find(x=>x.url===url && x.inLanguage==="id");
    const description = html.match(/name="description" content="([^"]+)"/)?.[1];
    assert.ok(description && !descriptions.has(description),path);
    descriptions.add(description);
    assert.equal(page?.description,description,path);
    assert.equal(page.author["@id"],person["@id"],path);
    assert.ok(person.description.includes("AI Engineer"),path);
    assert.equal(person.mainEntityOfPage["@id"],origin+"/id/#profile");
    for(const prefix of ["og","twitter"]) {
      assert.ok(html.includes(`${prefix}:description" content="${description}"`),path);
      assert.ok(html.includes(`${prefix}:title" content="${title}"`),path);
    }
    assert.doesNotMatch(html,/Professional proof|Career path from|Selected professional|Central Java|photographs"|Spam protection|Leave this empty/);
    if(route==="/projects/") {
      const urls=page.mainEntity.itemListElement.map(entry=>entry.url);
      assert.deepEqual(urls,[...html.matchAll(/class="listing" href="([^"]+)"/g)].map(m=>origin+m[1]));
      assert.equal(new Set(urls).size,7);
    }
    if(route==="/research/") {
      const papers=data["@graph"].filter(x=>x["@type"]==="ScholarlyArticle");
      assert.equal(papers.length,2);
      for(const paper of papers) {
        assert.ok(html.includes('href="'+paper.url+'"')||html.includes('href="'+paper["@id"]+'"'));
        assert.equal(paper.author[0]["@id"],person["@id"]);
      }
    }
  }
  for (const lang of ["en","id","x-default"]) {
    const dest = lang==="id" && route==="/ai-project-manager/" ? "/id/manajemen-proyek-ai/" : (lang==="id" ? "/id" : "") + route;
    assert.ok(pages.has(dest) && html.includes(`hreflang="${lang}" href="${origin}${dest}"`),path);
  }
  if(route==="/ai-project-manager/"){
    assert.ok(html.includes('href="'+(id?"/ai-project-manager/":"/id/manajemen-proyek-ai/")+'"'),path);
    assert.equal(new Set([...html.matchAll(/href="(?:\/id)?\/projects\/([^/"]+)\/"/g)].map(m=>m[1])).size,4);
  }
  const nav = html.match(/<nav id="main-links"[^>]*>(.*?)<\/nav>/)?.[1];
  assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),
    ["/about/","/projects/","/research/","/speaking/","/#contact"].map(p=>(id?"/id":"")+p),path);
  assert.doesNotMatch(html,/View project|<!-- case link -->/);
  if(route==="/"){
    for(const term of ["98%","91%","69%","47",id?"0,734":"0.734",id?"0,93":"0.93"])
      assert.ok(html.includes(term),path+" missing "+term);
    assert.equal((html.match(/class="scene-link study-link"/g)||[]).length,7);
    const cards=[...html.matchAll(/<ul class="scene-contributions">([\s\S]+?)<\/ul>/g)];
    assert.equal(cards.length,7);
    for(const [,list] of cards) assert.equal([...list.matchAll(/<li[ >]/g)].length,3);
  } else if(route.startsWith("/projects/")&&route!=="/projects/"){
    assert.ok(html.includes(id?"Studi kasus terkait":"Related case study"),path);
    if(route==="/projects/on-premise-rag/"){
      assert.equal(html.match(/<figure class="plot">/g)?.length,5);
      for(const term of ["51%","69%","70%","91%","83%","42%","92%","19/60","60/60","47/47","31/34",id?"3.500":"3,500",id?"3.959":"3,959"])
        assert.ok(html.includes(term),path+" missing "+term);
    }
    assert.doesNotMatch(html,/scene-contributions|scene-description/);
    assert.ok(html.includes('class="flow'),path);
  }
  const edges = [];
  for (const [,target] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const to = new URL(target,url);
    if (to.origin!==origin) continue;
    if (to.pathname.endsWith("/")) {
      assert.ok(pages.has(to.pathname),path+" -> "+target);
      if (to.hash) assert.ok(pages.get(to.pathname).includes('id="'+to.hash.slice(1)+'"'),target);
      if (!target.startsWith("http")) edges.push(to.pathname);
    } else await access(join(root,to.pathname));
  }
  links.set(path,edges);
}
const reached = new Set(["/"]);
for(const p of reached) for(const dest of links.get(p)) reached.add(dest);
assert.equal(reached.size,pages.size,"Orphaned page");
console.log("Checked canonical URLs, titles, JSON-LD, assets and links on",pages.size,"pages.");
