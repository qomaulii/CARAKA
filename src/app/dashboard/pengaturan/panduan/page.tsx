import Link from "next/link";
import SettingsSubpageHeader from "@/components/student/SettingsSubpageHeader";

export const metadata = { title: "Panduan Penggunaan" };

const steps = [
  {
    number: "01",
    title: "Mulai dari Dashboard",
    body: "Setelah masuk, Dashboard menjadi halaman awal untuk melihat ringkasan sesi, akurasi, dan aktivitas terbaru. Pilih Jelajahi aktivitas untuk membuka katalog kegiatan.",
    icon: "bi-grid-1x2",
  },
  {
    number: "02",
    title: "Pilih salah satu aktivitas",
    body: "Knowledge berisi pertanyaan pengetahuan. Creativity mengajak siswa mengamati ilustrasi dan menjelaskan hasil pengamatan. Self-Expression berisi situasi sehari-hari untuk dipilih dan diberi alasan.",
    icon: "bi-compass",
  },
  {
    number: "03",
    title: "Kerjakan sesuai petunjuk",
    body: "Baca atau amati instruksi pada setiap sesi. Jawaban dapat menggunakan kontrol yang tersedia. Pada aktivitas yang mendukungnya, siswa dapat menyampaikan jawaban melalui suara atau tulisan.",
    icon: "bi-pencil-square",
  },
  {
    number: "04",
    title: "Periksa riwayat dan laporan",
    body: "Riwayat belajar menampilkan sesi yang telah disimpan. Laporan hasil merangkum perkembangan dari aktivitas yang memiliki data penilaian, sehingga tidak semua aktivitas selalu menghasilkan persentase akurasi.",
    icon: "bi-graph-up-arrow",
  },
  {
    number: "05",
    title: "Kelola informasi akun",
    body: "Buka Pengaturan untuk memperbarui nama, email, usia, foto profil, data wali, dan password. Bagian yang tidak wajib diisi dapat dibiarkan kosong.",
    icon: "bi-gear",
  },
];

const faqs = [
  { q: "Apakah siswa harus memilih kelas sebelum belajar?", a: "Tidak. Siswa tidak perlu memilih atau memasukkan kelas sekolah untuk menggunakan CARAKA. Semua siswa dapat menjelajahi aktivitas yang tersedia, sedangkan tingkat tantangan akan disesuaikan secara bertahap berdasarkan jawaban dan perkembangan belajar pada setiap aktivitas. Informasi kelas yang terdapat pada sebagian data sumber hanya digunakan sebagai metadata internal dan tidak menjadi batas akses siswa." },
  { q: "Bagaimana CARAKA menilai hasil setiap aktivitas?", a: "Setiap aktivitas memiliki cara penilaian yang berbeda karena kemampuan yang dilatih juga tidak sama. Pada Knowledge, hasil dilihat dari ketepatan jawaban terhadap pertanyaan. Pada Creativity, penilaian memperhatikan cara siswa mengembangkan ide, menghubungkan gagasan dengan stimulus, serta menjelaskan hasil pemikirannya. Pada Self-Expression, sistem memperhatikan kemampuan menyampaikan pendapat, menentukan tindakan, dan memberikan alasan. Hasil tersebut digunakan untuk memberikan umpan balik dan menyusun tantangan berikutnya, bukan untuk memberi label bahwa seorang siswa pintar atau tidak." },
  { q: "Mengapa hasil atau skor aktivitas belum langsung terlihat?", a: "Hasil akan ditampilkan setelah sesi selesai dan data penilaian berhasil diproses serta disimpan. Beberapa aktivitas memerlukan evaluasi berdasarkan jawaban atau karya siswa, sehingga skor tidak selalu muncul dengan cara yang sama seperti pertanyaan pilihan ganda. Jika sesi sudah selesai tetapi hasil belum tercatat, muat ulang halaman setelah beberapa saat dan periksa kembali bagian Riwayat Belajar atau Laporan Hasil Belajar." },
  { q: "Apa yang harus dilakukan jika sesi tidak tersimpan?", a: "Periksa terlebih dahulu apakah perangkat masih terhubung ke internet, kemudian tunggu sampai proses penyimpanan selesai sebelum menutup halaman aktivitas. Jika koneksi terputus ketika sesi berlangsung, buka kembali CARAKA dan periksa bagian Riwayat Belajar untuk memastikan apakah sesi sudah tercatat. Apabila kendala masih terjadi, sampaikan nama aktivitas, perkiraan waktu kejadian, serta pesan yang muncul melalui menu Kirim Masukan agar tim CARAKA dapat menelusuri masalahnya." },
  { q: "Bagaimana cara menghubungi tim CARAKA?", a: "Siswa atau orang tua dapat menggunakan formulir Kirim Masukan yang tersedia pada menu Pengaturan. Tuliskan kendala atau saran secara jelas, termasuk bagian halaman yang sedang digunakan dan langkah yang dilakukan sebelum masalah muncul. Pesan yang berhasil dikirim akan diteruskan ke panel Admin untuk ditinjau oleh tim CARAKA." },
  { q: "Apakah jawaban siswa harus selalu panjang dan menggunakan bahasa yang sempurna?", a: "Tidak. CARAKA menghargai cara setiap siswa menyampaikan gagasan, termasuk melalui kalimat sederhana selama maksudnya dapat dipahami. Penilaian pada Creativity dan Self-Expression lebih memperhatikan isi pemikiran, pilihan tindakan, alasan, serta pengembangan ide daripada panjang jawaban atau kesempurnaan tata bahasa. Siswa tetap didorong untuk menjelaskan pemikirannya dengan lebih lengkap secara bertahap." },
];

export default function StudentGuidePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <SettingsSubpageHeader title="Panduan penggunaan" description="Petunjuk ringkas untuk menjelajahi aktivitas, memantau hasil belajar, dan mengelola akun CARAKA." />
      <section className="rounded-[22px] border border-white/90 bg-white/82 p-5 shadow-[0_14px_38px_rgba(12,56,70,0.05)] backdrop-blur-xl sm:p-7">
        <div className="space-y-5">
          {steps.map((step) => (
            <article key={step.number} className="flex gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E4F4F8] text-[16px] text-[#2A7387]"><i className={`bi ${step.icon}`} aria-hidden="true" /></div>
              <div className="min-w-0 flex-1 border-b border-[#EAF1F3] pb-5 last:border-0 last:pb-0">
                <p className="text-[9px] font-bold tracking-[0.16em] text-[#82969D]">LANGKAH {step.number}</p>
                <h2 className="mt-1 text-[13px] font-bold text-[#0C3846]">{step.title}</h2>
                <p className="mt-2 text-[11px] leading-6 text-[#718991]">{step.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-[22px] border border-white/90 bg-white/82 p-5 shadow-[0_14px_38px_rgba(12,56,70,0.05)] backdrop-blur-xl sm:p-7">
        <p className="text-[10px] font-bold tracking-[0.16em] text-[#2A7387]">PERTANYAAN UMUM</p>
        <h2 className="mt-2 text-lg font-bold text-[#0C3846]">Hal yang sering ditanyakan</h2>
        <div className="mt-4 space-y-2">
          {faqs.map((faq) => (
            <details key={faq.q} className="group rounded-xl border border-[#E4EDF0] bg-[#F7FBFC]/75 p-4 open:bg-white">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[12px] font-semibold text-[#0C3846] marker:hidden">{faq.q}<i className="bi bi-plus-lg shrink-0 text-[#2A7387] transition group-open:rotate-45" aria-hidden="true" /></summary>
              <p className="mt-3 text-[11px] leading-6 text-[#718991]">{faq.a}</p>
            </details>
          ))}
        </div>
        <Link href="/dashboard/pengaturan/masukan" className="mt-5 inline-flex items-center gap-2 text-[11px] font-bold text-[#2A7387] hover:text-[#0C3846]">Butuh bantuan lebih lanjut? Kirim masukan <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
      </section>
    </div>
  );
}
