import { useEffect, useState } from 'react'
import { KeyRound, LogIn, LogOut, UserRound } from 'lucide-react'
import { accountLink, deleteArcadeAccount, getAccountProfile } from './api'
import { supabase, supabaseConfigured } from './supabase'

export default function AccountMenu({ guestId, onLinked }: { guestId: string; onLinked: (guestId: string) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [signedIn, setSignedIn] = useState(false)
  const [open, setOpen] = useState(false)
  const [recoveryMode, setRecoveryMode] = useState(false)

  useEffect(() => {
    if (!supabase) return
    void supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)))
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      setSignedIn(Boolean(session))
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true)
        setOpen(true)
        setNotice('Choose a new password for your account.')
      }
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  const signIn = async (create: boolean) => {
    if (!supabase) return
    setBusy(true); setNotice('')
    try {
      const result = create ? await supabase.auth.signUp({ email, password }) : await supabase.auth.signInWithPassword({ email, password })
      if (result.error) throw result.error
      if (create && !result.data.session) { setNotice('Check your email to confirm your account, then sign in here.'); return }
      const { data } = await supabase.auth.getSession()
      if (!data.session) throw new Error('Sign in again to finish linking your arcade profile.')
      try { const profile = await getAccountProfile(); onLinked(profile.guest_id); setNotice('Your arcade profile is synced to this account.') }
      catch (error) {
        if (error instanceof Error && !error.message.includes('No arcade profile')) throw error
        const profile = await accountLink(guestId); onLinked(profile.guest_id); setNotice('Guest progress linked. Sign in on another device to continue here.')
      }
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Account sign-in failed.') }
    finally { setBusy(false) }
  }

  const sendRecoveryEmail = async () => {
    if (!supabase) return
    setBusy(true); setNotice('')
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
      if (error) throw error
      setNotice('If an account exists for this email, a password reset link is on its way.')
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not send a password reset email.') }
    finally { setBusy(false) }
  }

  const updatePassword = async () => {
    if (!supabase) return
    setBusy(true); setNotice('')
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) throw error
      setPassword(''); setNewPassword(''); setRecoveryMode(false)
      setNotice('Password updated. Your account is ready to use.')
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not update your password.') }
    finally { setBusy(false) }
  }

  const signOut = async () => { if (supabase) { await supabase.auth.signOut(); onLinked(crypto.randomUUID()); setNotice('Signed out. A fresh guest profile is ready in this browser.') } }
  const deleteAccount = async () => { if (!window.confirm('Permanently delete this account and its saved arcade progress?')) return; setBusy(true); try { await deleteArcadeAccount(); await supabase?.auth.signOut(); setSignedIn(false); setNotice('Account and linked arcade progress deleted.') } catch (error) { setNotice(error instanceof Error ? error.message : 'Account could not be deleted.') } finally { setBusy(false) } }

  return <div className="account-menu">
    <button className="soft-button account-trigger" onClick={() => setOpen(v => !v)}><UserRound size={15}/>{signedIn ? 'Account synced' : 'Sign in'}</button>
    {open && <div className="account-popover">
      {!supabaseConfigured ? <><b>Connect your arcade account</b><p>Add the Supabase project URL and anon key to the Vercel environment to enable sign-in and cross-device progress.</p></> : recoveryMode ? <>
        <b>Choose a new password</b>
        <label>New password<input type="password" autoComplete="new-password" value={newPassword} onChange={e => setNewPassword(e.target.value)}/></label>
        <button className="primary-button" disabled={busy || newPassword.length < 8} onClick={() => void updatePassword()}><KeyRound size={15}/> Update password</button>
        <button className="text-button" onClick={() => { setRecoveryMode(false); setNotice('') }}>Cancel</button>
      </> : signedIn ? <>
        <b>Arcade account connected</b><p>Your saved rounds are linked to this account.</p>
        <button className="soft-button" onClick={() => void signOut()}><LogOut size={15}/> Sign out</button>
        <button className="account-delete" disabled={busy} onClick={() => void deleteAccount()}>Delete account and saved progress</button>
      </> : <>
        <b>Save your arcade story</b><p>Use email and password to sync your guest progress across devices.</p>
        <label>Email<input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)}/></label>
        <label>Password<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)}/></label>
        <div className="account-actions">
          <button className="primary-button" disabled={busy || !email || password.length < 8} onClick={() => void signIn(false)}><LogIn size={15}/> Sign in</button>
          <button className="soft-button" disabled={busy || !email || password.length < 8} onClick={() => void signIn(true)}>Create account</button>
        </div>
        <button className="text-button" disabled={busy || !email} onClick={() => void sendRecoveryEmail()}>Forgot password?</button>
      </>}
      {notice && <small role="status">{notice}</small>}
    </div>}
  </div>
}
