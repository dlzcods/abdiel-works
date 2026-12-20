import { inferenceStudy } from "./inference-study.mjs";

import { deliveryStudy } from "./delivery-study.mjs";

export function study(p,id,section) {
  const t = (en,indo) => id ? indo : en;
  const number = n => n.toLocaleString(id?"id-ID":"en-US",{maximumFractionDigits:2});
  const figure = (name,rows,note) => `<figure class="plot">
    <figcaption>${name}</figcaption>
    ${rows.map(([label,value,max=100,unit="%"])=>`<div class="measure">
      <div><span>${label}</span><strong>${number(value)}${unit}</strong></div>
      <div aria-hidden="true" class="track"><i style="width:${100*value/max}%"></i></div>
    </div>`).join("")}
    <p>${note}</p></figure>`;
  const flow = rows => `<ol class="flow${p.scene==="inference"?" routes":""}">${rows.map(([a,b,c,d])=>`<li><strong>${t(a,b)}</strong>${t(c,d)}</li>`).join("")}</ol>`;
  if(p.scene==="inference") return inferenceStudy({t,section,figure,flow});
  if(["creator","assessment","investigation"].includes(p.scene)) {
    return deliveryStudy(p.scene,{t,section,flow});
  }
  const limits = section(t("What the numbers mean","Batas pengujian"),`<p>${p.limit}</p>`);

  if(p.scene==="judges") return {
    intro:t("GPT OSS 120B graded the same essays more consistently than Qwen3-32B, but the software couldn’t read 25.4% of its scores. When should a human reviewer step in?","Dalam riset LLM-as-a-Judge bersama M. Syaiful Amin, kami meminta dua model menilai 150 esai, masing-masing lima kali. Nilai GPT OSS 120B lebih konsisten, tetapi sistem gagal membaca 25,4% hasilnya."),
    visual:figure(t("Score consistency · ICC","Konsistensi skor · ICC"),[["GPT OSS 120B",0.94,1,""],["Qwen3-32B",0.84,1,""]],t("The closer the intraclass correlation (ICC) is to 1, the more consistent the grades across runs. This does not measure agreement with a teacher.","Makin dekat koefisien korelasi intrakelas (ICC) ke 1, makin konsisten nilai antarpercobaan. Kami tidak membandingkannya dengan nilai guru di grafik ini.")),
    body:section(t("Building the grading experiment","Menyiapkan eksperimen penilaian"),
      "<p>"+t("I built the evaluation pipeline, from repeated scoring and parsing to a simulated human review queue. Each essay received five grading attempts per model. An unreadable response counted as a format failure, not a zero for the writer.","Saya membangun pipeline eksperimen dari pengulangan penilaian dan pembacaan skor hingga simulasi antrean untuk penilai manusia. Jika format jawaban gagal dibaca, yang dicatat adalah kegagalan format. Penulis esai tidak mendapat nilai nol.")+"</p>"+flow([
      ["150 essays","150 esai","IELTS-like writing from 50 respondents","Tulisan bergaya IELTS dari 50 responden"],
      ["Two models","Dua model","Five runs per model on the same essays","Lima pengulangan per model pada esai yang sama"],
      ["Human review","Tinjauan manusia","Simulated routing for low-confidence scores","Simulasi untuk memilih esai yang perlu dinilai ulang"],
    ]))+section(t("How much did the scores vary?","Seberapa jauh nilainya berubah?"),`<p>${p.decision}</p><p>${t("Of 150 essays, 81 and 123 respectively had complete sets for the five-run ICC comparison. The routing simulation used 130 and 128 essays instead. These are different subsets of the same experiment.","Dari 150 esai, masing-masing 81 dan 123 esai punya lima skor lengkap untuk perhitungan ICC. Simulasi peninjauan memakai kelompok berbeda, masing-masing 130 dan 128 esai.")}</p>`)+
      section(t("Simulating human review","Simulasi peninjauan oleh manusia"),figure(t("Essays passing automatic checks","Esai yang lolos pemeriksaan otomatis"),[["GPT OSS 120B",55.4],["Qwen3-32B",7.8]],t("The share that needed no further review in the simulation, not the share graded correctly.","Persentase esai yang tidak perlu dinilai ulang dalam simulasi, bukan persentase nilai yang benar.")))+limits,
  };
  if(p.scene==="vision") return {
    intro:t("EfficientNetB0 got nine out of ten test images right overall. Among images labeled as glaucoma, it missed nearly one in five.","EfficientNetB0 mengelompokkan sekitar sembilan dari sepuluh foto retina dengan benar. Namun, hampir satu dari lima foto berlabel glaukoma masuk ke kelas lain."),
    visual:figure(t("Held-out evaluation","Evaluasi data uji"),[[t("Overall accuracy","Akurasi keseluruhan"),90.64],[t("Glaucoma recall","Recall glaukoma"),80.33]],t("Different denominators: all 844 test images versus only the glaucoma subset.","Akurasi mencakup semua foto uji. Recall glaukoma hanya mencakup foto uji berlabel glaukoma.")),
    body:section(t("From images to predictions","Dari citra ke prediksi"),flow([
      ["4,217 fundus images","4.217 citra fundus","Separate held-out data before training","Pisahkan citra uji sebelum pelatihan"],
      ["EfficientNetB0","EfficientNetB0","Fine-tune on the training split","Fine-tuning dengan data latih"],
      ["844 test images","844 citra uji","Check precision and recall by class","Periksa presisi dan recall per kelas"],
    ]))+section(t("Which images did the model miss?","Foto mana yang terlewat?"),`<p>${p.decision}</p><p>${t("Of 183 glaucoma images, 147 were classified correctly and 36 were assigned to another class.","Dari 183 foto berlabel glaukoma, 147 dikenali dengan benar dan 36 masuk ke kelas lain.")}</p>`)+
      section(t("Two competitions, one model","Dua kompetisi dengan model yang sama"),"<p>"+t("I handled model development from training through evaluation. After a first-place finish, our team kept the dataset and model for a second competition and worked on inference latency. We placed second. The change targeted waiting time, not classification accuracy.","Saya menangani pengembangan model dari pelatihan hingga evaluasi. Setelah meraih juara pertama, tim memakai model dan dataset yang sama di lomba berikutnya. Kami fokus memangkas waktu tunggu prediksi dan meraih juara kedua.")+"</p>")+limits,
  };
  if(p.scene!=="legal") throw new Error("Unknown study: "+p.scene);
  return {
    intro:t("A reader might type “they cut my pay” while a legal article refers to “wage deductions.” Could the first search teach the system what to ask next?",p.intro),
    visual:figure(t("First relevant result · MRR","Posisi artikel relevan pertama · MRR"),[
      [t("Original question","Pertanyaan awal"),0.90,1,""],
      [t("Reformulated query","Kueri baru"),0.93,1,""],
    ],t("Higher is better. A score of 1 means the first result was relevant for every query.","Skor 1 berarti hasil teratas relevan untuk setiap pertanyaan.")),
    body:section(t("Two passes over 750 Indonesian legal articles","Dua kali pencarian di 750 artikel hukum"),
      "<p>"+t("I implemented the retrieval pipeline, query reformulation and evaluation. The second pass uses language found in the first results, without asking readers to supply legal terminology.","Saya membangun pipeline pencarian, perumusan ulang kueri, dan evaluasinya. "+p.detail)+"</p>"+flow([
        ["First search","Pencarian awal","Retrieve articles using the reader’s wording.","Cari artikel dengan kalimat asli pembaca."],
        ["Query reformulation","Perumusan ulang","Qwen3-32B reads the results and proposes a more specific query.","Qwen3-32B membaca hasil awal lalu menyusun kueri yang lebih spesifik."],
        ["Second search","Pencarian kedua","Retrieve again and link the answer to its sources.","Cari kembali dan tautkan jawaban ke artikel sumber."],
      ]))+section(t("What changed in the ranking?","Apa yang berubah di hasil pencarian?"),"<p>"+p.decision+"</p>")+limits,
  };
}
