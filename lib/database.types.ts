// Supabase classro-dev 에서 생성한 타입 중 Steply 표(steply_*)만 남긴 파일.
// 다른 수업 표(cars, rentals, rooms, reservations)는 Steply가 쓰지 않아 뺐다.
// 표를 바꾸면 Supabase 타입 생성 도구로 다시 만든 뒤 steply_ 표만 옮긴다.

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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      steply_programs: {
        Row: {
          age_max: number
          age_min: number
          as_of_date: string
          category: string
          created_at: string
          deadline: string | null
          id: string
          is_sample: boolean
          last_checked_on: string
          name: string
          official_url: string
          region: string
          situation_tags: string[]
          source_id: string | null
          summary: string
        }
        Insert: {
          age_max: number
          age_min: number
          as_of_date: string
          category: string
          created_at?: string
          deadline?: string | null
          id?: string
          is_sample?: boolean
          last_checked_on: string
          name: string
          official_url: string
          region: string
          situation_tags?: string[]
          source_id?: string | null
          summary: string
        }
        Update: {
          age_max?: number
          age_min?: number
          as_of_date?: string
          category?: string
          created_at?: string
          deadline?: string | null
          id?: string
          is_sample?: boolean
          last_checked_on?: string
          name?: string
          official_url?: string
          region?: string
          situation_tags?: string[]
          source_id?: string | null
          summary?: string
        }
        Relationships: []
      }
      steply_push_log: {
        Row: {
          id: string
          kind: string
          saved_id: string
          sent_at: string
        }
        Insert: {
          id?: string
          kind: string
          saved_id: string
          sent_at?: string
        }
        Update: {
          id?: string
          kind?: string
          saved_id?: string
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "steply_push_log_saved_id_fkey"
            columns: ["saved_id"]
            isOneToOne: false
            referencedRelation: "steply_saved"
            referencedColumns: ["id"]
          },
        ]
      }
      steply_push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          user_key: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          user_key: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          user_key?: string
        }
        Relationships: []
      }
      steply_saved: {
        Row: {
          id: string
          program_id: string
          saved_at: string
          user_key: string
        }
        Insert: {
          id?: string
          program_id: string
          saved_at?: string
          user_key: string
        }
        Update: {
          id?: string
          program_id?: string
          saved_at?: string
          user_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "steply_saved_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "steply_programs"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database["public"]

/** 표 한 줄의 모양. 예: Tables<"steply_programs"> */
export type Tables<T extends keyof DefaultSchema["Tables"]> =
  DefaultSchema["Tables"][T]["Row"]

/** 표에 한 줄 넣을 때의 모양 */
export type TablesInsert<T extends keyof DefaultSchema["Tables"]> =
  DefaultSchema["Tables"][T]["Insert"]
