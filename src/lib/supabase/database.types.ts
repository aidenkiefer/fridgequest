export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      content_reports: {
        Row: {
          created_at: string;
          id: string;
          reason: string;
          reported_cook_id: string | null;
          reporter_id: string | null;
          reviewed_at: string | null;
          target_id: string;
          target_kind: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          reason: string;
          reported_cook_id?: string | null;
          reporter_id?: string | null;
          reviewed_at?: string | null;
          target_id: string;
          target_kind: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          reason?: string;
          reported_cook_id?: string | null;
          reporter_id?: string | null;
          reviewed_at?: string | null;
          target_id?: string;
          target_kind?: string;
        };
        Relationships: [];
      };
      cook_alongs: {
        Row: {
          cook_id: string;
          created_at: string;
          meal_id: string;
        };
        ComputedFields: never;
        Insert: {
          cook_id: string;
          created_at?: string;
          meal_id: string;
        };
        Update: {
          cook_id?: string;
          created_at?: string;
          meal_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cook_alongs_meal_id_fkey";
            columns: ["meal_id"];
            isOneToOne: false;
            referencedRelation: "meals";
            referencedColumns: ["id"];
          },
        ];
      };
      cook_blocks: {
        Row: {
          blocked_id: string;
          blocker_id: string;
          created_at: string;
          display_name: string | null;
        };
        ComputedFields: never;
        Insert: {
          blocked_id: string;
          blocker_id: string;
          created_at?: string;
          display_name?: string | null;
        };
        Update: {
          blocked_id?: string;
          blocker_id?: string;
          created_at?: string;
          display_name?: string | null;
        };
        Relationships: [];
      };
      cosmetics: {
        Row: {
          distribution: string;
          id: string;
          name: string;
          price: number;
          rarity: string;
          shape: string;
          shiny_of: string | null;
          slot: string;
          starter: boolean;
        };
        ComputedFields: never;
        Insert: {
          distribution?: string;
          id: string;
          name: string;
          price: number;
          rarity?: string;
          shape: string;
          shiny_of?: string | null;
          slot: string;
          starter?: boolean;
        };
        Update: {
          distribution?: string;
          id?: string;
          name?: string;
          price?: number;
          rarity?: string;
          shape?: string;
          shiny_of?: string | null;
          slot?: string;
          starter?: boolean;
        };
        Relationships: [];
      };
      crumb_activity: {
        Row: {
          amount_hundredths: number;
          created_at: string;
          event_key: string;
          source: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          amount_hundredths: number;
          created_at?: string;
          event_key: string;
          source: string;
          user_id: string;
        };
        Update: {
          amount_hundredths?: number;
          created_at?: string;
          event_key?: string;
          source?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      expiration_nudges: {
        Row: {
          nudged_on: string;
          pantry_item_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          nudged_on: string;
          pantry_item_id: string;
          user_id?: string;
        };
        Update: {
          nudged_on?: string;
          pantry_item_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "expiration_nudges_pantry_item_id_fkey";
            columns: ["pantry_item_id"];
            isOneToOne: false;
            referencedRelation: "pantry_items";
            referencedColumns: ["id"];
          },
        ];
      };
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
      grocery_items: {
        Row: {
          custom_name: string | null;
          custom_name_key: string | null;
          id: string;
          ingredient_id: string | null;
          list_id: string;
          quantity: number;
          unit: Database["public"]["Enums"]["quantity_unit"];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          custom_name?: string | null;
          custom_name_key?: never;
          id?: string;
          ingredient_id?: string | null;
          list_id: string;
          quantity: number;
          unit: Database["public"]["Enums"]["quantity_unit"];
          user_id?: string;
        };
        Update: {
          custom_name?: string | null;
          custom_name_key?: never;
          id?: string;
          ingredient_id?: string | null;
          list_id?: string;
          quantity?: number;
          unit?: Database["public"]["Enums"]["quantity_unit"];
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "grocery_items_ingredient_id_fkey";
            columns: ["ingredient_id"];
            isOneToOne: false;
            referencedRelation: "ingredients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "grocery_items_list_id_fkey";
            columns: ["list_id"];
            isOneToOne: false;
            referencedRelation: "grocery_lists";
            referencedColumns: ["id"];
          },
        ];
      };
      grocery_lists: {
        Row: {
          id: string;
          share_token: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          share_token?: string | null;
          user_id?: string;
        };
        Update: {
          id?: string;
          share_token?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      grocery_recipe_adds: {
        Row: {
          list_id: string;
          recipe_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          list_id: string;
          recipe_id: string;
          user_id?: string;
        };
        Update: {
          list_id?: string;
          recipe_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "grocery_recipe_adds_list_id_fkey";
            columns: ["list_id"];
            isOneToOne: false;
            referencedRelation: "grocery_lists";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "grocery_recipe_adds_recipe_id_fkey";
            columns: ["recipe_id"];
            isOneToOne: false;
            referencedRelation: "recipes";
            referencedColumns: ["id"];
          },
        ];
      };
      ingredient_links: {
        Row: {
          ingredient_id: string;
          kind: string;
          related_id: string;
        };
        ComputedFields: never;
        Insert: {
          ingredient_id: string;
          kind: string;
          related_id: string;
        };
        Update: {
          ingredient_id?: string;
          kind?: string;
          related_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ingredient_links_ingredient_id_fkey";
            columns: ["ingredient_id"];
            isOneToOne: false;
            referencedRelation: "ingredients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ingredient_links_related_id_fkey";
            columns: ["related_id"];
            isOneToOne: false;
            referencedRelation: "ingredients";
            referencedColumns: ["id"];
          },
        ];
      };
      ingredients: {
        Row: {
          category: Database["public"]["Enums"]["ingredient_category"];
          cost_tier: number;
          default_unit: Database["public"]["Enums"]["quantity_unit"];
          flavor_salty: number;
          flavor_savory: number;
          flavor_sour: number;
          flavor_spicy: number;
          flavor_sweet: number;
          flavor_umami: number;
          icon_key: string;
          id: string;
          kitchen_tags: string[];
          name: string;
        };
        ComputedFields: never;
        Insert: {
          category: Database["public"]["Enums"]["ingredient_category"];
          cost_tier?: number;
          default_unit: Database["public"]["Enums"]["quantity_unit"];
          flavor_salty?: number;
          flavor_savory?: number;
          flavor_sour?: number;
          flavor_spicy?: number;
          flavor_sweet?: number;
          flavor_umami?: number;
          icon_key: string;
          id: string;
          kitchen_tags?: string[];
          name: string;
        };
        Update: {
          category?: Database["public"]["Enums"]["ingredient_category"];
          cost_tier?: number;
          default_unit?: Database["public"]["Enums"]["quantity_unit"];
          flavor_salty?: number;
          flavor_savory?: number;
          flavor_sour?: number;
          flavor_spicy?: number;
          flavor_sweet?: number;
          flavor_umami?: number;
          icon_key?: string;
          id?: string;
          kitchen_tags?: string[];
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
          meal_kind: string;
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
          meal_kind?: string;
          photo_path?: string | null;
          posted_at?: string | null;
          recipe_id?: string | null;
          title: string;
          user_id?: string;
        };
        Update: {
          cooked_at?: string;
          id?: string;
          meal_kind?: string;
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
      owned_cosmetics: {
        Row: {
          acquired_at: string;
          cosmetic_id: string;
          quantity: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          acquired_at?: string;
          cosmetic_id: string;
          quantity?: number;
          user_id?: string;
        };
        Update: {
          acquired_at?: string;
          cosmetic_id?: string;
          quantity?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "owned_cosmetics_cosmetic_id_fkey";
            columns: ["cosmetic_id"];
            isOneToOne: false;
            referencedRelation: "cosmetics";
            referencedColumns: ["id"];
          },
        ];
      };
      pantry_items: {
        Row: {
          custom_category: Database["public"]["Enums"]["ingredient_category"] | null;
          custom_look: string | null;
          custom_name: string | null;
          custom_name_key: string | null;
          expires_on: string | null;
          id: string;
          ingredient_id: string | null;
          pantry_kind: Database["public"]["Enums"]["pantry_kind"];
          quantity: number;
          recipe_usage: Database["public"]["Enums"]["recipe_usage"];
          unit: Database["public"]["Enums"]["quantity_unit"];
          use_count: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          custom_category?: Database["public"]["Enums"]["ingredient_category"] | null;
          custom_look?: string | null;
          custom_name?: string | null;
          custom_name_key?: never;
          expires_on?: string | null;
          id?: string;
          ingredient_id?: string | null;
          pantry_kind?: Database["public"]["Enums"]["pantry_kind"];
          quantity: number;
          recipe_usage?: Database["public"]["Enums"]["recipe_usage"];
          unit: Database["public"]["Enums"]["quantity_unit"];
          use_count?: number;
          user_id?: string;
        };
        Update: {
          custom_category?: Database["public"]["Enums"]["ingredient_category"] | null;
          custom_look?: string | null;
          custom_name?: string | null;
          custom_name_key?: never;
          expires_on?: string | null;
          id?: string;
          ingredient_id?: string | null;
          pantry_kind?: Database["public"]["Enums"]["pantry_kind"];
          quantity?: number;
          recipe_usage?: Database["public"]["Enums"]["recipe_usage"];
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
          kitchen_background: string;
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
          kitchen_background?: string;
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
          kitchen_background?: string;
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
          time_zone: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          auth: string;
          endpoint: string;
          p256dh: string;
          time_zone?: string;
          user_id?: string;
        };
        Update: {
          auth?: string;
          endpoint?: string;
          p256dh?: string;
          time_zone?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      quest_progress: {
        Row: {
          completed_at: string | null;
          period_key: string;
          prize: string | null;
          prize_crate: string | null;
          progress: number;
          quest_id: string;
          reward: number;
          rewarded_at: string | null;
          target: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          completed_at?: string | null;
          period_key: string;
          prize?: string | null;
          prize_crate?: string | null;
          progress?: number;
          quest_id: string;
          reward: number;
          rewarded_at?: string | null;
          target: number;
          user_id?: string;
        };
        Update: {
          completed_at?: string | null;
          period_key?: string;
          prize?: string | null;
          prize_crate?: string | null;
          progress?: number;
          quest_id?: string;
          reward?: number;
          rewarded_at?: string | null;
          target?: number;
          user_id?: string;
        };
        Relationships: [];
      };
      recipe_ingredients: {
        Row: {
          custom_name: string | null;
          custom_name_key: string | null;
          ingredient_id: string | null;
          position: number;
          quantity: number;
          raw_measure: string | null;
          recipe_id: string;
          unit: Database["public"]["Enums"]["quantity_unit"];
        };
        ComputedFields: never;
        Insert: {
          custom_name?: string | null;
          custom_name_key?: never;
          ingredient_id?: string | null;
          position: number;
          quantity: number;
          raw_measure?: string | null;
          recipe_id: string;
          unit: Database["public"]["Enums"]["quantity_unit"];
        };
        Update: {
          custom_name?: string | null;
          custom_name_key?: never;
          ingredient_id?: string | null;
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
          cloned_from: string | null;
          cost_tier: number | null;
          effort: string | null;
          flavor_salty: number | null;
          flavor_savory: number | null;
          flavor_sour: number | null;
          flavor_spicy: number | null;
          flavor_sweet: number | null;
          flavor_umami: number | null;
          id: string;
          image_url: string | null;
          kitchen_tags: string[];
          minutes: number | null;
          shared_at: string | null;
          source: Database["public"]["Enums"]["recipe_source"];
          source_id: string | null;
          source_url: string | null;
          title: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          attribution?: string | null;
          cloned_from?: string | null;
          cost_tier?: number | null;
          effort?: string | null;
          flavor_salty?: number | null;
          flavor_savory?: number | null;
          flavor_sour?: number | null;
          flavor_spicy?: number | null;
          flavor_sweet?: number | null;
          flavor_umami?: number | null;
          id?: string;
          image_url?: string | null;
          kitchen_tags?: string[];
          minutes?: number | null;
          shared_at?: string | null;
          source?: Database["public"]["Enums"]["recipe_source"];
          source_id?: string | null;
          source_url?: string | null;
          title: string;
          user_id?: string | null;
        };
        Update: {
          attribution?: string | null;
          cloned_from?: string | null;
          cost_tier?: number | null;
          effort?: string | null;
          flavor_salty?: number | null;
          flavor_savory?: number | null;
          flavor_sour?: number | null;
          flavor_spicy?: number | null;
          flavor_sweet?: number | null;
          flavor_umami?: number | null;
          id?: string;
          image_url?: string | null;
          kitchen_tags?: string[];
          minutes?: number | null;
          shared_at?: string | null;
          source?: Database["public"]["Enums"]["recipe_source"];
          source_id?: string | null;
          source_url?: string | null;
          title?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "recipes_cloned_from_fkey";
            columns: ["cloned_from"];
            isOneToOne: false;
            referencedRelation: "recipes";
            referencedColumns: ["id"];
          },
        ];
      };
      wallets: {
        Row: {
          crumb_remainder: number;
          crumbs: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          crumb_remainder?: number;
          crumbs?: number;
          user_id?: string;
        };
        Update: {
          crumb_remainder?: number;
          crumbs?: number;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      cancel_trade: { Args: { p_lobby_id: string }; Returns: undefined };
      claim_trade: { Args: { p_lobby_id: string }; Returns: undefined };
      invite_trade: { Args: { p_friend_id: string }; Returns: string };
      pending_trade_invites: { Args: Record<PropertyKey, never>; Returns: Json };
      respond_trade: { Args: { p_accept: boolean; p_lobby_id: string }; Returns: undefined };
      send_trade_message: { Args: { p_body: string; p_lobby_id: string }; Returns: undefined };
      trade_inbox: { Args: Record<PropertyKey, never>; Returns: Json };
      trade_inventory: { Args: { p_lobby_id: string }; Returns: Json };
      trade_lobby: { Args: { p_lobby_id: string }; Returns: Json };
      update_trade: {
        Args: {
          p_amount?: number;
          p_command: string;
          p_key?: string;
          p_kind?: string;
          p_lobby_id: string;
          p_revision: number;
          p_slot?: number;
        };
        Returns: undefined;
      };
      accept_friend: { Args: { p_friendship_id: string }; Returns: undefined };
      add_recipe_missing_to_grocery: {
        Args: { p_recipe_id: string; p_today: string };
        Returns: number;
      };
      block_cook: { Args: { p_cook_id: string }; Returns: undefined };
      buy_cosmetic: { Args: { p_cosmetic_id: string }; Returns: Json };
      clone_recipe: { Args: { p_recipe_id: string }; Returns: string };
      complete_meal: {
        Args: {
          p_photo_path?: string;
          p_recipe_id: string;
          p_request_id: string;
          p_time_zone?: string;
        };
        Returns: string;
      };
      create_grocery_share: { Args: Record<PropertyKey, never>; Returns: string };
      crumb_calendar: { Args: Record<PropertyKey, never>; Returns: string };
      decline_friend: { Args: { p_friendship_id: string }; Returns: undefined };
      ensure_friend_code: { Args: Record<PropertyKey, never>; Returns: string };
      equip_cosmetics: {
        Args: { p_apron: string; p_background: string; p_hat: string };
        Returns: Json;
      };
      gift_cosmetic: {
        Args: { p_cosmetic_id: string; p_friend_id: string; p_request_id: string };
        Returns: undefined;
      };
      unlock_shiny: { Args: { p_request_id: string; p_shiny_id: string }; Returns: Json };
      recycle_cosmetics: { Args: { p_cosmetic_ids: string[]; p_request_id: string }; Returns: Json };
      list_blocked_cooks: {
        Args: Record<PropertyKey, never>;
        Returns: {
          display_name: string;
          id: string;
        }[];
      };
      log_standalone_meal: {
        Args: { p_lot_id: string; p_quantity: number; p_request_id: string; p_time_zone: string };
        Returns: string;
      };
      lookup_cook: {
        Args: { p_code: string };
        Returns: {
          display_name: string;
          id: string;
        }[];
      };
      open_cosmetic_crate: { Args: { p_crate_id: string; p_request_id: string }; Returns: Json };
      buy_cosmetic_crate: { Args: { p_crate_id: string; p_request_id: string }; Returns: undefined };
      open_saved_crate: { Args: { p_saved_id: string }; Returns: Json };
      gift_saved_crate: { Args: { p_friend_id: string; p_saved_id: string }; Returns: undefined };
      claim_gift: { Args: { p_gift_id: string }; Returns: undefined };
      take_back_gift: { Args: { p_gift_id: string }; Returns: undefined };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      admin_players: { Args: Record<PropertyKey, never>; Returns: Json };
      admin_adjust_crumbs: { Args: { p_amount: number; p_player_id: string; p_request_id: string }; Returns: number };
      admin_send_gift: {
        Args: {
          p_cosmetic_id: string | null;
          p_crate_id: string | null;
          p_odds_id?: string;
          p_player_id: string;
          p_quantity: number;
          p_request_id: string;
        };
        Returns: undefined;
      };
      admin_shop: { Args: Record<PropertyKey, never>; Returns: Json };
      admin_save_shop: {
        Args: {
          p_box_ids: string[] | null;
          p_month_start: string;
          p_pieces: string[] | null;
          p_set_id: string | null;
          p_week_start: string;
        };
        Returns: undefined;
      };
      admin_catalog: { Args: Record<PropertyKey, never>; Returns: Json };
      admin_loot_odds: { Args: Record<PropertyKey, never>; Returns: Json };
      admin_save_loot_odds: {
        Args: { p_common: number; p_id: string; p_legendary: number; p_name: string; p_rare: number; p_uncommon: number };
        Returns: undefined;
      };
      admin_delete_loot_odds: { Args: { p_id: string }; Returns: undefined };
      admin_reports: { Args: Record<PropertyKey, never>; Returns: Json };
      admin_review_report: { Args: { p_report_id: string }; Returns: undefined };
      admin_quests: { Args: Record<PropertyKey, never>; Returns: Json };
      admin_save_quest: { Args: { p_player_ids: string[] | null; p_quest: Json }; Returns: undefined };
      admin_delete_quest: { Args: { p_quest_id: string }; Returns: undefined };
      gift_inbox: { Args: Record<PropertyKey, never>; Returns: Json };
      saved_crates: { Args: Record<PropertyKey, never>; Returns: Json };
      quest_list: { Args: Record<PropertyKey, never>; Returns: Json };
      quest_board: { Args: { p_time_zone?: string }; Returns: Json };
      read_shared_grocery_list: {
        Args: { p_token: string };
        Returns: {
          name: string;
          quantity: number;
          unit: Database["public"]["Enums"]["quantity_unit"];
        }[];
      };
      remove_friend: { Args: { p_other_id: string }; Returns: undefined };
      report_content: {
        Args: { p_kind: string; p_reason: string; p_target_id: string };
        Returns: undefined;
      };
      request_friend: { Args: { p_code: string }; Returns: string };
      save_personal_recipe: {
        Args: { p_ingredients: Json; p_recipe_id?: string; p_steps: Json; p_title: string };
        Returns: string;
      };
      shared_grocery_list_exists: { Args: { p_token: string }; Returns: boolean };
      stock_grocery_item: { Args: { p_item_id: string }; Returns: string };
      tag_cook_along: { Args: { p_friend_id: string; p_meal_id: string }; Returns: undefined };
      unblock_cook: { Args: { p_cook_id: string }; Returns: undefined };
      monthly_legendaries: { Args: Record<PropertyKey, never>; Returns: Json };
      weekly_crates: { Args: Record<PropertyKey, never>; Returns: Json };
    };
    Enums: {
      friendship_status: "pending" | "accepted";
      ingredient_category: "produce" | "dairy" | "protein" | "pantry" | "other";
      meal_sticker: "tomato" | "egg" | "chili" | "cake" | "dumpling" | "lemon";
      pantry_kind: "regular" | "staple" | "leftover" | "ready_meal";
      quantity_unit: "count" | "g" | "ml";
      recipe_source: "personal" | "themealdb" | "original";
      recipe_usage: "ingredient" | "addon_only" | "excluded";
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
      pantry_kind: ["regular", "staple", "leftover", "ready_meal"],
      quantity_unit: ["count", "g", "ml"],
      recipe_source: ["personal", "themealdb", "original"],
      recipe_usage: ["ingredient", "addon_only", "excluded"],
    },
  },
} as const;
