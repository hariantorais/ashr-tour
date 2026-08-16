export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      agents: {
        Row: {
          agent_name: string
          code: string
          created_at: string
          deleted_at: string | null
          email: string | null
          id: string
          is_active: boolean
          phone_encrypted: string
          phone_hash: string | null
          updated_at: string
        }
        Insert: {
          agent_name: string
          code: string
          created_at?: string
          deleted_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          phone_encrypted: string
          phone_hash?: string | null
          updated_at?: string
        }
        Update: {
          agent_name?: string
          code?: string
          created_at?: string
          deleted_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          phone_encrypted?: string
          phone_hash?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      articles: {
        Row: {
          author_name: string | null
          category: string
          content: string
          cover_image_url: string | null
          created_at: string
          deleted_at: string | null
          excerpt: string
          id: string
          is_published: boolean
          published_at: string | null
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          author_name?: string | null
          category: string
          content: string
          cover_image_url?: string | null
          created_at?: string
          deleted_at?: string | null
          excerpt: string
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          author_name?: string | null
          category?: string
          content?: string
          cover_image_url?: string | null
          created_at?: string
          deleted_at?: string | null
          excerpt?: string
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          id: string
          ip_address: string | null
          new_data: Json | null
          old_data: Json | null
          record_id: string | null
          table_name: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          id?: string
          ip_address?: string | null
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          table_name: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          ip_address?: string | null
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          table_name?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      flights: {
        Row: {
          airline_name: string
          arrival_airport: string
          arrival_time: string | null
          created_at: string
          deleted_at: string | null
          departure_airport: string
          departure_time: string | null
          flight_number: string
          id: string
          updated_at: string
        }
        Insert: {
          airline_name: string
          arrival_airport: string
          arrival_time?: string | null
          created_at?: string
          deleted_at?: string | null
          departure_airport: string
          departure_time?: string | null
          flight_number: string
          id?: string
          updated_at?: string
        }
        Update: {
          airline_name?: string
          arrival_airport?: string
          arrival_time?: string | null
          created_at?: string
          deleted_at?: string | null
          departure_airport?: string
          departure_time?: string | null
          flight_number?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      group_jamaah: {
        Row: {
          created_at: string
          group_id: string
          id: string
          jamaah_id: string
        }
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          jamaah_id: string
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          jamaah_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_jamaah_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_jamaah_jamaah_id_fkey"
            columns: ["jamaah_id"]
            isOneToOne: false
            referencedRelation: "jamaah"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          created_at: string
          current_members: number
          deleted_at: string | null
          flight_id: string | null
          group_name: string
          guide_name: string | null
          hotel_madinah_id: string | null
          hotel_makkah_id: string | null
          id: string
          leader_name: string | null
          max_capacity: number
          notes: string | null
          schedule_id: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_members?: number
          deleted_at?: string | null
          flight_id?: string | null
          group_name: string
          guide_name?: string | null
          hotel_madinah_id?: string | null
          hotel_makkah_id?: string | null
          id?: string
          leader_name?: string | null
          max_capacity?: number
          notes?: string | null
          schedule_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_members?: number
          deleted_at?: string | null
          flight_id?: string | null
          group_name?: string
          guide_name?: string | null
          hotel_madinah_id?: string | null
          hotel_makkah_id?: string | null
          id?: string
          leader_name?: string | null
          max_capacity?: number
          notes?: string | null
          schedule_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "groups_flight_id_fkey"
            columns: ["flight_id"]
            isOneToOne: false
            referencedRelation: "flights"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "groups_hotel_madinah_id_fkey"
            columns: ["hotel_madinah_id"]
            isOneToOne: false
            referencedRelation: "hotels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "groups_hotel_makkah_id_fkey"
            columns: ["hotel_makkah_id"]
            isOneToOne: false
            referencedRelation: "hotels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "groups_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: false
            referencedRelation: "schedules"
            referencedColumns: ["id"]
          },
        ]
      }
      hotels: {
        Row: {
          city: string
          created_at: string
          deleted_at: string | null
          distance_meters: number | null
          id: string
          name: string
          star_rating: number
          updated_at: string
        }
        Insert: {
          city: string
          created_at?: string
          deleted_at?: string | null
          distance_meters?: number | null
          id?: string
          name: string
          star_rating: number
          updated_at?: string
        }
        Update: {
          city?: string
          created_at?: string
          deleted_at?: string | null
          distance_meters?: number | null
          id?: string
          name?: string
          star_rating?: number
          updated_at?: string
        }
        Relationships: []
      }
      itineraries: {
        Row: {
          created_at: string
          day_number: number
          deleted_at: string | null
          description: string
          id: string
          location: string | null
          schedule_id: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          day_number: number
          deleted_at?: string | null
          description: string
          id?: string
          location?: string | null
          schedule_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          day_number?: number
          deleted_at?: string | null
          description?: string
          id?: string
          location?: string | null
          schedule_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "itineraries_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: false
            referencedRelation: "schedules"
            referencedColumns: ["id"]
          },
        ]
      }
      jamaah: {
        Row: {
          address: string | null
          birth_date: string
          created_at: string
          deleted_at: string | null
          email_encrypted: string | null
          emergency_contact: string | null
          emergency_phone: string | null
          full_name: string
          gender: string
          id: string
          kartu_keluarga_file_url: string | null
          ktp_file_url: string | null
          nik_encrypted: string
          nik_hash: string
          passport_expiry: string | null
          passport_file_url: string | null
          passport_hash: string | null
          passport_number_encrypted: string | null
          phone_encrypted: string
          phone_hash: string | null
          photo_file_url: string | null
          registration_id: string | null
          relationship: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          birth_date: string
          created_at?: string
          deleted_at?: string | null
          email_encrypted?: string | null
          emergency_contact?: string | null
          emergency_phone?: string | null
          full_name: string
          gender: string
          id?: string
          kartu_keluarga_file_url?: string | null
          ktp_file_url?: string | null
          nik_encrypted: string
          nik_hash: string
          passport_expiry?: string | null
          passport_file_url?: string | null
          passport_hash?: string | null
          passport_number_encrypted?: string | null
          phone_encrypted: string
          phone_hash?: string | null
          photo_file_url?: string | null
          registration_id?: string | null
          relationship?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          birth_date?: string
          created_at?: string
          deleted_at?: string | null
          email_encrypted?: string | null
          emergency_contact?: string | null
          emergency_phone?: string | null
          full_name?: string
          gender?: string
          id?: string
          kartu_keluarga_file_url?: string | null
          ktp_file_url?: string | null
          nik_encrypted?: string
          nik_hash?: string
          passport_expiry?: string | null
          passport_file_url?: string | null
          passport_hash?: string | null
          passport_number_encrypted?: string | null
          phone_encrypted?: string
          phone_hash?: string | null
          photo_file_url?: string | null
          registration_id?: string | null
          relationship?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "jamaah_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      manasik_attendance: {
        Row: {
          attended: boolean
          check_in_time: string | null
          created_at: string
          deleted_at: string | null
          id: string
          jamaah_id: string
          manasik_session_id: string
          notes: string | null
          updated_at: string
        }
        Insert: {
          attended?: boolean
          check_in_time?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          jamaah_id: string
          manasik_session_id: string
          notes?: string | null
          updated_at?: string
        }
        Update: {
          attended?: boolean
          check_in_time?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          jamaah_id?: string
          manasik_session_id?: string
          notes?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "manasik_attendance_jamaah_id_fkey"
            columns: ["jamaah_id"]
            isOneToOne: false
            referencedRelation: "jamaah"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manasik_attendance_manasik_session_id_fkey"
            columns: ["manasik_session_id"]
            isOneToOne: false
            referencedRelation: "manasik_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      manasik_sessions: {
        Row: {
          created_at: string
          deleted_at: string | null
          id: string
          instructor: string | null
          location: string
          notes: string | null
          schedule_id: string
          session_date: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          instructor?: string | null
          location: string
          notes?: string | null
          schedule_id: string
          session_date: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          instructor?: string | null
          location?: string
          notes?: string | null
          schedule_id?: string
          session_date?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "manasik_sessions_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: false
            referencedRelation: "schedules"
            referencedColumns: ["id"]
          },
        ]
      }
      packages: {
        Row: {
          base_price: number
          category: string
          created_at: string
          deleted_at: string | null
          description: string | null
          duration_days: number
          id: string
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          base_price: number
          category: string
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          duration_days: number
          id?: string
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          base_price?: number
          category?: string
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          duration_days?: number
          id?: string
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          deleted_at: string | null
          due_date: string | null
          gateway_response: Json | null
          id: string
          midtrans_order_id: string | null
          midtrans_transaction_id: string | null
          notes: string | null
          paid_at: string | null
          payment_method: string | null
          payment_type: string
          proof_url: string | null
          registration_id: string
          status: string
          updated_at: string
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          amount: number
          created_at?: string
          deleted_at?: string | null
          due_date?: string | null
          gateway_response?: Json | null
          id?: string
          midtrans_order_id?: string | null
          midtrans_transaction_id?: string | null
          notes?: string | null
          paid_at?: string | null
          payment_method?: string | null
          payment_type: string
          proof_url?: string | null
          registration_id: string
          status?: string
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          deleted_at?: string | null
          due_date?: string | null
          gateway_response?: Json | null
          id?: string
          midtrans_order_id?: string | null
          midtrans_transaction_id?: string | null
          notes?: string | null
          paid_at?: string | null
          payment_method?: string | null
          payment_type?: string
          proof_url?: string | null
          registration_id?: string
          status?: string
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          deleted_at: string | null
          full_name: string | null
          id: string
          is_active: boolean | null
          last_login: string | null
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          full_name?: string | null
          id: string
          is_active?: boolean | null
          last_login?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          last_login?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          agent_id: string
          commission_amount: number
          created_at: string
          deleted_at: string | null
          id: string
          notes: string | null
          paid_at: string | null
          registration_id: string
          status: string
          updated_at: string
        }
        Insert: {
          agent_id: string
          commission_amount: number
          created_at?: string
          deleted_at?: string | null
          id?: string
          notes?: string | null
          paid_at?: string | null
          registration_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          agent_id?: string
          commission_amount?: number
          created_at?: string
          deleted_at?: string | null
          id?: string
          notes?: string | null
          paid_at?: string | null
          registration_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "referrals_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      registrations: {
        Row: {
          agent_id: string | null
          created_at: string
          deleted_at: string | null
          id: string
          notes: string | null
          payment_status: Database["public"]["Enums"]["payment_status"]
          registration_number: string
          room_type: Database["public"]["Enums"]["room_type"]
          schedule_id: string
          status: Database["public"]["Enums"]["registration_status"]
          total_amount: number
          updated_at: string
          user_id: string | null
        }
        Insert: {
          agent_id?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          notes?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          registration_number: string
          room_type?: Database["public"]["Enums"]["room_type"]
          schedule_id: string
          status?: Database["public"]["Enums"]["registration_status"]
          total_amount: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          agent_id?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          notes?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          registration_number?: string
          room_type?: Database["public"]["Enums"]["room_type"]
          schedule_id?: string
          status?: Database["public"]["Enums"]["registration_status"]
          total_amount?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "registrations_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrations_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: false
            referencedRelation: "schedules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      room_allocations: {
        Row: {
          created_at: string
          deleted_at: string | null
          group_id: string
          hotel_id: string
          id: string
          jamaah_id: string
          room_number: string
          room_type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          group_id: string
          hotel_id: string
          id?: string
          jamaah_id: string
          room_number: string
          room_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          group_id?: string
          hotel_id?: string
          id?: string
          jamaah_id?: string
          room_number?: string
          room_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "room_allocations_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "room_allocations_hotel_id_fkey"
            columns: ["hotel_id"]
            isOneToOne: false
            referencedRelation: "hotels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "room_allocations_jamaah_id_fkey"
            columns: ["jamaah_id"]
            isOneToOne: false
            referencedRelation: "jamaah"
            referencedColumns: ["id"]
          },
        ]
      }
      schedules: {
        Row: {
          created_at: string
          deleted_at: string | null
          departure_date: string
          ebrochure_url: string | null
          id: string
          package_id: string
          price_double: number | null
          price_quad: number
          price_triple: number | null
          quota: number
          remaining_quota: number
          return_date: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          departure_date: string
          ebrochure_url?: string | null
          id?: string
          package_id: string
          price_double?: number | null
          price_quad: number
          price_triple?: number | null
          quota: number
          remaining_quota: number
          return_date: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          departure_date?: string
          ebrochure_url?: string | null
          id?: string
          package_id?: string
          price_double?: number | null
          price_quad?: number
          price_triple?: number | null
          quota?: number
          remaining_quota?: number
          return_date?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "schedules_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
        ]
      }
      visas: {
        Row: {
          created_at: string
          deleted_at: string | null
          expiry_date: string | null
          id: string
          issued_date: string | null
          jamaah_id: string
          status: Database["public"]["Enums"]["visa_status"]
          updated_at: string
          visa_number: string | null
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          expiry_date?: string | null
          id?: string
          issued_date?: string | null
          jamaah_id: string
          status?: Database["public"]["Enums"]["visa_status"]
          updated_at?: string
          visa_number?: string | null
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          expiry_date?: string | null
          id?: string
          issued_date?: string | null
          jamaah_id?: string
          status?: Database["public"]["Enums"]["visa_status"]
          updated_at?: string
          visa_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "visas_jamaah_id_fkey"
            columns: ["jamaah_id"]
            isOneToOne: true
            referencedRelation: "jamaah"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_admin: { Args: never; Returns: boolean }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      payment_status: "unpaid" | "dp_paid" | "fully_paid" | "refunded"
      registration_status: "pending" | "approved" | "rejected" | "cancelled"
      room_type: "quad" | "triple" | "double"
      user_role: "super_admin" | "admin" | "operator" | "viewer"
      visa_status: "not_submitted" | "process" | "approved" | "rejected"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      payment_status: ["unpaid", "dp_paid", "fully_paid", "refunded"],
      registration_status: ["pending", "approved", "rejected", "cancelled"],
      room_type: ["quad", "triple", "double"],
      user_role: ["super_admin", "admin", "operator", "viewer"],
      visa_status: ["not_submitted", "process", "approved", "rejected"],
    },
  },
} as const
