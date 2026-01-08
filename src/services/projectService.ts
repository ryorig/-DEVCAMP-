import { supabase, RegionalProject, ProjectLike } from '../lib/supabase'

export class ProjectService {
  // すべてのプロジェクトを取得
  static async getAllProjects(): Promise<RegionalProject[]> {
    const { data, error } = await supabase
      .from('regional_projects')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching projects:', error)
      return []
    }
    
    return data || []
  }

  // カテゴリでプロジェクトをフィルタリング
  static async getProjectsByCategory(category: string): Promise<RegionalProject[]> {
    const { data, error } = await supabase
      .from('regional_projects')
      .select('*')
      .eq('category', category)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching projects by category:', error)
      return []
    }
    
    return data || []
  }

  // スキルでプロジェクトを検索
  static async getProjectsBySkill(skill: string): Promise<RegionalProject[]> {
    const { data, error } = await supabase
      .from('regional_projects')
      .select('*')
      .contains('required_skills', [skill])
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching projects by skill:', error)
      return []
    }
    
    return data || []
  }

  // プロジェクトを作成
  static async createProject(project: Omit<RegionalProject, 'id' | 'created_at' | 'updated_at' | 'like_count'>): Promise<RegionalProject> {
    const { data, error } = await supabase
      .from('regional_projects')
      .insert([project])
      .select()
      .single()
    
    if (error) {
      console.error('Error creating project:', error)
      throw error
    }
    
    return data
  }

  // プロジェクトを更新
  static async updateProject(id: string, updates: Partial<RegionalProject>): Promise<RegionalProject> {
    const { data, error } = await supabase
      .from('regional_projects')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) {
      console.error('Error updating project:', error)
      throw error
    }
    
    return data
  }

  // プロジェクトを削除
  static async deleteProject(id: string): Promise<void> {
    const { error } = await supabase
      .from('regional_projects')
      .delete()
      .eq('id', id)
    
    if (error) {
      console.error('Error deleting project:', error)
      throw error
    }
  }

  // プロジェクトにいいねを追加
  static async addLike(projectId: string, username: string): Promise<ProjectLike> {
    const { data, error } = await supabase
      .from('project_likes')
      .insert([{ project_id: projectId, username }])
      .select()
      .single()
    
    if (error) {
      console.error('Error adding like:', error)
      throw error
    }

    // プロジェクトのいいね数を更新
    await this.updateLikeCount(projectId)
    
    return data
  }

  // プロジェクトのいいねを削除
  static async removeLike(projectId: string, username: string): Promise<void> {
    const { error } = await supabase
      .from('project_likes')
      .delete()
      .eq('project_id', projectId)
      .eq('username', username)
    
    if (error) {
      console.error('Error removing like:', error)
      throw error
    }

    // プロジェクトのいいね数を更新
    await this.updateLikeCount(projectId)
  }

  // プロジェクトのいいね数を更新
  static async updateLikeCount(projectId: string): Promise<void> {
    const { data: likes, error: likesError } = await supabase
      .from('project_likes')
      .select('id')
      .eq('project_id', projectId)
    
    if (likesError) {
      console.error('Error counting likes:', likesError)
      return
    }

    const likeCount = likes?.length || 0

    const { error: updateError } = await supabase
      .from('regional_projects')
      .update({ like_count: likeCount })
      .eq('id', projectId)
    
    if (updateError) {
      console.error('Error updating like count:', updateError)
    }
  }

  // ユーザーがいいねしたプロジェクトを取得
  static async getLikedProjects(username: string): Promise<RegionalProject[]> {
    const { data, error } = await supabase
      .from('project_likes')
      .select(`
        project_id,
        regional_projects!inner(*)
      `)
      .eq('username', username)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching liked projects:', error)
      return []
    }
    
    // unknown経由で安全に型変換
    const typedData = data as unknown as Array<{ project_id: string; regional_projects: RegionalProject }> | null
    const projects = typedData?.map(item => item.regional_projects).filter(Boolean) || []
    return projects
  }

  // プロジェクトのいいね状況を確認
  static async isLiked(projectId: string, username: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('project_likes')
      .select('id')
      .eq('project_id', projectId)
      .eq('username', username)
      .single()
    
    if (error) {
      return false
    }
    
    return !!data
  }
}