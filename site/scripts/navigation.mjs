export const pmRoute = "/ai-project-manager/";
export function localPath(path, id) {
  if (!id) return path;
  return path === pmRoute ? "/id/manajemen-proyek-ai/" : "/id" + path;
}

const items = [
  ["/about/", "About", "Tentang"],
  ["/projects/", "Projects", "Proyek"],
  ["/research/", "Research", "Riset"],
  ["/speaking/", "Speaking", "Pembicara"],
  ["/#contact", "Contact", "Kontak"],
];

export function navigation(path, id) {
  const prefix = id ? "/id" : "";
  const links = items.map(([url, en, indo]) => {
    const active = path === url ? ' aria-current="page"' : path.startsWith(url) ? ' aria-current="location"' : "";
    return `<a href="${prefix}${url}"${active}>${id ? indo : en}</a>`;
  });
  const language = (lang, name, url) => `<a hreflang="${lang}" lang="${lang}" aria-label="${name}" href="${url}"${url===localPath(path,id)?' aria-current="true"':''}>${lang.toUpperCase()}</a>`;
  return `<div class="mast">
    <div class="mast-inner">
      <a class="wordmark" href="${prefix}/" aria-label="Abdiel · ${id?'Beranda':'Home'}">Abdiel</a>
      <div class="languages" role="group" aria-label="${id?'Bahasa':'Language'}">
        ${language("en","English",path)}<span aria-hidden="true">/</span>${language("id","Bahasa Indonesia",localPath(path,true))}
      </div>
      <button class="menu-trigger" type="button" aria-controls="main-links" aria-expanded="false" aria-label="Menu"><span></span></button>
      <nav id="main-links" aria-label="${id?'Navigasi utama':'Main navigation'}">${links.join("")}</nav>
    </div>
  </div>`;
}

export const mastAssets = `<link rel="stylesheet" href="/css/navigation.css">
<script src="/js/navigation.js" defer></script>`;
