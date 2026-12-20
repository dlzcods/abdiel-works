export function deliveryPage({local,t,section,link,row}) {
  const example = (slug,en,id,english,indo) => row(local("/projects/"+slug+"/"),t(en,id),t(english,indo));
  const checks = [
    ["Scope","Ruang lingkup","Which decisions can the system make?","Apa yang boleh diputuskan sistem?"],
    ["Evidence","Bukti","Can a reviewer reproduce the result?","Bisakah pengguna mengecek hasilnya?"],
    ["Handover","Serah terima","Who handles exceptions?","Siapa yang memeriksa kasus yang meragukan?"],
  ];
  return {
    title:t("AI Project Manager in Indonesia","AI Project Manager di Indonesia"),
    heading:t("How I manage AI projects","Cara saya mengelola proyek AI"),
    label:link(local("/about/"),"Muhammad Abdiel Al Hafiz"),
    description:t("AI Project Manager in Indonesia at PERFECT10 AI. Four delivery decisions covering client requirements, evaluation, user acceptance testing and human review.",
      "Muhammad Abdiel Al Hafiz, AI Project Manager di Indonesia. Empat contoh keputusan saat mengelola proyek AI, dari pembagian tugas hingga uji penerimaan."),
    intro:t("I’m Abdiel, an AI Project Manager and engineer in Indonesia. At PERFECT10 AI I lead projects for clients in France and Australia. Here’s how I turn a request like “find the right regulation” into something a user can test.",
      "Saya Abdiel, AI Project Manager di PERFECT10 AI, Indonesia. Saya memimpin proyek untuk klien di Prancis dan Australia. Kalau pengguna minta AI yang bisa mencari aturan, apa yang harus kami tunjukkan saat serah terima?"),
    visual:`<ol class="flow">${checks.map(([a,b,c,d])=>`<li><strong>${t(a,b)}</strong>${t(c,d)}</li>`).join("")}</ol>`,
    body:section(t("What counts as a pass?","Kapan jawaban dianggap benar?"),`<p>${t(
      "Suppose someone asks which reports they need to file and when. The assistant finds the right article and lists the reports, but leaves out the deadline. I’d mark the reference correct and the answer incomplete.",
      "Misalnya, pengguna bertanya laporan apa saja yang wajib dikirim dan kapan tenggatnya. AI menemukan pasal yang tepat dan menyebutkan semua laporan, tapi tanggalnya tidak ada. Saya akan meluluskan uji rujukan dan menandai jawabannya belum lengkap.")}</p><p>${t(
      "In one client evaluation, 97 of 107 scorable references were correct. We also checked all 137 answers against the expected content. Only 94 matched fully. Those two counts give the team different work to do.",
      "Di salah satu proyek, 97 dari 107 rujukan yang bisa dinilai sudah tepat. Saat kami periksa seluruh isi jawaban, 94 dari 137 jawaban sesuai sepenuhnya dengan acuan. Tim perlu tahu uji mana yang gagal sebelum menentukan apa yang harus diperbaiki.")}</p>`)+
    section(t("Four decisions from client projects","Empat keputusan di proyek klien"),
      example("on-premise-rag","When to use a calculator","Kapan perlu alat hitung?",
        "Separate tools handle regulatory search and financial calculations. A reviewer can check the arithmetic independently of the generated explanation.",
        "Pencarian pasal dan perhitungan rasio keuangan memakai dua modul terpisah. Pengguna bisa mengecek hitungannya tanpa bergantung pada penjelasan model.")+
      example("assessment-advisory","Who owns the score?","Siapa yang menentukan nilai?",
        "Two HR specialists helped define the scoring rules. HR reviews role suggestions and makes the hiring decision.",
        "Aturan penilaian disusun bersama dua praktisi HR. Tim HR meninjau rekomendasi peran dan memutuskan siapa yang diterima.")+
      example("creator-operations","Which part got faster?","Bagian mana yang lebih cepat?",
        "Collecting data for one creator across at least three networks went from hours or days to seconds or minutes. This comparison covers collection only.",
        "Dulu tim perlu berjam-jam hingga berhari-hari untuk mengumpulkan data satu kreator dari minimal tiga media sosial. Kini cukup hitungan detik hingga menit.")+
      example("investigative-ai","What needs a second look?","Apa yang harus diperiksa lagi?",
        "Reviewers can check conflicting statements against source documents. A complete file still needs an investigator to assess the evidence.",
        "Penyidik bisa mencocokkan keterangan yang berbeda dengan berkas sumber. Walaupun berkas lengkap, penyidik tetap perlu menilai bukti."))+
    section(t("Try this acceptance test","Contoh uji penerimaan"),`<p>${t(
      "For a refund assistant, give the team a policy with a 14-day limit and an order with no purchase date. Ask whether the order qualifies. A passing response explains the limit, flags the missing date and asks for it before deciding.",
      "Misalkan toko memberi waktu 14 hari untuk mengajukan refund. Tanggal pembelian di pesanan kosong. Saat ditanya “masih bisa refund?”, asisten harus menyebutkan batas waktunya dan meminta tanggal beli sebelum memberi kepastian.")}</p><p>${t(
      "Repeat with an order from eight days ago. Keep the policy version, order data, response and reviewer decision together. If the result changes after deployment, the team can replay both cases.",
      "Ulangi dengan pesanan yang dibeli delapan hari lalu. Simpan versi aturan, data pesanan, jawaban, dan keputusan penguji. Kalau hasilnya berubah setelah rilis, tim bisa mengulang dua skenario tadi.")}</p>`)+
    section(t("Discuss a project","Diskusi proyek"),`<p>${t("What decision will a user make with the result? A fictional example is enough. Please leave out private documents.","Keputusan apa yang akan diambil pengguna setelah membaca hasil AI? Cukup kirim contoh rekaan tanpa dokumen rahasia.")}</p><p>${link(local("/#contact"),t("Contact Abdiel","Hubungi saya"))}</p>`),
  };
}
