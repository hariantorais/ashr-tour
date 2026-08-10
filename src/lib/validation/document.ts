export interface DocumentValidationInput {
  nik?: string | null;
  passportNumber?: string | null;
  passportExpiry?: string | null;
  ktpUrl?: string | null;
  passportUrl?: string | null;
  photoUrl?: string | null;
  departureDate?: string | null;
}

export interface DocumentValidationResult {
  status: 'complete' | 'incomplete' | 'warning' | 'error';
  score: number; // 0 - 100%
  messages: string[];
  details: {
    nikValid: boolean;
    passportValid: boolean;
    passportExpiringSoon: boolean;
    ktpUploaded: boolean;
    passportUploaded: boolean;
    photoUploaded: boolean;
  };
}

export function validateJamaahDocuments(
  input: DocumentValidationInput
): DocumentValidationResult {
  const messages: string[] = [];
  let totalScore = 0;

  // 1. Validasi NIK (Wajib 16 digit angka)
  const cleanNik = input.nik?.trim() || '';
  const nikValid = /^\d{16}$/.test(cleanNik);
  if (nikValid) {
    totalScore += 25;
  } else if (cleanNik.length > 0) {
    messages.push('NIK harus berisi tepat 16 digit angka.');
  } else {
    messages.push('NIK belum diisi.');
  }

  // 2. Check File KTP Uploaded
  const ktpUploaded = Boolean(input.ktpUrl && input.ktpUrl.trim() !== '');
  if (ktpUploaded) {
    totalScore += 25;
  } else {
    messages.push('File KTP belum diunggah.');
  }

  // 3. Check File Paspor Uploaded
  const passportUploaded = Boolean(
    input.passportUrl && input.passportUrl.trim() !== ''
  );
  if (passportUploaded) {
    totalScore += 25;
  } else {
    messages.push('File Paspor belum diunggah.');
  }

  // 4. Validasi Masa Berlaku Paspor (> 6 bulan dari tanggal keberangkatan)
  let passportValid = false;
  let passportExpiringSoon = false;

  if (input.passportExpiry && input.passportExpiry.trim() !== '') {
    const expiryDate = new Date(input.passportExpiry);
    const refDate = input.departureDate
      ? new Date(input.departureDate)
      : new Date();

    // Tambah 6 bulan dari tanggal keberangkatan
    const minValidDate = new Date(refDate);
    minValidDate.setMonth(minValidDate.getMonth() + 6);

    if (expiryDate < refDate) {
      messages.push('Paspor telah kadaluarsa!');
    } else if (expiryDate < minValidDate) {
      passportExpiringSoon = true;
      messages.push(
        'Peringatan: Masa berlaku paspor kurang dari 6 bulan sebelum keberangkatan.'
      );
    } else {
      passportValid = true;
    }
  } else {
    messages.push('Tanggal masa berlaku paspor belum diisi.');
  }

  // 5. Check Foto Jamaah
  const photoUploaded = Boolean(input.photoUrl && input.photoUrl.trim() !== '');
  if (photoUploaded) {
    totalScore += 25;
  } else {
    messages.push('Foto pasfoto 4x6 belum diunggah.');
  }

  // Tentukan Status Akhir
  let status: 'complete' | 'incomplete' | 'warning' | 'error' = 'incomplete';

  if (
    !nikValid ||
    (input.passportExpiry && new Date(input.passportExpiry) < new Date())
  ) {
    status = 'error';
  } else if (passportExpiringSoon) {
    status = 'warning';
  } else if (totalScore === 100) {
    status = 'complete';
  }

  return {
    status,
    score: totalScore,
    messages,
    details: {
      nikValid,
      passportValid,
      passportExpiringSoon,
      ktpUploaded,
      passportUploaded,
      photoUploaded,
    },
  };
}
