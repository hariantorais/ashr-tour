export function generateRegistrationNumber(sequence: number): string {
  const year = new Date().getFullYear();
  const paddedSeq = String(sequence).padStart(4, '0');
  return `ASHR/${year}/${paddedSeq}`;
}
