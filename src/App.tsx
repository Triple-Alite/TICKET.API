import React, { useState, useEffect } from 'react';
import { Activity, LayoutDashboard, CalendarDays, Terminal, Download, ShieldCheck, Ticket, Database, HelpCircle, Check, Play, Zap } from 'lucide-react';
import AuthCard from './components/AuthCard';
import DashboardTab from './components/DashboardTab';
import EventCatalogTab from './components/EventCatalogTab';
import ApiExplorerTab from './components/ApiExplorerTab';
import PostmanTab from './components/PostmanTab';
import { apiRequest } from './utils/api';

type TabType = 'dashboard' | 'events' | 'explorer' | 'postman';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [currentToken, setCurrentToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  
  // Notification triggers
  const [tick, setTick] = useState(0);

  // Load existing credentials on startup
  useEffect(() => {
    const savedToken = localStorage.getItem('tickethub_token');
    const savedUser = localStorage.getItem('tickethub_user');
    if (savedToken && savedUser) {
      setCurrentToken(savedToken);
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  const handleAuthChange = (token: string | null, user: any | null) => {
    setCurrentToken(token);
    setCurrentUser(user);
    // Reload active dashboard stats on change
    setTick(prev => prev + 1);
  };

  const handleBookingSuccess = () => {
    // Increment tick to force Dashboard data fetch
    setTick(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#080B11] via-[#0E1321] to-[#06090E] text-[#FFFFFF] font-sans flex flex-col selection:bg-emerald-400 selection:text-black">
      
      {/* --- Executive Glass Header TopBar --- */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[#080a10]/80 border-b border-white/[0.08] py-4 px-6 sm:px-10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight m-0 font-display text-white mt-1 bg-gradient-to-r from-white via-slate-200 to-emerald-400 bg-clip-text text-transparent">
            TICKETHUB<span className="text-emerald-400 font-mono font-normal">.API</span>
          </h1>
          <span className="inline-flex items-center text-[9.5px] font-mono tracking-widest bg-gradient-to-r from-emerald-500 to-teal-500 text-black px-2.5 py-0.5 font-extrabold uppercase rounded-full shadow-lg shadow-emerald-500/10">
            ACTIVE_STREAM
          </span>
        </div>

        {/* Server metrics */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] text-white/40 font-mono tracking-wider uppercase">
          <div className="flex items-center gap-1.5 bg-white/[0.04] px-2.5 py-1 rounded-md border border-white/[0.06]">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
            <span>PORT 3000</span>
          </div>

          <div className="flex items-center gap-1.5 bg-white/[0.04] px-2.5 py-1 rounded-md border border-white/[0.06]">
            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full"></span>
            <span>DB: JSON_FS_MOCK</span>
          </div>

          <div className="flex items-center gap-1.5 bg-white/[0.04] px-2.5 py-1 rounded-md border border-white/[0.06]">
            <span>RATE_LIMIT: 120_REQ_MIN</span>
          </div>
        </div>
      </header>

      {/* --- Main Workspace layout split --- */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Navigation & Tab selectors + Tab Display */}
        <div className="col-span-1 lg:col-span-8 space-y-6">
          
          {/* Tabs header block with modern pill shapes */}
          <div className="bg-slate-900/55 border border-white/[0.08] p-1.5 rounded-2xl backdrop-blur-sm">
            <nav className="flex flex-wrap items-center gap-1 text-[11px] font-mono">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center gap-2 px-4 py-2.5 font-bold uppercase tracking-wider transition duration-200 rounded-xl focus:outline-none cursor-pointer ${
                  activeTab === 'dashboard' 
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-black shadow-lg shadow-emerald-500/15 font-bold' 
                    : 'text-slate-300 border-transparent hover:bg-white/[0.04]'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                DASHBOARD
              </button>

              <button
                onClick={() => setActiveTab('events')}
                className={`flex items-center gap-2 px-4 py-2.5 font-bold uppercase tracking-wider transition duration-200 rounded-xl focus:outline-none cursor-pointer ${
                  activeTab === 'events' 
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-black shadow-lg shadow-emerald-500/15 font-bold' 
                    : 'text-slate-300 border-transparent hover:bg-white/[0.04]'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                CATALOG
              </button>

              <button
                onClick={() => setActiveTab('explorer')}
                className={`flex items-center gap-2 px-4 py-2.5 font-bold uppercase tracking-wider transition duration-200 rounded-xl focus:outline-none cursor-pointer ${
                  activeTab === 'explorer' 
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-black shadow-lg shadow-emerald-500/15 font-bold' 
                    : 'text-slate-300 border-transparent hover:bg-white/[0.04]'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                API_SANDBOX
              </button>

              <button
                onClick={() => setActiveTab('postman')}
                className={`flex items-center gap-2 px-4 py-2.5 font-bold uppercase tracking-wider transition duration-200 rounded-xl focus:outline-none cursor-pointer ${
                  activeTab === 'postman' 
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-black shadow-lg shadow-emerald-500/15 font-bold' 
                    : 'text-slate-300 border-transparent hover:bg-white/[0.04]'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                EXPORT_SPEC
              </button>
            </nav>
          </div>

          {/* Active panel rendering */}
          <div className="min-h-120">
            {activeTab === 'dashboard' && (
              <div key={tick}>
                <DashboardTab
                  token={currentToken}
                  onNavigateToEvents={() => setActiveTab('events')}
                  user={currentUser}
                />
              </div>
            )}
            {activeTab === 'events' && (
              <EventCatalogTab
                token={currentToken}
                user={currentUser}
                onBookingSuccess={handleBookingSuccess}
              />
            )}
            {activeTab === 'explorer' && (
              <ApiExplorerTab
                token={currentToken}
                user={currentUser}
              />
            )}
            {activeTab === 'postman' && (
              <PostmanTab />
            )}
          </div>
        </div>

        {/* Credentials and Security Right Column */}
        <div className="col-span-1 lg:col-span-4 space-y-6">
          
          {/* Mounted Auth card */}
          <AuthCard
            onAuthChange={handleAuthChange}
            currentUser={currentUser}
            currentToken={currentToken}
          />

          {/* Guidelines info card with refined borders and rounded edges */}
          <div className="bg-[#111625]/60 hover:bg-[#111625]/85 border border-white/[0.08] p-6 rounded-2xl transition duration-300 backdrop-blur-sm shadow-xl">
            <div className="flex items-center gap-2 mb-4">
              <span className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-emerald-400 font-sans">
                RBAC POLICY CONSTRAINTS
              </h4>
            </div>

            <p className="text-xs text-slate-300/80 leading-relaxed font-sans mb-4">
              TicketHub enforces granular cryptographic role policies. Select alternative credentials inside the sandbox panel to toggle access paradigms:
            </p>

            <ul className="space-y-3.5 text-[11px] text-slate-400 font-mono tracking-wide uppercase">
              <li className="flex gap-2.5 items-start">
                <span className="text-emerald-400 font-bold shrink-0 mt-0.5">▪</span>
                <span>
                  <strong className="text-white">Admin Access:</strong> Root execution, comprehensive logs indexation & purge controllers.
                </span>
              </li>
              <li className="flex gap-2.5 items-start">
                <span className="text-cyan-400 font-bold shrink-0 mt-0.5">▪</span>
                <span>
                  <strong className="text-white">Orgs Access:</strong> Publish new events, assign quotas & price matrices.
                </span>
              </li>
              <li className="flex gap-2.5 items-start">
                <span className="text-slate-400 font-bold shrink-0 mt-0.5">▪</span>
                <span>
                  <strong className="text-white">User Access:</strong> Booking pipelines, email receipts, PDF admission downloads.
                </span>
              </li>
            </ul>
          </div>
          
        </div>

      </main>

      <footer className="bg-[#080B11]/90 border-t border-white/[0.08] py-6 text-center text-[10px] text-slate-500 select-none font-mono uppercase tracking-widest">
        <p>TICKETHUB SECURE APPLICATION INTERFACE • GENERATION v2.2.0 • BUILT WITH DEEP CRAFTSMANSHIP</p>
      </footer>
    </div>
  );
}
