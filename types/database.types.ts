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
      categories: {
        Row: {
          household_id: string | null
          icon: string | null
          id: string
          is_hidden: boolean
          is_standard: boolean
          name: string
          type: string
        }
        Insert: {
          household_id?: string | null
          icon?: string | null
          id?: string
          is_hidden?: boolean
          is_standard?: boolean
          name: string
          type: string
        }
        Update: {
          household_id?: string | null
          icon?: string | null
          id?: string
          is_hidden?: boolean
          is_standard?: boolean
          name?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      conti: {
        Row: {
          household_id: string | null
          iban: string | null
          id: string
          importo: number
          nome: string
          proprietario: string | null
          updated_at: string
        }
        Insert: {
          household_id?: string | null
          iban?: string | null
          id?: string
          importo?: number
          nome: string
          proprietario?: string | null
          updated_at?: string
        }
        Update: {
          household_id?: string | null
          iban?: string | null
          id?: string
          importo?: number
          nome?: string
          proprietario?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conti_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      divisione_percentuali: {
        Row: {
          categoria_id: string | null
          created_at: string
          created_by: string | null
          decorrenza: string
          household_id: string
          id: string
          percentuale: number
          user_id: string
        }
        Insert: {
          categoria_id?: string | null
          created_at?: string
          created_by?: string | null
          decorrenza?: string
          household_id: string
          id?: string
          percentuale: number
          user_id: string
        }
        Update: {
          categoria_id?: string | null
          created_at?: string
          created_by?: string | null
          decorrenza?: string
          household_id?: string
          id?: string
          percentuale?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "divisione_percentuali_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "divisione_percentuali_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      guadagni: {
        Row: {
          arch: boolean
          categoria_id: string | null
          chi_guadagna: string | null
          created_at: string
          created_by: string | null
          data: string
          descrizione: string | null
          household_id: string | null
          id: string
          importo: number
        }
        Insert: {
          arch?: boolean
          categoria_id?: string | null
          chi_guadagna?: string | null
          created_at?: string
          created_by?: string | null
          data: string
          descrizione?: string | null
          household_id?: string | null
          id?: string
          importo: number
        }
        Update: {
          arch?: boolean
          categoria_id?: string | null
          chi_guadagna?: string | null
          created_at?: string
          created_by?: string | null
          data?: string
          descrizione?: string | null
          household_id?: string | null
          id?: string
          importo?: number
        }
        Relationships: [
          {
            foreignKeyName: "guadagni_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guadagni_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      household_members: {
        Row: {
          display_name: string | null
          household_id: string
          joined_at: string
          role: string
          user_id: string
        }
        Insert: {
          display_name?: string | null
          household_id: string
          joined_at?: string
          role: string
          user_id: string
        }
        Update: {
          display_name?: string | null
          household_id?: string
          joined_at?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "household_members_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      households: {
        Row: {
          created_at: string
          currency: string
          has_conto_comune: boolean
          id: string
          name: string
          saldo_attivo: boolean
          visibilita_spese_private: string
        }
        Insert: {
          created_at?: string
          currency?: string
          has_conto_comune?: boolean
          id?: string
          name: string
          saldo_attivo?: boolean
          visibilita_spese_private?: string
        }
        Update: {
          created_at?: string
          currency?: string
          has_conto_comune?: boolean
          id?: string
          name?: string
          saldo_attivo?: boolean
          visibilita_spese_private?: string
        }
        Relationships: []
      }
      invites: {
        Row: {
          code: string
          created_by: string | null
          expires_at: string
          household_id: string | null
          id: string
          used: boolean
        }
        Insert: {
          code: string
          created_by?: string | null
          expires_at: string
          household_id?: string | null
          id?: string
          used?: boolean
        }
        Update: {
          code?: string
          created_by?: string | null
          expires_at?: string
          household_id?: string | null
          id?: string
          used?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "invites_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      redditi: {
        Row: {
          created_at: string
          created_by: string | null
          decorrenza: string
          household_id: string
          id: string
          importo: number
          user_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          decorrenza?: string
          household_id: string
          id?: string
          importo: number
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          decorrenza?: string
          household_id?: string
          id?: string
          importo?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "redditi_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      regolamenti: {
        Row: {
          a_user: string
          created_at: string
          created_by: string | null
          da_user: string
          data: string
          household_id: string
          id: string
          importo: number
          nota: string | null
        }
        Insert: {
          a_user: string
          created_at?: string
          created_by?: string | null
          da_user: string
          data?: string
          household_id: string
          id?: string
          importo: number
          nota?: string | null
        }
        Update: {
          a_user?: string
          created_at?: string
          created_by?: string | null
          da_user?: string
          data?: string
          household_id?: string
          id?: string
          importo?: number
          nota?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "regolamenti_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      spese: {
        Row: {
          ambito: string
          arch: boolean
          categoria_id: string | null
          chi_paga: string | null
          created_at: string
          created_by: string | null
          data: string
          descrizione: string | null
          household_id: string | null
          id: string
          importo: number
          pagatore_tipo: string
          rivelata: boolean
          spesa_per: string
        }
        Insert: {
          ambito?: string
          arch?: boolean
          categoria_id?: string | null
          chi_paga?: string | null
          created_at?: string
          created_by?: string | null
          data: string
          descrizione?: string | null
          household_id?: string | null
          id?: string
          importo: number
          pagatore_tipo?: string
          rivelata?: boolean
          spesa_per: string
        }
        Update: {
          ambito?: string
          arch?: boolean
          categoria_id?: string | null
          chi_paga?: string | null
          created_at?: string
          created_by?: string | null
          data?: string
          descrizione?: string | null
          household_id?: string | null
          id?: string
          importo?: number
          pagatore_tipo?: string
          rivelata?: boolean
          spesa_per?: string
        }
        Relationships: [
          {
            foreignKeyName: "spese_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "spese_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_household: {
        Args: { household_name: string; user_display_name: string }
        Returns: string
      }
      create_invite: { Args: { p_household_id: string }; Returns: string }
      get_household_members: {
        Args: { p_household_id: string }
        Returns: {
          display_name: string
          joined_at: string
          role: string
          user_id: string
        }[]
      }
      join_household: {
        Args: { p_code: string; p_display_name: string }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
