export type ItemType = 'lost' | 'found';
export type ItemStatus = 'open' | 'claimed' | 'resolved' | 'archived';
export type ClaimStatus = 'pending' | 'approved' | 'rejected' | 'withdrawn';
export type UserRole = 'student' | 'staff' | 'admin';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          university_email: string;
          student_or_staff_id: string | null;
          department: string | null;
          phone: string | null;
          avatar_url: string | null;
          role: UserRole;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          university_email: string;
          student_or_staff_id?: string | null;
          department?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string;
          university_email?: string;
          student_or_staff_id?: string | null;
          department?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          role?: UserRole;
          updated_at?: string;
        };
        Relationships: [];
      };
      items: {
        Row: {
          id: string;
          reporter_id: string;
          type: ItemType;
          status: ItemStatus;
          title: string;
          description: string;
          category: string;
          campus_location: string;
          location_details: string | null;
          event_date: string;
          image_url: string | null;
          image_path: string | null;
          contact_preference: string | null;
          resolved_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          reporter_id: string;
          type: ItemType;
          status?: ItemStatus;
          title: string;
          description: string;
          category: string;
          campus_location: string;
          location_details?: string | null;
          event_date: string;
          image_url?: string | null;
          image_path?: string | null;
          contact_preference?: string | null;
          resolved_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          type?: ItemType;
          status?: ItemStatus;
          title?: string;
          description?: string;
          category?: string;
          campus_location?: string;
          location_details?: string | null;
          event_date?: string;
          image_url?: string | null;
          image_path?: string | null;
          contact_preference?: string | null;
          resolved_at?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'items_reporter_id_fkey';
            columns: ['reporter_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      claims: {
        Row: {
          id: string;
          item_id: string;
          claimant_id: string;
          status: ClaimStatus;
          proof_description: string;
          reviewer_notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          item_id: string;
          claimant_id: string;
          status?: ClaimStatus;
          proof_description: string;
          reviewer_notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?: ClaimStatus;
          proof_description?: string;
          reviewer_notes?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'claims_item_id_fkey';
            columns: ['item_id'];
            isOneToOne: false;
            referencedRelation: 'items';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'claims_claimant_id_fkey';
            columns: ['claimant_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      item_type: ItemType;
      item_status: ItemStatus;
      claim_status: ClaimStatus;
      user_role: UserRole;
    };
    CompositeTypes: Record<string, never>;
  };
}
