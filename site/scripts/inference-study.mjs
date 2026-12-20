export function inferenceStudy({t,section,figure,flow}) {
  const paragraph = (en,id) => '<p>'+t(en,id)+'</p>';
  const before = t("Before","Sebelum");
  const after = t("After","Sesudah");
  const stats = [
    [t("6,500+","6.500+"),t("pages across 77 regulations","halaman dari 77 regulasi")],
    ["+98%",t("server throughput in a simulation","kapasitas server dalam simulasi")],
    ["47/47",t("acceptance scenarios passed","skenario UAT diterima")],
  ];
  return {
    intro:t("Led delivery of two on-premise AI agents as project manager and engineer. Staff needed to check regulations and analyze financial reports without sending sensitive documents to an external AI service.",
      "Dua kebutuhan tim: menemukan pasal yang masih berlaku dan menghitung rasio keuangan tanpa mengirim dokumen ke layanan AI eksternal. Peran dalam proyek ini mencakup manajemen proyek dan pengembangan kedua AI agent."),
    visual:'<dl class="case-stats">'+stats.map(([value,label])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join("")+'</dl>',
    body:section(t("Two workflows on one GPU","Dua cara menjawab di satu GPU"),
      flow([
        ["Regulations","Regulasi","Find the article, check amendments and cite the relevant provision.","Cari pasal, periksa perubahannya, lalu cantumkan dasar hukum."],
        ["Financial reports","Laporan keuangan","Match units, calculate ratios with fixed formulas and cite each figure’s source page.","Samakan satuan, hitung rasio dengan rumus baku, lalu cantumkan halaman sumber tiap angka."],
        ["Shared GPU","Satu GPU untuk kedua agen","SGLang serves the language model locally. Access rules determine which documents each team can use.","SGLang menjalankan model bahasa secara lokal. Hak akses menentukan dokumen yang bisa dibaca tiap tim."],
      ]))+
    section(t("01 / Finding the right article","01 / Menemukan pasal yang berlaku"),
      paragraph("A text search can find a perfect match in a revoked rule. The RAG pipeline indexes 77 regulations by chapter, article and paragraph. Each provision carries its status and links to a replacement where available.",
        "Hasil pencarian yang paling mirip bisa saja berasal dari aturan yang sudah dicabut. Sistem RAG mengindeks 77 regulasi berdasarkan bab, pasal, dan ayat, lengkap dengan status berlaku dan tautan ke pasal pengganti jika ada.")+
      paragraph("For a known article number, the agent harness fetches it directly. For everyday questions, a glossary maps 361 common terms to legal language. Vector search runs at each level of the legal hierarchy. Reranking keeps up to three articles per level, capped at 45 overall.",
        "Kalau nomor pasalnya diketahui, agent harness langsung mengambil pasal tersebut. Untuk pertanyaan sehari-hari, glosarium memetakan 361 istilah umum ke istilah hukum. Pencarian vektor berjalan di tiap tingkat peraturan. Setelah reranking, sistem memilih maksimal tiga pasal per tingkat, dengan batas total 45 pasal.")+
      figure(t("Fully correct answers · 137 questions","Jawaban sepenuhnya benar · 137 pertanyaan"),[
        [t("Initial evaluation","Uji awal"),51],[t("Final · 94 of 137","Uji akhir · 94 dari 137"),69]],
        t("LLM-as-a-Judge compared both runs with the same answer key. Initial answers were truncated at 3,500 characters; final answers were judged in full. That difference may overstate the gain.",
          "LLM-as-a-Judge membandingkan kedua hasil dengan kunci jawaban yang sama. Pada uji awal, penilaian dibatasi hingga 3.500 karakter per jawaban. Pada uji akhir, seluruh jawaban dinilai. Perbedaan ini bisa membuat peningkatan terlihat lebih besar."))+
      figure(t("Correct legal citations","Ketepatan rujukan pasal"),[
        [t("Client test · 79 of 113","Uji klien · 79 dari 113"),70],[t("Team retest · 97 of 107","Uji ulang tim · 97 dari 107"),91]],
        t("Only questions with checkable citations count. The two teams evaluated different subsets. An answer can cite the right article but omit a deadline.",
          "Hanya soal dengan rujukan yang bisa diperiksa yang dihitung. Jumlahnya berbeda di tiap pengujian. Pasalnya bisa tepat meski jawabannya melewatkan tenggat waktu."))+
      paragraph("Of 34 questions previously flagged, 20 were answered as expected. Across the full test, 27% of final answers were partially correct, often missing one part of a question. A later fix has not been remeasured.",
        "Dari 34 soal yang sebelumnya bermasalah, 20 sudah terjawab sesuai acuan. Pada uji akhir, 27% dari seluruh jawaban baru benar sebagian, biasanya karena ada bagian pertanyaan yang terlewat. Perbaikan berikutnya belum diuji ulang."))+
    section(t("02 / Why stricter rules hurt accuracy","02 / Kenapa aturan tambahan justru menurunkan akurasi?"),
      paragraph("Requiring a source for every number and a calculator for every ratio seemed safer. But the financial agent often stopped after calling a tool. The evaluation harness caught the regression before handover.",
        "Setiap angka wajib punya sumber dan setiap rasio harus dihitung dengan kalkulator. Setelah aturan itu diterapkan, agen keuangan justru sering berhenti setelah memanggil alat hitung. Masalah ini terlihat saat pengujian otomatis dengan evaluation harness.")+
      figure(t("Correct financial answers","Akurasi jawaban keuangan"),[
        [before,83],[t("Stricter instructions","Aturan diperketat"),42],[t("Revised tool workflow","Alur tool calling diperbaiki"),92]],
        t("12 questions, each run twice per configuration. The final 24 responses included no empty, truncated or looping answers.",
          "Tiap konfigurasi diuji dengan 12 pertanyaan, masing-masing dua kali. Dari 24 jawaban akhir, tidak ada yang kosong, terpotong, atau berulang tanpa henti."))+
      paragraph("The fix preserved context across tool calls and retried empty responses. A rule-based calculator handles the arithmetic; the model explains the result and points to the original figures.",
        "Perbaikannya menjaga konteks selama proses tool calling dan mengulang permintaan jika jawaban kosong. Kalkulator berbasis aturan menghitung rasio. Model menjelaskan hasilnya dan menunjukkan sumber angka."))+
    section(t("03 / Scaling on one GPU","03 / Meningkatkan kapasitas satu GPU"),
      paragraph("Tuned SGLang memory allocation, FP8 KV cache, speculative decoding and Mixture-of-Experts kernels. GSM8K accuracy ranged from 95.6% to 96.5% during tuning.",
        "Optimasi SGLang mencakup alokasi memori, FP8 KV cache, speculative decoding, dan kernel Mixture-of-Experts. Selama optimasi, akurasi pada benchmark GSM8K berkisar 95,6–96,5%.")+
      figure(t("Combined throughput · tokens per second","Throughput total · token per detik"),[[before,1997,4000,""],[after,3959,4000,""]],
        t("Synthetic test: 64 simultaneous users, 1,024 input and 1,024 output tokens each. The server produced 98% more tokens per second in total. Individual response times can vary.",
          "Simulasi 64 pengguna sekaligus, masing-masing dengan 1.024 token input dan 1.024 token output. Total token per detik naik 98%. Waktu tunggu tiap pengguna bisa berbeda."))+
      figure(t("Completed chats · 60 simultaneous requests","Percakapan selesai · 60 permintaan bersamaan"),[[before,19,60,"/60"],[after,60,60,"/60"]],
        t("A separate application test exposed a concurrency limit outside the GPU. After adjusting the limit, all 60 chats finished without errors.",
          "Uji aplikasi terpisah menunjukkan bahwa batas jumlah permintaan di aplikasi menghambat proses. Setelah batasnya disesuaikan, seluruh 60 percakapan selesai tanpa error."))+
      paragraph("Completion and speed are different. At handover, deep mode displayed the regulatory answer all at once after about 25 seconds.",
        "Semua percakapan selesai, tetapi pengguna masih harus menunggu. Saat serah terima, jawaban regulasi dalam deep mode muncul sekaligus setelah sekitar 25 detik."))+
    section(t("04 / Production handover","04 / Serah terima sistem"),
      flow([
        ["333 unique files","333 dokumen unik","All supplied documents indexed across 11 knowledge bases.","Semua dokumen yang diberikan klien masuk ke 11 knowledge base."],
        ["47/47 · User acceptance testing","47/47 · User Acceptance Testing","The client accepted all scenarios for regulations, finance and access control.","Klien menerima seluruh skenario pengujian regulasi, keuangan, dan hak akses."],
        ["31/34 · Findings resolved","31/34 · Temuan ditangani","Two additional findings were accepted as low risk. One remained with the network team. The assessment passed all 10 OWASP LLM categories.","Dua temuan lain diterima sebagai risiko rendah. Satu temuan menjadi tanggung jawab tim jaringan. Sistem lolos pengujian di 10 kategori OWASP LLM."],
      ])),
  };
}
