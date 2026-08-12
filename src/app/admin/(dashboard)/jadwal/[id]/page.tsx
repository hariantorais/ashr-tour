'use client';

import {
  getScheduleByIdAction,
  type ScheduleWithPackage,
} from '@/app/admin/(dashboard)/jadwal/_lib/schedule.actions';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useState } from 'react';

import { DetailHeader } from './_components/DetailHeader';
import { DetailOverviewCard } from './_components/DetailOverviewCard';
import {
  DetailTabNav,
  type ScheduleDetailTabType,
} from './_components/DetailTabNav';

import { GroupsTab } from './_components/GroupsTab';
import { HotelFlightTab } from './_components/HotelFlightTab';
import { ItineraryTab } from './_components/ItineraryTab';

import { QuickRegistrationFormValues } from './_components/FamilyMemberCard';
import QuickRegistrationModal from './_components/QuickRegistrationModal';
import RegistrationsTab, {
  type Registration,
} from './_components/RegistrationsTab';

type ScheduleWithRegistrations = ScheduleWithPackage & {
  registrations?: Registration[];
};

export default function ScheduleDetailPage() {
  const params = useParams();
  const scheduleId = params?.id as string;

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<ScheduleDetailTabType>('JAMAAH');
  const [isRegModalOpen, setIsRegModalOpen] = useState(false);

  // Fetch detail jadwal
  const {
    data: scheduleData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['schedule', scheduleId],
    queryFn: () => getScheduleByIdAction(scheduleId),
    enabled: !!scheduleId,
  });

  const schedule = scheduleData as ScheduleWithRegistrations | undefined;

  // Mutation Pendaftaran Cepat
  const registrationMutation = useMutation({
    mutationFn: async (_payload: QuickRegistrationFormValues) => {
      // Panggil server action pendaftaran
    },
    onSuccess: () => {
      toast({
        title: 'Berhasil',
        description: 'Data pendaftaran jamaah berhasil disimpan.',
      });
      queryClient.invalidateQueries({ queryKey: ['schedule', scheduleId] });
      handleCloseModal();
    },
    onError: (err: Error) => {
      toast({
        title: 'Gagal Menyimpan',
        description: err.message || 'Terjadi kesalahan sistem.',
        variant: 'destructive',
      });
    },
  });

  const handleOpenRegModal = () => {
    setIsRegModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsRegModalOpen(false);
  };

  const handleRegistrationSubmit = async (
    values: QuickRegistrationFormValues
  ) => {
    await registrationMutation.mutateAsync(values);
  };

  const handleExportManifest = () => {
    toast({
      title: 'Export Manifest',
      description: 'Fitur ekspor manifest sedang diproses...',
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
      </div>
    );
  }

  if (isError || !schedule) {
    return (
      <div className="p-8 text-center text-rose-500 font-medium">
        Jadwal tidak ditemukan atau terjadi kesalahan saat memuat data.
      </div>
    );
  }

  const remainingQuota = Math.max(0, schedule.remaining_quota ?? 0);
  const bookedQuota = Math.max(0, schedule.quota - remainingQuota);
  const isFull = remainingQuota <= 0;
  const registrationsList: Registration[] = schedule.registrations || [];

  return (
    <div className="space-y-6 p-6">
      {/* 1. Header Utama Halaman Detail */}
      <DetailHeader
        ebrochureUrl={schedule.ebrochure_url}
        onOpenRegModal={handleOpenRegModal}
        onExportManifest={handleExportManifest}
        scheduleStatus={{
          isFull,
          remainingQuota,
        }}
      />

      {/* 2. Card Overview & Status Kuota */}
      <DetailOverviewCard schedule={schedule} />

      {/* 3. Navigasi Tab */}
      <DetailTabNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        bookedCount={bookedQuota}
      />

      {/* 4. Konten berdasarkan Tab Aktif */}
      <div className="pt-2">
        {activeTab === 'JAMAAH' && (
          <RegistrationsTab
            data={registrationsList}
            schedule={schedule}
            scheduleId={scheduleId}
            bookedQuota={bookedQuota}
            onOpenRegModal={handleOpenRegModal}
          />
        )}

        {activeTab === 'GROUPS' && <GroupsTab />}

        {activeTab === 'ITINERARY' && (
          <ItineraryTab
            packageTitle={schedule.packages?.title}
            packageId={schedule.package_id}
            durationDays={schedule.packages?.duration_days}
          />
        )}

        {activeTab === 'HOTEL_FLIGHT' && <HotelFlightTab />}
      </div>

      {/* 5. Modal Pendaftaran Cepat Jamaah */}
      <QuickRegistrationModal
        isOpen={isRegModalOpen}
        scheduleTitle={schedule.packages?.title}
        onClose={handleCloseModal}
        onSubmit={handleRegistrationSubmit}
      />
    </div>
  );
}
