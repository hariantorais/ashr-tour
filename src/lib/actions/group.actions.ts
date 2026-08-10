'use server';

import { createClient } from '@/lib/supabase/server';
import {
  assignJamaahGroupSchema,
  createGroupSchema,
  UpdateGroupInput,
  updateGroupSchema,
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
  group_type?: 'bus' | 'room' | 'bimbingan' | 'other' | string | null; // 👈 Ditambahkan
  max_capacity?: number | null;
  capacity?: number | null;
  current_members?: number | null;
  leader_name?: string | null;
  guide_name?: string | null;
  notes?: string | null;
  status?: string | null;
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

interface RawGroupQueryResult {
  id: string;
  schedule_id: string;
  group_name: string;
  max_capacity?: number | null;
  current_members?: number | null;
  leader_name?: string | null;
  guide_name?: string | null;
  notes?: string | null;
  status?: string | null;
  created_at?: string;
  schedules?: {
    id: string;
    departure_date: string;
    packages?: {
      title: string;
    } | null;
  } | null;
}

export async function getGroupsAction(): Promise<GroupDetailItem[]> {
  const supabase = await createClient();

  const { data: groupsData, error: groupsError } = await supabase
    .from('groups')
    .select(
      `
      *,
      schedules ( id, departure_date, packages ( title ) )
    `
    )
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (groupsError) {
    console.error('Error fetching groups:', groupsError.message);
    throw new Error(`Gagal mengambil data grup: ${groupsError.message}`);
  }

  const { data: membersData, error: membersError } = await supabase.from(
    'group_jamaah'
  ).select(`
      id, group_id, jamaah_id, created_at,
      jamaah ( id, full_name, gender, nik_encrypted, phone_encrypted )
    `);

  if (membersError) {
    console.error('Error fetching group members:', membersError.message);
  }

  const rawMembers = (membersData as unknown as GroupMemberWithJamaah[]) || [];
  const membersMap = new Map<string, GroupMemberWithJamaah[]>();

  rawMembers.forEach((m) => {
    const list = membersMap.get(m.group_id) || [];
    list.push(m);
    membersMap.set(m.group_id, list);
  });

  const rawGroups = (groupsData as unknown as RawGroupQueryResult[]) || [];

  const normalized: GroupDetailItem[] = rawGroups.map((g) => {
    // Ekstraksi kategori dari catatan jika ada
    let extractedType: string | null = null;
    if (g.notes && g.notes.includes('[Kategori:')) {
      const match = g.notes.match(/\[Kategori:\s*(\w+)\]/);
      if (match) extractedType = match[1].toLowerCase();
    }

    return {
      id: g.id,
      schedule_id: g.schedule_id,
      group_name: g.group_name,
      group_type: extractedType || 'bus',
      max_capacity: g.max_capacity || 40,
      capacity: g.max_capacity || 40,
      current_members: g.current_members || 0,
      leader_name: g.leader_name || null,
      guide_name: g.guide_name || null,
      notes: g.notes || null,
      status: g.status || 'active',
      created_at: g.created_at,
      schedules: g.schedules || null,
      group_members: membersMap.get(g.id) || [],
    };
  });

  return JSON.parse(JSON.stringify(normalized));
}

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

  const formattedNotes = validData.notes
    ? `[Kategori: ${validData.group_type.toUpperCase()}] ${validData.notes}`
    : `[Kategori: ${validData.group_type.toUpperCase()}]`;

  const payload: TablesInsert<'groups'> = {
    schedule_id: validData.schedule_id,
    group_name: validData.name,
    max_capacity: validData.capacity,
    notes: formattedNotes,
    status: 'active',
  };

  const { error } = await supabase.from('groups').insert(payload);

  if (error) {
    console.error('Error creating group:', error.message);
    return { success: false, message: `Gagal membuat grup: ${error.message}` };
  }

  revalidatePath('/admin/grup');
  return { success: true, message: 'Grup berhasil dibuat.' };
}

export async function updateGroupAction(rawInput: UpdateGroupInput) {
  const validation = updateGroupSchema.safeParse(rawInput);
  if (!validation.success) {
    const firstIssue = validation.error.issues[0];
    return {
      success: false,
      message: firstIssue ? firstIssue.message : 'Input tidak valid',
    };
  }

  const { id, name, capacity, notes, group_type, schedule_id } =
    validation.data;
  const supabase = await createClient();

  const formattedNotes = notes
    ? `[Kategori: ${group_type.toUpperCase()}] ${notes}`
    : `[Kategori: ${group_type.toUpperCase()}]`;

  const { error } = await supabase
    .from('groups')
    .update({
      schedule_id,
      group_name: name,
      max_capacity: capacity,
      notes: formattedNotes,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (error) {
    console.error('Error updating group:', error.message);
    return {
      success: false,
      message: `Gagal memperbarui grup: ${error.message}`,
    };
  }

  revalidatePath('/admin/grup');
  return { success: true, message: 'Grup berhasil diperbarui.' };
}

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

  // 👈 Menggunakan TablesInsert<'group_jamaah'> yang terdaftar di database.types.ts
  const inserts: TablesInsert<'group_jamaah'>[] = jamaah_ids.map(
    (jamaahId) => ({
      group_id,
      jamaah_id: jamaahId,
    })
  );

  const { error } = await supabase.from('group_jamaah').insert(inserts);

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

export async function deleteGroupAction(groupId: string) {
  if (!groupId) return { success: false, message: 'ID Grup tidak valid.' };

  const supabase = await createClient();
  const { error } = await supabase
    .from('groups')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', groupId);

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
