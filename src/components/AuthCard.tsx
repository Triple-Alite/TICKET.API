import React, { useState } from 'react';
import { Shield, Key, UserCheck, AlertTriangle, KeyRound, Check, RefreshCw } from 'lucide-react';
import { apiRequest } from '../utils/api';

interface AuthCardProps {
  onAuthChange: (token: string | null, user: any | null) => void;
  currentUser: any | null;
  currentToken: string | null;
}

export default function AuthCard({ onAuthChange, currentUser, currentToken }: AuthCardProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [role, setRole] = useState<'Admin' | 'Organizer' | 'User'>('User');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'err'; msg: string } | null>(null);

  // Default seeded roles for rapid sandbox login
  const demoAccounts = [
    { label: 'Admin Access', email: 'admin@tickethub.corp', pass: 'admin123', role: 'Admin' },
    { label: 'Organizer Access', email: 'events@techventures.co', pass: 'organizer123', role: 'Organizer' },
    { label: 'Standard User', email: 'alex@gmail.com', pass: 'user123', role: 'User' }
  ];

  const handleDemologin = async (emailAddr: string, pass: string) => {
    setLoading(true);
    setFeedback(null);
    const res = await apiRequest('POST', '/api/auth/login', { email: emailAddr, password: pass });
    setLoading(false);
    
    if (res.success && res.data.token) {
      localStorage.setItem('tickethub_token', res.data.token);
      localStorage.setItem('tickethub_user', JSON.stringify(res.data.user));
      onAuthChange(res.data.token, res.data.user);
      setFeedback({ type: 'success', msg: `Logged in as ${res.data.user.role} (${res.data.user.username})!` });
    } else {
      setFeedback({ type: 'err', msg: res.data.message || 'Login failed.' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);

    const endpoint = isRegistering ? '/api/auth/register' : '/api/auth/login';
    const payload = isRegistering 
      ? { username, email, password, role } 
      : { email, password };

    const res = await apiRequest('POST', endpoint, payload);
    setLoading(false);

    if (res.success && res.data.token) {
      localStorage.setItem('tickethub_token', res.data.token);
      localStorage.setItem('tickethub_user', JSON.stringify(res.data.user));
      onAuthChange(res.data.token, res.data.user);
      setFeedback({ type: 'success', msg: isRegistering ? 'Account registered and logged in!' : 'Logged in successfully!' });
    } else {
      setFeedback({ type: 'err', msg: res.data.message || 'Operation failed.' });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('tickethub_token');
    localStorage.removeItem('tickethub_user');
    onAuthChange(null, null);
    setFeedback({ type: 'success', msg: 'Disconnected. Current token purged.' });
  };

  return (
    <div className="bg-[#111625]/60 border border-white/[0.08] p-6 rounded-2xl backdrop-blur-sm shadow-xl">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-white text-sm uppercase tracking-wider font-sans">SECURITY_GATEWAY</h3>
            <p className="text-[10px] text-white/40 font-mono uppercase tracking-widest">JWT CRYTOGRAPHIC_TOKEN</p>
          </div>
        </div>
        {currentUser && (
          <span className="inline-flex items-center px-2.5 py-0.5 text-[9.5px] font-mono bg-gradient-to-r from-emerald-500 to-teal-500 text-black font-black uppercase rounded-full shadow-md shadow-emerald-500/10">
            ONLINE
          </span>
        )}
      </div>

      {currentUser ? (
        <div className="space-y-4">
          <div className="bg-white/[0.02] p-4 border border-white/[0.08] rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-tr from-emerald-500 to-teal-400 text-black font-black flex items-center justify-center text-sm font-sans rounded-full shadow-inner">
                {currentUser.username[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-extrabold text-white truncate">@{currentUser.username}</p>
                <p className="text-[11px] text-white/40 truncate font-mono">{currentUser.email}</p>
              </div>
              <div>
                <span className={`inline-flex items-center px-2.5 py-0.5 text-[9.5px] font-mono uppercase font-black tracking-wider rounded-full shadow-sm ${
                  currentUser.role === 'Admin' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                  currentUser.role === 'Organizer' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                  'bg-white/10 text-white border border-white/20'
                }`}>
                  <Shield className="w-2.5 h-2.5 mr-1" />
                  {currentUser.role}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-[#1e293b]">
              <div className="flex justify-between text-[10px] font-mono tracking-wider text-white/40 uppercase mb-1.5">
                <span>BEARER_AUTH_HEADER:</span>
                <span className="text-emerald-400 font-bold">VALID_JWT_SESSION</span>
              </div>
              <div className="font-mono text-[9px] break-all bg-black/45 text-emerald-400 p-3 rounded-xl max-h-20 overflow-y-auto select-all border border-white/[0.06] leading-relaxed">
                Bearer {currentToken}
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-bold font-mono uppercase text-white transition rounded-xl cursor-pointer"
          >
            PURGE_CREDENTIALS
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Seed accounts cards */}
          <div>
            <span className="text-[9.5px] font-mono text-white/40 uppercase tracking-widest block mb-2.5">
              Rapid sandbox authentication profiles:
            </span>
            <div className="grid grid-cols-3 gap-2">
              {demoAccounts.map(demo => (
                <button
                  key={demo.role}
                  onClick={() => handleDemologin(demo.email, demo.pass)}
                  disabled={loading}
                  type="button"
                  className="p-2 border border-white/[0.06] bg-white/[0.01] hover:bg-white/[0.03] text-left transition select-none hover:border-emerald-500/60 rounded-xl cursor-pointer group"
                >
                  <p className="text-[9px] font-mono text-white/45 uppercase group-hover:text-emerald-400 truncate">{demo.label}</p>
                  <p className="text-xs font-black text-white mt-0.5 font-sans tracking-wide">{demo.role}</p>
                  <p className="text-[9px] text-emerald-400/85 font-mono truncate mt-0.5">pass: {demo.pass}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/[0.08]"></div>
            </div>
            <div className="relative flex justify-center text-[10px] font-mono uppercase tracking-widest">
              <span className="px-2.5 bg-[#111625] text-white/40">Or authenticate manually</span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {isRegistering && (
              <div>
                <label className="block text-[10.5px] font-mono uppercase tracking-wider text-white/40 mb-1">Username</label>
                <input
                  type="text"
                  required
                  placeholder="alex_dev"
                  className="block w-full bg-black/40 border border-white/[0.08] p-2.5 text-xs text-white outline-none focus:border-emerald-500 focus:bg-slate-950/70 transition rounded-xl font-mono"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                />
              </div>
            )}

            <div>
              <label className="block text-[10.5px] font-mono uppercase tracking-wider text-white/40 mb-1">Email address</label>
              <input
                type="email"
                required
                placeholder="alex@gmail.com"
                className="block w-full bg-black/40 border border-white/[0.08] p-2.5 text-xs text-white outline-none focus:border-emerald-500 focus:bg-slate-950/70 transition rounded-xl font-mono"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10.5px] font-mono uppercase tracking-wider text-white/40 mb-1">Password</label>
              <input
                type="password"
                required
                placeholder="••••••"
                className="block w-full bg-black/40 border border-white/[0.08] p-2.5 text-xs text-white outline-none focus:border-emerald-500 focus:bg-slate-950/70 transition rounded-xl font-mono"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            {isRegistering && (
              <div>
                <label className="block text-[10.5px] font-mono uppercase tracking-wider text-white/40 mb-1.5">System Role Assigned</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['User', 'Organizer', 'Admin'] as const).map(r => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`py-2 text-[10px] font-mono uppercase transition rounded-xl border cursor-pointer ${
                        role === r 
                          ? 'border-emerald-500 bg-gradient-to-r from-emerald-500 to-teal-500 text-black font-semibold shadow-md shadow-emerald-500/10' 
                          : 'border-white/[0.06] text-white/60 hover:border-white/20 hover:bg-white/[0.02]'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-black font-extrabold text-xs uppercase tracking-widest transition rounded-xl cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/10"
            >
              {loading && <RefreshCw className="w-4 h-4 animate-spin" />}
              {isRegistering ? 'REGISTER_ACCOUNT' : 'EXECUTE_LOGIN_API'}
            </button>
          </form>

          <p className="text-center text-[10.5px] font-mono uppercase text-white/45 mt-2">
            {isRegistering ? 'Already registered?' : 'Need to test authorization?'}{" "}
            <button
              onClick={() => {
                setIsRegistering(!isRegistering);
                setFeedback(null);
              }}
              className="text-emerald-400 hover:underline font-extrabold ml-1.5 focus:outline-none cursor-pointer"
            >
              {isRegistering ? '[SIGN_IN]' : '[CREATE_ACCOUNT]'}
            </button>
          </p>
        </div>
      )}

      {feedback && (
        <div className={`mt-4 p-3.5 rounded-xl border flex gap-2.5 items-start text-xs font-mono uppercase tracking-wide leading-relaxed ${
          feedback.type === 'success' 
            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
            : 'bg-rose-500/10 text-rose-400 border-rose-400/20'
        }`}>
          {feedback.type === 'success' ? (
            <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          )}
          <span>{feedback.msg}</span>
        </div>
      )}
    </div>
  );
}
