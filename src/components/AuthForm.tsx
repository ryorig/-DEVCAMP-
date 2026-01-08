import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

interface AuthFormProps {
  onSuccess?: () => void
}

export default function AuthForm({ onSuccess }: AuthFormProps) {
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    username: '',
    confirmPassword: ''
  })

  const { signIn, signUp } = useAuth()

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // エラーメッセージをクリア
    if (error) setError(null)
  }

  const validateForm = () => {
    if (!formData.email || !formData.password) {
      setError('メールアドレスとパスワードは必須です')
      return false
    }

    if (!isLogin) {
      if (!formData.username) {
        setError('ユーザー名は必須です')
        return false
      }
      if (formData.password !== formData.confirmPassword) {
        setError('パスワードが一致しません')
        return false
      }
      if (formData.password.length < 6) {
        setError('パスワードは6文字以上で入力してください')
        return false
      }
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      if (isLogin) {
        const { error } = await signIn(formData.email, formData.password)
        if (error) {
          setError(error.message)
        } else {
          setSuccess('ログインしました！')
          onSuccess?.()
        }
      } else {
        const { error } = await signUp(formData.email, formData.password, formData.username)
        if (error) {
          setError(error.message)
        } else {
          setSuccess('アカウントを作成しました！確認メールを送信しました。')
        }
      }
    } catch (error) {
      setError('予期しないエラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  const toggleMode = () => {
    setIsLogin(!isLogin)
    setError(null)
    setSuccess(null)
    setFormData({
      email: '',
      password: '',
      username: '',
      confirmPassword: ''
    })
  }

  return (
    <div className="auth-screen">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="auth-container"
      >
        <div className="auth-header">
          <User size={48} className="auth-icon" />
          <h1 className="auth-title">隣の高専生</h1>
          <p className="auth-subtitle">
            {isLogin ? 'ログインして始めましょう' : '新しいアカウントを作成'}
          </p>
        </div>
        
        <motion.form
          onSubmit={handleSubmit}
          className="auth-form"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="error-message"
              >
                {error}
              </motion.div>
            )}
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="success-message"
              >
                {success}
              </motion.div>
            )}
          </AnimatePresence>

          {!isLogin && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="input-group"
            >
              <Mail size={20} className="input-icon" />
              <input
                type="text"
                name="username"
                placeholder="ユーザー名"
                value={formData.username}
                onChange={handleInputChange}
                className="auth-input"
                maxLength={20}
              />
            </motion.div>
          )}

          <div className="input-group">
            <Mail size={20} className="input-icon" />
            <input
              type="email"
              name="email"
              placeholder="メールアドレス"
              value={formData.email}
              onChange={handleInputChange}
              className="auth-input"
            />
          </div>

          <div className="input-group">
            <Lock size={20} className="input-icon" />
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="パスワード"
              value={formData.password}
              onChange={handleInputChange}
              className="auth-input"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="password-toggle"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {!isLogin && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="input-group"
            >
              <Lock size={20} className="input-icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                placeholder="パスワード確認"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className="auth-input"
              />
            </motion.div>
          )}

          <motion.button
            type="submit"
            className="auth-submit"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            disabled={loading}
          >
            {loading ? '処理中...' : (isLogin ? 'ログイン' : 'アカウント作成')}
          </motion.button>

          <div className="auth-switch">
            <span>{isLogin ? 'アカウントをお持ちでない方は' : 'すでにアカウントをお持ちの方は'}</span>
            <button
              type="button"
              onClick={toggleMode}
              className="switch-button"
            >
              {isLogin ? '新規登録' : 'ログイン'}
            </button>
          </div>
        </motion.form>
      </motion.div>
    </div>
  )
}
