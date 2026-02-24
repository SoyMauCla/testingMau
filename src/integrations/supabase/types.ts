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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      calculator_results: {
        Row: {
          calculator_type: string
          config_data: Json
          created_at: string
          id: string
          results: Json
          selected_items: Json
          session_id: string
          total_savings: number | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          calculator_type?: string
          config_data?: Json
          created_at?: string
          id?: string
          results?: Json
          selected_items?: Json
          session_id?: string
          total_savings?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          calculator_type?: string
          config_data?: Json
          created_at?: string
          id?: string
          results?: Json
          selected_items?: Json
          session_id?: string
          total_savings?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "calculator_results_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          content: string | null
          embedding: string | null
          id: number
          metadata: Json | null
        }
        Insert: {
          content?: string | null
          embedding?: string | null
          id?: number
          metadata?: Json | null
        }
        Update: {
          content?: string | null
          embedding?: string | null
          id?: number
          metadata?: Json | null
        }
        Relationships: []
      }
      global_settings: {
        Row: {
          id: string
          key: string
          updated_at: string | null
          updated_by: string | null
          value: string
        }
        Insert: {
          id?: string
          key: string
          updated_at?: string | null
          updated_by?: string | null
          value: string
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string | null
          updated_by?: string | null
          value?: string
        }
        Relationships: []
      }
      hotel_rates_config: {
        Row: {
          allows_children: boolean
          allows_infants: boolean
          allows_teens: boolean
          base_double: number
          base_single: number
          extra_adult: number
          extra_child: number
          hotel_id: string
          infant_cost: number
          label: string
          min_age: number
          teen_cost: number
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          allows_children?: boolean
          allows_infants?: boolean
          allows_teens?: boolean
          base_double: number
          base_single: number
          extra_adult: number
          extra_child?: number
          hotel_id: string
          infant_cost?: number
          label: string
          min_age?: number
          teen_cost?: number
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          allows_children?: boolean
          allows_infants?: boolean
          allows_teens?: boolean
          base_double?: number
          base_single?: number
          extra_adult?: number
          extra_child?: number
          hotel_id?: string
          infant_cost?: number
          label?: string
          min_age?: number
          teen_cost?: number
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: []
      }
      membership_config: {
        Row: {
          anos: number
          cc: Json
          gema: string
          id: string
          nombre: string
          precio: number
          sp: Json
          topes: Json
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          anos: number
          cc?: Json
          gema: string
          id: string
          nombre: string
          precio: number
          sp?: Json
          topes?: Json
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          anos?: number
          cc?: Json
          gema?: string
          id?: string
          nombre?: string
          precio?: number
          sp?: Json
          topes?: Json
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: []
      }
      perceived_values_config: {
        Row: {
          key: string
          label: string
          updated_at: string | null
          updated_by: string | null
          value: number
        }
        Insert: {
          key: string
          label: string
          updated_at?: string | null
          updated_by?: string | null
          value: number
        }
        Update: {
          key?: string
          label?: string
          updated_at?: string | null
          updated_by?: string | null
          value?: number
        }
        Relationships: []
      }
      presentation_slides: {
        Row: {
          id: string
          image_url: string
          is_active: boolean
          language: string
          slide_number: number
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          id?: string
          image_url: string
          is_active?: boolean
          language: string
          slide_number: number
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          id?: string
          image_url?: string
          is_active?: boolean
          language?: string
          slide_number?: number
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: []
      }
      proposals: {
        Row: {
          benefits: Json | null
          client_data: Json | null
          created_at: string | null
          id: string
          is_active: boolean | null
          total_savings: number | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          benefits?: Json | null
          client_data?: Json | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          total_savings?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          benefits?: Json | null
          client_data?: Json | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          total_savings?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proposals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      survey_responses: {
        Row: {
          completed_at: string | null
          created_at: string
          current_slide: number
          form_data: Json
          id: string
          session_id: string
          updated_at: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          current_slide?: number
          form_data?: Json
          id?: string
          session_id?: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          current_slide?: number
          form_data?: Json
          id?: string
          session_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      tool_visits: {
        Row: {
          id: string
          proposal_id: string | null
          tool_id: string
          user_id: string | null
          visited_at: string | null
        }
        Insert: {
          id?: string
          proposal_id?: string | null
          tool_id: string
          user_id?: string | null
          visited_at?: string | null
        }
        Update: {
          id?: string
          proposal_id?: string | null
          tool_id?: string
          user_id?: string | null
          visited_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tool_visits_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tool_visits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      users: {
        Row: {
          auth_user_id: string | null
          created_at: string | null
          email: string
          id: string
          is_active: boolean | null
          name: string
          updated_at: string | null
        }
        Insert: {
          auth_user_id?: string | null
          created_at?: string | null
          email: string
          id?: string
          is_active?: boolean | null
          name: string
          updated_at?: string | null
        }
        Update: {
          auth_user_id?: string | null
          created_at?: string | null
          email?: string
          id?: string
          is_active?: boolean | null
          name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_current_user_id: { Args: never; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      match_documents: {
        Args: { filter?: Json; match_count?: number; query_embedding: string }
        Returns: {
          content: string
          id: number
          metadata: Json
          similarity: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "liner" | "superadmin"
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
      app_role: ["admin", "moderator", "liner", "superadmin"],
    },
  },
} as const
