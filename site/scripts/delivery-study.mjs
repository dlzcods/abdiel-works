export function deliveryStudy(scene,{t,section,flow}) {
  const part = (title,heading,en,id) => section(t(title,heading),"<p>"+t(en,id)+"</p>");
  if(scene==="creator") return {
    intro:t("Before an agency could shortlist a creator, someone had to gather screenshots from at least three social networks. That could take hours or days for a single profile. The agency managed more than 700 active creators.",
      "Sebelum memilih kreator untuk sebuah brand, tim agensi harus mengumpulkan tangkapan layar dari minimal tiga media sosial. Satu profil saja bisa memakan waktu berjam-jam hingga berhari-hari. Ada lebih dari 700 kreator aktif."),
    visual:flow([
      ["Before · hours to days","Dulu · hitungan jam hingga hari","Collect screenshots for one creator across 3+ networks.","Kumpulkan tangkapan layar satu kreator dari minimal tiga media sosial."],
      ["After · seconds to minutes","Kini · hitungan detik hingga menit","Collect the same profile data automatically.","Kumpulkan data profil yang sama secara otomatis."],
      ["Team review","Tinjauan tim","Compare candidates and assign follow-up.","Bandingkan kandidat dan tentukan siapa yang akan menghubungi mereka."],
    ]),
    body:part("What belongs in a profile?","Data apa yang dibutuhkan saat rapat?",
      "The talent team needed audience figures and content topics. The commercial team also needed rates and a contact owner. I brought the teams together to agree on a shared record, who could update it and what a reviewer needed to see beside an AI summary.",
      "Tim talent perlu melihat audiens dan topik konten. Tim komersial juga perlu tahu tarif dan siapa yang akan menghubungi kreator. Bersama kedua tim, saya menyepakati isi profil, hak akses, dan angka yang perlu ditampilkan di samping ringkasan AI.")+
    part("Where to draw the line","Menjaga batas pekerjaan",
      "New requests kept coming in. The test for including one was whether the team needed it to shortlist a creator or assign the next step. As project manager, I explained which requests fell outside the agreed release and led user acceptance testing around the selection meeting.",
      "Permintaan tambahan terus masuk. Patokannya sederhana: apakah tim membutuhkan fitur itu untuk memilih kreator atau menentukan tindak lanjut? Saat permintaan di luar kesepakatan, saya menjelaskan alasannya kepada klien. Uji penerimaan pengguna (UAT) mengikuti alur rapat seleksi.")+
    part("What got faster","Bagian yang lebih cepat",
      "The dashboard went live. The time ranges are team estimates for collecting one profile, not the duration of the meeting or a campaign. We did not track long-term adoption.",
      "Dashboard sudah dirilis. Perkiraan waktu dari tim hanya mencakup pengumpulan data satu profil. Durasi rapat, hasil kampanye, dan frekuensi penggunaan setelah rilis belum diukur."),
  };
  if(scene==="investigation") return {
    intro:t("The same people, dates and events appear across interview records and reports. Each time an investigator retyped them, there was less time to compare statements and another chance to introduce a discrepancy.",
      "Nama saksi, korban, dan pihak terlapor bisa muncul berulang kali di berita acara pemeriksaan (BAP) dan laporan lain. Waktu untuk mengetik ulang data itu sebetulnya bisa dipakai untuk membandingkan keterangan."),
    visual:flow([
      ["One case record","Satu berkas perkara","Keep statements and source files together.","Simpan keterangan dan dokumen sumber di satu tempat."],
      ["Relevant templates","Templat sesuai perkara","Reuse details in the drafts this case needs.","Gunakan data yang sama untuk draf yang diperlukan."],
      ["Investigator review","Pemeriksaan penyidik","Confirm facts and resolve discrepancies before signing.","Periksa fakta dan perbedaan keterangan sebelum tanda tangan."],
    ]),
    body:part("Which documents actually apply?","Dokumen mana yang diperlukan?",
      "The process covered 33 possible document types. Some cases needed only a subset. We deployed priority templates first. Investigators could compare statements with sources using RAG across 3,100+ pages. Transcription tests included Javanese and Sundanese.",
      "Dari 33 jenis dokumen yang dipetakan, kebutuhan tiap perkara berbeda. Tim merilis templat prioritas terlebih dahulu. Penyidik bisa menelusuri lebih dari 3.100 halaman lewat RAG untuk mencocokkan keterangan. Uji transkripsi mencakup bahasa Jawa dan Sunda.")+
    part("Teaching the handoff","Mendampingi dua intern",
      "Both interns were new to orchestration. One owned the frontend, the other the backend. Meeting notes alone didn’t explain how the pieces fit. I asked each to walk me through their implementation plan and gave feedback as they built it.",
      "Dua intern, masing-masing di frontend dan backend, baru belajar orkestrasi. Dokumentasi dan notulen rapat saja belum cukup. Saya mengajak keduanya berdiskusi satu per satu, mendengarkan rencana implementasi mereka, lalu memberi masukan selama pengerjaan.")+
    part("What remained manual","Bagian yang tetap diperiksa manusia",
      "My working estimate was that reusing case details could save roughly 80% of preparation time, leaving about a fifth for review and confirmation. This was not a timed study. Investigators wanted to start using the workflow after the demo; we didn’t measure case completion times.",
      "Perkiraan saya, penggunaan ulang data bisa memangkas sekitar 80% waktu persiapan berkas. Sisanya untuk pemeriksaan dan konfirmasi. Angka ini belum diuji dengan pencatatan waktu. Penyidik ingin segera mencoba alurnya setelah demo, tetapi waktu penyelesaian perkara belum diukur."),
  };
  return {
    intro:t("The employer wanted to reduce turnover. Two HR specialists designed and evaluated the assessments. My job was to agree with them on how the software should apply the rules and what the pilot could tell a hiring team.",
      "Perusahaan ingin menekan turnover. Dua praktisi HR merancang dan mengevaluasi asesmen. Tugas saya menyepakati cara penerapan aturan penilaian bersama mereka dan menjelaskan kepada tim apa saja yang bisa disimpulkan dari uji coba."),
    visual:flow([
      ["Four instruments","Empat instrumen","Personality, behavior, reasoning and workplace judgment.","Kepribadian, perilaku, penalaran, dan keputusan di tempat kerja."],
      ["50 → 47","50 → 47","Personality pilot responses before and after screening.","Respons uji kepribadian sebelum dan sesudah penyaringan."],
      ["HR review","Tinjauan HR","Discuss three suggested roles out of 14.","Pertimbangkan tiga usulan dari 14 peran."],
    ]),
    body:part("Turning assessment rules into software","Menerjemahkan aturan ke sistem",
      "Some OCEAN questions use reverse scoring. One DISC answer can contribute to several traits. We documented scoring versions and reviewed how the team would present these alongside reasoning (GMA) and situational judgment (SJT).",
      "Beberapa pertanyaan OCEAN memakai skor terbalik. Di DISC, satu jawaban bisa memengaruhi beberapa aspek. Tim mencatat tiap versi rumus dan membahas cara menyajikan hasil bersama tes penalaran (GMA) dan pengambilan keputusan di tempat kerja (SJT).")+
    part("What changed after the pilot","Perubahan setelah uji coba",
      "Do questions intended to measure the same trait give consistent responses? Across 47 participants, Cronbach’s alpha ranged from 0.734 to 0.827 for OCEAN and 0.795 to 0.868 for DISC. After reviewing the individual questions, the specialists removed 10 OCEAN items and retained all DISC items.",
      "Apakah jawaban atas pertanyaan yang mengukur aspek yang sama cukup konsisten? Dari 47 peserta, nilai Cronbach’s alpha berkisar 0,734–0,827 untuk OCEAN dan 0,795–0,868 untuk DISC. Setelah meninjau tiap butir, tim menghapus 10 pertanyaan OCEAN dan mempertahankan semua pertanyaan DISC.")+
    part("What HR can conclude","Cara HR membaca hasil",
      "A potential score of 80 on a 1–100 scale is not an 80% chance of success. HR can compare the three suggested roles across five job groups and discuss the nine-box talent grid. The pilot tested internal consistency, not job performance or lower turnover.",
      "Skor potensi 80 dari 100 tidak berarti peluang sukses kandidat 80%. Tim HR bisa membandingkan tiga usulan peran dari lima kelompok pekerjaan dan membahas posisi kandidat di matriks nine-box. Uji coba ini mengukur konsistensi antarbutir, bukan kinerja karyawan atau penurunan turnover."),
  };
}
