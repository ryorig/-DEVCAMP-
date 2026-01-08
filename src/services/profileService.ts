import { supabase, UserProfile } from '../lib/supabase'

export class ProfileService {
  // プロフィールを取得
  static async getProfile(username: string): Promise<UserProfile | null> {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('username', username)
      .single()

    if (error) {
      console.error('Error fetching profile:', error)
      return null
    }

    return data
  }

  // プロフィールを作成または更新
  static async upsertProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    const { data, error } = await supabase
      .from('user_profiles')
      .upsert(profile, {
        onConflict: 'username',
        ignoreDuplicates: false
      })
      .select()
      .single()

    if (error) {
      console.error('Error upserting profile:', error)
      throw error
    }

    return data
  }

  // プロフィールを更新
  static async updateProfile(username: string, updates: Partial<UserProfile>): Promise<UserProfile> {
    const { data, error } = await supabase
      .from('user_profiles')
      .update(updates)
      .eq('username', username)
      .select()
      .single()

    if (error) {
      console.error('Error updating profile:', error)
      throw error
    }

    return data
  }

  // スキルでプロフィールを検索
  static async searchProfilesBySkill(skill: string): Promise<UserProfile[]> {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .contains('skills', [skill])
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error searching profiles by skill:', error)
      return []
    }

    return data || []
  }

  // 高専名でプロフィールを検索
  static async searchProfilesByKosen(kosenName: string): Promise<UserProfile[]> {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('kosen_name', kosenName)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error searching profiles by kosen:', error)
      return []
    }

    return data || []
  }

  // すべてのプロフィールを取得
  static async getAllProfiles(): Promise<UserProfile[]> {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching all profiles:', error)
      return []
    }

    return data || []
  }

  // キーワードでプロフィールを検索
  static async searchProfiles(keyword: string): Promise<UserProfile[]> {
    if (!keyword.trim()) return []

    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .or(`nickname.ilike.%${keyword}%,bio.ilike.%${keyword}%,kosen_name.ilike.%${keyword}%`)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error searching profiles:', error)
      return []
    }

    return data || []
  }
}
