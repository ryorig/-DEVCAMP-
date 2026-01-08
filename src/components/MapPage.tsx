import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { MapPin, Heart, Plus, X, Search, Calendar, Map } from 'lucide-react'
import 'leaflet/dist/leaflet.css'
// 外部コンポーネントの型定義
import { RegionalProject } from '../lib/supabase'
import { ProjectService } from '../services/projectService'
import { GeocodingService } from '../services/jushotokutei'

// Leaflet関連のコンポーネントを管理するStateの型定義
// leaflet.defaultの型を明示的に定義します
type LeafletDefault = typeof import('leaflet');
type MapComponents = {
  MapContainer: typeof import('react-leaflet').MapContainer
  TileLayer: typeof import('react-leaflet').TileLayer
  Marker: typeof import('react-leaflet').Marker
  Popup: typeof import('react-leaflet').Popup
  L: LeafletDefault
}


interface MapPageProps {
  username: string
  onBack: () => void
}

export default function MapPage({ username, onBack }: MapPageProps) {
  const [projects, setProjects] = useState<RegionalProject[]>([])
  const [filteredProjects, setFilteredProjects] = useState<RegionalProject[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [searchSkill, setSearchSkill] = useState('')
  const [selectedProject, setSelectedProject] = useState<RegionalProject | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [likedProjects, setLikedProjects] = useState<Set<string>>(new Set())
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list')
  const [mapCenter] = useState<[number, number]>([34.2339 ,133.6362])
  
  // 💡 動的にインポートしたコンポーネントを保持するstate
  const [mapComponents, setMapComponents] = useState<MapComponents | null>(null)

  // 💡 useEffect内で動的インポートを実行し、コンポーネントが使用可能になったらstateを更新
  useEffect(() => {
    if (typeof window !== 'undefined') {
      Promise.all([
        import('react-leaflet'),
        import('leaflet')
      ]).then(([reactLeafletModule, leafletModule]) => {
        // Leafletアイコンのパス設定
        const L = leafletModule.default
delete (L.Icon.Default.prototype as any)._getIconUrl; // any の警告が出る場合は下の方法を使うか ESLint を一時無効化
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.3/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.3/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.3/images/marker-shadow.png",
});

        // stateにコンポーネントをセット
        setMapComponents({
          MapContainer: reactLeafletModule.MapContainer,
          TileLayer: reactLeafletModule.TileLayer,
          Marker: reactLeafletModule.Marker,
          Popup: reactLeafletModule.Popup,
          L: L,
        })
      }).catch(error => console.error("Error loading map components:", error));
    }
  }, [])


  const categories = [
    '地域活性化',
    '技術課題',
    'ボランティア',
    'イベント運営',
    '教育支援',
    '環境保護',
    'その他'
  ]

  const commonSkills = [
    'プログラミング',
    'デザイン',
    'ロボット製作',
    '動画編集',
    '写真撮影',
    'イラスト',
    '音楽',
    '語学',
    'マーケティング',
    '企画・運営'
  ]

  useEffect(() => {
    loadProjects()
    loadLikedProjects()
  }, [])

  const filterProjects = useCallback(() => {
    let filtered = [...projects]
    if (selectedCategory) {
      filtered = filtered.filter(project => project.category === selectedCategory)
    }
    if (searchSkill) {
      filtered = filtered.filter(project => 
        project.required_skills?.some(skill => 
          skill.toLowerCase().includes(searchSkill.toLowerCase())
        )
      )
    }
    setFilteredProjects(filtered)
  }, [projects, selectedCategory, searchSkill])

  useEffect(() => {
    filterProjects()
  }, [filterProjects])

  const loadProjects = async () => {
    try {
      setLoading(true)
      const data = await ProjectService.getAllProjects()
      setProjects(data)
    } catch (error) {
      console.error('Error loading projects:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadLikedProjects = useCallback(async () => {
    try {
      const liked = await ProjectService.getLikedProjects(username)
      const likedIds = new Set(liked.map(p => p.id))
      setLikedProjects(likedIds)
    } catch (error) {
      console.error('Error loading liked projects:', error)
    }
  }, [username])

  const handleLike = async (projectId: string) => {
    try {
      if (likedProjects.has(projectId)) {
        await ProjectService.removeLike(projectId, username)
        setLikedProjects(prev => {
          const newSet = new Set(prev)
          newSet.delete(projectId)
          return newSet
        })
      } else {
        await ProjectService.addLike(projectId, username)
        setLikedProjects(prev => new Set([...prev, projectId]))
      }
      loadProjects()
    } catch (error) {
      console.error('Error toggling like:', error)
    }
  }

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      '地域活性化': '#e74c3c',
      '技術課題': '#3498db',
      'ボランティア': '#2ecc71',
      'イベント運営': '#f39c12',
      '教育支援': '#9b59b6',
      '環境保護': '#1abc9c',
      'その他': '#95a5a6'
    }
    return colors[category] || '#95a5a6'
  }

  if (loading) {
    return (
      <div className="map-page">
        <div className="loading-message">プロジェクトを読み込み中...</div>
      </div>
    )
  }

  return (
    <div className="map-page">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="map-container"
      >
        {/* ヘッダー */}
        <div className="map-header">
          <button onClick={onBack} className="back-button">
            <X size={20} />
            戻る
          </button>
          <h1>地域を知るマップ</h1>
          <div className="header-actions">
            <div className="view-mode-toggle">
              <button
                onClick={() => setViewMode('list')}
                className={`view-button ${viewMode === 'list' ? 'active' : ''}`}
                title="リスト表示"
              >
                リスト
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`view-button ${viewMode === 'map' ? 'active' : ''}`}
                title="マップ表示"
              >
                <Map size={16} />
                マップ
              </button>
            </div>
            <button 
              onClick={() => setShowCreateForm(true)} 
              className="create-button"
            >
              <Plus size={20} />
              新規作成
            </button>
          </div>
        </div>
        {/* フィルター */}
        <div className="map-filters">
          <div className="filter-group">
            <label>カテゴリ</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="filter-select"
              title="カテゴリを選択"
            >
              <option value="">すべて</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label>スキル検索</label>
            <div className="skill-search">
              <input
                type="text"
                value={searchSkill}
                onChange={(e) => setSearchSkill(e.target.value)}
                placeholder="スキルを入力"
                className="skill-input"
              />
              <Search size={16} />
            </div>
          </div>
          <div className="skill-tags">
            {commonSkills.map(skill => (
              <button
                key={skill}
                onClick={() => setSearchSkill(skill)}
                className={`skill-tag ${searchSkill === skill ? 'active' : ''}`}
              >
                {skill}
              </button>
            ))}
          </div>
        </div>
        {/* コンテンツ表示 */}
        {viewMode === 'list' ? (
          /* プロジェクトリスト */
          <div className="projects-list">
            {filteredProjects.length === 0 ? (
              <div className="no-projects">
                <MapPin size={48} />
                <p>該当するプロジェクトが見つかりません</p>
              </div>
            ) : (
              filteredProjects.map(project => (
              <motion.div
                key={project.id}
                className="project-card"
                whileHover={{ scale: 1.02 }}
                onClick={() => setSelectedProject(project)}
              >
                <div className="project-header">
                  <div className="project-category">
                    <span 
                      className="category-badge"
                      style={{ backgroundColor: getCategoryColor(project.category) }}
                    >
                      {project.category}
                    </span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleLike(project.id)
                    }}
                    className={`like-button ${likedProjects.has(project.id) ? 'liked' : ''}`}
                    title={likedProjects.has(project.id) ? 'いいねを解除' : 'いいねする'}
                  >
                    <Heart size={16} />
                    {project.like_count}
                  </button>
                </div>
                <h3 className="project-title">{project.title}</h3>
                <p className="project-description">{project.description}</p>
                <div className="project-skills">
                  {project.required_skills?.map((skill, index) => (
                    <span key={index} className="skill-tag">
                      {skill}
                    </span>
                  ))}
                </div>
                <div className="project-meta">
                  <div className="project-location">
                    <MapPin size={14} />
                    {project.address}
                  </div>
                  <div className="project-date">
                    <Calendar size={14} />
                    {new Date(project.created_at).toLocaleDateString()}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
        ) : (
          /* マップ表示 */
          <div className="map-view">
            {/* 💡 mapComponentsがnullでないことを確認してから描画 */}
            {mapComponents ? (
              <mapComponents.MapContainer
                center={mapCenter}
                zoom={10}
                style={{ height: '600px', width: '100%' }}
                className="map-container-leaflet"
              >
                <mapComponents.TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {filteredProjects
                  .filter(project => project.latitude && project.longitude)
                  .map(project => (
                    <mapComponents.Marker
                      key={project.id}
                      position={[project.latitude!, project.longitude!]}
                    >
                      <mapComponents.Popup>
                        <div className="map-popup">
                          <h3 className="popup-title">{project.title}</h3>
                          <p className="popup-category">
                            <span 
                              className="category-badge"
                              style={{ backgroundColor: getCategoryColor(project.category) }}
                            >
                              {project.category}
                            </span>
                          </p>
                          <p className="popup-description">{project.description}</p>
                          <p className="popup-address">
                            <MapPin size={12} />
                            {project.address}
                          </p>
                          {project.required_skills && project.required_skills.length > 0 && (
                            <div className="popup-skills">
                              {project.required_skills.map((skill, index) => (
                                <span key={index} className="skill-tag">
                                  {skill}
                                </span>
                              ))}
                            </div>
                          )}
                          <div className="popup-actions">
                            <button
                              onClick={() => setSelectedProject(project)}
                              className="popup-detail-button"
                            >
                              詳細を見る
                            </button>
                            <button
                              onClick={() => handleLike(project.id)}
                              className={`popup-like-button ${likedProjects.has(project.id) ? 'liked' : ''}`}
                            >
                              <Heart size={14} />
                              {project.like_count}
                            </button>
                          </div>
                        </div>
                      </mapComponents.Popup>
                    </mapComponents.Marker>
                  ))}
              </mapComponents.MapContainer>
            ) : (
              <div className="map-loading">
                <p>マップを読み込み中...</p>
              </div>
            )}
          </div>
        )}
        {/* プロジェクト詳細モーダル */}
        {selectedProject && (
          <div className="project-modal">
            <div className="modal-content">
              <div className="modal-header">
                <h2>{selectedProject.title}</h2>
                <button 
                  onClick={() => setSelectedProject(null)}
                  className="close-button"
                  title="閉じる"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <div className="project-info">
                  <div className="info-row">
                    <label>カテゴリ</label>
                    <span 
                      className="category-badge"
                      style={{ backgroundColor: getCategoryColor(selectedProject.category) }}
                    >
                      {selectedProject.category}
                    </span>
                  </div>
                  <div className="info-row">
                    <label>概要</label>
                    <p>{selectedProject.description}</p>
                  </div>
                  <div className="info-row">
                    <label>必要なスキル</label>
                    <div className="skills-list">
                      {selectedProject.required_skills?.map((skill, index) => (
                        <span key={index} className="skill-tag">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                  {selectedProject.contact_info && (
                    <div className="info-row">
                      <label>連絡先</label>
                      <p>{selectedProject.contact_info}</p>
                    </div>
                  )}
                  <div className="info-row">
                    <label>作成者</label>
                    <p>@{selectedProject.created_by}</p>
                  </div>
                </div>
                <div className="modal-actions">
                  <button
                    onClick={() => handleLike(selectedProject.id)}
                    className={`like-button large ${likedProjects.has(selectedProject.id) ? 'liked' : ''}`}
                    title={likedProjects.has(selectedProject.id) ? 'いいねを解除' : 'いいねする'}
                  >
                    <Heart size={20} />
                    {likedProjects.has(selectedProject.id) ? 'いいね済み' : 'いいね'}
                    ({selectedProject.like_count})
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* 新規作成フォームモーダル */}
        {showCreateForm && (
          <CreateProjectForm
            username={username}
            onClose={() => setShowCreateForm(false)}
            onSuccess={() => {
              setShowCreateForm(false)
              loadProjects()
            }}
          />
        )}
      </motion.div>
    </div>
  )
}

interface CreateProjectFormProps {
  username: string
  onClose: () => void
  onSuccess: () => void
}
function CreateProjectForm({ username, onClose, onSuccess }: CreateProjectFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    address: '',
    contact_info: '',
    required_skills: [] as string[],
    latitude: undefined as number | undefined,
    longitude: undefined as number | undefined,
  })
  const [geocodingLoading, setGeocodingLoading] = useState(false)
  const [newSkill, setNewSkill] = useState('')
  const [saving, setSaving] = useState(false)
  const categories = [
    '地域活性化',
    '技術課題',
    'ボランティア',
    'イベント運営',
    '教育支援',
    '環境保護',
    'その他'
  ]
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setSaving(true)
      
      // 住所から座標を取得
      let coordinates = { latitude: formData.latitude, longitude: formData.longitude }
      if (formData.address.trim()) {
        setGeocodingLoading(true)
        const coords = await GeocodingService.getCoordinatesFromAddress(formData.address)
        if (coords) {
          coordinates = coords
        }
        setGeocodingLoading(false)
      }
      
      await ProjectService.createProject({
        ...formData,
        ...coordinates,
        created_by: username
      })
      onSuccess()
    } catch (error) {
      console.error('Error creating project:', error)
      alert('プロジェクトの作成に失敗しました')
    } finally {
      setSaving(false)
      setGeocodingLoading(false)
    }
  }
  const addSkill = () => {
    if (newSkill.trim() && !formData.required_skills.includes(newSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        required_skills: [...prev.required_skills, newSkill.trim()]
      }))
      setNewSkill('')
    }
  }
  const removeSkill = (skillToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      required_skills: prev.required_skills.filter(skill => skill !== skillToRemove)
    }))
  }
  return (
    <div className="create-modal">
      <div className="modal-content">
        <div className="modal-header">
          <h2>新しいプロジェクトを作成</h2>
          <button onClick={onClose} className="close-button" title="閉じる">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="create-form">
          <div className="form-group">
            <label>プロジェクト名 *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  required
                  className="form-input"
                  title="プロジェクト名"
                />
          </div>
          <div className="form-group">
            <label>概要 *</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              required
              rows={4}
              className="form-textarea"
              title="プロジェクトの概要"
            />
          </div>
          <div className="form-group">
            <label>カテゴリ *</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              required
              className="form-select"
              title="カテゴリを選択"
            >
              <option value="">選択してください</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>住所 *</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
              placeholder="例: 東京都渋谷区道玄坂1-2-3"
              className="form-input"
              required
              title="プロジェクトの住所"
            />
            <p className="form-help">住所を入力すると自動的に地図上の位置が設定されます</p>
          </div>
          <div className="form-group">
            <label>連絡先</label>
            <input
              type="text"
              value={formData.contact_info}
              onChange={(e) => setFormData(prev => ({ ...prev, contact_info: e.target.value }))}
              placeholder="メールアドレスやSNSアカウントなど"
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label>必要なスキル</label>
            <div className="skills-edit">
              <div className="skills-list">
                {formData.required_skills.map((skill, index) => (
                  <span key={index} className="skill-tag">
                    {skill}
                    <button 
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="remove-skill"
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
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  placeholder="スキルを入力してEnter"
                  className="skill-input"
                />
                <button 
                  type="button" 
                  onClick={addSkill} 
                  className="add-skill-button"
                  title="スキルを追加"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </div>
          <div className="form-actions">
            <button type="button" onClick={onClose} className="cancel-button">
              キャンセル
            </button>
            <button type="submit" disabled={saving || geocodingLoading} className="submit-button">
              {geocodingLoading ? '住所を解析中...' : saving ? '作成中...' : '作成'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}