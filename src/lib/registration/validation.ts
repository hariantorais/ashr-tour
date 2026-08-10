export interface PassportValidationResult {
  isExpiringSoon: boolean;
  message?: string;
}

export function validatePassportExpiry(
  expiryDateStr?: string,
  departureDateStr?: string
): PassportValidationResult {
  if (!expiryDateStr || !departureDateStr) {
    return { isExpiringSoon: false };
  }

  const expiryDate = new Date(expiryDateStr);
  const departureDate = new Date(departureDateStr);

  // Hitung selisih bulan
  const sixMonthsAfterDeparture = new Date(departureDate);
  sixMonthsAfterDeparture.setMonth(sixMonthsAfterDeparture.getMonth() + 6);

  if (expiryDate < sixMonthsAfterDeparture) {
    return {
      isExpiringSoon: true,
      message:
        'Masa berlaku paspor kurang dari 6 bulan dari tanggal keberangkatan. Harap lakukan perpanjangan paspor.',
    };
  }

  return { isExpiringSoon: false };
}
