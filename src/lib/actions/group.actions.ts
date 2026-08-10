'use server';

import { createClient } from '@/lib/supabase/server';
import {
  assignJamaahGroupSchema,
  createGroupSchema,
  type AssignJamaahGroupInput,
  type CreateGroupInput,
} from '@/schemas/group.schema';
import { Tables, TablesInsert } from '@/types/database.types';
import { revalidatePath } from 'next/cache';

export type GroupRow = Tables<'groups'>;

export interface GroupMemberWithJamaah {
  id: string;
  group_id: string;
  jamaah_id: string;
  created_at: string;
  jamaah: {
    id: string;
    full_name: string;
    gender: 'L' | 'P';
    nik_encrypted?: string | null;
    phone_encrypted?: string | null;
  };
}

export interface GroupDetailItem {
  id: string;
  schedule_id: string;
  group_name: string;
  group_type?: 'bus' | 'room' | 'bimbingan' | 'other' | string | null;
  max_capacity?: number | null;
  capacity?: number | null;
  notes?: string | null;
  created_at?: string;
  schedules?: {
    id: string;
    departure_date: string;
    packages?: {
      title: string;
    } | null;
  } | null;
  group_members?: GroupMemberWithJamaah[];
}

// Interface Khusus untuk Pembacaan Raw Query Supabase (Tanpa Any)
interface RawGroupQueryResult {
  id: string;
  schedule_id: string;
  group_name?: string | null;
  name?: string | null;
  group_type?: string | null;
  max_capacity?: number | null;
  capacity?: number | null;
  notes?: string | null;
  created_at?: string;
  schedules?: {
    id: string;
    departure_date: string;
    packages?: {
      title: string;
    } | null;
  } | null;
  group_jamaah?: GroupMemberWithJamaah[];
  group_members?: GroupMemberWithJamaah[];
}

/**
 * Fetch seluruh daftar grup
 */
export async function getGroupsAction(): Promise<GroupDetailItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('groups')
    .select(
      `
      *,
      schedules ( id, departure_date, packages ( title ) ),
      group_jamaah (
        id, group_id, jamaah_id, created_at,
        jamaah ( id, full_name, gender, nik_encrypted, phone_encrypted )
      )
    `
    )
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching groups:', error.message);
    throw new Error(`Gagal mengambil data grup: ${error.message}`);
  }

  const rawList = (data as unknown as RawGroupQueryResult[]) || [];

  const normalized: GroupDetailItem[] = rawList.map((g) => ({
    id: g.id,
    schedule_id: g.schedule_id,
    group_name: g.group_name || g.name || '',
    group_type: g.group_type || 'bus',
    max_capacity: g.max_capacity || g.capacity || 40,
    capacity: g.max_capacity || g.capacity || 40,
    notes: g.notes || null,
    created_at: g.created_at,
    schedules: g.schedules || null,
    group_members: g.group_jamaah || g.group_members || [],
  }));

  return JSON.parse(JSON.stringify(normalized));
}
/**
 * Action Create Group
 */
export async function createGroupAction(rawInput: CreateGroupInput) {
  const validation = createGroupSchema.safeParse(rawInput);
  if (!validation.success) {
    const firstIssue = validation.error.issues[0];
    return {
      success: false,
      message: firstIssue ? firstIssue.message : 'Input tidak valid',
    };
  }

  const validData = validation.data;
  const supabase = await createClient();

  // Menyesuaikan payload dengan tipe TablesInsert<'groups'> Supabase
  const payload: TablesInsert<'groups'> = {
    schedule_id: validData.schedule_id,
    group_name: validData.name,
    max_capacity: validData.capacity,
    notes: validData.notes || null,
    // Jika di schema Supabase nama kolomnya adalah 'type'
    ...(validData.group_type ? { type: validData.group_type } : {}),
  };

  const { error } = await supabase
    .from('groups')
    .insert(payload as unknown as TablesInsert<'groups'>);

  if (error) {
    console.error('Error creating group:', error.message);
    return { success: false, message: `Gagal membuat grup: ${error.message}` };
  }

  revalidatePath('/admin/grup');
  return { success: true, message: 'Grup berhasil dibuat.' };
}

/**
 * Action Assign Jamaah ke Dalam Grup
 */
export async function assignJamaahToGroupAction(
  rawInput: AssignJamaahGroupInput
) {
  const validation = assignJamaahGroupSchema.safeParse(rawInput);
  if (!validation.success) {
    const firstIssue = validation.error.issues[0];
    return {
      success: false,
      message: firstIssue ? firstIssue.message : 'Input tidak valid',
    };
  }

  const { group_id, jamaah_ids } = validation.data;
  const supabase = await createClient();

  const inserts = jamaah_ids.map((jamaahId) => ({
    group_id,
    jamaah_id: jamaahId,
  }));

  const { error } = await supabase
    .from('group_jamaah')
    .insert(inserts as unknown as TablesInsert<'groups'>[]);

  if (error) {
    console.error('Error assigning jamaah:', error.message);
    return {
      success: false,
      message: `Gagal menambahkan jamaah: ${error.message}`,
    };
  }

  revalidatePath('/admin/grup');
  return { success: true, message: 'Jamaah berhasil dimasukkan ke grup.' };
}

/**
 * Action Remove Jamaah dari Grup
 */
export async function removeJamaahFromGroupAction(memberId: string) {
  if (!memberId) return { success: false, message: 'ID anggota tidak valid.' };

  const supabase = await createClient();
  const { error } = await supabase
    .from('group_jamaah')
    .delete()
    .eq('id', memberId);

  if (error) {
    console.error('Error removing member:', error.message);
    return {
      success: false,
      message: `Gagal mengeluarkan jamaah: ${error.message}`,
    };
  }

  revalidatePath('/admin/grup');
  return { success: true, message: 'Jamaah berhasil dikeluarkan dari grup.' };
}

/**
 * Action Delete Group
 */
export async function deleteGroupAction(groupId: string) {
  if (!groupId) return { success: false, message: 'ID Grup tidak valid.' };

  const supabase = await createClient();
  const { error } = await supabase.from('groups').delete().eq('id', groupId);

  if (error) {
    console.error('Error deleting group:', error.message);
    return {
      success: false,
      message: `Gagal menghapus grup: ${error.message}`,
    };
  }

  revalidatePath('/admin/grup');
  return { success: true, message: 'Grup berhasil dihapus.' };
}
