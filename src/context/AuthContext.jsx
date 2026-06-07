import { createContext, useContext, useReducer, useEffect } from 'react'
import { getSession, saveSession, clearSession } from '../lib/auth'
import { supabase } from '../lib/supabase'
import bcrypt from 'bcryptjs'

const AuthContext = createContext(null)

const initialState = {
  user: null,
  loading: true,
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload, loading: false }
    case 'LOGOUT':
      return { ...state, user: null, loading: false }
    case 'LOADED':
      return { ...state, loading: false }
    default:
      return state
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    const session = getSession()
    if (session) {
      dispatch({ type: 'SET_USER', payload: session })
    } else {
      dispatch({ type: 'LOADED' })
    }
  }, [])

  async function login(nickname, password, persist = true) {
    const { data, error } = await supabase
      .from('users')
      .select('id, nickname, password_hash, is_admin, share_enabled')
      .eq('nickname', nickname)
      .single()

    if (error || !data) {
      throw new Error('닉네임 또는 비밀번호가 올바르지 않습니다')
    }

    const valid = await bcrypt.compare(password, data.password_hash)
    if (!valid) {
      throw new Error('닉네임 또는 비밀번호가 올바르지 않습니다')
    }

    const session = {
      userId: data.id,
      nickname: data.nickname,
      isAdmin: data.is_admin,
      shareEnabled: data.share_enabled,
    }
    saveSession(session, persist)
    dispatch({ type: 'SET_USER', payload: session })
  }

  async function register(nickname, password) {
    const hash = await bcrypt.hash(password, 10)
    const { error } = await supabase
      .from('users')
      .insert({ nickname, password_hash: hash })

    if (error) {
      if (error.code === '23505') {
        throw new Error('이미 사용 중인 닉네임입니다')
      }
      throw new Error('회원가입에 실패했습니다')
    }

    await login(nickname, password, true)
  }

  function logout() {
    clearSession()
    dispatch({ type: 'LOGOUT' })
  }

  function updateSession(updates) {
    const session = getSession()
    if (session) {
      const updated = { ...session, ...updates }
      const isPersist = !!localStorage.getItem('bible_study_session')
      saveSession(updated, isPersist)
      dispatch({ type: 'SET_USER', payload: updated })
    }
  }

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout, updateSession }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
