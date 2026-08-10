'use client';

import ItineraryFormModal, {
  ItineraryItem,
} from '@/components/admin/itinerary/ItineraryFormModal';
import ItineraryTimeline from '@/components/admin/itinerary/ItineraryTimeline';
import { ScheduleItem } from '@/components/admin/jadwal/ScheduleFormModal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { useToast } from '@/hooks/use-toast';
import {
  autoGenerateItineraryDaysAction,
  deleteItineraryAction,
  getItinerariesByScheduleAction,
  upsertItineraryAction,
} from '@/lib/actions/itinerary.actions';
import { getSchedulesAction } from '@/lib/actions/schedule.actions';
import { type ItineraryFormValues } from '@/schemas';
import { Calendar, Info, Loader2, Wand2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function AdminItineraryPage() {
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [selectedScheduleId, setSelectedScheduleId] = useState<string>('');
  const [itineraries, setItineraries] = useState<ItineraryItem[]>([]);

  const [loadingSchedules, setLoadingSchedules] = useState(true);
  const [loadingItineraries, setLoadingItineraries] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItinerary, setSelectedItinerary] =
    useState<ItineraryItem | null>(null);

  // Confirm Delete Dialog State
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { toast } = useToast();

  // 1. Fetch Daftar Jadwal Keberangkatan saat Mount
  useEffect(() => {
    let isMounted = true;

    async function initData() {
      try {
        const data = await getSchedulesAction();
        if (isMounted) {
          const scheduleList = (data as ScheduleItem[]) || [];
          setSchedules(scheduleList);

          if (scheduleList.length > 0) {
            setSelectedScheduleId(scheduleList[0].id);
          }
        }
      } catch (err) {
        console.error(err);
        toast({
          title: 'Gagal Memuat Jadwal',
          description: 'Tidak dapat mengambil daftar jadwal keberangkatan.',
          variant: 'destructive',
        });
      } finally {
        if (isMounted) setLoadingSchedules(false);
      }
    }

    void initData();

    return () => {
      isMounted = false;
    };
  }, [toast]);

  // 2. Fetch Itinerary berdasarkan selectedScheduleId (Solusi Bebas Warning)
  useEffect(() => {
    if (!selectedScheduleId) return;

    let isMounted = true;

    async function loadItineraries() {
      // 🎯 Pindahkan setLoadingItineraries di dalam fungsi async
      if (isMounted) setLoadingItineraries(true);

      try {
        const data = await getItinerariesByScheduleAction(selectedScheduleId);
        if (isMounted) {
          setItineraries((data as ItineraryItem[]) || []);
        }
      } catch (err) {
        console.error(err);
        if (isMounted) {
          toast({
            title: 'Gagal Memuat Itinerary',
            description: 'Gagal mengambil rincian itinerary.',
            variant: 'destructive',
          });
        }
      } finally {
        if (isMounted) setLoadingItineraries(false);
      }
    }

    void loadItineraries();

    return () => {
      isMounted = false;
    };
  }, [selectedScheduleId, toast]);

  const activeSchedule = schedules.find(
    (s) => String(s.id) === String(selectedScheduleId)
  );

  const handleAutoGenerate = async () => {
    if (!activeSchedule) return;

    const durationDays = activeSchedule.packages?.duration_days || 9;
    setIsGenerating(true);

    const res = await autoGenerateItineraryDaysAction(
      activeSchedule.id,
      durationDays
    );
    setIsGenerating(false);

    if (res.success) {
      toast({
        title: 'Template Berhasil Dibuat',
        description: res.message,
      });
      const data = await getItinerariesByScheduleAction(activeSchedule.id);
      setItineraries((data as ItineraryItem[]) || []);
    } else {
      toast({
        title: 'Gagal Membuat Template',
        description: res.message,
        variant: 'destructive',
      });
    }
  };

  const handleOpenAdd = () => {
    setSelectedItinerary(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: ItineraryItem) => {
    setSelectedItinerary(item);
    setIsModalOpen(true);
  };

  const handleSubmitForm = async (values: ItineraryFormValues) => {
    const res = await upsertItineraryAction(values);

    if (res.success && res.data) {
      const updatedItem = res.data as ItineraryItem;

      setItineraries((prev) => {
        const index = prev.findIndex((i) => i.id === updatedItem.id);
        let next = [];
        if (index !== -1) {
          next = [...prev];
          next[index] = updatedItem;
        } else {
          next = [...prev, updatedItem];
        }
        return next.sort((a, b) => a.day_number - b.day_number);
      });

      setIsModalOpen(false);

      toast({
        title: 'Activity Disimpan',
        description: 'Rincian kegiatan harian berhasil disimpan.',
      });

      return { success: true };
    } else {
      toast({
        title: 'Gagal Menyimpan',
        description: res.message || 'Gagal menyimpan kegiatan harian.',
        variant: 'destructive',
      });

      return {
        success: false,
        message: res.message || 'Gagal menyimpan data itinerary.',
      };
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;

    setIsDeleting(true);
    const res = await deleteItineraryAction(deleteTargetId);
    setIsDeleting(false);

    if (res.success) {
      setItineraries((prev) => prev.filter((i) => i.id !== deleteTargetId));
      setDeleteTargetId(null);

      toast({
        title: 'Kegiatan Dihapus',
        description: 'Hari kegiatan berhasil dihapus dari itinerary.',
      });
    } else {
      toast({
        title: 'Gagal Menghapus',
        description: res.message || 'Gagal menghapus hari kegiatan.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Itinerary Perjalanan
          </h1>
          <p className="text-xs text-slate-500">
            Kelola rundown dan rincian kegiatan harian per jadwal keberangkatan.
          </p>
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <label className="block text-xs font-bold text-slate-700 items-center gap-1.5">
          <Calendar className="h-4 w-4 text-amber-500" /> Pilih Jadwal
          Keberangkatan
        </label>

        {loadingSchedules ? (
          <div className="flex items-center gap-2 text-xs text-slate-400 py-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Memuat daftar jadwal...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
            <select
              value={selectedScheduleId}
              onChange={(e) => setSelectedScheduleId(e.target.value)}
              className="md:col-span-2 px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500 bg-white"
            >
              {schedules.map((s) => (
                <option key={s.id} value={String(s.id)}>
                  {s.packages?.title} -{' '}
                  {new Date(s.departure_date).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}{' '}
                  ({s.packages?.duration_days} Hari)
                </option>
              ))}
            </select>

            {itineraries.length === 0 && activeSchedule && (
              <button
                onClick={handleAutoGenerate}
                disabled={isGenerating}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer disabled:opacity-50"
              >
                {isGenerating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Wand2 className="h-4 w-4 text-amber-400" />
                )}
                Auto-Generate {activeSchedule.packages?.duration_days || 9} Hari
              </button>
            )}
          </div>
        )}

        {activeSchedule && (
          <div className="p-3 bg-amber-50/60 border border-amber-100 rounded-xl text-xs text-slate-600 flex items-center gap-2">
            <Info className="h-4 w-4 text-amber-600 shrink-0" />
            <span>
              Paket: <strong>{activeSchedule.packages?.title}</strong> (
              {activeSchedule.packages?.duration_days} Hari) • Keberangkatan:{' '}
              <strong>
                {new Date(activeSchedule.departure_date).toLocaleDateString(
                  'id-ID',
                  { day: 'numeric', month: 'long', year: 'numeric' }
                )}
              </strong>
            </span>
          </div>
        )}
      </div>

      {loadingItineraries ? (
        <div className="p-12 text-center text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
          Memuat itinerary perjalanan...
        </div>
      ) : (
        <ItineraryTimeline
          data={itineraries}
          onAddDay={handleOpenAdd}
          onEdit={handleOpenEdit}
          onDelete={(id) => setDeleteTargetId(id)}
        />
      )}

      <ItineraryFormModal
        key={
          selectedItinerary?.id || (isModalOpen ? 'modal-open' : 'modal-closed')
        }
        isOpen={isModalOpen}
        scheduleId={selectedScheduleId}
        initialData={selectedItinerary}
        nextDayNumber={itineraries.length + 1}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmitForm}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTargetId)}
        isLoading={isDeleting}
        title="Hapus Activity Hari Ini?"
        description="Rincian kegiatan pada hari ini akan dihapus dari rundown."
        confirmLabel="Ya, Hapus Activity"
        cancelLabel="Batal"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
