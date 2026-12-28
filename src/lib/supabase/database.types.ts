export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      friendships: {
        Row: {
          addressee_id: string;
          created_at: string;
          id: string;
          requester_id: string;
          status: Database["public"]["Enums"]["friendship_status"];
        };
        ComputedFields: never;
        Insert: {
          addressee_id: string;
          created_at?: string;
          id?: string;
          requester_id?: string;
          status?: Database["public"]["Enums"]["friendship_status"];
        };
        Update: {
          addressee_id?: string;
          created_at?: string;
          id?: string;
          requester_id?: string;
          status?: Database["public"]["Enums"]["friendship_status"];
        };
        Relationships: [];
      };
      ingredients: {
        Row: {
          category: Database["public"]["Enums"]["ingredient_category"];
          default_unit: Database["public"]["Enums"]["quantity_unit"];
          icon_key: string;
          id: string;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          category: Database["public"]["Enums"]["ingredient_category"];
          default_unit: Database["public"]["Enums"]["quantity_unit"];
          icon_key: string;
          id: string;
          name: string;
        };
        Update: {
          category?: Database["public"]["Enums"]["ingredient_category"];
          default_unit?: Database["public"]["Enums"]["quantity_unit"];
          icon_key?: string;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
      meal_comments: {
        Row: {
          author_name: string;
          body: string;
          created_at: string;
          id: string;
          meal_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          author_name?: string;
          body: string;
          created_at?: string;
          id?: string;
          meal_id: string;
          user_id?: string;
        };
        Update: {
          author_name?: string;
          body?: string;
          created_at?: string;
          id?: string;
          meal_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "meal_comments_meal_id_fkey";
            columns: ["meal_id"];
            isOneToOne: false;
            referencedRelation: "meals";
            referencedColumns: ["id"];
          },
        ];
      };
      meal_likes: {
        Row: {
          created_at: string;
          meal_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          meal_id: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          meal_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "meal_likes_meal_id_fkey";
            columns: ["meal_id"];
            isOneToOne: false;
            referencedRelation: "meals";
            referencedColumns: ["id"];
          },
        ];
      };
      meal_stickers: {
        Row: {
          created_at: string;
          meal_id: string;
          sticker: Database["public"]["Enums"]["meal_sticker"];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          meal_id: string;
          sticker: Database["public"]["Enums"]["meal_sticker"];
          user_id?: string;
        };
        Update: {
          created_at?: string;
          meal_id?: string;
          sticker?: Database["public"]["Enums"]["meal_sticker"];
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "meal_stickers_meal_id_fkey";
            columns: ["meal_id"];
            isOneToOne: false;
            referencedRelation: "meals";
            referencedColumns: ["id"];
          },
        ];
      };
      meals: {
        Row: {
          cooked_at: string;
          id: string;
          photo_path: string | null;
          posted_at: string | null;
          recipe_id: string | null;
          title: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          cooked_at?: string;
          id?: string;
          photo_path?: string | null;
          posted_at?: string | null;
          recipe_id?: string | null;
          title: string;
          user_id?: string;
        };
        Update: {
          cooked_at?: string;
          id?: string;
          photo_path?: string | null;
          posted_at?: string | null;
          recipe_id?: string | null;
          title?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "meals_recipe_id_fkey";
            columns: ["recipe_id"];
            isOneToOne: false;
            referencedRelation: "recipes";
            referencedColumns: ["id"];
          },
        ];
      };
      pantry_items: {
        Row: {
          custom_category: Database["public"]["Enums"]["ingredient_category"] | null;
          custom_name: string | null;
          expires_on: string | null;
          id: string;
          ingredient_id: string | null;
          quantity: number;
          unit: Database["public"]["Enums"]["quantity_unit"];
          use_count: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          custom_category?: Database["public"]["Enums"]["ingredient_category"] | null;
          custom_name?: string | null;
          expires_on?: string | null;
          id?: string;
          ingredient_id?: string | null;
          quantity: number;
          unit: Database["public"]["Enums"]["quantity_unit"];
          use_count?: number;
          user_id?: string;
        };
        Update: {
          custom_category?: Database["public"]["Enums"]["ingredient_category"] | null;
          custom_name?: string | null;
          expires_on?: string | null;
          id?: string;
          ingredient_id?: string | null;
          quantity?: number;
          unit?: Database["public"]["Enums"]["quantity_unit"];
          use_count?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "pantry_items_ingredient_id_fkey";
            columns: ["ingredient_id"];
            isOneToOne: false;
            referencedRelation: "ingredients";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          apron: string;
          display_name: string | null;
          expression: string;
          eye_color: string;
          friend_code: string;
          hair_color: string;
          hairstyle: string;
          hat: string;
          id: string;
          name_color: string;
          onboarded_at: string | null;
          personality: string;
          presentation: string;
          skin_color: string;
        };
        ComputedFields: never;
        Insert: {
          apron?: string;
          display_name?: string | null;
          expression?: string;
          eye_color?: string;
          friend_code?: string;
          hair_color?: string;
          hairstyle?: string;
          hat?: string;
          id?: string;
          name_color?: string;
          onboarded_at?: string | null;
          personality?: string;
          presentation?: string;
          skin_color?: string;
        };
        Update: {
          apron?: string;
          display_name?: string | null;
          expression?: string;
          eye_color?: string;
          friend_code?: string;
          hair_color?: string;
          hairstyle?: string;
          hat?: string;
          id?: string;
          name_color?: string;
          onboarded_at?: string | null;
          personality?: string;
          presentation?: string;
          skin_color?: string;
        };
        Relationships: [];
      };
      push_subscriptions: {
        Row: {
          auth: string;
          endpoint: string;
          p256dh: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          auth: string;
          endpoint: string;
          p256dh: string;
          user_id?: string;
        };
        Update: {
          auth?: string;
          endpoint?: string;
          p256dh?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      recipe_ingredients: {
        Row: {
          ingredient_id: string;
          position: number;
          quantity: number;
          raw_measure: string | null;
          recipe_id: string;
          unit: Database["public"]["Enums"]["quantity_unit"];
        };
        ComputedFields: never;
        Insert: {
          ingredient_id: string;
          position: number;
          quantity: number;
          raw_measure?: string | null;
          recipe_id: string;
          unit: Database["public"]["Enums"]["quantity_unit"];
        };
        Update: {
          ingredient_id?: string;
          position?: number;
          quantity?: number;
          raw_measure?: string | null;
          recipe_id?: string;
          unit?: Database["public"]["Enums"]["quantity_unit"];
        };
        Relationships: [
          {
            foreignKeyName: "recipe_ingredients_ingredient_id_fkey";
            columns: ["ingredient_id"];
            isOneToOne: false;
            referencedRelation: "ingredients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "recipe_ingredients_recipe_id_fkey";
            columns: ["recipe_id"];
            isOneToOne: false;
            referencedRelation: "recipes";
            referencedColumns: ["id"];
          },
        ];
      };
      recipe_steps: {
        Row: {
          instruction: string;
          position: number;
          recipe_id: string;
          timer_seconds: number | null;
        };
        ComputedFields: never;
        Insert: {
          instruction: string;
          position: number;
          recipe_id: string;
          timer_seconds?: number | null;
        };
        Update: {
          instruction?: string;
          position?: number;
          recipe_id?: string;
          timer_seconds?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "recipe_steps_recipe_id_fkey";
            columns: ["recipe_id"];
            isOneToOne: false;
            referencedRelation: "recipes";
            referencedColumns: ["id"];
          },
        ];
      };
      recipes: {
        Row: {
          attribution: string | null;
          id: string;
          image_url: string | null;
          source: Database["public"]["Enums"]["recipe_source"];
          source_id: string | null;
          source_url: string | null;
          title: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          attribution?: string | null;
          id?: string;
          image_url?: string | null;
          source?: Database["public"]["Enums"]["recipe_source"];
          source_id?: string | null;
          source_url?: string | null;
          title: string;
          user_id?: string | null;
        };
        Update: {
          attribution?: string | null;
          id?: string;
          image_url?: string | null;
          source?: Database["public"]["Enums"]["recipe_source"];
          source_id?: string | null;
          source_url?: string | null;
          title?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      accept_friend: { Args: { p_friendship_id: string }; Returns: undefined };
      complete_meal: {
        Args: {
          p_photo_path?: string;
          p_recipe_id: string;
          p_request_id: string;
          p_time_zone?: string;
        };
        Returns: string;
      };
      decline_friend: { Args: { p_friendship_id: string }; Returns: undefined };
      ensure_friend_code: { Args: Record<PropertyKey, never>; Returns: string };
      lookup_cook: {
        Args: { p_code: string };
        Returns: {
          display_name: string;
          id: string;
        }[];
      };
      remove_friend: { Args: { p_other_id: string }; Returns: undefined };
      request_friend: { Args: { p_code: string }; Returns: string };
      save_personal_recipe: {
        Args: { p_ingredients: Json; p_recipe_id?: string; p_steps: Json; p_title: string };
        Returns: string;
      };
    };
    Enums: {
      friendship_status: "pending" | "accepted";
      ingredient_category: "produce" | "dairy" | "protein" | "pantry" | "other";
      meal_sticker: "tomato" | "egg" | "chili" | "cake" | "dumpling" | "lemon";
      quantity_unit: "count" | "g" | "ml";
      recipe_source: "personal" | "themealdb" | "original";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      friendship_status: ["pending", "accepted"],
      ingredient_category: ["produce", "dairy", "protein", "pantry", "other"],
      meal_sticker: ["tomato", "egg", "chili", "cake", "dumpling", "lemon"],
      quantity_unit: ["count", "g", "ml"],
      recipe_source: ["personal", "themealdb", "original"],
    },
  },
} as const;
