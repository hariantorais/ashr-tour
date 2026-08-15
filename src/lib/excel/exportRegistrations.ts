import type { RegistrationItem } from '@/app/admin/(dashboard)/pendaftaran/_lib/registration.actions';
import * as XLSX from 'xlsx';

export function exportRegistrationsToExcel(data: RegistrationItem[]) {
  // Format data untuk setiap baris di Excel
  const formattedRows: Array<Record<string, string | number>> = [];

  data.forEach((item, index) => {
    const jamaahList = item.jamaah || [];
    const mainJamaah = jamaahList.length > 0 ? jamaahList[0] : null;

    // Jika ada rombongan keluarga, catat daftar nama anggotanya
    const familyNames = jamaahList.map((j) => j.full_name).join(', ');

    formattedRows.push({
      'No.': index + 1,
      'No. Pendaftaran': item.registration_number,
      'Tanggal Daftar': item.created_at
        ? new Date(item.created_at).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })
        : '-',
      'Nama Utama / Penanggung Jawab': mainJamaah?.full_name || '-',
      'NIK Jamaah Utama': mainJamaah?.nik_encrypted || '-',
      'No. WhatsApp': mainJamaah?.phone_encrypted || '-',
      Email: mainJamaah?.email_encrypted || '-',
      'Jumlah Rombongan': jamaahList.length,
      'Daftar Anggota Keluarga': familyNames || '-',
      'Paket Umroh': item.schedules?.packages?.title || '-',
      'Tipe Kamar': item.room_type.toUpperCase(),
      'Tgl Keberangkatan': item.schedules?.departure_date
        ? new Date(item.schedules.departure_date).toLocaleDateString('id-ID')
        : '-',
      'Total Biaya (IDR)': item.total_amount,
      'Status Pendaftaran': item.status.toUpperCase(),
      'Status Pembayaran': item.payment_status.toUpperCase(),
    });
  });

  // Buat worksheet & workbook
  const worksheet = XLSX.utils.json_to_sheet(formattedRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan Pendaftaran');

  // Atur lebar kolom otomatis
  const columnWidths = [
    { wch: 5 }, // No.
    { wch: 20 }, // No. Pendaftaran
    { wch: 18 }, // Tanggal Daftar
    { wch: 28 }, // Nama Utama
    { wch: 20 }, // NIK
    { wch: 16 }, // WA
    { wch: 22 }, // Email
    { wch: 18 }, // Jumlah Rombongan
    { wch: 40 }, // Daftar Anggota
    { wch: 25 }, // Paket
    { wch: 12 }, // Tipe Kamar
    { wch: 18 }, // Tgl Keberangkatan
    { wch: 18 }, // Total Biaya
    { wch: 18 }, // Status Reg
    { wch: 18 }, // Status Bayar
  ];
  worksheet['!cols'] = columnWidths;

  // Trigger download file di browser
  const fileName = `Laporan_Pendaftaran_Umroh_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}
