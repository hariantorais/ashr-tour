'use client';

import { getSchedulesAction } from '@/app/admin/(dashboard)/jadwal/_lib/schedule.actions';
import { MONTH_NAMES } from '@/lib/constants/date.constants';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import {
  SubmitHandler,
  useFieldArray,
  useForm,
  useWatch,
} from 'react-hook-form';
import type { RegistrationItem } from '../../_lib/registration.actions';
import {
  registrationSchema,
  type RegistrationFormInput,
  type RegistrationFormValues,
} from '../../_lib/registration.schema';

export interface ScheduleOption {
  id: string;
  departure_date: string;
  price_quad: number;
  price_triple?: number | null;
  price_double?: number | null;
  quota?: number;
  booked_count?: number;
  packages?: {
    title: string;
  };
}

interface UseAdminRegistrationModalProps {
  isOpen: boolean;
  initialData?: RegistrationItem | null;
  onSubmit: (
    values: RegistrationFormValues
  ) => Promise<{ success: boolean; message?: string }>;
}

export function useAdminRegistrationModal({
  isOpen,
  initialData,
  onSubmit,
}: UseAdminRegistrationModalProps) {
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [showFilter, setShowFilter] = useState<boolean>(false);

  const now = useMemo(() => new Date(), []);
  const currentYear = useMemo(() => now.getFullYear().toString(), [now]);
  const currentMonth = useMemo(
    () => (now.getMonth() + 1).toString().padStart(2, '0'),
    [now]
  );

  const [filterYear, setFilterYear] = useState<string>(currentYear);
  const [filterMonth, setFilterMonth] = useState<string>(currentMonth);

  const getMonthName = (monthCode: string): string => {
    const monthIndex = parseInt(monthCode, 10) - 1;
    return MONTH_NAMES[monthIndex] || 'Bulan';
  };

  // 🔑 FIX 1: Tangani extractor data dari getSchedulesAction secara aman
  const { data: schedules = [], isLoading: loadingSchedules } = useQuery<
    ScheduleOption[]
  >({
    queryKey: ['schedules-options'],
    queryFn: async () => {
      const res = (await getSchedulesAction()) as unknown;

      if (Array.isArray(res)) {
        return res as ScheduleOption[];
      }

      // Type guard aman tanpa 'any' dan tanpa error TS2339
      if (
        res !== null &&
        typeof res === 'object' &&
        'data' in res &&
        Array.isArray((res as { data: unknown }).data)
      ) {
        return (res as { data: ScheduleOption[] }).data;
      }

      return [];
    },
    enabled: isOpen,
  });

  const form = useForm<RegistrationFormInput>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      id: '',
      registration_number: '',
      schedule_id: '',
      room_type: 'quad',
      total_price: 0,
      status: 'pending',
      agent_id: '',
      family_members: [
        {
          full_name: '',
          identity_number: '',
          phone_number: '',
          email: '',
          gender: 'male',
          relationship: 'head',
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray<
    RegistrationFormInput,
    'family_members',
    'id'
  >({
    control: form.control,
    name: 'family_members',
  });

  const selectedScheduleId = useWatch({
    control: form.control,
    name: 'schedule_id',
  });
  const selectedRoomType = useWatch({
    control: form.control,
    name: 'room_type',
  });

  // 🔑 FIX 2: Tambahkan pemeriksaan Array.isArray(schedules)
  const availableYears = useMemo(() => {
    const yearsSet = new Set<string>();
    yearsSet.add(currentYear);

    if (Array.isArray(schedules)) {
      schedules.forEach((item) => {
        if (item?.departure_date) {
          yearsSet.add(new Date(item.departure_date).getFullYear().toString());
        }
      });
    }

    return Array.from(yearsSet).sort((a, b) => b.localeCompare(a));
  }, [schedules, currentYear]);

  // 🔑 FIX 3: Defensive check pada filter schedules
  const filteredSchedules = useMemo(() => {
    if (!Array.isArray(schedules)) return [];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return schedules.filter((item) => {
      if (!item?.departure_date) return false;

      const depDate = new Date(item.departure_date);
      const itemYear = depDate.getFullYear().toString();
      const itemMonth = (depDate.getMonth() + 1).toString().padStart(2, '0');

      const matchesYear = itemYear === filterYear;
      const matchesMonth = itemMonth === filterMonth;
      const isUpcoming = depDate >= today;

      const remaining = (item.quota ?? 0) - (item.booked_count ?? 0);
      const isNotFull = remaining > 0;
      const isCurrentSelected = initialData?.schedule_id === item.id;

      return (
        matchesYear &&
        matchesMonth &&
        isUpcoming &&
        (isNotFull || isCurrentSelected)
      );
    });
  }, [schedules, filterYear, filterMonth, initialData]);

  const selectedSchedule = useMemo(() => {
    if (!Array.isArray(schedules)) return undefined;
    return schedules.find((s) => String(s.id) === String(selectedScheduleId));
  }, [schedules, selectedScheduleId]);

  const remainingQuota = useMemo(() => {
    if (!selectedSchedule || selectedSchedule.quota === undefined)
      return Infinity;
    return Math.max(
      0,
      (selectedSchedule.quota ?? 0) - (selectedSchedule.booked_count ?? 0)
    );
  }, [selectedSchedule]);

  const isOverQuota = useMemo(() => {
    if (remainingQuota === Infinity) return false;
    return fields.length > remainingQuota;
  }, [fields.length, remainingQuota]);

  const [prevDataId, setPrevDataId] = useState<string | null>(null);
  const currentDataId = initialData?.id || null;

  if (isOpen && currentDataId !== prevDataId) {
    setPrevDataId(currentDataId);
    if (initialData?.schedules?.departure_date) {
      const depDate = new Date(initialData.schedules.departure_date);
      setFilterYear(depDate.getFullYear().toString());
      setFilterMonth((depDate.getMonth() + 1).toString().padStart(2, '0'));
    } else {
      setFilterYear(currentYear);
      setFilterMonth(currentMonth);
    }
    setShowFilter(false);
  }

  useEffect(() => {
    if (!isOpen) return;

    if (initialData) {
      const jamaahList =
        initialData.jamaah && initialData.jamaah.length > 0
          ? initialData.jamaah.map(
              (j: {
                id?: string | null;
                full_name?: string | null;
                nik_encrypted?: string | null;
                phone_encrypted?: string | null;
                email_encrypted?: string | null;
              }) => ({
                id: j.id || undefined,
                full_name: j.full_name || '',
                identity_number: j.nik_encrypted || '',
                phone_number: j.phone_encrypted || '',
                email: j.email_encrypted || '',
                gender: 'male' as const,
                relationship: 'head' as const,
              })
            )
          : [
              {
                full_name: '',
                identity_number: '',
                phone_number: '',
                email: '',
                gender: 'male' as const,
                relationship: 'head' as const,
              },
            ];

      form.reset({
        id: initialData.id,
        registration_number: initialData.registration_number || '',
        schedule_id: initialData.schedule_id,
        room_type: initialData.room_type,
        total_price: initialData.total_amount,
        status: initialData.status,
        agent_id: initialData.agent_id || '',
        family_members: jamaahList,
      });
    } else {
      form.reset({
        id: '',
        registration_number: '',
        schedule_id: '',
        room_type: 'quad',
        total_price: 0,
        status: 'pending',
        agent_id: '',
        family_members: [
          {
            full_name: '',
            identity_number: '',
            phone_number: '',
            email: '',
            gender: 'male',
            relationship: 'head',
          },
        ],
      });
    }
  }, [isOpen, initialData, form]);

  useEffect(() => {
    if (filteredSchedules.length > 0 && !selectedScheduleId) {
      const timer = setTimeout(() => {
        form.setValue('schedule_id', filteredSchedules[0].id);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [filteredSchedules, selectedScheduleId, form]);

  const calculatedTotalPrice = useMemo(() => {
    if (!selectedSchedule) return 0;
    let basePrice = selectedSchedule.price_quad;
    if (selectedRoomType === 'double')
      basePrice = selectedSchedule.price_double || selectedSchedule.price_quad;
    else if (selectedRoomType === 'triple')
      basePrice = selectedSchedule.price_triple || selectedSchedule.price_quad;

    return basePrice * (fields.length || 1);
  }, [selectedSchedule, selectedRoomType, fields.length]);

  const onFormSubmit: SubmitHandler<RegistrationFormInput> = async (data) => {
    setGeneralError(null);
    try {
      const payload = {
        ...data,
        total_price: calculatedTotalPrice,
      } as RegistrationFormValues;
      const res = await onSubmit(payload);
      if (!res.success)
        setGeneralError(res.message || 'Gagal mendaftarkan rombongan jamaah.');
    } catch (err: unknown) {
      setGeneralError(
        err instanceof Error ? err.message : 'Terjadi kesalahan sistem.'
      );
    }
  };

  return {
    form,
    fields,
    append,
    remove,
    generalError,
    showFilter,
    setShowFilter,
    filterYear,
    setFilterYear,
    filterMonth,
    setFilterMonth,
    availableYears,
    filteredSchedules,
    loadingSchedules,
    selectedSchedule,
    calculatedTotalPrice,
    remainingQuota,
    isOverQuota,
    onFormSubmit,
    getMonthName,
  };
}
