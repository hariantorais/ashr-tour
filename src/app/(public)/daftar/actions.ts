'use server';

import {
  registrationSchema,
  type RegistrationFormInput,
} from '@/app/admin/(dashboard)/pendaftaran/_lib/registration.schema';
import { createClient } from '@/lib/supabase/server';

export async function submitPublicRegistrationAction(
  input: RegistrationFormInput
) {
  const parsed = registrationSchema.safeParse(input);
  if (!parsed.success) {
    const formattedErrors = parsed.error.flatten().fieldErrors;
    return {
      success: false,
      message: `Validasi gagal: ${Object.values(formattedErrors).flat().join(', ')}`,
      errors: formattedErrors,
    };
  }

  const data = parsed.data;
  const supabase = await createClient();

  const nik = data.nik || data.identity_number;
  const phone = data.phone || data.phone_number;
  const email = data.email || '';

  // 1. Cek Duplikasi Jamaah (Berdasarkan NIK atau No. HP)
  const { data: existingJamaah } = await supabase
    .from('jamaah')
    .select('id, full_name, nik_encrypted, phone_encrypted')
    .or(`nik_encrypted.eq.${nik},phone_encrypted.eq.${phone}`)
    .maybeSingle();

  if (existingJamaah) {
    return {
      success: false,
      message: 'NIK atau Nomor HP ini sudah pernah terdaftar di sistem.',
    };
  }

  // 2. Generate Nomor Pendaftaran
  const regNumber = `REG-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;

  // 3. Simpan ke Tabel Registrations
  const { data: registration, error: regError } = await supabase
    .from('registrations')
    .insert({
      registration_number: regNumber,
      schedule_id: data.schedule_id,
      room_type: data.room_type,
      total_amount: data.total_price,
      status: 'pending',
      payment_status: 'unpaid',
      agent_id: data.agent_id || null,
    })
    .select()
    .single();

  if (regError || !registration) {
    return {
      success: false,
      message: `Gagal membuat pendaftaran: ${regError?.message || 'Database error'}`,
    };
  }

  // 4. Simpan ke Tabel Jamaah
  const { error: jamaahError } = await supabase.from('jamaah').insert({
    registration_id: registration.id,
    full_name: data.full_name,
    nik_encrypted: nik,
    phone_encrypted: phone,
    email_encrypted: email,
    gender: data.gender === 'male' ? 'L' : 'P',
    birth_date: data.birth_date || new Date().toISOString().split('T')[0],
    passport_number_encrypted: '',
    passport_expiry:
      data.passport_expiry || new Date().toISOString().split('T')[0],
  });

  if (jamaahError) {
    // Rollback pendaftaran jika simpan jamaah gagal
    await supabase.from('registrations').delete().eq('id', registration.id);
    return {
      success: false,
      message: `Gagal menyimpan data jamaah: ${jamaahError.message}`,
    };
  }

  return {
    success: true,
    message: 'Pendaftaran Anda berhasil dikirim.',
    registration_number: regNumber,
  };
}
