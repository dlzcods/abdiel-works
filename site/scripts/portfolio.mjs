import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { deliveryPage } from "./delivery.mjs";
import { notes } from "./project-notes.mjs";

import { cardPattern, homePage, indonesianPerson } from "./home.mjs";
import { navigation, mastAssets, localPath, pmRoute } from "./navigation.mjs";
import { study } from "./studies.mjs";
import { localized } from "./projects-id.mjs";

const origin = "https://abdiel.works";
const escape = text => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const match = (html, pattern) => {
  const result = html.match(pattern);
  if (!result) throw new Error(`Portfolio template no longer matches ${pattern}`);
  return result[1];
};
const portrait = "/assets/portrait/abdiel-speaking-cutout.webp";
const speaker = "/assets/speaker-web/telkom-1.webp";
const link = (path, label) => `<a href="${escape(path)}">${escape(label)}</a>`;
const section = (heading, body) => `<section><h2>${escape(heading)}</h2><div>${body}</div></section>`;
const row = (url, title, text) => `<div class="entry"><h3>${link(url,title)}</h3><p>${escape(text)}</p></div>`;

function getProjects(home) {
  const cards = [...home.matchAll(cardPattern)];
  const projects = cards.map(([html, path]) => {
    const scene = match(html, /data-scene="(\w+)"/);
    if (!notes[scene]) throw new Error("Missing project notes: " + scene);
    return {
      ...notes[scene], scene,
      path,
      status: match(html, /<p class="cap">\d+ · (.*?)<\/p>/),
      description: match(html, /<p class="scene-description">(.*?)<\/p>/),
      image: match(html, /<img src="(\/assets\/[^"]+)"/),
      source: html.match(/<a class="scene-link" href="(https:[^"]+)".*?>(.*?)<\/a>/)?.slice(1),
    };
  });
  if (new Set(projects.map(p => p.scene)).size !== Object.keys(notes).length) throw new Error("Missing projects");
  return projects;
}

export async function buildPortfolio(output) {
  const home = await readFile(join(output, "index.html"), "utf8");
  const projects = getProjects(home);
  const graph = JSON.parse(match(home, /<script type="application\/ld\+json">([\s\S]+?)<\/script>/))["@graph"];
  const sourcePerson = graph.find(item => item["@type"] === "Person");
  const author = { "@id": sourcePerson["@id"] };
  const analytics = match(home, /(<!-- Google tag[\s\S]*?<\/script>\s*<script>[\s\S]*?<\/script>)/);
  const beacon = match(home, /(<!-- Cloudflare Web Analytics -->[\s\S]*?<!-- End Cloudflare Web Analytics -->)/);
  const paths = new Set();
  for (const id of [false,true]) {
    const person = id ? indonesianPerson(sourcePerson) : sourcePerson;
    const local = path => localPath(path,id);
    const t = (a,b) => id ? b : a;
    const homePath=local("/");
    paths.add(homePath);
    await mkdir(join(output,homePath),{recursive:true});
    await writeFile(join(output,homePath,"index.html"),homePage(home,projects,id));

  async function page(route, { title, heading = title, description, intro = description, image, imageAlt = "", visual, body, label, mainEntity, type = "WebPage", entities = [] }) {
    const path=local(route);
    if (paths.has(path)) throw new Error("Duplicate path " + path);
    paths.add(path);
    const url = origin + path;
    const lang = id ? "id" : "en";
    const project = route.startsWith("/projects/") && route !== "/projects/";
    const crumbs = [[homePath, "Abdiel"], ...(project ? [[local("/projects/"), t("Projects","Proyek")]] : []), [path, heading]];
    const data = {
      "@context": "https://schema.org",
      "@graph": [
        graph.find(item => item["@type"] === "WebSite"), person,
        { "@type": type, "@id": url + "#page", url, name: title, description, inLanguage: lang,
          isPartOf: { "@id": origin + "/#website" }, author,
          ...(type === "ProfilePage" ? { mainEntity: author } : {}),
          ...(mainEntity ? { mainEntity } : {}),
          ...(entities.length ? { mentions: entities.map(item => ({ "@id": item["@id"] })) } : {}),
          breadcrumb: { "@id": url + "#breadcrumb" } },
        { "@type": "BreadcrumbList", "@id": url + "#breadcrumb", itemListElement: crumbs.map(([href,name],i) =>
          ({ "@type": "ListItem", position: i+1, name, item: origin + href })) },
        ...entities,
      ],
    };
    const fullTitle = escape(title + " | " + (id && title.length>36 ? "M. Abdiel Al Hafiz" : person.name));
    const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${fullTitle}</title>
<meta name="description" content="${escape(description)}">
<meta name="author" content="${person.name}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${origin+route}">
<link rel="alternate" hreflang="id" href="${origin+localPath(route,true)}">
<link rel="alternate" hreflang="x-default" href="${origin+route}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${id ? 'id_ID' : 'en_US'}">
<meta property="og:title" content="${fullTitle}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${origin + (image || '/assets/og-v2.png')}">
<meta name="twitter:card" content="summary_large_image">${id?`
<meta name="twitter:title" content="${fullTitle}">
<meta name="twitter:description" content="${escape(description)}">
<meta name="twitter:image" content="${origin + (image || '/assets/og-v2.png')}">`:""}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=switzer@400,500,600,700&amp;display=swap">
<link rel="stylesheet" href="/css/portfolio.css?v=20261227a">
${mastAssets}
<script type="application/ld+json">${JSON.stringify(data).replaceAll("<","\\u003c")}</script>
${analytics}
</head>
<body>
${navigation(route,id)}
<main>
<div class="lead${visual?" has-figure":""}">
<div><div class="label">${label}</div><h1>${escape(heading)}</h1><p>${escape(intro)}</p></div>
${visual || (image ? `<img src="${image}" alt="${escape(imageAlt)}" fetchpriority="high" class="${image===portrait?'portrait':''}">` : "")}
</div>
${body}
</main>
<footer><a href="${homePath}">${person.name}</a><a href="${homePath}#contact">${id ? 'Hubungi saya' : 'Get in touch'}</a></footer>
${beacon}
</body></html>`;
    await mkdir(join(output, path), { recursive: true });
    await writeFile(join(output, path, "index.html"), html);
  }

  const [judges,vision,legal] = ["judges","vision","legal"].map(key=>projects.find(p=>p.scene===key));
  const paper = {
    "@type":"ScholarlyArticle", "@id":"https://doi.org/10.37859/seis.v6i2.11478",
    name: "Mitigasi Bias Large Language Model Melalui Human-in-the-Loop pada Automated Essay Scoring Berbasis Esai IELTS-like",
    url: judges.source[0], author:[author, {"@type":"Person",name:"M. Syaiful Amin"}],
  };
  const legalPaper = {
    "@type":"ScholarlyArticle","@id":"https://doi.org/10.63547/jiite.v3i1.113",
    name:"Iterative Query Reformulation Berbasis LLM Untuk Temu Balik Artikel Hukum Indonesia",
    url:legal.source[0],author:[author,...["Bayu Kusuma Wardana","Surya Harwindu Putra Wibawa","Muhammad Zhiya Ulhaq",
      "Muhami Jauza Alma Ramadhan","Noval Esa Ramdani","Evan Prima Mangku Leksana"].map(name=>({"@type":"Person",name}))],
  };
  const repo = { "@type":"SoftwareSourceCode", "@id":vision.source[0], codeRepository:vision.source[0], name:t(vision.title,vision.idTitle) };

  function listing(p) {
    return `<a class="listing" href="${local(p.path)}">
      <canvas data-ascii="${p.scene}" aria-hidden="true"></canvas>
      <div><h3>${escape(id?p.idTitle:p.title)}</h3><p>${escape(id?localized[p.scene].question:p.question)}</p></div>
      <span aria-hidden="true">↗</span></a>`;
  }
  const collection=(heading,items)=>`<section class="catalog"><h2>${heading}</h2><div>${items.map(listing).join("")}</div></section>`;
  const cases = projects.slice(0,4);
  const research = projects.slice(4);
  const deliveryLink = link(local(pmRoute),t("How I manage AI projects","Manajemen proyek AI"));
  await page(pmRoute,deliveryPage({local,t,section,link,row}));
  await page("/projects/",{
    mainEntity:id ? {"@type":"ItemList",numberOfItems:projects.length,
      itemListElement:[...cases,...research].map((p,i)=>({"@type":"ListItem",position:i+1,name:p.idTitle,url:origin+local(p.path)}))} : null,
    title:t("AI engineering projects in Indonesia","Portofolio AI Engineer: RAG dan evaluasi LLM"),heading:t("Projects","Proyek AI pilihan"),
    label:t("Portfolio · Indonesia","Portofolio · Indonesia"),type:"CollectionPage",
    description:t("Explore RAG, LLM evaluation and computer vision through seven case studies. Client names are withheld.","Tujuh proyek AI Muhammad Abdiel Al Hafiz, dari pencarian pasal di server klien hingga uji konsistensi nilai esai dan klasifikasi foto retina."),
    intro:id?"Empat proyek klien dan tiga riset, lengkap dengan proses dan hasilnya. Nama klien dan produk dirahasiakan.":undefined,
    body:collection(t("Client case studies","Studi kasus klien"),cases)+
      collection(t("Research case studies","Studi kasus riset"),research)+section(t("Project management","Manajemen proyek"),deliveryLink)+
      '<script type="module" src="/js/project-ascii.js?v=20261227b"></script>',
  });
  for (const original of projects) {
    const p = id ? {...original,...localized[original.scene]} : original;
    const name=id?p.idTitle:p.title;
    const content=study(p,id,section);
    const related = {inference:legal, legal:cases[0], vision:judges, judges:cases[2],
      assessment:judges, investigation:cases[0], creator:cases[3]}[p.scene];
    const role = p.scene==="inference" ? "AI Project Manager + AI Engineer" :
      cases.includes(original) ? "AI Project Manager" : t("Researcher + Engineer","Peneliti + Engineer");
    await page(p.path,{
      title:id?p.title:name, heading:p.question, description:id?p.description:p.meta, intro:content.intro, image:p.image, visual:content.visual,
      label:`${link(local("/projects/"),t("Projects","Proyek"))} / ${escape(name)} · ${role}`,
      entities:p.scene==="judges"?[paper]:p.scene==="vision"?[repo]:p.scene==="legal"?[legalPaper]:[],
      body:content.body+(id && p.scene==="legal" ? section("Publikasi",`<p>${link(legal.source[0],legalPaper.name)}. Muhammad Abdiel Al Hafiz dan tim, Journal of Informatics and Interactive Technology.</p>`) :
        id && p.scene==="judges" ? section("Publikasi",`<p>${link(judges.source[0],paper.name)}. Muhammad Abdiel Al Hafiz dan M. Syaiful Amin, Universitas Amikom Purwokerto.</p>`) : "")+section(t("Related case study","Studi kasus terkait"),link(local(related.path),id?related.idTitle:related.title))+section(t("Explore","Tentang proyek"),`<div class="network-links">
        <span class="record-date">${escape(p.status)}</span>
        ${p.source&&(!id||p.scene==="vision")?link(p.source[0],id?p.sourceLabel:p.source[1]):""}
        ${id ? link(local(p.scene==="judges"||p.scene==="vision"||p.scene==="legal"?"/research/":"/about/"),p.source?"Riset dan publikasi":"Profil Abdiel") : ""}${link(local("/projects/"),t("All projects","Semua proyek"))}</div>`),
    });
  }
  const socials = Object.fromEntries(person.sameAs.map(url=>[new URL(url).hostname.replace(/^www\./,""),url]));
  const profiles = list => `<nav class="networks">${list.map(([host,name])=>link(socials[host],name)).join("")}</nav>`;
  const short = profiles([["instagram.com","Instagram"],["youtube.com","YouTube"],["threads.com","Threads"],["linkedin.com","LinkedIn"],["tiktok.com","TikTok"]]);
  const dev = profiles([["github.com","GitHub"],["huggingface.co","Hugging Face"],["dev.to","DEV Community"]]);
  const podcast = "https://youtu.be/k1U3adoeN4s";

  await page("/about/",{
    title:t("AI engineer and project manager in Indonesia","Profil AI Engineer dan Project Manager"),
    imageAlt:id?"Muhammad Abdiel Al Hafiz saat menjadi pembicara di kampus.":"",
    intro:id?"Saya bekerja sebagai AI Engineer dan Project Manager di PERFECT10 AI. Untuk klien di Prancis dan Australia, saya memimpin tim dari pembahasan kebutuhan sampai pengujian bersama pengguna.":undefined,
    heading:person.name,label:t("About · Indonesia","Tentang · Indonesia"),image:portrait,type:"ProfilePage",
    description:t("I’m an AI engineer and project manager in Indonesia. At PERFECT10 AI, I lead projects for clients in France and Australia.","Pengalaman Muhammad Abdiel Al Hafiz sebagai AI Engineer dan Project Manager, dari OCR hingga RAG, serta riset di Universitas Amikom Purwokerto."),
    body:section(t("Engineering and delivery","Dari OCR ke RAG"),`<p>${t("I started in computer vision and OCR at Kana Services and worked on multimodal workflows at Bsmart A.I. In May 2026, I joined PERFECT10 AI. I now manage project scope and acceptance testing alongside hands-on engineering.","Di Kana Services, saya mengerjakan computer vision dan pengenalan teks (OCR). Di Bsmart A.I., saya mengembangkan sistem multimodal. Saya bergabung dengan PERFECT10 AI pada Mei 2026. Di salah satu proyek, saya membangun modul pencarian pasal dan menguji apakah jawaban model sesuai dengan isi peraturan.")}</p>
    <p>${deliveryLink}</p><p>${link(local("/projects/on-premise-rag/"),t("How I evaluated a RAG system","Hasil uji RAG dengan 137 pertanyaan klien"))}</p>`)+
    section(t("Delivery highlights","Hasil proyek"),`<p>${t("Since February 2025, work across three companies has covered 10+ AI projects.","Sejak Februari 2025, pengalaman di tiga perusahaan mencakup 10+ proyek AI.")}</p><ul>
      <li>${t("Legal document OCR: model training took 50% less time. In a separate prototype, PaddleOCR and fixed rules extracted fields without generative AI.","OCR dokumen hukum: waktu pelatihan model berkurang 50%. Dalam prototipe terpisah, PaddleOCR dan aturan baku mengambil data tanpa AI generatif.")}</li>
      <li>${t("Data preparation: internal tools cut the time needed to label data by 30%.","Persiapan data: alat internal memangkas waktu pelabelan data sebesar 30%.")}</li>
      <li>${t("Multimodal campaigns: running tasks in parallel reduced generation time by 30%.","Kampanye multimodal: pemrosesan paralel mengurangi waktu pembuatan materi kampanye sebesar 30%.")}</li>
    </ul>`)+
    '<div id="profiles">'+section(t("Research and code","Riset di Purwokerto"),`${id?"<p>Di Universitas Amikom Purwokerto, saya meneliti dua masalah yang sering muncul saat memakai model bahasa. Bagaimana mencari artikel hukum kalau pengguna tidak tahu istilah resminya? Seberapa konsisten nilai dari AI untuk esai yang sama?</p>":""}<p>${link(local("/research/"),t("LLM evaluation and computer vision research","Publikasi, hasil eksperimen, dan kode"))}</p>${dev}`)+'</div>'+
    section(t("Short videos and talks","Video dan sesi berbagi"),`<p>${t("I explain AI in Indonesian. One of my short videos follows a refund request to show how an agent uses a store policy and an order lookup.","“Pesanan ini masih bisa direfund?” Di salah satu video pendek, saya memakai pertanyaan ini untuk menjelaskan cara agen AI mengecek aturan toko dan tanggal pembelian sebelum menjawab.")}</p>${id?`<p>${link(local("/speaking/"),"Seminar AI dan podcast di Purwokerto")}</p>`:""}${short}`),
  });
  await page("/research/",{
    title:t("AI research: LLM evaluation and computer vision","Riset AI: penilaian esai dan RAG hukum Indonesia"),heading:t("AI research","Riset dan publikasi AI"),
    label:t("Publications and experiments","Publikasi dan eksperimen"),type:"CollectionPage",
    description:t("My research looks at repeated scores, the cases a model misses and the evidence a reviewer can inspect.","Publikasi Muhammad Abdiel Al Hafiz dari Universitas Amikom Purwokerto tentang penilaian 150 esai dengan LLM dan pencarian 750 artikel hukum Indonesia."),
    intro:id?"Bersama rekan peneliti di Purwokerto, saya menguji cara model bahasa menilai esai dan mencari artikel hukum Indonesia. Saya juga bereksperimen dengan klasifikasi foto retina.":undefined,
    entities:id?[paper,legalPaper,repo]:[paper,repo],
    body:section(t("Published work","Publikasi"),
      row(paper["@id"],t(judges.title,judges.idTitle),t("M. Abdiel Al Hafiz and M. Syaiful Amin · SEIS, 2026. Two models scored the same 150 essays five times each.","SEIS · Muhammad Abdiel Al Hafiz dan M. Syaiful Amin, Universitas Amikom Purwokerto. Kami menilai 150 esai sebanyak lima kali dengan tiap model. GPT OSS 120B lebih konsisten daripada Qwen3-32B, tetapi 25,4% hasilnya tidak bisa dibaca sistem."))+
      link(local(judges.path),t("Read case study","Bandingkan nilai dari kedua model"))+
      row(legal.source[0],t(legal.title,legal.idTitle),t("Across 750 legal articles, relevant sources ranked higher after Qwen3-32B rewrote everyday queries (MRR 0.90 to 0.93).","JIITE · Muhammad Abdiel Al Hafiz dan tim. Kami menguji pencarian pada 750 artikel hukum. Setelah Qwen3-32B merumuskan ulang pertanyaan, skor Mean Reciprocal Rank naik dari 0,90 menjadi 0,93."))+
      link(local(legal.path),t("Read case study","Cara kerja pencarian dua tahap")))+
    section(t("Computer vision","Visi komputer"),row(vision.source[0],t(vision.title,vision.idTitle),t(vision.description,localized.vision.summary))+
      link(local(vision.path),t("Read case study","Bandingkan akurasi dan recall glaukoma"))+
      row(match(home,/href="(https:\/\/dev.to\/dlzcods\/how-grad-cam[^"]+)"/),t("Grad-CAM and Alzheimer’s classification","Grad-CAM dan klasifikasi Alzheimer"),t("A visual note on which regions influenced predictions in an image classification experiment.","Saya memakai Grad-CAM untuk melihat bagian gambar yang paling memengaruhi prediksi model dalam eksperimen ini."))),
  });

  const talks = [...home.split('id="speaking-record-title"')[1].matchAll(/<div class="speaker-copy">([\s\S]+?)<\/div>/g)].map(([,html])=>({
    url:match(html,/href="([^"]+)"/),title:match(html,/<strong>(.*?)<\/strong>/),
    venue:match(html,/<\/strong>\s*<span>(.*?)<\/span>/),
  }));

  const sessions = [
    ["Kenapa isi FYP TikTok tiap orang berbeda?", "SMP Negeri 1 Pengadegan, Purbalingga. Bersama siswa, saya membahas bagaimana video yang mereka tonton, lewati, atau bagikan ikut menentukan rekomendasi berikutnya."],
    ["Bagaimana mengenali deepfake?", "Soedirman Digital School, Universitas Jenderal Soedirman, Purwokerto · November 2025. Kami membahas contoh manipulasi video dan cara menyikapi konten AI yang viral."],
    ["Apa bedanya AI generatif dan agen AI?", "Software Engineering Event 9, Telkom University Purwokerto · Desember 2025. Saya membahas perbedaan antara menghasilkan jawaban dan menjalankan tugas dengan bantuan alat."],
  ];
  await page("/speaking/",{
    imageAlt:id?"Abdiel saat menjadi pembicara AI di Telkom University Purwokerto.":"",
    intro:id?"Kenapa dua teman sebangku bisa punya FYP TikTok yang berbeda? Itu salah satu pertanyaan yang saya bahas bersama siswa SMP. Di kampus, kami membedah contoh deepfake dan cara kerja agen AI.":undefined,
    title:t("AI speaker in Indonesia: Purwokerto and Purbalingga","Pembicara AI di Purwokerto dan Purbalingga"),
    heading:t("Talks and workshops","Pembicara AI di Purwokerto dan Purbalingga"),label:t("Speaking · Central Java","Pembicara · Jawa Tengah"),image:speaker,
    description:t("I speak to students about how AI systems work, from the recommendations in a social feed to agents that can take actions.","Undang Muhammad Abdiel Al Hafiz untuk seminar AI di sekolah atau kampus. Lihat sesi literasi AI di Unsoed, Telkom University Purwokerto, dan SMP di Purbalingga."),
    body:section(t("Invite me","Undang saya"),`<p>${t("Tell me who will be in the room, what you want them to learn, the format and the date.","Untuk undangan seminar atau workshop AI, beri tahu saya siapa pesertanya dan apa yang ingin mereka pelajari. Sertakan tanggal dan format acara, daring atau tatap muka.")}</p><p>${link(local("/#contact"),t("Request a session","Kirim undangan pembicara"))}</p>`)+
    section(t("Selected sessions","Materi dan dokumentasi"),talks.map((talk,i)=>id?row(talk.url,...sessions[i]):row(talk.url,talk.title,talk.venue)).join(""))+
    section(t("Podcast and videos","Podcast dan video"),row(podcast,t("SKETSA · 02","SKETSA episode 2 bersama HMPS Informatika"),t("A conversation with HMPS Informatika about programming competitions, studying with AI and preparing for Google Student Ambassador.","Saya bercerita tentang lomba pemrograman, cara belajar dengan AI, dan bagaimana catatan proyek di LinkedIn membantu saya menyiapkan wawancara Google Student Ambassador."))+short),
  });
  }
  // Derive the sitemap from emitted routes. Do not invent last-modified dates.
  await writeFile(join(output,"sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...paths].map(path=>`  <url><loc>${origin + path}</loc></url>`).join("\n")}
</urlset>
`);
}
