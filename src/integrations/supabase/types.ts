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
      career_goals: {
        Row: {
          created_at: string
          id: string
          is_primary: boolean
          notes: string | null
          student_id: string
          target_role: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_primary?: boolean
          notes?: string | null
          student_id: string
          target_role: string
        }
        Update: {
          created_at?: string
          id?: string
          is_primary?: boolean
          notes?: string | null
          student_id?: string
          target_role?: string
        }
        Relationships: [
          {
            foreignKeyName: "career_goals_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      credentials: {
        Row: {
          block_number: number | null
          blockchain_network: string | null
          blockchain_transaction_id: string | null
          chain_id: number | null
          confirmed_at: string | null
          contract_address: string | null
          created_at: string
          credential_type: string
          description: string | null
          document_hash: string | null
          document_url: string | null
          expiry_date: string | null
          id: string
          issue_date: string | null
          issuer_id: string | null
          on_chain_confirmed: boolean
          status: Database["public"]["Enums"]["credential_status"]
          student_id: string
          title: string
          updated_at: string
          verification_url: string | null
          wallet_address: string | null
        }
        Insert: {
          block_number?: number | null
          blockchain_network?: string | null
          blockchain_transaction_id?: string | null
          chain_id?: number | null
          confirmed_at?: string | null
          contract_address?: string | null
          created_at?: string
          credential_type?: string
          description?: string | null
          document_hash?: string | null
          document_url?: string | null
          expiry_date?: string | null
          id?: string
          issue_date?: string | null
          issuer_id?: string | null
          on_chain_confirmed?: boolean
          status?: Database["public"]["Enums"]["credential_status"]
          student_id: string
          title: string
          updated_at?: string
          verification_url?: string | null
          wallet_address?: string | null
        }
        Update: {
          block_number?: number | null
          blockchain_network?: string | null
          blockchain_transaction_id?: string | null
          chain_id?: number | null
          confirmed_at?: string | null
          contract_address?: string | null
          created_at?: string
          credential_type?: string
          description?: string | null
          document_hash?: string | null
          document_url?: string | null
          expiry_date?: string | null
          id?: string
          issue_date?: string | null
          issuer_id?: string | null
          on_chain_confirmed?: boolean
          status?: Database["public"]["Enums"]["credential_status"]
          student_id?: string
          title?: string
          updated_at?: string
          verification_url?: string | null
          wallet_address?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "credentials_issuer_id_fkey"
            columns: ["issuer_id"]
            isOneToOne: false
            referencedRelation: "issuers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credentials_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      education: {
        Row: {
          created_at: string
          degree: string | null
          end_year: number | null
          field_of_study: string | null
          grade: string | null
          id: string
          institution: string
          start_year: number | null
          student_id: string
        }
        Insert: {
          created_at?: string
          degree?: string | null
          end_year?: number | null
          field_of_study?: string | null
          grade?: string | null
          id?: string
          institution: string
          start_year?: number | null
          student_id: string
        }
        Update: {
          created_at?: string
          degree?: string | null
          end_year?: number | null
          field_of_study?: string | null
          grade?: string | null
          id?: string
          institution?: string
          start_year?: number | null
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "education_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      internships: {
        Row: {
          company_name: string
          created_at: string
          description: string | null
          end_date: string | null
          id: string
          issuer_id: string | null
          role: string
          skills_used: string[]
          start_date: string | null
          student_id: string
          updated_at: string
          verification_status: Database["public"]["Enums"]["verification_status"]
        }
        Insert: {
          company_name: string
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          issuer_id?: string | null
          role: string
          skills_used?: string[]
          start_date?: string | null
          student_id: string
          updated_at?: string
          verification_status?: Database["public"]["Enums"]["verification_status"]
        }
        Update: {
          company_name?: string
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          issuer_id?: string | null
          role?: string
          skills_used?: string[]
          start_date?: string | null
          student_id?: string
          updated_at?: string
          verification_status?: Database["public"]["Enums"]["verification_status"]
        }
        Relationships: [
          {
            foreignKeyName: "internships_issuer_id_fkey"
            columns: ["issuer_id"]
            isOneToOne: false
            referencedRelation: "issuers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "internships_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      issuers: {
        Row: {
          created_at: string
          id: string
          organization_description: string | null
          organization_email: string | null
          organization_name: string
          organization_type: string | null
          profile_id: string
          updated_at: string
          verification_status: Database["public"]["Enums"]["org_status"]
          website: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          organization_description?: string | null
          organization_email?: string | null
          organization_name?: string
          organization_type?: string | null
          profile_id: string
          updated_at?: string
          verification_status?: Database["public"]["Enums"]["org_status"]
          website?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          organization_description?: string | null
          organization_email?: string | null
          organization_name?: string
          organization_type?: string | null
          profile_id?: string
          updated_at?: string
          verification_status?: Database["public"]["Enums"]["org_status"]
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "issuers_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      job_applications: {
        Row: {
          created_at: string
          id: string
          job_id: string
          match_score: number | null
          note: string | null
          status: string
          student_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          job_id: string
          match_score?: number | null
          note?: string | null
          status?: string
          student_id: string
        }
        Update: {
          created_at?: string
          id?: string
          job_id?: string
          match_score?: number | null
          note?: string | null
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_opportunities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_applications_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      job_opportunities: {
        Row: {
          application_url: string | null
          company: string
          created_at: string
          deadline: string | null
          description: string | null
          experience_level: string
          id: string
          is_open: boolean
          location: string | null
          opportunity_type: string
          posted_date: string
          recruiter_id: string
          title: string
          updated_at: string
          work_type: string
        }
        Insert: {
          application_url?: string | null
          company: string
          created_at?: string
          deadline?: string | null
          description?: string | null
          experience_level?: string
          id?: string
          is_open?: boolean
          location?: string | null
          opportunity_type?: string
          posted_date?: string
          recruiter_id: string
          title: string
          updated_at?: string
          work_type?: string
        }
        Update: {
          application_url?: string | null
          company?: string
          created_at?: string
          deadline?: string | null
          description?: string | null
          experience_level?: string
          id?: string
          is_open?: boolean
          location?: string | null
          opportunity_type?: string
          posted_date?: string
          recruiter_id?: string
          title?: string
          updated_at?: string
          work_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_opportunities_recruiter_id_fkey"
            columns: ["recruiter_id"]
            isOneToOne: false
            referencedRelation: "recruiters"
            referencedColumns: ["id"]
          },
        ]
      }
      job_preferred_skills: {
        Row: {
          category: string | null
          created_at: string
          id: string
          job_id: string
          skill_name: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          job_id: string
          skill_name: string
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          job_id?: string
          skill_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_preferred_skills_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      job_required_skills: {
        Row: {
          category: string | null
          created_at: string
          id: string
          job_id: string
          skill_name: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          job_id: string
          skill_name: string
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          job_id?: string
          skill_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_required_skills_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          bio: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          location: string | null
          phone: string | null
          profile_photo: string | null
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
        }
        Insert: {
          bio?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          location?: string | null
          phone?: string | null
          profile_photo?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          location?: string | null
          phone?: string | null
          profile_photo?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          created_at: string
          description: string | null
          github_url: string | null
          id: string
          project_url: string | null
          student_id: string
          technologies: string[]
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          github_url?: string | null
          id?: string
          project_url?: string | null
          student_id: string
          technologies?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          github_url?: string | null
          id?: string
          project_url?: string | null
          student_id?: string
          technologies?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      recruiters: {
        Row: {
          company_email: string | null
          company_name: string | null
          created_at: string
          designation: string | null
          id: string
          profile_id: string
          updated_at: string
        }
        Insert: {
          company_email?: string | null
          company_name?: string | null
          created_at?: string
          designation?: string | null
          id?: string
          profile_id: string
          updated_at?: string
        }
        Update: {
          company_email?: string | null
          company_name?: string | null
          created_at?: string
          designation?: string | null
          id?: string
          profile_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recruiters_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skills: {
        Row: {
          category: string | null
          confidence: number | null
          created_at: string
          credential_id: string | null
          extraction_note: string | null
          id: string
          proficiency_level: string | null
          skill_name: string
          source: Database["public"]["Enums"]["skill_source"]
          student_id: string
          updated_at: string
          verification_status: Database["public"]["Enums"]["verification_status"]
          verified_at: string | null
        }
        Insert: {
          category?: string | null
          confidence?: number | null
          created_at?: string
          credential_id?: string | null
          extraction_note?: string | null
          id?: string
          proficiency_level?: string | null
          skill_name: string
          source?: Database["public"]["Enums"]["skill_source"]
          student_id: string
          updated_at?: string
          verification_status?: Database["public"]["Enums"]["verification_status"]
          verified_at?: string | null
        }
        Update: {
          category?: string | null
          confidence?: number | null
          created_at?: string
          credential_id?: string | null
          extraction_note?: string | null
          id?: string
          proficiency_level?: string | null
          skill_name?: string
          source?: Database["public"]["Enums"]["skill_source"]
          student_id?: string
          updated_at?: string
          verification_status?: Database["public"]["Enums"]["verification_status"]
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "skills_credential_id_fkey"
            columns: ["credential_id"]
            isOneToOne: false
            referencedRelation: "credentials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skills_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          cgpa: number | null
          created_at: string
          degree: string | null
          department: string | null
          graduation_year: number | null
          id: string
          institution: string | null
          profile_id: string
          public_profile_enabled: boolean
          student_id: string | null
          updated_at: string
        }
        Insert: {
          cgpa?: number | null
          created_at?: string
          degree?: string | null
          department?: string | null
          graduation_year?: number | null
          id?: string
          institution?: string | null
          profile_id: string
          public_profile_enabled?: boolean
          student_id?: string | null
          updated_at?: string
        }
        Update: {
          cgpa?: number | null
          created_at?: string
          degree?: string | null
          department?: string | null
          graduation_year?: number | null
          id?: string
          institution?: string | null
          profile_id?: string
          public_profile_enabled?: boolean
          student_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "students_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      verification_logs: {
        Row: {
          credential_id: string | null
          id: string
          verification_method: string
          verification_result: string
          verified_at: string
          verifier_id: string | null
        }
        Insert: {
          credential_id?: string | null
          id?: string
          verification_method?: string
          verification_result: string
          verified_at?: string
          verifier_id?: string | null
        }
        Update: {
          credential_id?: string | null
          id?: string
          verification_method?: string
          verification_result?: string
          verified_at?: string
          verifier_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "verification_logs_credential_id_fkey"
            columns: ["credential_id"]
            isOneToOne: false
            referencedRelation: "credentials"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      find_credential_by_hash: {
        Args: { _document_hash: string }
        Returns: {
          id: string
        }[]
      }
      verify_credential: {
        Args: { _credential_id: string }
        Returns: {
          block_number: number
          blockchain_network: string
          blockchain_transaction_id: string
          chain_id: number
          confirmed_at: string
          contract_address: string
          credential_type: string
          description: string
          document_hash: string
          expiry_date: string
          id: string
          issue_date: string
          issuer_name: string
          on_chain_confirmed: boolean
          status: Database["public"]["Enums"]["credential_status"]
          student_name: string
          title: string
          wallet_address: string
        }[]
      }
    }
    Enums: {
      app_role: "student" | "issuer" | "recruiter" | "admin"
      credential_status:
        | "pending"
        | "valid"
        | "expired"
        | "revoked"
        | "rejected"
      org_status: "pending" | "approved" | "rejected"
      skill_source:
        | "student"
        | "certificate"
        | "internship"
        | "project"
        | "assessment"
        | "issuer"
      verification_status: "self_declared" | "pending" | "verified" | "rejected"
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
      app_role: ["student", "issuer", "recruiter", "admin"],
      credential_status: ["pending", "valid", "expired", "revoked", "rejected"],
      org_status: ["pending", "approved", "rejected"],
      skill_source: [
        "student",
        "certificate",
        "internship",
        "project",
        "assessment",
        "issuer",
      ],
      verification_status: ["self_declared", "pending", "verified", "rejected"],
    },
  },
} as const
