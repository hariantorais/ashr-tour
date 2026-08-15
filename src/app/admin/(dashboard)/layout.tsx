import { createClient } from '@/lib/supabase/server';
import AdminDashboardLayout from './_components/AdminDashboardLayout';

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let userProfile = {
    fullName: 'Harianto Rais',
    role: 'Super Admin',
  };

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, role')
      .eq('id', user.id)
      .single();

    if (profile) {
      userProfile = {
        fullName: profile.full_name || 'Administrator',
        role: profile.role || 'Super Admin',
      };
    }
  }

  return (
    <AdminDashboardLayout userProfile={userProfile}>
      {children}
    </AdminDashboardLayout>
  );
}
