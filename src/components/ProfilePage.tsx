import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { User, MapPin, Code, Edit3, Save, X, Search } from 'lucide-react'
import { UserProfile } from '../lib/supabase'
import { ProfileService } from '../services/profileService'

interface ProfilePageProps {
  username: string
  onBack: () => void
}

export default function ProfilePage({ username, onBack }: ProfilePageProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // 表示中のユーザー名（検索で他のユーザーを表示するためにstate化）
  const [currentUsername, setCurrentUsername] = useState(username)

  // 検索モード用
  const [viewMode, setViewMode] = useState<'profile' | 'search'>('profile')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [searchResults, setSearchResults] = useState<UserProfile[]>([])
  const [searching, setSearching] = useState(false)

  // 編集用の状態
  const [editData, setEditData] = useState({
    nickname: '',
    kosen_name: '',
    skills: [] as string[],
    bio: '',
    profile_image_url: ''
  })

  // 新しいスキル入力用
  const [newSkill, setNewSkill] = useState('')

  // 高専のリスト
  const kosenList = [
    '旭川工業高等専門学校',
    '釧路工業高等専門学校',
    '苫小牧工業高等専門学校',
    '函館工業高等専門学校',
    '八戸工業高等専門学校',
    '一関工業高等専門学校',
    '仙台高等専門学校',
    '福島工業高等専門学校',
    '小山工業高等専門学校',
    '茨城工業高等専門学校',
    '木更津工業高等専門学校',
    '東京工業高等専門学校',
    '長岡工業高等専門学校',
    '長野工業高等専門学校',
    '富山工業高等専門学校',
    '石川工業高等専門学校',
    '福井工業高等専門学校',
    '岐阜工業高等専門学校',
    '豊田工業高等専門学校',
    '沼津工業高等専門学校',
    '鈴鹿工業高等専門学校',
    '奈良工業高等専門学校',
    '和歌山工業高等専門学校',
    '明石工業高等専門学校',
    '舞鶴工業高等専門学校',
    '大阪公立大学工業高等専門学校',
    '神戸市立工業高等専門学校',
    '姫路工業高等専門学校',
    '米子工業高等専門学校',
    '松江工業高等専門学校',
    '津山工業高等専門学校',
    '広島工業高等専門学校',
    '徳山工業高等専門学校',
    '香川高等専門学校',
    '新居浜工業高等専門学校',
    '高知工業高等専門学校',
    '福岡工業高等専門学校',
    '有明工業高等専門学校',
    '北九州工業高等専門学校',
    '久留米工業高等専門学校',
    '佐世保工業高等専門学校',
    '熊本高等専門学校',
    '大分工業高等専門学校',
    '鹿児島工業高等専門学校',
    '沖縄工業高等専門学校',
    '大島商船高等専門学校',
    '宇部工業高等専門学校',
    '近畿大学工業高等専門学校',
    '神山まるごと高等専門学校'
  ]


  useEffect(() => {
    loadProfile(currentUsername)
  }, [currentUsername])

  const loadProfile = async (targetUsername: string) => {
    try {
      setLoading(true)
      const data = await ProfileService.getProfile(targetUsername)
      if (data) {
        setProfile(data)
        setEditData({
          nickname: data.nickname || '',
          kosen_name: data.kosen_name || '',
          skills: data.skills || [],
          bio: data.bio || '',
          profile_image_url: data.profile_image_url || ''
        })
      } else {
        // プロフィールが存在しない場合は新規作成用の初期値を設定
        setProfile(null)
        setEditData({
          nickname: targetUsername,
          kosen_name: '',
          skills: [],
          bio: '',
          profile_image_url: ''
        })
      }
    } catch (error) {
      console.error('Error loading profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      const updatedProfile = await ProfileService.upsertProfile({
        username: currentUsername,
        ...editData
      })
      setProfile(updatedProfile)
      setIsEditing(false)
    } catch (error) {
      console.error('Error saving profile:', error)
      alert('プロフィールの保存に失敗しました')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    if (profile) {
      setEditData({
        nickname: profile.nickname || '',
        kosen_name: profile.kosen_name || '',
        skills: profile.skills || [],
        bio: profile.bio || '',
        profile_image_url: profile.profile_image_url || ''
      })
    }
    setIsEditing(false)
  }

  const addSkill = () => {
    if (newSkill.trim() && !editData.skills.includes(newSkill.trim())) {
      setEditData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()]
      }))
      setNewSkill('')
    }
  }

  const removeSkill = (skillToRemove: string) => {
    setEditData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }))
  }

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!searchKeyword.trim()) return

    try {
      setSearching(true)
      const results = await ProfileService.searchProfiles(searchKeyword.trim())
      setSearchResults(results)
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      setSearching(false)
    }
  }

  if (loading && viewMode === 'profile') {
    return (
      <div className="profile-page">
        <div className="loading-message">プロフィールを読み込み中...</div>
      </div>
    )
  }

  return (
    <div className="profile-page">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="profile-container"
      >
        {/* ヘッダー */}
        <div className="profile-header">
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={onBack} className="back-button">
              <X size={20} />
              戻る
            </button>
            {viewMode === 'search' && (
              <button onClick={() => setViewMode('profile')} className="back-button">
                プロフィールへ
              </button>
            )}
          </div>
          <h1>{viewMode === 'search' ? 'ユーザー検索' : 'プロフィール'}</h1>

          <div className="edit-actions">
            {viewMode === 'profile' ? (
              <>
                <button
                  onClick={() => setViewMode('search')}
                  className="edit-button"
                  style={{ marginRight: '0.5rem' }}
                  title="ユーザーを検索"
                >
                  <Search size={20} />
                </button>
                {/* 自分のプロフィールの時だけ編集可能にする簡易判定（本来は認証情報と比較すべきだが、ここではeditDataの初期化ロジック等からcurrentUsernameを利用） */}
                {/* 簡易的に searchモードから遷移して他人のプロフィールを見ている可能性もあるため、username(ログイン中) と currentUsername(表示中) を比較 */}
                {username === currentUsername && (
                  !isEditing ? (
                    <button onClick={() => setIsEditing(true)} className="edit-button">
                      <Edit3 size={20} />
                      編集
                    </button>
                  ) : (
                    <>
                      <button onClick={handleCancel} className="cancel-button">
                        <X size={20} />
                      </button>
                      <button
                        onClick={handleSave}
                        className="save-button"
                        disabled={saving}
                      >
                        <Save size={20} />
                      </button>
                    </>
                  )
                )}
              </>
            ) : (
              null
            )}
          </div>
        </div>

        {viewMode === 'search' ? (
          <div className="profile-content">
            <div className="skill-search" style={{ marginBottom: '2rem' }}>
              <form onSubmit={handleSearch} style={{ display: 'flex', width: '100%', gap: '8px' }}>
                <input
                  type="text"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="ユーザー名、バイオ、スキルなどで検索..."
                  className="skill-input"
                  style={{ flex: 1 }}
                  autoFocus
                />
                <button type="submit" className="save-button" disabled={searching}>
                  <Search size={20} />
                  検索
                </button>
              </form>
            </div>

            {searching ? (
              <div className="loading-message">検索中...</div>
            ) : (
              <div className="projects-list" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))' }}>
                {searchResults.map(user => (
                  <div
                    key={user.username}
                    className="project-card"
                    onClick={() => {
                      setCurrentUsername(user.username)
                      setViewMode('profile')
                    }}
                  >
                    <div className="project-header">
                      <div className="profile-image" style={{ width: 60, height: 60, border: '2px solid #000' }}>
                        {user.profile_image_url ? (
                          <img src={user.profile_image_url} alt={user.username} />
                        ) : (
                          <div className="default-avatar"><User size={30} /></div>
                        )}
                      </div>
                    </div>
                    <h3 className="project-title">{user.nickname || user.username}</h3>
                    <p className="project-description" style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>@{user.username}</p>
                    <p className="project-description">{user.bio}</p>

                    <div className="project-skills">
                      {(user.skills || []).slice(0, 3).map((skill, i) => (
                        <span key={i} className="skill-tag" style={{ fontSize: '0.7rem' }}>{skill}</span>
                      ))}
                    </div>
                  </div>
                ))}
                {searchResults.length === 0 && searchKeyword && (
                  <div className="no-projects">ユーザーが見つかりませんでした</div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* プロフィール内容 */
          <div className="profile-content">
            {/* プロフィール画像 */}
            <div className="profile-image-section">
              {isEditing ? (
                <div className="image-upload">
                  <input
                    type="url"
                    value={editData.profile_image_url}
                    onChange={(e) => setEditData(prev => ({ ...prev, profile_image_url: e.target.value }))}
                    placeholder="画像URLを入力"
                    className="image-url-input"
                    title="プロフィール画像のURL"
                  />
                </div>
              ) : (
                <div className="profile-image">
                  {profile?.profile_image_url ? (
                    <img src={profile.profile_image_url} alt="プロフィール画像" />
                  ) : (
                    <div className="default-avatar">
                      <User size={60} />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 基本情報 */}
            <div className="profile-info">
              <div className="info-item">
                <label>ニックネーム</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editData.nickname}
                    onChange={(e) => setEditData(prev => ({ ...prev, nickname: e.target.value }))}
                    className="text-input"
                    title="ニックネーム"
                  />
                ) : (
                  <div className="info-value">{profile?.nickname || currentUsername}</div>
                )}
              </div>

              <div className="info-item">
                <label>高専名</label>
                {isEditing ? (
                  <select
                    value={editData.kosen_name}
                    onChange={(e) => setEditData(prev => ({ ...prev, kosen_name: e.target.value }))}
                    className="select-input"
                    title="高専を選択"
                  >
                    <option value="">選択してください</option>
                    {kosenList.map(kosen => (
                      <option key={kosen} value={kosen}>{kosen}</option>
                    ))}
                  </select>
                ) : (
                  <div className="info-value">
                    <MapPin size={16} />
                    {profile?.kosen_name || '未設定'}
                  </div>
                )}
              </div>

              <div className="info-item">
                <label>特技・スキル</label>
                {isEditing ? (
                  <div className="skills-edit">
                    <div className="skills-list">
                      {editData.skills.map((skill, index) => (
                        <span key={index} className="skill-tag">
                          {skill}
                          <button
                            onClick={() => removeSkill(skill)}
                            className="remove-skill"
                            title={`${skill}を削除`}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="add-skill">
                      <input
                        type="text"
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                        placeholder="スキルを入力してEnter"
                        className="skill-input"
                      />
                      <button
                        onClick={addSkill}
                        className="add-skill-button"
                        title="スキルを追加"
                      >
                        <Code size={16} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="skills-display">
                    {profile?.skills && profile.skills.length > 0 ? (
                      profile.skills.map((skill, index) => (
                        <span key={index} className="skill-tag">
                          <Code size={12} />
                          {skill}
                        </span>
                      ))
                    ) : (
                      <div className="no-skills">スキルが設定されていません</div>
                    )}
                  </div>
                )}
              </div>

              <div className="info-item">
                <label>自己紹介</label>
                {isEditing ? (
                  <textarea
                    value={editData.bio}
                    onChange={(e) => setEditData(prev => ({ ...prev, bio: e.target.value }))}
                    placeholder="自己紹介を書いてください"
                    className="textarea-input"
                    rows={4}
                  />
                ) : (
                  <div className="info-value bio">
                    {profile?.bio || '自己紹介が設定されていません'}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
