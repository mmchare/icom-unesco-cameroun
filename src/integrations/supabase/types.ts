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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      artworks: {
        Row: {
          artist: string | null
          created_at: string
          description_en: string | null
          description_fr: string | null
          id: string
          image_url: string | null
          inventory_number: string | null
          material: string | null
          museum_id: string | null
          origin_region: string | null
          period: string | null
          slug: string
          title: string
          updated_at: string
          year_created: string | null
        }
        ComputedFields: never
        Insert: {
          artist?: string | null
          created_at?: string
          description_en?: string | null
          description_fr?: string | null
          id?: string
          image_url?: string | null
          inventory_number?: string | null
          material?: string | null
          museum_id?: string | null
          origin_region?: string | null
          period?: string | null
          slug: string
          title: string
          updated_at?: string
          year_created?: string | null
        }
        Update: {
          artist?: string | null
          created_at?: string
          description_en?: string | null
          description_fr?: string | null
          id?: string
          image_url?: string | null
          inventory_number?: string | null
          material?: string | null
          museum_id?: string | null
          origin_region?: string | null
          period?: string | null
          slug?: string
          title?: string
          updated_at?: string
          year_created?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "artworks_museum_id_fkey"
            columns: ["museum_id"]
            isOneToOne: false
            referencedRelation: "museums"
            referencedColumns: ["id"]
          },
        ]
      }
      museums: {
        Row: {
          address: string | null
          city: string | null
          contact_email: string | null
          contact_phone: string | null
          cover_image_url: string | null
          created_at: string
          description_en: string | null
          description_fr: string | null
          founded_year: number | null
          history_en: string | null
          history_fr: string | null
          id: string
          name: string
          region: string | null
          slug: string
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          cover_image_url?: string | null
          created_at?: string
          description_en?: string | null
          description_fr?: string | null
          founded_year?: number | null
          history_en?: string | null
          history_fr?: string | null
          id?: string
          name: string
          region?: string | null
          slug: string
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          cover_image_url?: string | null
          created_at?: string
          description_en?: string | null
          description_fr?: string | null
          founded_year?: number | null
          history_en?: string | null
          history_fr?: string | null
          id?: string
          name?: string
          region?: string | null
          slug?: string
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      news: {
        Row: {
          body_en: string | null
          body_fr: string | null
          cover_image_url: string | null
          created_at: string
          excerpt_en: string | null
          excerpt_fr: string | null
          id: string
          published_at: string
          slug: string
          source: string | null
          title_en: string | null
          title_fr: string
        }
        ComputedFields: never
        Insert: {
          body_en?: string | null
          body_fr?: string | null
          cover_image_url?: string | null
          created_at?: string
          excerpt_en?: string | null
          excerpt_fr?: string | null
          id?: string
          published_at?: string
          slug: string
          source?: string | null
          title_en?: string | null
          title_fr: string
        }
        Update: {
          body_en?: string | null
          body_fr?: string | null
          cover_image_url?: string | null
          created_at?: string
          excerpt_en?: string | null
          excerpt_fr?: string | null
          id?: string
          published_at?: string
          slug?: string
          source?: string | null
          title_en?: string | null
          title_fr?: string
        }
        Relationships: []
      }
      payment_options: {
        Row: {
          active: boolean
          amount: number | null
          created_at: string
          currency: string
          description_en: string | null
          description_fr: string | null
          id: string
          kind: string
          label_en: string | null
          label_fr: string
          payment_url: string
          reference_key: string
          show_amount: boolean
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          amount?: number | null
          created_at?: string
          currency?: string
          description_en?: string | null
          description_fr?: string | null
          id?: string
          kind?: string
          label_en?: string | null
          label_fr: string
          payment_url: string
          reference_key: string
          show_amount?: boolean
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          amount?: number | null
          created_at?: string
          currency?: string
          description_en?: string | null
          description_fr?: string | null
          id?: string
          kind?: string
          label_en?: string | null
          label_fr?: string
          payment_url?: string
          reference_key?: string
          show_amount?: boolean
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number | null
          created_at: string
          currency: string | null
          id: string
          payer_email: string | null
          payer_name: string | null
          payer_phone: string | null
          provider: string
          raw_payload: Json | null
          reference_key: string | null
          status: string
          transaction_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string
          currency?: string | null
          id?: string
          payer_email?: string | null
          payer_name?: string | null
          payer_phone?: string | null
          provider?: string
          raw_payload?: Json | null
          reference_key?: string | null
          status?: string
          transaction_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          currency?: string | null
          id?: string
          payer_email?: string | null
          payer_name?: string | null
          payer_phone?: string | null
          provider?: string
          raw_payload?: Json | null
          reference_key?: string | null
          status?: string
          transaction_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      secured_document_files: {
        Row: {
          caption_en: string | null
          caption_fr: string | null
          created_at: string
          document_id: string
          id: string
          kind: string
          sort_order: number
          storage_path: string
          watermark: string | null
        }
        ComputedFields: never
        Insert: {
          caption_en?: string | null
          caption_fr?: string | null
          created_at?: string
          document_id: string
          id?: string
          kind?: string
          sort_order?: number
          storage_path: string
          watermark?: string | null
        }
        Update: {
          caption_en?: string | null
          caption_fr?: string | null
          created_at?: string
          document_id?: string
          id?: string
          kind?: string
          sort_order?: number
          storage_path?: string
          watermark?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "secured_document_files_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "secured_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      secured_documents: {
        Row: {
          artwork_id: string | null
          collection_name: string | null
          created_at: string
          description_en: string | null
          description_fr: string | null
          document_type: string
          history_en: string | null
          history_fr: string | null
          holder_name: string | null
          holder_nationality: string | null
          id: string
          issued_at: string | null
          issuer: string | null
          notes: string | null
          notice_en: string | null
          notice_fr: string | null
          origin_region: string | null
          reference: string
          seller_name: string | null
          storage_path: string | null
          title_en: string | null
          title_fr: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          artwork_id?: string | null
          collection_name?: string | null
          created_at?: string
          description_en?: string | null
          description_fr?: string | null
          document_type: string
          history_en?: string | null
          history_fr?: string | null
          holder_name?: string | null
          holder_nationality?: string | null
          id?: string
          issued_at?: string | null
          issuer?: string | null
          notes?: string | null
          notice_en?: string | null
          notice_fr?: string | null
          origin_region?: string | null
          reference: string
          seller_name?: string | null
          storage_path?: string | null
          title_en?: string | null
          title_fr?: string | null
          updated_at?: string
        }
        Update: {
          artwork_id?: string | null
          collection_name?: string | null
          created_at?: string
          description_en?: string | null
          description_fr?: string | null
          document_type?: string
          history_en?: string | null
          history_fr?: string | null
          holder_name?: string | null
          holder_nationality?: string | null
          id?: string
          issued_at?: string | null
          issuer?: string | null
          notes?: string | null
          notice_en?: string | null
          notice_fr?: string | null
          origin_region?: string | null
          reference?: string
          seller_name?: string | null
          storage_path?: string | null
          title_en?: string | null
          title_fr?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "secured_documents_artwork_id_fkey"
            columns: ["artwork_id"]
            isOneToOne: false
            referencedRelation: "artworks"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_read_verification_file: { Args: { _path: string }; Returns: boolean }
      verify_document: {
        Args: { _reference: string }
        Returns: {
          artwork_artist: string
          artwork_image_url: string
          artwork_slug: string
          artwork_title: string
          collection_name: string
          description_en: string
          description_fr: string
          document_id: string
          document_type: string
          history_en: string
          history_fr: string
          holder_name: string
          holder_nationality: string
          issued_at: string
          issuer: string
          museum_name: string
          museum_slug: string
          notice_en: string
          notice_fr: string
          origin_region: string
          reference: string
          seller_name: string
          storage_path: string
          title_en: string
          title_fr: string
        }[]
      }
      verify_document_files: {
        Args: { _reference: string }
        Returns: {
          caption_en: string
          caption_fr: string
          kind: string
          sort_order: number
          storage_path: string
          watermark: string
        }[]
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
