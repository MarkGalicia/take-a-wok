/**
 * Database types mirroring `supabase/migrations/20261231000000_initial_saas_foundation.sql`.
 *
 * After linking a Supabase project and applying migrations, regenerate this file with:
 *   npm run db:types
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "12";
  };
  public: {
    Tables: {
      experience_feedback: {
        Row: {
          created_at: string;
          device_type: "mobile" | "desktop" | "tablet";
          experience_note: string;
          focus_area:
            | "3D Cooking Scroll"
            | "3D Menu Showcase"
            | "Mobile Experience"
            | "Food & Pricing"
            | "Overall Idea";
          id: string;
          improvement_idea: string | null;
          rating: number;
          visitor_name: string;
        };
        Insert: {
          created_at?: string;
          device_type?: "mobile" | "desktop" | "tablet";
          experience_note: string;
          focus_area:
            | "3D Cooking Scroll"
            | "3D Menu Showcase"
            | "Mobile Experience"
            | "Food & Pricing"
            | "Overall Idea";
          id?: string;
          improvement_idea?: string | null;
          rating: number;
          visitor_name: string;
        };
        Update: {
          created_at?: string;
          device_type?: "mobile" | "desktop" | "tablet";
          experience_note?: string;
          focus_area?:
            | "3D Cooking Scroll"
            | "3D Menu Showcase"
            | "Mobile Experience"
            | "Food & Pricing"
            | "Overall Idea";
          id?: string;
          improvement_idea?: string | null;
          rating?: number;
          visitor_name?: string;
        };
        Relationships: [];
      };
      organization_members: {
        Row: {
          created_at: string;
          id: string;
          organization_id: string;
          role: "owner" | "admin" | "member";
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          organization_id: string;
          role?: "owner" | "admin" | "member";
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          organization_id?: string;
          role?: "owner" | "admin" | "member";
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "organization_members_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "organization_members_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      organizations: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          owner_id: string;
          slug: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          owner_id: string;
          slug: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          owner_id?: string;
          slug?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "organizations_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          display_name: string | null;
          email: string | null;
          id: string;
          onboarding_completed: boolean;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          display_name?: string | null;
          email?: string | null;
          id: string;
          onboarding_completed?: boolean;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          display_name?: string | null;
          email?: string | null;
          id?: string;
          onboarding_completed?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      user_preferences: {
        Row: {
          created_at: string;
          locale: string;
          theme: "light" | "dark" | "system";
          timezone: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          locale?: string;
          theme?: "light" | "dark" | "system";
          timezone?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          locale?: string;
          theme?: "light" | "dark" | "system";
          timezone?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_preferences_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      complete_onboarding: {
        Args: {
          p_display_name: string;
          p_organization_name: string;
          p_organization_slug: string;
        };
        Returns: {
          organization_id: string;
          slug: string;
        };
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];
