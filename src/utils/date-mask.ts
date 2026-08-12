/**
 * Mengubah input angka menjadi format DD/MM/YYYY saat diketik.
 * Contoh: "15102026" -> "15/10/2026"
 */
export function formatDDMMYYYYMask(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
}

/**
 * Mengonversi string DD/MM/YYYY menjadi YYYY-MM-DD ISO (untuk disimpan ke Supabase)
 */
export function convertDDMMYYYYToISO(dateStr: string): string {
  if (!dateStr || dateStr.length !== 10) return '';
  const [day, month, year] = dateStr.split('/');
  if (!day || !month || !year || year.length !== 4) return '';
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

/**
 * Mengonversi YYYY-MM-DD ISO dari database Supabase menjadi DD/MM/YYYY (untuk ditampilkan di Input)
 */
export function convertISOToDDMMYYYY(isoStr?: string | null): string {
  if (!isoStr) return '';
  const clean = isoStr.split('T')[0];
  const parts = clean.split('-');
  if (parts.length !== 3) return isoStr;
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
}
