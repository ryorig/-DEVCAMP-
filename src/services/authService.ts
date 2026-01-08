import { supabase } from '../lib/supabase'

export interface User {
  id: string
  email?: string
  user_metadata?: {
    username?: string
    nickname?: string
  }
}

export interface AuthError {
  message: string
  status?: number
}

export class AuthService {
  // 現在のユーザーを取得
  static async getCurrentUser(): Promise<User | null> {
    try {
      const { data: { user }, error } = await supabase.auth.getUser()
      if (error) {
        console.error('Error getting current user:', error)
        return null
      }
      return user
    } catch (error) {
      console.error('Error getting current user:', error)
      return null
    }
  }

  // サインアップ
  static async signUp(email: string, password: string, username: string): Promise<{ user: User | null; error: AuthError | null }> {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
          }
        }
      })

      if (error) {
        return { user: null, error: { message: error.message, status: error.status } }
      }

      return { user: data.user, error: null }
    } catch (error) {
      return { user: null, error: { message: 'サインアップに失敗しました' } }
    }
  }

  // ログイン
  static async signIn(email: string, password: string): Promise<{ user: User | null; error: AuthError | null }> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        return { user: null, error: { message: error.message, status: error.status } }
      }

      return { user: data.user, error: null }
    } catch (error) {
      return { user: null, error: { message: 'ログインに失敗しました' } }
    }
  }

  // ログアウト
  static async signOut(): Promise<{ error: AuthError | null }> {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) {
        return { error: { message: error.message, status: error.status } }
      }
      return { error: null }
    } catch (error) {
      return { error: { message: 'ログアウトに失敗しました' } }
    }
  }

  // パスワードリセット
  static async resetPassword(email: string): Promise<{ error: AuthError | null }> {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })

      if (error) {
        return { error: { message: error.message, status: error.status } }
      }

      return { error: null }
    } catch (error) {
      return { error: { message: 'パスワードリセットに失敗しました' } }
    }
  }

  // 認証状態の変更をリッスン
  static onAuthStateChange(callback: (user: User | null) => void) {
    return supabase.auth.onAuthStateChange((event, session) => {
      callback(session?.user || null)
    })
  }
}
