'use client';

import ItineraryFormModal, {
  type ItineraryItem,
} from '@/app/admin/(dashboard)/itinerary/_components/ItineraryFormModal';
import {
  deleteItineraryAction,
  getItinerariesByScheduleAction,
  upsertItineraryAction,
} from '@/app/admin/(dashboard)/itinerary/_lib/itinerary.actions';
import {
  getSchedulesAction,
  type ScheduleItem,
} from '@/app/admin/(dashboard)/jadwal/_lib/schedule.actions';
import DatePeriodFilterBar, {
  type FilterOptionItem,
} from '@/components/admin/DatePeriodFilterBar';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { type ItineraryFormValues } from '@/schemas';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ItineraryTimeline } from './_components/ItineraryTimeline';

export default function AdminItineraryPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const now = useMemo(() => new Date(), []);
  const currentYear = useMemo(() => now.getFullYear().toString(), [now]);
  const currentMonth = useMemo(
    () => (now.getMonth() + 1).toString().padStart(2, '0'),
    [now]
  );

  // 1. Filter States
  const [selectedYear, setSelectedYear] = useState<string>(currentYear);
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonth);
  const [userSelectedScheduleId, setUserSelectedScheduleId] = useState<
    string | null
  >(null);

  // 2. Modal & Interaction States
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedItinerary, setSelectedItinerary] =
    useState<ItineraryItem | null>(null);
  const [selectedDayNumber, setSelectedDayNumber] = useState<number>(1);
  const [isDayLocked, setIsDayLocked] = useState<boolean>(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // 3. Fetch Data Schedules
  const { data: schedules = [], isLoading: isLoadingSchedules } = useQuery<
    ScheduleItem[]
  >({
    queryKey: ['schedules'],
    queryFn: async () => {
      const res = await getSchedulesAction();
      return (res as ScheduleItem[]) || [];
    },
  });

  // 4. Transformasi ScheduleItem[] ke FilterOptionItem[] untuk DatePeriodFilterBar
  const scheduleFilterOptions = useMemo<FilterOptionItem[]>(() => {
    return schedules.map((s: ScheduleItem) => ({
      id: String(s.id),
      date: s.departure_date,
      title: s.packages?.title || 'Paket Tanpa Judul',
      subtitle: `${new Date(s.departure_date).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })} • ${s.packages?.duration_days || 0} Hari`,
    }));
  }, [schedules]);

  // 5. Derived Years
  const availableYears = useMemo(() => {
    const yearsSet = new Set<string>();
    yearsSet.add(currentYear);
    schedules.forEach((item) => {
      if (item.departure_date) {
        const year = new Date(item.departure_date).getFullYear().toString();
        yearsSet.add(year);
      }
    });
    return Array.from(yearsSet).sort();
  }, [schedules, currentYear]);

  // 6. Derived Filtered Option Items (Berdasarkan Tahun & Bulan)
  const filteredFilterItems = useMemo(() => {
    return scheduleFilterOptions.filter((item) => {
      if (!item.date) return false;
      const dateObj = new Date(item.date);
      const itemYear = dateObj.getFullYear().toString();
      const itemMonth = (dateObj.getMonth() + 1).toString().padStart(2, '0');

      return itemYear === selectedYear && itemMonth === selectedMonth;
    });
  }, [scheduleFilterOptions, selectedYear, selectedMonth]);

  // 7. Derived Active Filter Item & Active Schedule
  const activeFilterItem = useMemo(() => {
    if (userSelectedScheduleId) {
      const found = filteredFilterItems.find(
        (item) => String(item.id) === userSelectedScheduleId
      );
      if (found) return found;
    }
    return filteredFilterItems.length > 0 ? filteredFilterItems[0] : null;
  }, [filteredFilterItems, userSelectedScheduleId]);

  const selectedScheduleId = activeFilterItem
    ? String(activeFilterItem.id)
    : '';

  // Ambil objek ScheduleItem asli untuk mengetahui duration_days
  const activeSchedule = useMemo(() => {
    if (!selectedScheduleId) return null;
    return schedules.find((s) => String(s.id) === selectedScheduleId) || null;
  }, [schedules, selectedScheduleId]);

  const maxDays = activeSchedule?.packages?.duration_days || 1;

  // 8. Fetch Data Itineraries
  const { data: itineraries = [], isLoading: isLoadingItineraries } = useQuery<
    ItineraryItem[]
  >({
    queryKey: ['itineraries', selectedScheduleId],
    queryFn: async () => {
      if (!selectedScheduleId) return [];
      const res = await getItinerariesByScheduleAction(selectedScheduleId);
      return (res as ItineraryItem[]) || [];
    },
    enabled: Boolean(selectedScheduleId),
  });

  const existingFilledDays = useMemo(() => {
    return itineraries.map((item) => item.day_number);
  }, [itineraries]);

  // Mutations
  const upsertMutation = useMutation({
    mutationFn: (values: ItineraryFormValues) => upsertItineraryAction(values),
    onSuccess: (res) => {
      if (res.success) {
        toast({
          title: 'Activity Disimpan',
          description: 'Rincian kegiatan harian berhasil disimpan.',
        });
        queryClient.invalidateQueries({
          queryKey: ['itineraries', selectedScheduleId],
        });
        setIsModalOpen(false);
      } else {
        toast({
          title: 'Gagal Menyimpan',
          description: res.message || 'Gagal menyimpan kegiatan harian.',
          variant: 'destructive',
        });
      }
    },
    onError: (err: Error) => {
      toast({
        title: 'Error Server',
        description: err.message,
        variant: 'destructive',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteItineraryAction(id),
    onSuccess: (res) => {
      if (res.success) {
        toast({
          title: 'Kegiatan Dihapus',
          description: 'Hari kegiatan berhasil dihapus dari itinerary.',
        });
        queryClient.invalidateQueries({
          queryKey: ['itineraries', selectedScheduleId],
        });
        setDeleteTargetId(null);
      } else {
        toast({
          title: 'Gagal Menghapus',
          description: res.message || 'Gagal menghapus hari kegiatan.',
          variant: 'destructive',
        });
      }
    },
    onError: (err: Error) => {
      toast({
        title: 'Error Server',
        description: err.message,
        variant: 'destructive',
      });
    },
  });

  // Handlers Modal
  const handleOpenAddTopHeader = () => {
    const filledSet = new Set<number>(existingFilledDays);
    let firstUnfilledDay = 1;

    for (let d = 1; d <= maxDays; d++) {
      if (!filledSet.has(d)) {
        firstUnfilledDay = d;
        break;
      }
    }

    setSelectedItinerary(null);
    setSelectedDayNumber(firstUnfilledDay);
    setIsDayLocked(false);
    setIsModalOpen(true);
  };

  const handleOpenAddForSpecificDot = (dayNum: number) => {
    setSelectedItinerary(null);
    setSelectedDayNumber(dayNum);
    setIsDayLocked(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: ItineraryItem) => {
    setSelectedItinerary(item);
    setSelectedDayNumber(item.day_number);
    setIsDayLocked(true);
    setIsModalOpen(true);
  };

  const handleSubmitForm = async (
    values: ItineraryFormValues
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const res = await upsertMutation.mutateAsync(values);
      return { success: res.success, message: res.message };
    } catch (err: unknown) {
      return {
        success: false,
        message: err instanceof Error ? err.message : 'Terjadi kesalahan',
      };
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

      {/* Komponen Reusable Filter Bar */}
      <DatePeriodFilterBar
        items={scheduleFilterOptions}
        isLoading={isLoadingSchedules}
        selectedYear={selectedYear}
        onYearChange={(yr: string) => {
          setSelectedYear(yr);
          setUserSelectedScheduleId(null);
        }}
        selectedMonth={selectedMonth}
        onMonthChange={(mo: string) => {
          setSelectedMonth(mo);
          setUserSelectedScheduleId(null);
        }}
        availableYears={availableYears}
        filteredItems={filteredFilterItems}
        selectedItemId={selectedScheduleId}
        onItemChange={setUserSelectedScheduleId}
        activeItem={activeFilterItem}
        itemLabel="Jadwal Keberangkatan"
        placeholder="-- Pilih Jadwal Keberangkatan --"
      />

      {/* Timeline Component */}
      {isLoadingItineraries ? (
        <div className="p-12 text-center text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
          Memuat itinerary perjalanan...
        </div>
      ) : !selectedScheduleId ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 shadow-xs text-slate-400 text-xs">
          Silakan pilih periode dan jadwal keberangkatan di atas untuk mengelola
          itinerary.
        </div>
      ) : (
        <ItineraryTimeline
          data={itineraries}
          activeSchedule={activeSchedule}
          onAddTopHeader={handleOpenAddTopHeader}
          onAddForDay={(dayNum: number) => handleOpenAddForSpecificDot(dayNum)}
          onEdit={handleOpenEdit}
          onDelete={(id: string) => setDeleteTargetId(id)}
        />
      )}

      {/* Modal Form */}
      <ItineraryFormModal
        key={`${selectedItinerary?.id || 'new'}-${selectedDayNumber}-${isDayLocked}-${isModalOpen}`}
        isOpen={isModalOpen}
        scheduleId={selectedScheduleId}
        initialData={selectedItinerary}
        selectedDayNumber={selectedDayNumber}
        maxDays={maxDays}
        isDayLocked={isDayLocked}
        existingFilledDays={existingFilledDays}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmitForm}
      />

      {/* Confirm Delete Dialog */}
      <Dialog
        open={Boolean(deleteTargetId)}
        onOpenChange={() => setDeleteTargetId(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-extrabold text-slate-900">
              Hapus Activity Hari Ini?
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Rincian kegiatan pada hari ini akan dihapus secara permanen dari
              rundown.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 pt-2 border-t border-slate-100">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteTargetId(null)}
              disabled={deleteMutation.isPending}
              className="text-xs font-bold"
            >
              Batal
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => {
                if (deleteTargetId) deleteMutation.mutate(deleteTargetId);
              }}
              disabled={deleteMutation.isPending}
              className="text-xs font-bold gap-2"
            >
              {deleteMutation.isPending && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              Ya, Hapus Activity
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
