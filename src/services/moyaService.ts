import { supabase, MoyaPost, MoyaComment } from '../lib/supabase'

export class MoyaService {
  // すべてのもやもや投稿を取得
  static async getAllPosts(): Promise<MoyaPost[]> {
    const { data, error } = await supabase
      .from('moya_posts')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching posts:', error)
      throw error
    }
    
    return data || []
  }

  // 新しいもやもや投稿を作成
  static async createPost(content: string, username: string, tag?: string, feeling?: string, kind?: string): Promise<MoyaPost> {
    const { data, error } = await supabase
      .from('moya_posts')
      .insert([
        {
          content,
          username,
          tag,
          feeling,
          kind,
        }
      ])
      .select()
      .single()
    
    if (error) {
      console.error('Error creating post:', error)
      throw error
    }
    
    return data
  }

  // もやもや投稿を削除
  static async deletePost(id: string): Promise<void> {
    const { error } = await supabase
      .from('moya_posts')
      .delete()
      .eq('id', id)
    
    if (error) {
      console.error('Error deleting post:', error)
      throw error
    }
  }

  // もやもや投稿を更新
  static async updatePost(id: string, content: string, tag?: string, feeling?: string, kind?: string): Promise<MoyaPost> {
    const { data, error } = await supabase
      .from('moya_posts')
      .update({ content, tag, feeling, kind, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    if (error) {
      console.error('Error updating post:', error)
      throw error
    }
    
    return data
  }

  // 共感数を +1 する
  static async addEmpathy(id: string): Promise<MoyaPost> {
    // 現状は取得→+1で更新
    const current = await supabase
      .from('moya_posts')
      .select('empathy_count')
      .eq('id', id)
      .single()
    if (current.error) {
      console.error('Error fetching empathy_count:', current.error)
      throw current.error
    }
    const next = (current.data?.empathy_count || 0) + 1
    const { data, error } = await supabase
      .from('moya_posts')
      .update({ empathy_count: next, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    if (error) {
      console.error('Error updating empathy_count:', error)
      throw error
    }
    return data as MoyaPost
  }

  // Geminiでコメント内容をブラッシュアップ
  static async cleanCommentWithGemini(raw: string, kind?: string, feeling?: string): Promise<string> {
    try {
      const apiKey = import.meta.env?.VITE_GEMINI_API_KEY
      if (!apiKey) return raw
      
      // kindとfeelingの情報をプロンプトに組み込む
      let contextInfo = ''
      if (kind || feeling) {
        contextInfo = '\n\n【投稿者の状況】\n'
        if (kind) contextInfo += `カテゴリ: ${kind}\n`
        if (feeling) contextInfo += `感情: ${feeling}\n`
        contextInfo += '\n上記の状況を考慮して、より適切で共感的な助言を心がけてください。'
      }
      
      const prompt = `以下の文章を、誹謗中傷や攻撃的表現、個人情報を含んでいないかチェックしてください。含んでいる場合は優しく、建設的な文章に直してください。含んでいない場合は変更しないでください。${contextInfo}\n---\n${raw}`
      
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=' + apiKey, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      })
      if (!res.ok) return raw
      const json = await res.json()
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text
      return (typeof text === 'string' && text.trim()) ? text.trim() : raw
    } catch (e) {
      console.warn('Gemini cleanup failed, using raw content', e)
      return raw
    }
  }

  // コメント一覧取得（新しい順）
  static async getComments(postId: string): Promise<MoyaComment[]> {
    const { data, error } = await supabase
      .from('moya_comments')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: false })
    if (error) {
      console.error('Error fetching comments:', error)
      throw error
    }
    return data || []
  }

  // コメント作成
  static async createComment(postId: string, username: string, content: string): Promise<MoyaComment> {
    // 投稿のkindとfeelingを取得
    const { data: postData, error: postError } = await supabase
      .from('moya_posts')
      .select('kind, feeling')
      .eq('id', postId)
      .single()
    
    if (postError) {
      console.error('Error fetching post details:', postError)
      // エラーが発生してもコメント作成は続行
    }
    
    // Geminiでコメント内容をブラッシュアップ
    const cleanedContent = await this.cleanCommentWithGemini(
      content, 
      postData?.kind, 
      postData?.feeling
    )
    
    const { data, error } = await supabase
      .from('moya_comments')
      .insert([{ post_id: postId, username, content: cleanedContent }])
      .select()
      .single()
    if (error) {
      console.error('Error creating comment:', error)
      throw error
    }
    return data as MoyaComment
  }
}
