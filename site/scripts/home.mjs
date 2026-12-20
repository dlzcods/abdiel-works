import { localized } from "./projects-id.mjs";

import { navigation, mastAssets } from "./navigation.mjs";

export const cardPattern = /<article data-path="([^"]+)" class="portfolio-scene [\s\S]*?<\/article>/g;

export function homePage(template, projects, id) {
  const home = template.replace("</head>",mastAssets+"\n</head>")
    .replace("<!-- main navigation -->",navigation("/",id))
    .replace(cardPattern,(card,url)=>{
      const p=projects.find(item=>item.path===url);
      if(id) {
        const data=localized[p.scene];
        let i=0;
        card=card.replace(/(<p class="cap">\d+ · ).*?<\/p>/,`$1${data.status}</p>`)
          .replace(/<h3>.*?<\/h3>/,`<h3>${p.idTitle}</h3>`)
          .replace(/<p class="scene-description">.*?<\/p>/,`<p class="scene-description">${data.summary}</p>`)
          .replace(/(<li[^>]*>).*?<\/li>/g,(_,open)=>open+data.bullets[i++].replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>")+"</li>")
          .replace(/(<a class="scene-link"[^>]*>).*?<\/a>/,`$1${data.sourceLabel||""}</a>`)
          .replace(/alt="[^"]+"/, 'alt=""');
      }
      const label=id?"Baca studi kasus":"Read case study";
      return card.replace("<!-- case link -->",
        `<a class="scene-link study-link" href="${id?'/id':''}${url}" aria-label="${label}: ${id?p.idTitle:p.title}">${label}</a>`);
    });
  // Legacy hidden metrics are not part of either public page.
  if(!id) return home.replace(/<div class="professional-deliveries [^>]+hidden[\s\S]*?(?=<div class="gate reveal")/,"");
  const url = "https://abdiel.works/id/";
  const title = "Muhammad Abdiel Al Hafiz | AI Engineer di Indonesia";
  const desc = "Portofolio Muhammad Abdiel Al Hafiz, AI Engineer dan Project Manager di Indonesia. Studi kasus RAG, riset evaluasi LLM, dan seminar AI di Purwokerto.";
  const result=home.replace('lang="en"','lang="id"')
    .replace(/(rel="canonical" href="|property="og:url" content=")[^"]+/g,`$1${url}`)
    .replace('content="en_US"','content="id_ID"')
    .replace(/<title>.*?<\/title>/,`<title>${title}</title>`)
    .replace(/((?:og|twitter):title" content=")[^"]+/g,`$1${title}`)
    .replace(/("(?:og:|twitter:)?description" content=")[^"]+/g,`$1${desc}`)
    .replace(/(image:alt" content=")[^"]+/g,"$1Portofolio Muhammad Abdiel Al Hafiz dengan ilustrasi evaluasi AI")
    .replace(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/,(_,json)=>{
      const data=JSON.parse(json);
      const page=data["@graph"].find(item=>item["@type"]==="ProfilePage");
      const person=data["@graph"].find(item=>item["@type"]==="Person");
      Object.assign(page,{url,"@id":url+"#profile",inLanguage:"id",name:title,description:desc,author:page.mainEntity});
      Object.assign(person,indonesianPerson(person));
      return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
    })
    .replace(/<button class="human-mark"[^>]*hidden>[\s\S]*?<\/button>/,"")
    .replace(/<div class="board-shell [^>]+hidden[\s\S]*?(?=<div class="ascii-chapter-ripple")/,"")
    .replace(/<div class="professional-deliveries [^>]+hidden[\s\S]*?(?=<div class="gate reveal")/,"")
    .replace(/<div class="hero-copy">[\s\S]*?<\/div>/,`<div class="hero-copy">
          <h1 class="hero-headline">
            <span class="h-line reveal">Saya memimpin tim dan membangun AI.</span>
            <span class="h-line h-line-2 reveal delay-1">Keduanya butuh arah yang jelas.</span>
          </h1>
          <p class="manifesto reveal delay-2">
            Saya AI Engineer dan Project Manager di Indonesia. Di <a href="https://perfect10.id/about" target="_blank" rel="noopener">PERFECT10 AI ↗</a>, saya memimpin proyek untuk klien di Prancis dan Australia, sekaligus membangun sistem RAG dan AI agent, mengevaluasi LLM, dan mengoptimalkan inferensi on-premise.
            <a class="hero-work-link" href="#work">Lihat proyek saya <span aria-hidden="true">↗</span></a>
          </p>
        </div>`)
    .replace(/<h2 class="turn-heading[\s\S]*?<\/div>/,`<h2 class="turn-heading reveal">
          <span class="turn-context">Dengan AI, menulis kode makin mudah.</span>
          <span class="turn-shift">Yang sulit justru menentukan apa yang perlu dibangun.</span>
          <span class="turn-decision">Di situlah peran saya berubah.</span>
        </h2>
        <div class="prose turn-story">
          <p class="reveal">Dulu, sebagian besar waktu saya habis untuk menulis kode. Sekarang, sebelum tim mulai mengerjakan sebuah fitur, saya mengajak mereka membahas dua hal: bagaimana kita tahu hasilnya bisa dipercaya, dan kapan manusia perlu turun tangan?</p>
        </div>`)
    .replace(/(<div class="professional-intro reveal">\s*<p>)[\s\S]*?<\/p>/,`$1Sejak <strong>Februari 2025</strong>, saya mengerjakan proyek AI, mulai dari pengenalan teks di gambar (OCR) hingga pencarian dokumen. Sekarang saya juga menentukan lingkup proyek dan risiko teknis bersama klien. Untuk satu proyek yang hasilnya harus bisa diaudit, saya memilih melatih ulang model OCR dan menetapkan kapan hasilnya perlu diperiksa manusia.</p>`)
    .replace(/(js\/(?:main|contact)\.js\?v=)[^"]+/g,(_,path)=>path+"20261213id")
    .replace('href="/about/#profiles"','href="/id/about/#profiles"')
    .replace(/aria-label="([^"]+?) photographs"/g,'aria-label="Dokumentasi $1"')
    .replace(/(<img src="\/assets\/(?:speaker|championships)-web\/[^"]+"[^>]*?alt=")[^"]+"/g,(_,tag)=>{
      const key=tag.split("/assets/")[1].split(".webp")[0];
      if(!photos[key]) throw Error("Missing Indonesian alt text: "+key);
      return tag+photos[key]+'"';
    });
  return Object.entries(copy).reduce((html,[from,to])=>html.replaceAll(from,to),result);
}

export function indonesianPerson(person) {
  return {...person,
    description:"AI Engineer dan Project Manager di PERFECT10 AI, Indonesia. Muhammad Abdiel Al Hafiz mengembangkan sistem RAG dan meneliti cara mengevaluasi model bahasa.",
    mainEntityOfPage:{"@id":"https://abdiel.works/id/#profile"},
    knowsAbout:["Manajemen proyek AI","Retrieval-Augmented Generation (RAG)","Computer vision","Fine-tuning","Evaluasi LLM","LLM-as-a-Judge","Agent harness","Inferensi LLM on-premise","SGLang","Human-in-the-loop"],
  };
}

const copy = {
  "Muhammad Abdiel Al Hafiz speaking at a university session.":"Muhammad Abdiel Al Hafiz saat mengisi seminar di kampus.",
  "The turn":"Titik Balik",
  "Professional proof":"Ringkasan pengalaman",
  "Career path from delivered AI engineering work to the current AI Project Manager role":"Perjalanan karier sebagai AI Engineer dan Project Manager",
  "Trunojoyo Madura University · East Java":"Universitas Trunojoyo Madura · Jawa Timur",
  "Telkom Purwokerto University · Central Java":"Telkom University Purwokerto · Jawa Tengah",
  "Klabat University · North Sulawesi":"Universitas Klabat · Sulawesi Utara",
  "Jenderal Soedirman University":"Universitas Jenderal Soedirman, Purwokerto",
  "Central Java, Indonesia":"Jawa Tengah",
  "Dec 2025":"Des 2025", "Leave this empty":"Kosongkan kolom ini","Spam protection":"Perlindungan dari spam",
  "AI and feed literacy session":"sesi literasi AI", "School session":"School", "Event 9 session":"Event 9",
  "aria-roledescription=\"carousel\"":"aria-roledescription=\"galeri foto\"",
  "Professional record · separated from independent work":"Pengalaman kerja",
  "Professional record":"Pengalaman kerja",
  "Delivery experience before the title changed.":"Dari OCR ke manajemen proyek AI.",
  "Current chapter":"Saat ini", "May 2026":"Mei 2026", "Present":"Sekarang",
  "~2 yrs":"±2 th", "Career timestamp":"Pengalaman", ">Experience<":">Pengalaman<", "Projects delivered":"Proyek selesai",
  "Companies":"Perusahaan", "Delivered":"Selesai", ">Built<":">Selesai<",
  "In progress":"Saat ini","Multimodal workflows":"Alur kerja multimodal",
  "Selected work · evidence inspected":"Proyek pilihan","Selected work":"Proyek pilihan",
  "Client delivery":"Klien", "Independent work":"Mandiri","Client projects":"Proyek klien",
  "Independent projects":"Proyek mandiri", "AI research and prototypes.":'Eksperimen dan <a href="/id/research/">publikasi ilmiah</a> bersama tim riset.',
  "Projects I led at Perfect10. Names withheld for confidentiality.":"Proyek yang saya pimpin di Perfect10. Nama klien dan produk dirahasiakan.",
  "Research note / Explainability":"Catatan riset / Interpretasi model",
  "What Grad-CAM highlighted in an Alzheimer’s classification experiment":"Apa yang disorot Grad-CAM dalam eksperimen klasifikasi Alzheimer",
  "Read note":"Baca catatan", "Field record":"Kegiatan",
  "Built under pressure. Explained in public.":"Lomba pemrograman dan seminar AI.",
  "Competitions tested the team. Invited sessions tested whether I could explain the decisions without hiding behind model jargon.":'Bersama tim Jaya Koding, saya mengikuti lomba pemrograman di tiga kampus. Saya juga menjadi <a href="/id/speaking/">pembicara AI di Purwokerto dan Purbalingga</a>.',
  "Team execution":"Kompetisi", "Three placements with Jaya Koding":"Tiga penghargaan bersama Jaya Koding",
  "Two first places. One second place. One team shipping against the clock.":"Dua kali juara pertama dan satu kali juara kedua.",
  "1st ·":"Juara 1 ·", "2nd ·":"Juara 2 ·", "Read story":"Baca cerita",
  "Public communication":"Sesi berbagi","Selected invited sessions, one recurring question":"AI di sekolah dan kampus",
  "How do people decide what to trust when AI is involved?":"Dari rekomendasi TikTok sampai cara mengenali deepfake.",
  "AI &amp; feed literacy session":"Literasi AI dan media sosial",
  "Why is my TikTok FYP so strange?":"Kenapa FYP TikTok saya aneh?",
  "Hosted with KKN Kelompok 100 Desa Tegalpingen, Muhammadiyah University of Purwokerto":"Bersama KKN Kelompok 100 Desa Tegalpingen, Universitas Muhammadiyah Purwokerto",
  "Field proof · verified":"Dokumentasi kegiatan", "Get in touch.":"Hubungi saya.",
  "For AI projects, talks, and workshops.":"Untuk proyek AI, seminar, dan lokakarya.",
  "For speaking invitations, include the date, audience, and format.":"Untuk undangan pembicara, sertakan tanggal, peserta, dan format acara.",
  "More profiles":"Profil lainnya","Your name":"Nama","Your email":"Email",
  "What would you like to talk about?":"Apa yang ingin Anda bahas?", "Send message":"Kirim pesan",
  "Final round, with the code and decisions exposed":"Babak final dan keputusan tim",
  "First place in Programming Problem Solving":"Juara pertama Programming Problem Solving",
  "The team with the FAST 2024 trophy":"Bersama tim dan piala FAST 2024",
  "After the final round, still one team":"Usai babak final",
  "Awarding day at INVFEST X ISF 9.0":"Pengumuman pemenang INVFEST X ISF 9.0",
  "Jaya Koding named first in Web Programming":"Jaya Koding menjuarai Web Programming",
  "Behind the submission, one table and too many cables":"Di balik layar persiapan lomba",
  "Second place at PROXOCORIS International 2025":"Juara kedua PROXOCORIS International 2025",
  "AI works behind the screen. The conversation started with their own feeds.":"Percakapan tentang AI dimulai dari beranda mereka sendiri.",
  "The room brought the real examples, not just the slides.":"Contoh dari pengalaman peserta.",
  "What we watch, skip, search, like, and repost becomes a signal.":"Apa yang ditonton, dilewati, dan dibagikan menjadi sinyal.",
  "In conversation about AI, creativity, and manipulation":"Diskusi tentang AI, kreativitas, dan manipulasi",
  "Breaking down a real deepfake case":"Membahas contoh deepfake",
  "Session closed, evidence kept":"Penutupan acara",
  "Putting real cases behind the AI hype":"Membahas penggunaan AI lewat kasus nyata",
  "Closing the session with the host team":"Penutupan bersama panitia",
  "From generative AI to systems that take action":"Dari AI generatif ke sistem yang bisa bertindak",
};

const photos = {
  "championships-web/fast-1":"Tim Jaya Koding menyelesaikan soal di panggung final FAST 2024.",
  "championships-web/fast-2":"Tim Jaya Koding menerima piala dan sertifikat juara pertama FAST 2024.",
  "championships-web/fast-3":"Anggota tim duduk bersama dengan piala FAST 2024.",
  "championships-web/fast-4":"Ketiga anggota Jaya Koding usai final FAST 2024.",
  "championships-web/telkom-2":"Jaya Koding bersama peserta lain saat pengumuman pemenang INVFEST X ISF 9.0.",
  "championships-web/telkom-1":"Tim Jaya Koding meraih juara pertama Web Programming di Purwokerto.",
  "championships-web/proxocoris-bts":"Tim menyiapkan laptop untuk PROXOCORIS International 2025.",
  "championships-web/proxocoris-1":"Jaya Koding meraih juara kedua PROXOCORIS International 2025.",
  "speaker-web/smp-pengadegan-1":"Abdiel menjelaskan cara kerja AI kepada siswa SMP Negeri 1 Pengadegan.",
  "speaker-web/smp-pengadegan-2":"Siswa mengikuti sesi literasi AI di laboratorium komputer SMP Negeri 1 Pengadegan.",
  "speaker-web/smp-pengadegan-3":"Abdiel berdiskusi dengan siswa tentang rekomendasi konten media sosial.",
  "speaker-web/sds-1":"Abdiel menjadi pembicara di Soedirman Digital School.",
  "speaker-web/sds-2":"Abdiel membahas contoh deepfake dan misinformasi di Universitas Jenderal Soedirman.",
  "speaker-web/sds-3":"Abdiel menerima sertifikat pembicara di Soedirman Digital School.",
  "speaker-web/telkom-1":"Muhammad Abdiel Al Hafiz membahas penerapan AI di Telkom University Purwokerto.",
  "speaker-web/telkom-2":"Abdiel menerima sertifikat pembicara Software Engineering Event 9.",
  "speaker-web/telkom-3":"Abdiel membandingkan AI generatif dan agen AI di Telkom University Purwokerto.",
};
