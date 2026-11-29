import type { ProductCategory } from "@/lib/catalog";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Table<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<
        { id: string; email: string | null; display_name: string; role: string; created_at: string },
        { id: string; email?: string | null; display_name?: string; role?: string; created_at?: string },
        { email?: string | null; display_name?: string; role?: string }
      >;
      products: {
        Row: {
          id: string;
          slug: string;
          name: string;
          description: string;
          price: number;
          category: ProductCategory;
          image_url: string;
          badge: string | null;
          featured: boolean;
          active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          description: string;
          price: number;
          category: ProductCategory;
          image_url: string;
          badge?: string | null;
          featured?: boolean;
          active?: boolean;
          created_at?: string;
        };
        Update: {
          slug?: string;
          name?: string;
          description?: string;
          price?: number;
          category?: ProductCategory;
          image_url?: string;
          badge?: string | null;
          featured?: boolean;
          active?: boolean;
        };
        Relationships: [];
      };
      favourites: {
        Row: { user_id: string; product_id: string; created_at: string };
        Insert: { user_id: string; product_id: string; created_at?: string };
        Update: { user_id?: string; product_id?: string };
        Relationships: [
          {
            foreignKeyName: "favourites_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          customer_name: string;
          phone: string;
          address: string;
          status: string;
          subtotal: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          customer_name: string;
          phone: string;
          address: string;
          status?: string;
          subtotal: number;
          created_at?: string;
        };
        Update: { status?: string };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          product_name: string;
          quantity: number;
          unit_price: number;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id?: string | null;
          product_name: string;
          quantity: number;
          unit_price: number;
        };
        Update: {
          product_id?: string | null;
          product_name?: string;
          quantity?: number;
          unit_price?: number;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      place_order: {
        Args: {
          p_customer_name: string;
          p_phone: string;
          p_address: string;
          p_items: Json;
        };
        Returns: string;
      };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
