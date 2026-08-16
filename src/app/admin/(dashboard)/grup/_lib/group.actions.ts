'use server';

import { createClient } from '@/lib/supabase/server';
import { TablesInsert } from '@/types/database.types';
import { revalidatePath } from 'next/cache';
import {
  assignJamaahGroupSchema,
  createGroupSchema,
  roomAllocationSchema,
  updateGroupSchema,
  type AssignJamaahGroupInput,
  type CreateGroupInput,
  type RoomAllocationInput,
  type UpdateGroupInput,
} from './group.schema';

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
  flight_id?: string | null;
  hotel_makkah_id?: string | null;
  hotel_madinah_id?: string | null;
  group_name: string;
  group_type: string;
  max_capacity: number;
  capacity: number;
  current_members: number;
  leader_name?: string | null;
  guide_name?: string | null;
  notes?: string | null;
  status: 'ACTIVE' | 'FULL' | 'COMPLETED' | 'CANCELLED' | string;
  created_at?: string;
  schedules?: {
    id: string;
    departure_date: string;
    packages?: {
      title: string;
    } | null;
  } | null;
  group_members: GroupMemberWithJamaah[];
}

export interface GroupScheduleOption {
  id: string;
  departure_date: string;
  packages?: {
    title: string;
  } | null;
}

interface RawGroupQueryResult {
  id: string;
  schedule_id: string;
  flight_id?: string | null;
  hotel_makkah_id?: string | null;
  hotel_madinah_id?: string | null;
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

// Helper untuk mengekstraksi tag kategori dari kolom notes
function parseGroupCategoryNotes(notes?: string | null): {
  category: string;
  cleanNotes: string;
} {
  if (!notes) return { category: 'Bus', cleanNotes: '' };

  const match = notes.match(/\[Kategori:\s*(.*?)\]/i);
  if (match && match[1]) {
    const cleanNotes = notes.replace(/\[Kategori:\s*.*?\]\s*/gi, '').trim();
    return { category: match[1].trim(), cleanNotes };
  }

  return { category: 'Bus', cleanNotes: notes.trim() };
}

// Fetch Semua Jadwal Keberangkatan Langsung dari Tabel Schedules
export async function getSchedulesForGroupAction(): Promise<
  GroupScheduleOption[]
> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('schedules')
    .select(`id, departure_date, packages ( title )`)
    .is('deleted_at', null)
    .order('departure_date', { ascending: true });

  if (error) {
    console.error('Error fetching schedules for group:', error.message);
    return [];
  }

  return (data as unknown as GroupScheduleOption[]) || [];
}

// Fetch Semua Rombongan (Groups) dan Anggotanya
export async function getGroupsAction(): Promise<GroupDetailItem[]> {
  const supabase = await createClient();

  const { data: groupsData, error: groupsError } = await supabase
    .from('groups')
    .select(`*, schedules ( id, departure_date, packages ( title ) )`)
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (groupsError) {
    console.error('Error fetching groups:', groupsError.message);
    throw new Error(`Gagal mengambil data rombongan: ${groupsError.message}`);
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
    const { category, cleanNotes } = parseGroupCategoryNotes(g.notes);
    const members = membersMap.get(g.id) || [];

    return {
      id: g.id,
      schedule_id: g.schedule_id,
      flight_id: g.flight_id || null,
      hotel_makkah_id: g.hotel_makkah_id || null,
      hotel_madinah_id: g.hotel_madinah_id || null,
      group_name: g.group_name,
      group_type: category,
      max_capacity: g.max_capacity || 40,
      capacity: g.max_capacity || 40,
      current_members: members.length,
      leader_name: g.leader_name || null,
      guide_name: g.guide_name || null,
      notes: cleanNotes || null,
      status: g.status || 'ACTIVE',
      created_at: g.created_at,
      schedules: g.schedules || null,
      group_members: members,
    };
  });

  return JSON.parse(JSON.stringify(normalized));
}

// Action: Buat Rombongan Baru
export async function createGroupAction(rawInput: CreateGroupInput) {
  const validation = createGroupSchema.safeParse(rawInput);
  if (!validation.success) {
    return {
      success: false,
      message: validation.error.issues[0]?.message || 'Input tidak valid',
    };
  }

  const {
    schedule_id,
    name,
    group_type,
    capacity,
    flight_id,
    hotel_makkah_id,
    hotel_madinah_id,
    leader_name,
    guide_name,
    notes,
  } = validation.data;
  const supabase = await createClient();

  // Format kategori ke dalam kolom notes agar aman dari error schema cache
  const formattedNotes = notes
    ? `[Kategori: ${group_type.trim()}] ${notes.trim()}`
    : `[Kategori: ${group_type.trim()}]`;

  const payload: TablesInsert<'groups'> = {
    schedule_id,
    group_name: name,
    max_capacity: capacity,
    flight_id: flight_id || null,
    hotel_makkah_id: hotel_makkah_id || null,
    hotel_madinah_id: hotel_madinah_id || null,
    leader_name: leader_name || null,
    guide_name: guide_name || null,
    notes: formattedNotes,
    status: 'ACTIVE',
  };

  const { error } = await supabase.from('groups').insert(payload);

  if (error) {
    return {
      success: false,
      message: `Gagal membuat rombongan: ${error.message}`,
    };
  }

  revalidatePath('/admin/grup');
  return { success: true, message: 'Rombongan berhasil dibuat.' };
}

// Action: Update Data Rombongan
export async function updateGroupAction(rawInput: UpdateGroupInput) {
  const validation = updateGroupSchema.safeParse(rawInput);
  if (!validation.success) {
    return {
      success: false,
      message: validation.error.issues[0]?.message || 'Input tidak valid',
    };
  }

  const {
    id,
    schedule_id,
    name,
    group_type,
    capacity,
    flight_id,
    hotel_makkah_id,
    hotel_madinah_id,
    leader_name,
    guide_name,
    notes,
  } = validation.data;
  const supabase = await createClient();

  // Format kategori ke dalam kolom notes
  const formattedNotes = notes
    ? `[Kategori: ${group_type.trim()}] ${notes.trim()}`
    : `[Kategori: ${group_type.trim()}]`;

  const payload: TablesInsert<'groups'> = {
    schedule_id,
    group_name: name,
    max_capacity: capacity,
    flight_id: flight_id || null,
    hotel_makkah_id: hotel_makkah_id || null,
    hotel_madinah_id: hotel_madinah_id || null,
    leader_name: leader_name || null,
    guide_name: guide_name || null,
    notes: formattedNotes,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase.from('groups').update(payload).eq('id', id);

  if (error) {
    return {
      success: false,
      message: `Gagal memperbarui rombongan: ${error.message}`,
    };
  }

  revalidatePath('/admin/grup');
  return { success: true, message: 'Rombongan berhasil diperbarui.' };
}

// Action: Assign Jamaah ke Group
export async function assignJamaahToGroupAction(
  rawInput: AssignJamaahGroupInput
) {
  const validation = assignJamaahGroupSchema.safeParse(rawInput);
  if (!validation.success) {
    return {
      success: false,
      message: validation.error.issues[0]?.message || 'Input tidak valid',
    };
  }

  const { group_id, jamaah_ids } = validation.data;
  const supabase = await createClient();

  const inserts: TablesInsert<'group_jamaah'>[] = jamaah_ids.map(
    (jamaahId) => ({
      group_id,
      jamaah_id: jamaahId,
    })
  );

  const { error } = await supabase.from('group_jamaah').insert(inserts);

  if (error) {
    return {
      success: false,
      message: `Gagal menambahkan jamaah: ${error.message}`,
    };
  }

  revalidatePath('/admin/grup');
  return { success: true, message: 'Jamaah berhasil dimasukkan ke rombongan.' };
}

// Action: Keluarkan Jamaah dari Group
export async function removeJamaahFromGroupAction(memberId: string) {
  if (!memberId) return { success: false, message: 'ID anggota tidak valid.' };

  const supabase = await createClient();
  const { error } = await supabase
    .from('group_jamaah')
    .delete()
    .eq('id', memberId);

  if (error) {
    return {
      success: false,
      message: `Gagal mengeluarkan jamaah: ${error.message}`,
    };
  }

  revalidatePath('/admin/grup');
  return {
    success: true,
    message: 'Jamaah berhasil dikeluarkan dari rombongan.',
  };
}

// Action: Soft Delete Group
export async function deleteGroupAction(groupId: string) {
  if (!groupId) return { success: false, message: 'ID Rombongan tidak valid.' };

  const supabase = await createClient();
  const { error } = await supabase
    .from('groups')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', groupId);

  if (error) {
    return {
      success: false,
      message: `Gagal menghapus rombongan: ${error.message}`,
    };
  }

  revalidatePath('/admin/grup');
  return { success: true, message: 'Rombongan berhasil dihapus.' };
}

// ==============================================================================
// SUB-MODUL 8.2: ROOM ALLOCATIONS (Tabel public.room_allocations)
// ==============================================================================
export async function allocateJamaahRoomAction(rawInput: RoomAllocationInput) {
  const validation = roomAllocationSchema.safeParse(rawInput);
  if (!validation.success) {
    return {
      success: false,
      message: validation.error.issues[0]?.message || 'Input tidak valid',
    };
  }

  const { group_id, hotel_id, jamaah_id, room_number, room_type } =
    validation.data;
  const supabase = await createClient();

  const payload: TablesInsert<'room_allocations'> = {
    group_id,
    hotel_id,
    jamaah_id,
    room_number,
    room_type,
  };

  const { error } = await supabase
    .from('room_allocations')
    .upsert(payload, { onConflict: 'hotel_id, jamaah_id' });

  if (error) {
    return { success: false, message: `Gagal alokasi kamar: ${error.message}` };
  }

  revalidatePath('/admin/grup');
  return {
    success: true,
    message: 'Kamar hotel jamaah berhasil dialokasikan.',
  };
}
