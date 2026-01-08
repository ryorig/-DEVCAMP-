import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Map, LogOut, Settings } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

interface NavigationBarProps {
  currentPage: 'moya' | 'profile' | 'map'
  onNavigateToProfile: () => void
  onNavigateToMap: () => void
  onNavigateToMoya: () => void
}

export default function NavigationBar({ 
  currentPage, 
  onNavigateToProfile, 
  onNavigateToMap, 
  onNavigateToMoya 
}: NavigationBarProps) {
  const [showUserMenu, setShowUserMenu] = useState(false)
  const { user, signOut } = useAuth()

  const handleSignOut = async () => {
    const { error } = await signOut()
    if (error) {
      alert('ログアウトに失敗しました: ' + error.message)
    }
  }

  const username = user?.user_metadata?.username || user?.email || 'ユーザー'

  return (
    <motion.header
      className="navigation-bar"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="nav-left">
        <h2 className="app-title">隣の高専生</h2>
      </div>

      <div className="nav-center">
        <div className="nav-buttons">
          <motion.button
            onClick={onNavigateToMoya}
            className={`nav-button ${currentPage === 'moya' ? 'active' : ''}`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            ヘルプボード
          </motion.button>
          <motion.button
            onClick={onNavigateToProfile}
            className={`nav-button ${currentPage === 'profile' ? 'active' : ''}`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <User size={16} />
            プロフィール
          </motion.button>
          <motion.button
            onClick={onNavigateToMap}
            className={`nav-button ${currentPage === 'map' ? 'active' : ''}`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Map size={16} />
            地域マップ
          </motion.button>
        </div>
      </div>

      <div className="nav-right">
        <div className="user-menu-container">
          <motion.button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="user-menu-button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <User size={20} />
            <span className="username">{username}</span>
          </motion.button>

          {showUserMenu && (
            <motion.div
              className="user-menu"
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div className="user-info">
                <div className="user-name">{username}</div>
                <div className="user-email">{user?.email}</div>
              </div>
              <div className="menu-divider"></div>
              <button
                onClick={handleSignOut}
                className="menu-item logout-item"
              >
                <LogOut size={16} />
                ログアウト
              </button>
            </motion.div>
          )}
        </div>
      </div>

      {/* オーバーレイ */}
      {showUserMenu && (
        <div 
          className="menu-overlay"
          onClick={() => setShowUserMenu(false)}
        />
      )}
    </motion.header>
  )
}
