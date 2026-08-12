// seed-admin.mjs
import { createClient } from '@supabase/supabase-js';

// Ganti dengan URL dan SERVICE_ROLE_KEY dari Supabase Remote Anda
// (Bisa dilihat di Supabase Dashboard -> Project Settings -> API)
const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xxx.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOi...';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function main() {
  const email = 'admin@ashrtour.com';
  const password = 'Admin123!';
  const fullName = 'Harianto Rais';

  console.log(`Membuat / memperbarui user auth untuk ${email}...`);

  // 1. Buat user via Admin Auth API (Otomatis terkonfirmasi & password terenkripsi dengan standar Supabase)
  const { data: authData, error: authError } =
    await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });

  let userId = authData?.user?.id;

  if (authError) {
    if (
      authError.message.includes('already exists') ||
      authError.status === 422
    ) {
      console.log('User auth sudah ada, mengambil ID user...');
      const { data: users } = await supabase.auth.admin.listUsers();
      const existingUser = users.users.find((u) => u.email === email);

      if (existingUser) {
        userId = existingUser.id;
        // Update password & confirm status user yang sudah ada
        await supabase.auth.admin.updateUserById(userId, {
          password,
          email_confirm: true,
        });
      }
    } else {
      console.error('Gagal membuat user auth:', authError.message);
      return;
    }
  }

  if (!userId) {
    console.error('Tidak mendapatkan User ID.');
    return;
  }

  // 2. Upsert ke public.profiles dengan role super_admin
  const { error: profileError } = await supabase.from('profiles').upsert({
    id: userId,
    full_name: fullName,
    role: 'super_admin',
    is_active: true,
    updated_at: new Date().toISOString(),
  });

  if (profileError) {
    console.error('Gagal mengupdate profile:', profileError.message);
  } else {
    console.log(
      `✅ BERHASIL! User ${email} dengan role 'super_admin' siap digunakan untuk login.`
    );
  }
}

main();
