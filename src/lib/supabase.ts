import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// もやもや投稿の型定義
export interface MoyaPost {
  id: string
  content: string
  username: string
  empathy_count?: number
  created_at: string
  updated_at: string
  tag?: string
}

export interface MoyaComment {
  id: string
  post_id: string
  username: string
  content: string
  created_at: string
  updated_at: string
}

// ユーザープロフィールの型定義
export interface UserProfile {
  id: string
  username: string
  nickname?: string
  profile_image_url?: string
  kosen_name?: string
  skills?: string[]
  bio?: string
  created_at: string
  updated_at: string
}

// 地域プロジェクトの型定義
export interface RegionalProject {
  id: string
  title: string
  description: string
  category: string
  address: string
  latitude?: number
  longitude?: number
  contact_info?: string
  required_skills?: string[]
  created_by: string
  like_count: number
  created_at: string
  updated_at: string
}

// プロジェクトいいねの型定義
export interface ProjectLike {
  id: string
  project_id: string
  username: string
  created_at: string
}
