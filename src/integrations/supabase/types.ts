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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          id: string
          incident_id: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          id?: string
          incident_id?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          id?: string
          incident_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_logs_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_logs_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents_restricted"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_invitations: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          role: Database["public"]["Enums"]["app_role"]
          token: string
          token_hash: string | null
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          expires_at: string
          id?: string
          invited_by: string
          role?: Database["public"]["Enums"]["app_role"]
          token: string
          token_hash?: string | null
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          role?: Database["public"]["Enums"]["app_role"]
          token?: string
          token_hash?: string | null
        }
        Relationships: []
      }
      admin_notifications: {
        Row: {
          created_at: string
          id: string
          incident_id: string | null
          is_read: boolean
          message: string
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          incident_id?: string | null
          is_read?: boolean
          message: string
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          incident_id?: string | null
          is_read?: boolean
          message?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_notifications_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_notifications_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_notifications_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents_restricted"
            referencedColumns: ["id"]
          },
        ]
      }
      ambassador_applications: {
        Row: {
          admin_notes: string | null
          age: number
          availability: string | null
          city: string
          created_at: string
          custom_data: Json | null
          education: string | null
          email: string
          experience: string | null
          full_name: string
          id: string
          is_read: boolean
          motivation: string
          occupation: string | null
          phone: string
          photo_url: string | null
          region: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          social_media: string | null
          status: string
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          age: number
          availability?: string | null
          city: string
          created_at?: string
          custom_data?: Json | null
          education?: string | null
          email: string
          experience?: string | null
          full_name: string
          id?: string
          is_read?: boolean
          motivation: string
          occupation?: string | null
          phone: string
          photo_url?: string | null
          region?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          social_media?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          age?: number
          availability?: string | null
          city?: string
          created_at?: string
          custom_data?: Json | null
          education?: string | null
          email?: string
          experience?: string | null
          full_name?: string
          id?: string
          is_read?: boolean
          motivation?: string
          occupation?: string | null
          phone?: string
          photo_url?: string | null
          region?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          social_media?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      ambassador_duplicate_attempts: {
        Row: {
          attempted_at: string
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          reason: string | null
          user_agent: string | null
        }
        Insert: {
          attempted_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          reason?: string | null
          user_agent?: string | null
        }
        Update: {
          attempted_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          reason?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          content_type: Database["public"]["Enums"]["content_type"]
          created_at: string | null
          description: string | null
          id: string
          name: string
          name_so: string | null
          parent_id: string | null
          slug: string
          sort_order: number | null
          updated_at: string | null
        }
        Insert: {
          content_type: Database["public"]["Enums"]["content_type"]
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
          name_so?: string | null
          parent_id?: string | null
          slug: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          content_type?: Database["public"]["Enums"]["content_type"]
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          name_so?: string | null
          parent_id?: string | null
          slug?: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      chapter_quizzes: {
        Row: {
          chapter_id: string
          correct_answer_index: number
          created_at: string | null
          explanation: string | null
          explanation_so: string | null
          id: string
          options: Json
          options_so: Json | null
          question: string
          question_so: string | null
          sort_order: number | null
          updated_at: string | null
        }
        Insert: {
          chapter_id: string
          correct_answer_index?: number
          created_at?: string | null
          explanation?: string | null
          explanation_so?: string | null
          id?: string
          options?: Json
          options_so?: Json | null
          question: string
          question_so?: string | null
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          chapter_id?: string
          correct_answer_index?: number
          created_at?: string | null
          explanation?: string | null
          explanation_so?: string | null
          id?: string
          options?: Json
          options_so?: Json | null
          question?: string
          question_so?: string | null
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chapter_quizzes_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "lesson_chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_submissions: {
        Row: {
          created_at: string
          email: string | null
          first_name: string | null
          id: string
          is_read: boolean
          last_name: string | null
          message: string | null
          page_id: string | null
          phone: string | null
        }
        Insert: {
          created_at?: string
          email?: string | null
          first_name?: string | null
          id?: string
          is_read?: boolean
          last_name?: string | null
          message?: string | null
          page_id?: string | null
          phone?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          first_name?: string | null
          id?: string
          is_read?: boolean
          last_name?: string | null
          message?: string | null
          page_id?: string | null
          phone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contact_submissions_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "pages"
            referencedColumns: ["id"]
          },
        ]
      }
      content_items: {
        Row: {
          body: string | null
          category: string | null
          category_id: string | null
          content_type: Database["public"]["Enums"]["content_type"]
          created_at: string
          created_by: string | null
          excerpt: string | null
          featured_image: string | null
          id: string
          is_published: boolean | null
          metadata: Json | null
          published_at: string | null
          slug: string | null
          tags: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          body?: string | null
          category?: string | null
          category_id?: string | null
          content_type: Database["public"]["Enums"]["content_type"]
          created_at?: string
          created_by?: string | null
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          is_published?: boolean | null
          metadata?: Json | null
          published_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          body?: string | null
          category?: string | null
          category_id?: string | null
          content_type?: Database["public"]["Enums"]["content_type"]
          created_at?: string
          created_by?: string | null
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          is_published?: boolean | null
          metadata?: Json | null
          published_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      content_versions: {
        Row: {
          body: string | null
          category: string | null
          change_summary: string | null
          content_id: string
          created_at: string
          created_by: string | null
          excerpt: string | null
          featured_image: string | null
          id: string
          metadata: Json | null
          tags: string[] | null
          title: string
          version_number: number
        }
        Insert: {
          body?: string | null
          category?: string | null
          change_summary?: string | null
          content_id: string
          created_at?: string
          created_by?: string | null
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          metadata?: Json | null
          tags?: string[] | null
          title: string
          version_number: number
        }
        Update: {
          body?: string | null
          category?: string | null
          change_summary?: string | null
          content_id?: string
          created_at?: string
          created_by?: string | null
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          metadata?: Json | null
          tags?: string[] | null
          title?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "content_versions_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      course_lessons: {
        Row: {
          allow_skip_prerequisites: boolean
          audio_size: string | null
          audio_url: string | null
          content: string | null
          content_so: string | null
          course_id: string
          created_at: string
          description: string | null
          description_so: string | null
          drip_days_after: number | null
          duration: string | null
          id: string
          is_published: boolean | null
          lesson_number: number
          release_at: string | null
          title: string
          title_so: string | null
          updated_at: string
          video_size: string | null
          video_url: string | null
        }
        Insert: {
          allow_skip_prerequisites?: boolean
          audio_size?: string | null
          audio_url?: string | null
          content?: string | null
          content_so?: string | null
          course_id: string
          created_at?: string
          description?: string | null
          description_so?: string | null
          drip_days_after?: number | null
          duration?: string | null
          id?: string
          is_published?: boolean | null
          lesson_number: number
          release_at?: string | null
          title: string
          title_so?: string | null
          updated_at?: string
          video_size?: string | null
          video_url?: string | null
        }
        Update: {
          allow_skip_prerequisites?: boolean
          audio_size?: string | null
          audio_url?: string | null
          content?: string | null
          content_so?: string | null
          course_id?: string
          created_at?: string
          description?: string | null
          description_so?: string | null
          drip_days_after?: number | null
          duration?: string | null
          id?: string
          is_published?: boolean | null
          lesson_number?: number
          release_at?: string | null
          title?: string
          title_so?: string | null
          updated_at?: string
          video_size?: string | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "course_lessons_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      incident_evidence_files: {
        Row: {
          created_at: string
          file_name: string | null
          file_path: string
          file_type: string | null
          id: string
          incident_id: string
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string
          file_name?: string | null
          file_path: string
          file_type?: string | null
          id?: string
          incident_id: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          file_name?: string | null
          file_path?: string
          file_type?: string | null
          id?: string
          incident_id?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "incident_evidence_files_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "incident_evidence_files_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "incident_evidence_files_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents_restricted"
            referencedColumns: ["id"]
          },
        ]
      }
      incident_form_fields: {
        Row: {
          created_at: string | null
          field_type: Database["public"]["Enums"]["form_field_type"]
          id: string
          is_active: boolean | null
          is_required: boolean | null
          is_system_field: boolean | null
          label: string
          label_so: string | null
          options: Json | null
          placeholder: string | null
          placeholder_so: string | null
          settings: Json | null
          sort_order: number | null
          system_field_key: string | null
          updated_at: string | null
          validation: Json | null
        }
        Insert: {
          created_at?: string | null
          field_type: Database["public"]["Enums"]["form_field_type"]
          id?: string
          is_active?: boolean | null
          is_required?: boolean | null
          is_system_field?: boolean | null
          label: string
          label_so?: string | null
          options?: Json | null
          placeholder?: string | null
          placeholder_so?: string | null
          settings?: Json | null
          sort_order?: number | null
          system_field_key?: string | null
          updated_at?: string | null
          validation?: Json | null
        }
        Update: {
          created_at?: string | null
          field_type?: Database["public"]["Enums"]["form_field_type"]
          id?: string
          is_active?: boolean | null
          is_required?: boolean | null
          is_system_field?: boolean | null
          label?: string
          label_so?: string | null
          options?: Json | null
          placeholder?: string | null
          placeholder_so?: string | null
          settings?: Json | null
          sort_order?: number | null
          system_field_key?: string | null
          updated_at?: string | null
          validation?: Json | null
        }
        Relationships: []
      }
      incident_form_responses: {
        Row: {
          created_at: string | null
          field_id: string
          id: string
          incident_id: string
          value: Json | null
        }
        Insert: {
          created_at?: string | null
          field_id: string
          id?: string
          incident_id: string
          value?: Json | null
        }
        Update: {
          created_at?: string | null
          field_id?: string
          id?: string
          incident_id?: string
          value?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "incident_form_responses_field_id_fkey"
            columns: ["field_id"]
            isOneToOne: false
            referencedRelation: "incident_form_fields"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "incident_form_responses_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "incident_form_responses_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "incident_form_responses_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents_restricted"
            referencedColumns: ["id"]
          },
        ]
      }
      incident_locations: {
        Row: {
          captured_by: string | null
          created_at: string
          id: string
          incident_id: string
          latitude: number
          longitude: number
          source: string
        }
        Insert: {
          captured_by?: string | null
          created_at?: string
          id?: string
          incident_id: string
          latitude: number
          longitude: number
          source?: string
        }
        Update: {
          captured_by?: string | null
          created_at?: string
          id?: string
          incident_id?: string
          latitude?: number
          longitude?: number
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "incident_locations_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "incident_locations_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "incident_locations_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents_restricted"
            referencedColumns: ["id"]
          },
        ]
      }
      incident_notes: {
        Row: {
          content: string
          created_at: string
          id: string
          incident_id: string
          is_internal: boolean | null
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          incident_id: string
          is_internal?: boolean | null
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          incident_id?: string
          is_internal?: boolean | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "incident_notes_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "incident_notes_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "incident_notes_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents_restricted"
            referencedColumns: ["id"]
          },
        ]
      }
      incidents: {
        Row: {
          admin_region: string | null
          assigned_to: string | null
          city: string | null
          created_at: string
          description: string
          district: string | null
          evidence_files: string[] | null
          id: string
          incident_date: string | null
          incident_time: string | null
          incident_type: Database["public"]["Enums"]["incident_type"]
          is_anonymous: boolean | null
          latitude: number | null
          location: string
          longitude: number | null
          pending_status: Database["public"]["Enums"]["incident_status"] | null
          pending_status_requested_at: string | null
          pending_status_requested_by: string | null
          priority: string | null
          region: string | null
          reporter_email: string | null
          reporter_name: string | null
          reporter_phone: string | null
          resolution: string | null
          status: Database["public"]["Enums"]["incident_status"]
          title: string
          tracking_code: string
          updated_at: string
        }
        Insert: {
          admin_region?: string | null
          assigned_to?: string | null
          city?: string | null
          created_at?: string
          description: string
          district?: string | null
          evidence_files?: string[] | null
          id?: string
          incident_date?: string | null
          incident_time?: string | null
          incident_type: Database["public"]["Enums"]["incident_type"]
          is_anonymous?: boolean | null
          latitude?: number | null
          location: string
          longitude?: number | null
          pending_status?: Database["public"]["Enums"]["incident_status"] | null
          pending_status_requested_at?: string | null
          pending_status_requested_by?: string | null
          priority?: string | null
          region?: string | null
          reporter_email?: string | null
          reporter_name?: string | null
          reporter_phone?: string | null
          resolution?: string | null
          status?: Database["public"]["Enums"]["incident_status"]
          title: string
          tracking_code: string
          updated_at?: string
        }
        Update: {
          admin_region?: string | null
          assigned_to?: string | null
          city?: string | null
          created_at?: string
          description?: string
          district?: string | null
          evidence_files?: string[] | null
          id?: string
          incident_date?: string | null
          incident_time?: string | null
          incident_type?: Database["public"]["Enums"]["incident_type"]
          is_anonymous?: boolean | null
          latitude?: number | null
          location?: string
          longitude?: number | null
          pending_status?: Database["public"]["Enums"]["incident_status"] | null
          pending_status_requested_at?: string | null
          pending_status_requested_by?: string | null
          priority?: string | null
          region?: string | null
          reporter_email?: string | null
          reporter_name?: string | null
          reporter_phone?: string | null
          resolution?: string | null
          status?: Database["public"]["Enums"]["incident_status"]
          title?: string
          tracking_code?: string
          updated_at?: string
        }
        Relationships: []
      }
      lesson_chapter_progress: {
        Row: {
          chapter_id: string
          completed_at: string
          course_id: string
          id: string
          lesson_id: string
          user_id: string
        }
        Insert: {
          chapter_id: string
          completed_at?: string
          course_id: string
          id?: string
          lesson_id: string
          user_id: string
        }
        Update: {
          chapter_id?: string
          completed_at?: string
          course_id?: string
          id?: string
          lesson_id?: string
          user_id?: string
        }
        Relationships: []
      }
      lesson_chapters: {
        Row: {
          content: string | null
          content_so: string | null
          created_at: string | null
          id: string
          lesson_id: string
          sort_order: number | null
          title: string
          title_so: string | null
          updated_at: string | null
        }
        Insert: {
          content?: string | null
          content_so?: string | null
          created_at?: string | null
          id?: string
          lesson_id: string
          sort_order?: number | null
          title: string
          title_so?: string | null
          updated_at?: string | null
        }
        Update: {
          content?: string | null
          content_so?: string | null
          created_at?: string | null
          id?: string
          lesson_id?: string
          sort_order?: number | null
          title?: string
          title_so?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lesson_chapters_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "course_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      login_verification_codes: {
        Row: {
          attempts: number
          code_hash: string
          created_at: string
          email: string
          expires_at: string
          id: string
          used: boolean
          user_id: string
        }
        Insert: {
          attempts?: number
          code_hash: string
          created_at?: string
          email: string
          expires_at: string
          id?: string
          used?: boolean
          user_id: string
        }
        Update: {
          attempts?: number
          code_hash?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          used?: boolean
          user_id?: string
        }
        Relationships: []
      }
      page_sections: {
        Row: {
          content: string | null
          content_so: string | null
          created_at: string | null
          id: string
          is_visible: boolean | null
          page_id: string
          section_type: string
          settings: Json | null
          sort_order: number | null
          title: string | null
          title_so: string | null
          updated_at: string | null
        }
        Insert: {
          content?: string | null
          content_so?: string | null
          created_at?: string | null
          id?: string
          is_visible?: boolean | null
          page_id: string
          section_type: string
          settings?: Json | null
          sort_order?: number | null
          title?: string | null
          title_so?: string | null
          updated_at?: string | null
        }
        Update: {
          content?: string | null
          content_so?: string | null
          created_at?: string | null
          id?: string
          is_visible?: boolean | null
          page_id?: string
          section_type?: string
          settings?: Json | null
          sort_order?: number | null
          title?: string | null
          title_so?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "page_sections_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "pages"
            referencedColumns: ["id"]
          },
        ]
      }
      page_widgets: {
        Row: {
          created_at: string | null
          id: string
          page_id: string
          position: string | null
          section_id: string | null
          sort_order: number | null
          widget_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          page_id: string
          position?: string | null
          section_id?: string | null
          sort_order?: number | null
          widget_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          page_id?: string
          position?: string | null
          section_id?: string | null
          sort_order?: number | null
          widget_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_widgets_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "page_widgets_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "page_sections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "page_widgets_widget_id_fkey"
            columns: ["widget_id"]
            isOneToOne: false
            referencedRelation: "widgets"
            referencedColumns: ["id"]
          },
        ]
      }
      pages: {
        Row: {
          created_at: string | null
          created_by: string | null
          description: string | null
          description_so: string | null
          id: string
          is_published: boolean | null
          is_system_page: boolean | null
          meta_description: string | null
          meta_title: string | null
          published_at: string | null
          slug: string
          title: string
          title_so: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          description_so?: string | null
          id?: string
          is_published?: boolean | null
          is_system_page?: boolean | null
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          slug: string
          title: string
          title_so?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          description_so?: string | null
          id?: string
          is_published?: boolean | null
          is_system_page?: boolean | null
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          slug?: string
          title?: string
          title_so?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      polling_stations: {
        Row: {
          address: string
          capacity: string | null
          city: string | null
          created_at: string | null
          created_by: string | null
          federal_state: string | null
          hours: string | null
          id: string
          is_active: boolean | null
          latitude: number | null
          longitude: number | null
          name: string
          phone: string | null
          region: string | null
          registered: number | null
          updated_at: string | null
          voted: number | null
          voters_count: number
        }
        Insert: {
          address: string
          capacity?: string | null
          city?: string | null
          created_at?: string | null
          created_by?: string | null
          federal_state?: string | null
          hours?: string | null
          id?: string
          is_active?: boolean | null
          latitude?: number | null
          longitude?: number | null
          name: string
          phone?: string | null
          region?: string | null
          registered?: number | null
          updated_at?: string | null
          voted?: number | null
          voters_count?: number
        }
        Update: {
          address?: string
          capacity?: string | null
          city?: string | null
          created_at?: string | null
          created_by?: string | null
          federal_state?: string | null
          hours?: string | null
          id?: string
          is_active?: boolean | null
          latitude?: number | null
          longitude?: number | null
          name?: string
          phone?: string | null
          region?: string | null
          registered?: number | null
          updated_at?: string | null
          voted?: number | null
          voters_count?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          current_city: string | null
          email: string
          full_name: string | null
          id: string
          is_active: boolean | null
          polling_station_id: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          current_city?: string | null
          email: string
          full_name?: string | null
          id: string
          is_active?: boolean | null
          polling_station_id?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          current_city?: string | null
          email?: string
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          polling_station_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_polling_station_id_fkey"
            columns: ["polling_station_id"]
            isOneToOne: false
            referencedRelation: "polling_stations"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          created_at: string | null
          endpoint: string
          id: string
          identifier: string
          request_count: number
          window_start: string
        }
        Insert: {
          created_at?: string | null
          endpoint: string
          id?: string
          identifier: string
          request_count?: number
          window_start?: string
        }
        Update: {
          created_at?: string | null
          endpoint?: string
          id?: string
          identifier?: string
          request_count?: number
          window_start?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          id: string
          setting_key: string
          setting_value: Json
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          id?: string
          setting_key: string
          setting_value: Json
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          id?: string
          setting_key?: string
          setting_value?: Json
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: []
      }
      status_history: {
        Row: {
          changed_by: string
          created_at: string
          id: string
          incident_id: string
          new_status: Database["public"]["Enums"]["incident_status"]
          notes: string | null
          old_status: Database["public"]["Enums"]["incident_status"]
        }
        Insert: {
          changed_by: string
          created_at?: string
          id?: string
          incident_id: string
          new_status: Database["public"]["Enums"]["incident_status"]
          notes?: string | null
          old_status: Database["public"]["Enums"]["incident_status"]
        }
        Update: {
          changed_by?: string
          created_at?: string
          id?: string
          incident_id?: string
          new_status?: Database["public"]["Enums"]["incident_status"]
          notes?: string | null
          old_status?: Database["public"]["Enums"]["incident_status"]
        }
        Relationships: [
          {
            foreignKeyName: "status_history_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "status_history_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "status_history_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "incidents_restricted"
            referencedColumns: ["id"]
          },
        ]
      }
      tags: {
        Row: {
          content_type: Database["public"]["Enums"]["content_type"]
          created_at: string | null
          id: string
          name: string
          name_so: string | null
          slug: string
        }
        Insert: {
          content_type: Database["public"]["Enums"]["content_type"]
          created_at?: string | null
          id?: string
          name: string
          name_so?: string | null
          slug: string
        }
        Update: {
          content_type?: Database["public"]["Enums"]["content_type"]
          created_at?: string | null
          id?: string
          name?: string
          name_so?: string | null
          slug?: string
        }
        Relationships: []
      }
      trusted_devices: {
        Row: {
          created_at: string
          device_name: string | null
          device_token_hash: string
          expires_at: string
          id: string
          ip_address: string | null
          last_used_at: string | null
          trusted_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          device_name?: string | null
          device_token_hash: string
          expires_at: string
          id?: string
          ip_address?: string | null
          last_used_at?: string | null
          trusted_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          device_name?: string | null
          device_token_hash?: string
          expires_at?: string
          id?: string
          ip_address?: string | null
          last_used_at?: string | null
          trusted_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      widgets: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          is_active: boolean | null
          name: string
          settings: Json | null
          updated_at: string | null
          widget_type: string
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          settings?: Json | null
          updated_at?: string | null
          widget_type: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          settings?: Json | null
          updated_at?: string | null
          widget_type?: string
        }
        Relationships: []
      }
    }
    Views: {
      ambassadors_public: {
        Row: {
          city: string | null
          created_at: string | null
          custom_data: Json | null
          education: string | null
          experience: string | null
          full_name: string | null
          id: string | null
          motivation: string | null
          occupation: string | null
          photo_url: string | null
          region: string | null
          reviewed_at: string | null
          status: string | null
        }
        Insert: {
          city?: string | null
          created_at?: string | null
          custom_data?: Json | null
          education?: string | null
          experience?: string | null
          full_name?: string | null
          id?: string | null
          motivation?: string | null
          occupation?: string | null
          photo_url?: string | null
          region?: string | null
          reviewed_at?: string | null
          status?: string | null
        }
        Update: {
          city?: string | null
          created_at?: string | null
          custom_data?: Json | null
          education?: string | null
          experience?: string | null
          full_name?: string | null
          id?: string | null
          motivation?: string | null
          occupation?: string | null
          photo_url?: string | null
          region?: string | null
          reviewed_at?: string | null
          status?: string | null
        }
        Relationships: []
      }
      incidents_public: {
        Row: {
          city: string | null
          created_at: string | null
          description: string | null
          district: string | null
          evidence_files: string[] | null
          id: string | null
          incident_date: string | null
          incident_time: string | null
          incident_type: Database["public"]["Enums"]["incident_type"] | null
          is_anonymous: boolean | null
          latitude: number | null
          location: string | null
          longitude: number | null
          region: string | null
          resolution: string | null
          status: Database["public"]["Enums"]["incident_status"] | null
          title: string | null
          tracking_code: string | null
          updated_at: string | null
        }
        Insert: {
          city?: string | null
          created_at?: string | null
          description?: string | null
          district?: string | null
          evidence_files?: string[] | null
          id?: string | null
          incident_date?: string | null
          incident_time?: string | null
          incident_type?: Database["public"]["Enums"]["incident_type"] | null
          is_anonymous?: boolean | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          region?: string | null
          resolution?: string | null
          status?: Database["public"]["Enums"]["incident_status"] | null
          title?: string | null
          tracking_code?: string | null
          updated_at?: string | null
        }
        Update: {
          city?: string | null
          created_at?: string | null
          description?: string | null
          district?: string | null
          evidence_files?: string[] | null
          id?: string | null
          incident_date?: string | null
          incident_time?: string | null
          incident_type?: Database["public"]["Enums"]["incident_type"] | null
          is_anonymous?: boolean | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          region?: string | null
          resolution?: string | null
          status?: Database["public"]["Enums"]["incident_status"] | null
          title?: string | null
          tracking_code?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      incidents_restricted: {
        Row: {
          admin_region: string | null
          assigned_to: string | null
          city: string | null
          created_at: string | null
          description: string | null
          district: string | null
          evidence_files: string[] | null
          id: string | null
          incident_date: string | null
          incident_time: string | null
          incident_type: Database["public"]["Enums"]["incident_type"] | null
          is_anonymous: boolean | null
          latitude: number | null
          location: string | null
          longitude: number | null
          pending_status: Database["public"]["Enums"]["incident_status"] | null
          pending_status_requested_at: string | null
          pending_status_requested_by: string | null
          priority: string | null
          region: string | null
          resolution: string | null
          status: Database["public"]["Enums"]["incident_status"] | null
          title: string | null
          tracking_code: string | null
          updated_at: string | null
        }
        Insert: {
          admin_region?: string | null
          assigned_to?: string | null
          city?: string | null
          created_at?: string | null
          description?: string | null
          district?: string | null
          evidence_files?: string[] | null
          id?: string | null
          incident_date?: string | null
          incident_time?: string | null
          incident_type?: Database["public"]["Enums"]["incident_type"] | null
          is_anonymous?: boolean | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          pending_status?: Database["public"]["Enums"]["incident_status"] | null
          pending_status_requested_at?: string | null
          pending_status_requested_by?: string | null
          priority?: string | null
          region?: string | null
          resolution?: string | null
          status?: Database["public"]["Enums"]["incident_status"] | null
          title?: string | null
          tracking_code?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_region?: string | null
          assigned_to?: string | null
          city?: string | null
          created_at?: string | null
          description?: string | null
          district?: string | null
          evidence_files?: string[] | null
          id?: string | null
          incident_date?: string | null
          incident_time?: string | null
          incident_type?: Database["public"]["Enums"]["incident_type"] | null
          is_anonymous?: boolean | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          pending_status?: Database["public"]["Enums"]["incident_status"] | null
          pending_status_requested_at?: string | null
          pending_status_requested_by?: string | null
          priority?: string | null
          region?: string | null
          resolution?: string | null
          status?: Database["public"]["Enums"]["incident_status"] | null
          title?: string | null
          tracking_code?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles_public: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          current_city: string | null
          full_name: string | null
          id: string | null
          is_active: boolean | null
          polling_station_id: string | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          current_city?: string | null
          full_name?: string | null
          id?: string | null
          is_active?: boolean | null
          polling_station_id?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          current_city?: string | null
          full_name?: string | null
          id?: string | null
          is_active?: boolean | null
          polling_station_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_polling_station_id_fkey"
            columns: ["polling_station_id"]
            isOneToOne: false
            referencedRelation: "polling_stations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      can_view_reporter_pii: { Args: never; Returns: boolean }
      cleanup_expired_verification_codes: { Args: never; Returns: undefined }
      cleanup_old_rate_limits: { Args: never; Returns: undefined }
      generate_tracking_code: { Args: never; Returns: string }
      get_incident_for_user: { Args: { incident_id: string }; Returns: Json }
      get_user_region: { Args: { _user_id: string }; Returns: string }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      hash_token: { Args: { token: string }; Returns: string }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_admin_user: { Args: { _user_id: string }; Returns: boolean }
      is_moderator: { Args: { _user_id: string }; Returns: boolean }
      is_supervision: { Args: { _user_id: string }; Returns: boolean }
      is_viewer: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "moderator" | "viewer" | "supervision"
      content_type: "course" | "news" | "resource" | "voter_guide"
      form_field_type:
        | "text"
        | "textarea"
        | "select"
        | "radio"
        | "checkbox"
        | "date"
        | "time"
        | "file"
        | "page_break"
      incident_status:
        | "submitted"
        | "verified"
        | "assigned"
        | "investigating"
        | "resolved"
        | "closed"
      incident_type:
        | "voter_intimidation"
        | "ballot_tampering"
        | "polling_station_issues"
        | "registration_problems"
        | "campaign_violations"
        | "accessibility_issues"
        | "other"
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
      app_role: ["admin", "moderator", "viewer", "supervision"],
      content_type: ["course", "news", "resource", "voter_guide"],
      form_field_type: [
        "text",
        "textarea",
        "select",
        "radio",
        "checkbox",
        "date",
        "time",
        "file",
        "page_break",
      ],
      incident_status: [
        "submitted",
        "verified",
        "assigned",
        "investigating",
        "resolved",
        "closed",
      ],
      incident_type: [
        "voter_intimidation",
        "ballot_tampering",
        "polling_station_issues",
        "registration_problems",
        "campaign_violations",
        "accessibility_issues",
        "other",
      ],
    },
  },
} as const
