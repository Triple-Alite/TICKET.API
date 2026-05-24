import React, { useEffect, useState } from 'react';
import { AreaChart, BarChart2, Calendar, Clipboard, Users, Ticket, CircleDollarSign, Compass, Layers, QrCode, ArrowUpRight, Ban, CheckCircle, RefreshCw, Mail, Eye, Download, Search } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { apiRequest } from '../utils/api';
import { AnalyticsSummary } from '../types';

interface DashboardTabProps {
  token: string | null;
  onNavigateToEvents: () => void;
  user: any;
}

export default function DashboardTab({ token, onNavigateToEvents, user }: DashboardTabProps) {
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [latestBookings, setLatestBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);
  const [emailLogs, setEmailLogs] = useState<any[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<any | null>(null);
  const [emailSearch, setEmailSearch] = useState('');

  const fetchDashboardData = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    // 1. Fetch Analytics Sum
    const statsRes = await apiRequest('GET', '/api/analytics', undefined, token || undefined);
    if (statsRes.success) {
      setAnalytics(statsRes.data.data);
    }

    // 2. Fetch categories list
    const categoryRes = await apiRequest('GET', '/api/categories');
    if (categoryRes.success) {
      setCategories(categoryRes.data.data || []);
    }

    // 3. Fetch bookings logs (only works if user logged in, otherwise empty)
    if (token) {
      const bookingsRes = await apiRequest('GET', '/api/bookings', undefined, token);
      if (bookingsRes.success) {
        setLatestBookings(bookingsRes.data.data || []);
      }
    } else {
      setLatestBookings([]);
    }

    // 4. Fetch mock EmailService log stream
    const logsRes = await apiRequest('GET', '/api/email-logs');
    if (logsRes.success) {
      setEmailLogs(logsRes.data.data || []);
    }

    if (!isSilent) setLoading(false);
  };

  useEffect(() => {
    fetchDashboardData(false);
  }, [token]);

  // Periodic polling every 60 seconds when the user is authenticated (token exists)
  useEffect(() => {
    if (!token) return;

    const intervalId = setInterval(() => {
      fetchDashboardData(true);
    }, 60000);

    return () => clearInterval(intervalId);
  }, [token]);

  const handleDownloadPdf = (ticket: any) => {
    if (!ticket) return;

    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const eventTitle = ticket.event?.title || 'Unknown Event';
      const venueName = ticket.event?.venue?.name || 'Assigned Venue';
      const venueAddress = ticket.event?.venue?.address || '';

      // Set document properties
      doc.setProperties({
        title: `TicketHub_${ticket.bookingReference}`,
        subject: 'Event Admission Ticket Pass',
        author: 'TicketHub System Daemon',
        keywords: 'tickethub, ticket, events'
      });

      // Dark style bar banner at the top
      doc.setFillColor(0, 0, 0);
      doc.rect(0, 0, 210, 15, 'F'); 

      // Main header title
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(0, 0, 0);
      doc.text("TICKETHUB ADMISSION PASS", 15, 30);

      // Clean divider line
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.5);
      doc.line(15, 34, 195, 34);

      // Reference tracking tag
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(120, 120, 120);
      doc.text("SECURITY TRACKING REFERENCE CODE:", 15, 43);

      doc.setFont("Courier", "bold");
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text(ticket.bookingReference || 'N/A', 15, 49);

      // Event designation
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(120, 120, 120);
      doc.text("EVENT / EXPERIENCE TITLE:", 15, 60);

      doc.setFont("Helvetica", "bold");
      doc.setFontSize(15);
      doc.setTextColor(0, 0, 0);
      const splitTitle = doc.splitTextToSize(eventTitle, 180);
      doc.text(splitTitle, 15, 67);

      // Location designation
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(120, 120, 120);
      doc.text("VENUE LOCATION & ADDRESS:", 15, 84);

      doc.setFont("Helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.text(venueName, 15, 90);

      if (venueAddress) {
        doc.setFont("Helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(100, 100, 100);
        doc.text(venueAddress, 15, 95);
      }

      // Bordered card metrics
      doc.setDrawColor(220, 220, 220);
      doc.setFillColor(250, 250, 250);
      doc.rect(15, 105, 180, 48, 'FD');

      // Holder
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(120, 120, 120);
      doc.text("HOLDER ACCOUNT", 22, 113);

      doc.setFont("Helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(0, 0, 0);
      doc.text("@" + (ticket.user?.username || 'Attendee'), 22, 119);

      // Admissions
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(120, 120, 120);
      doc.text("ADMISSIONS GRANTED", 115, 113);

      doc.setFont("Helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(0, 0, 0);
      doc.text(String(ticket.quantity) + " Pass(es)", 115, 119);

      // Total Paid
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(120, 120, 120);
      doc.text("TOTAL PAID IN FULL", 22, 133);

      doc.setFont("Helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(0, 150, 0);
      doc.text("$" + ticket.totalPrice.toFixed(2), 22, 139);

      // Issued On
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(120, 120, 120);
      doc.text("REGISTRATION DATE", 115, 133);

      doc.setFont("Helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(0, 0, 0);
      const bookingDateStr = new Date(ticket.bookingDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
      doc.text(bookingDateStr, 115, 139);

      // Embedding binary image representation if available
      if (ticket.qrCodeDataUrl) {
        doc.addImage(ticket.qrCodeDataUrl, 'PNG', 75, 165, 60, 60);

        doc.setDrawColor(180, 180, 180);
        doc.setLineWidth(0.3);
        doc.rect(73, 163, 64, 64);

        doc.setFont("Helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(130, 130, 130);
        doc.text("VERIFICATION CHIP STREAM", 105, 232, { align: 'center' });
      }

      // Bottom terminal parameters 
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(0, 0, 0);
      doc.text("GATE VERIFICATION INSTR:", 15, 246);

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(80, 80, 80);
      doc.text("1. Save this electronic ticket PDF to your offline records or print it to preserve QR codes clarity.", 15, 251);
      doc.text("2. Hand over this barcode file to the gate attendance terminal upon entering.", 15, 256);
      doc.text("3. Ensure that your account tag @username matches security registration logs on the day of service.", 15, 261);

      // Bottom footer rule
      doc.setDrawColor(230, 230, 230);
      doc.setLineWidth(0.2);
      doc.line(15, 271, 195, 271);

      doc.setFont("Helvetica", "italic");
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text("TicketHub System Daemon Services — Secure Local Verification Environment.", 105, 277, { align: 'center' });

      // Action Save file
      doc.save(`TicketHub_Admission_${ticket.bookingReference}.pdf`);
    } catch (err) {
      console.error("Failed to generate and download PDF document", err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 gap-4 border border-white/[0.08] bg-[#111625]/40 text-white rounded-2xl backdrop-blur-sm">
        <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
        <p className="text-xs font-mono text-white/50 uppercase tracking-widest">QUERYING_STREAMS_FROM_LIVE_SERVER...</p>
      </div>
    );
  }

  // Fallback default stats if not authorized or not logged in yet
  const displayStats = analytics || {
    totalEvents: 5,
    totalUsers: 4,
    totalBookings: 2,
    totalRevenue: 2274.92,
    weeklyBookings: [],
    categoryDistribution: []
  };

  return (
    <div className="space-y-6">
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight font-sans uppercase">ANALYTICS_CONTROL_CENTER</h2>
          <p className="text-[10.5px] text-white/40 font-mono uppercase tracking-widest mt-1">Live system stream values bounded to mock-db.json dynamic memory</p>
        </div>
        <div className="flex items-center gap-2.5">
          {token && (
            <span className="text-[9.5px] font-mono font-bold tracking-widest text-emerald-400 bg-emerald-500/5 px-2.5 py-1 rounded-xl border border-emerald-500/10 flex items-center gap-1.5" title="Auto refreshing every 60 seconds in the background">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
              AUTO_SYNC_ACTIVE
            </span>
          )}
          <button
            onClick={() => fetchDashboardData(false)}
            className="flex items-center gap-2 px-4 py-2 bg-white/[0.03] hover:bg-white/[0.08] text-xs font-bold font-mono uppercase tracking-wider text-white border border-white/[0.08] rounded-xl transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
            SYNC_STATE
          </button>
        </div>
      </div>

      {/* Grid count cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#111625]/60 hover:bg-[#111625]/80 border border-white/[0.08] p-5 rounded-2xl flex items-center gap-4 transition duration-200">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] text-white/40 font-mono uppercase tracking-widest font-bold">LIVE_EVENTS</p>
            <h4 className="text-3xl font-black font-mono text-white mt-0.5">{displayStats.totalEvents}</h4>
          </div>
        </div>

        <div className="bg-[#111625]/60 hover:bg-[#111625]/80 border border-white/[0.08] p-5 rounded-2xl flex items-center gap-4 transition duration-200">
          <div className="p-3 bg-cyan-500/10 text-cyan-400 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] text-white/40 font-mono uppercase tracking-widest font-bold">ACCOUNTS</p>
            <h4 className="text-3xl font-black font-mono text-white mt-0.5">{displayStats.totalUsers}</h4>
          </div>
        </div>

        <div className="bg-[#111625]/60 hover:bg-[#111625]/80 border border-white/[0.08] p-5 rounded-2xl flex items-center gap-4 transition duration-200">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
            <Ticket className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] text-white/40 font-mono uppercase tracking-widest font-bold">ADMISSIONS_SOLD</p>
            <h4 className="text-3xl font-black font-mono text-white mt-0.5">{displayStats.totalBookings}</h4>
          </div>
        </div>

        <div className="bg-[#111625]/60 hover:bg-[#111625]/80 border border-white/[0.08] p-5 rounded-2xl flex items-center gap-4 transition duration-200">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <CircleDollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] text-white/40 font-mono uppercase tracking-widest font-bold">CASH_TURNOVER</p>
            <h4 className="text-3xl font-black font-mono text-transparent bg-clip-text bg-gradient-to-r from-emerald-450 to-teal-400 mt-0.5">
              ${Number(displayStats.totalRevenue).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </h4>
          </div>
        </div>
      </div>

      {/* Lower grid splits Categories & Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Categories panel */}
        <div className="bg-[#111625]/60 border border-white/[0.08] p-6 rounded-2xl col-span-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-5">
              <span className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
                <Layers className="w-4 h-4" />
              </span>
              <h3 className="font-extrabold text-white text-xs uppercase tracking-wider font-sans">EVENT_TAXONOMY</h3>
            </div>

            <div className="space-y-3">
              {categories.map((cat: any) => {
                const count = displayStats.categoryDistribution?.find(d => d.name === cat.name)?.value || 0;
                return (
                  <div key={cat.id} className="p-3 rounded-xl border border-white/[0.04] bg-white/[0.02] hover:bg-white/[0.05] transition">
                    <div className="flex justify-between items-start gap-1">
                      <h4 className="font-bold text-xs text-white">{cat.name}</h4>
                      <span className="px-2 py-0.5 text-[8.5px] font-mono font-black bg-emerald-400 text-black uppercase tracking-wider rounded-md">
                        {count} Event{count !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-white/50 mt-1 line-clamp-2 leading-tight">{cat.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/[0.08]">
            <button
              onClick={onNavigateToEvents}
              className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-black font-mono font-black text-xs uppercase tracking-widest flex items-center justify-center gap-1.5 transition cursor-pointer rounded-xl"
            >
              <Compass className="w-4 h-4" />
              BROWSE_CATALOG
            </button>
          </div>
        </div>

        {/* Live Bookings Table / Logs (Requires login) */}
        <div className="bg-[#111625]/60 border border-white/[0.08] p-6 rounded-2xl lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
                <Ticket className="w-4 h-4" />
              </span>
              <h3 className="font-extrabold text-white text-xs uppercase tracking-wider font-sans">
                {token ? `YOUR_BOOKED_TICKETS (${latestBookings.length})` : 'MOCK_ENGINE_BOOKING_LOGS'}
              </h3>
            </div>
            {!token && (
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
                AUTH_REQUIRED
              </span>
            )}
          </div>

          {!token ? (
            <div className="border border-dashed border-white/[0.08] rounded-xl p-12 text-center flex flex-col items-center justify-center bg-black/10">
              <Ticket className="w-10 h-10 text-white/20 mb-3" />
              <h4 className="font-bold text-xs text-white uppercase tracking-wider">Session not detected</h4>
              <p className="text-[10.5px] text-white/55 mt-1.5 max-w-sm leading-relaxed">
                Connect using the simulated key profiles inside the security gateway to populate secure admissions receipts.
              </p>
            </div>
          ) : latestBookings.length === 0 ? (
            <div className="border border-dashed border-white/[0.08] rounded-xl p-12 text-center flex flex-col items-center justify-center bg-black/10">
              <Ticket className="w-10 h-10 text-white/20 mb-3" />
              <h4 className="font-bold text-xs text-white uppercase tracking-wider">No tickets issued yet</h4>
              <p className="text-[10.5px] text-white/45 mt-1.5">
                Go book your custom admissions seats in the catalog workspace first.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-6">
              <div className="inline-block min-w-full align-middle px-6">
                <table className="min-w-full uppercase divide-y divide-[#2a303e]">
                  <thead>
                    <tr className="text-[9.5px] font-mono text-white/40 text-left uppercase tracking-widest">
                      <th className="pb-3 font-medium">REFS</th>
                      <th className="pb-3 font-medium">EVENT DETAILS</th>
                      <th className="pb-3 font-medium">QTY</th>
                      <th className="pb-3 font-medium">SUBTOTAL</th>
                      <th className="pb-3 font-medium text-center">STATUS</th>
                      <th className="pb-3 font-medium text-right">ACTION</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04] text-xs">
                    {latestBookings.map((b: any) => (
                      <tr key={b.id} className="hover:bg-white/[0.02] transition duration-150">
                        <td className="py-3.5 font-mono text-[10.5px] text-emerald-400 font-black">
                          {b.bookingReference}
                        </td>
                        <td className="py-3.5 text-white">
                          <p className="font-bold line-clamp-1">{b.event?.title || 'UNKNOWN_EVENT'}</p>
                          <p className="text-[10px] text-white/45 font-mono tracking-wider mt-0.5">{b.event?.venue?.name}</p>
                        </td>
                        <td className="py-3.5 font-bold text-white/80 font-mono">{b.quantity}</td>
                        <td className="py-3.5 font-bold text-white font-mono">${b.totalPrice.toFixed(2)}</td>
                        <td className="py-3.5 text-center">
                          <span className={`inline-flex px-2 py-0.5 text-[9px] font-mono font-black uppercase rounded-md ${
                            b.status === 'Confirmed' 
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' 
                              : 'bg-rose-950/40 text-rose-500 border border-rose-500/20'
                          }`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            onClick={() => setSelectedTicket(b)}
                            className="inline-flex items-center gap-1.5 h-7 px-3 bg-white/[0.05] hover:bg-emerald-400 hover:text-black hover:border-emerald-400 text-white font-mono font-black text-[9px] uppercase transition cursor-pointer rounded-lg border border-white/[0.08]"
                          >
                            <QrCode className="w-3 h-3" />
                            REVEAL_CODE
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Notifications (Last 5 log streams from the mock EmailService) */}
      <div className="bg-[#111625]/60 border border-white/[0.08] p-6 rounded-2xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <Mail className="w-4 h-4" />
            </span>
            <h3 className="font-extrabold text-white text-xs uppercase tracking-wider font-sans">
              RECENT_SMTP_SMTP_RECEIPTS
            </h3>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#00FFFF]">
            LOCAL_MAIL_MONITOR (LAST 5)
          </span>
        </div>

        {/* Search input field */}
        {emailLogs.length > 0 && (
          <div className="mb-4">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-white/40">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="SEARCH_LOGS (REF_CODE OR EVENT_TITLE)..."
                value={emailSearch}
                onChange={(e) => setEmailSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-black/40 border border-white/[0.08] text-xs font-mono text-white placeholder-white/30 rounded-xl focus:outline-none focus:border-emerald-400 tracking-wider uppercase"
              />
            </div>
          </div>
        )}

        {/* List of emails */}
        {emailLogs.length === 0 ? (
          <div className="border border-dashed border-white/[0.08] rounded-xl p-8 text-center flex flex-col items-center justify-center bg-black/10">
            <Mail className="w-8 h-8 text-white/20 mb-2" />
            <h4 className="font-bold text-xs text-white uppercase tracking-wider">No emails sent yet</h4>
            <p className="text-[10.5px] text-white/45 mt-1">
              Emails will populate dynamically whenever a new booking is confirmed.
            </p>
          </div>
        ) : emailLogs.filter((log: any) => {
          const query = emailSearch.toLowerCase();
          return (
            log.bookingRef?.toLowerCase().includes(query) ||
            log.eventTitle?.toLowerCase().includes(query)
          );
        }).length === 0 ? (
          <div className="border border-dashed border-white/[0.08] rounded-xl p-8 text-center flex flex-col items-center justify-center bg-black/10">
            <Search className="w-8 h-8 text-white/20 mb-2" />
            <h4 className="font-bold text-xs text-white uppercase tracking-wider">No matching logs found</h4>
            <p className="text-[10.5px] text-white/45 mt-1 mb-3">
              No emails found matching "{emailSearch}".
            </p>
            <button
              onClick={() => setEmailSearch('')}
              className="px-3 py-1 bg-white/[0.04] hover:bg-white/[0.08] text-white font-mono text-[10px] uppercase rounded-lg border border-white/[0.08] cursor-pointer"
            >
              CLEAR_FILTER
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {emailLogs
              .filter((log: any) => {
                const query = emailSearch.toLowerCase();
                return (
                  log.bookingRef?.toLowerCase().includes(query) ||
                  log.eventTitle?.toLowerCase().includes(query)
                );
              })
              .slice(0, 5)
              .map((log: any) => (
                <div
                  key={log.id}
                  className="p-3.5 rounded-xl border border-white/[0.04] bg-white/[0.01] hover:bg-white/[0.03] transition flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10.5px] font-mono font-black text-emerald-450">
                        {log.bookingRef}
                      </span>
                      <span className="text-[10px] font-mono text-white/40 uppercase">
                        • {new Date(log.sentAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                    <h4 className="font-bold text-xs text-white leading-tight">
                      {log.eventTitle}
                    </h4>
                    <p className="text-[10.5px] text-white/60 font-mono">
                      Recipient: <strong className="text-white font-normal">{log.recipient}</strong> (@{log.userName})
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right hidden sm:block font-mono">
                      <p className="text-[10.5px] text-white/70">
                        {log.quantity} Seats
                      </p>
                      <p className="text-[10.5px] font-black text-emerald-400">
                        ${log.totalPrice.toFixed(2)}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedEmail(log)}
                      className="inline-flex items-center gap-1.5 h-8 px-3.5 bg-white/[0.04] hover:bg-emerald-500 hover:text-black border border-white/[0.08] text-white font-mono font-black text-[10px] uppercase transition cursor-pointer rounded-xl"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      DECODE_EMAIL
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Programmatic Ticket Model Panel */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 py-12 px-4 flex items-center justify-center backdrop-blur-md select-none">
          <div className="relative bg-[#111625] max-w-sm w-full rounded-2xl overflow-hidden border border-white/[0.12] shadow-2xl">
            {/* Upper ticket headers */}
            <div className="bg-gradient-to-r from-emerald-500 to-teal-500 text-black p-6 relative">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-black tracking-widest text-[11px] font-mono uppercase">ADMISSION_PASS</h4>
                  <p className="text-[10px] text-black/60 mt-1 font-mono tracking-wider">
                    REFS: {selectedTicket.bookingReference}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="w-7 h-7 bg-black text-white hover:bg-black/80 flex items-center justify-center font-extrabold text-xs outline-none border-none cursor-pointer rounded-full"
                >
                  ✕
                </button>
              </div>

              <div className="mt-6">
                <h3 className="text-lg font-extrabold text-black uppercase leading-tight line-clamp-2">
                  {selectedTicket.event?.title || 'Unknown Event'}
                </h3>
                <p className="text-xs text-black/70 font-mono tracking-wider mt-1 uppercase">
                  LOC: {selectedTicket.event?.venue?.name || 'Assigned Venue'}
                </p>
              </div>
            </div>

            {/* Dotted separator */}
            <div className="relative h-4 bg-[#111625] flex items-center justify-between -mx-2">
              <div className="w-4 h-4 bg-[#080B11] border-r border-transparent -ml-2 rounded-full"></div>
              <div className="border-t-2 border-dashed border-[#1e293b] h-0 flex-1 mx-2"></div>
              <div className="w-4 h-4 bg-[#080B11] border-l border-transparent -mr-2 rounded-full"></div>
            </div>

            {/* Programmatic SVG QR container output */}
            <div className="p-6 bg-[#111625]/40 flex flex-col items-center">
              {selectedTicket.qrCodeDataUrl ? (
                <div className="p-2.5 border border-white/[0.08] rounded-xl bg-white mb-4">
                  <img
                    src={selectedTicket.qrCodeDataUrl}
                    alt="Ticket QR Code Vector representation"
                    className="w-40 h-40 select-none pointer-events-none"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ) : (
                <div className="w-40 h-40 bg-white/[0.02] text-white/50 rounded-xl flex items-center justify-center mb-4 border border-dashed border-white/[0.12]">
                  <QrCode className="w-12 h-12 stroke-[1.5]" />
                </div>
              )}

              <div className="grid grid-cols-2 gap-x-6 gap-y-4 w-full border-t border-white/[0.08] pt-4 text-xs">
                <div>
                  <p className="text-[9px] text-white/40 uppercase tracking-widest font-mono">HOLDER</p>
                  <p className="font-bold text-white truncate font-sans">@{selectedTicket.user?.username || 'Attendee'}</p>
                </div>
                <div>
                  <p className="text-[9px] text-white/40 uppercase tracking-widest font-mono">ADMISSIONS</p>
                  <p className="font-bold text-white font-sans">{selectedTicket.quantity} Ticket{selectedTicket.quantity > 1 ? 's' : ''}</p>
                </div>
                <div>
                  <p className="text-[9px] text-white/40 uppercase tracking-widest font-mono">SUBTOTAL PAID</p>
                  <p className="font-extrabold text-emerald-450 font-mono">${selectedTicket.totalPrice.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-[9px] text-white/40 uppercase tracking-widest font-mono">ISSUED</p>
                  <p className="font-bold text-white font-mono">
                    {new Date(selectedTicket.bookingDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase()}
                  </p>
                </div>
              </div>
            </div>

            {/* Download PDF Action Control */}
            <div className="p-4 bg-[#111625]/80 border-t border-white/[0.08] flex items-center justify-center">
              <button
                onClick={() => handleDownloadPdf(selectedTicket)}
                className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-95 text-black font-mono font-black text-xs uppercase tracking-widest flex items-center justify-center gap-1.5 transition cursor-pointer rounded-xl"
              >
                <Download className="w-4 h-4" />
                DOWNLOAD_PDF
              </button>
            </div>
            
            {/* Footer notice */}
            <div className="bg-white/[0.02] text-[9.5px] font-mono p-3 border-t border-white/[0.06] text-center text-white/45 select-none uppercase tracking-wider">
              VALIATION RELAY • PRESENT AT STAND RECEPTIONISTS
            </div>
          </div>
        </div>
      )}

      {/* Programmatic Email Log Model Panel */}
      {selectedEmail && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 py-12 px-4 flex items-center justify-center backdrop-blur-md select-text">
          <div className="relative bg-[#111625] max-w-2xl w-full rounded-2xl overflow-hidden border border-white/[0.12] shadow-2xl">
            {/* Upper headers */}
            <div className="bg-gradient-to-r from-emerald-500 to-teal-500 text-black p-4 relative flex justify-between items-center">
              <div>
                <h4 className="font-black tracking-widest text-[11px] font-mono uppercase">SMTP_MOCK_GATEWAY_RECEIPT</h4>
                <p className="text-[9.5px] text-black/60 mt-0.5 font-mono">
                  LOG_ID: {selectedEmail.id} • SENT_AT: {new Date(selectedEmail.sentAt).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setSelectedEmail(null)}
                className="w-7 h-7 bg-black text-white hover:bg-black/90 flex items-center justify-center font-extrabold text-xs outline-none border-none cursor-pointer rounded-full"
              >
                ✕
              </button>
            </div>

            {/* Email Terminal Content */}
            <div className="p-6 bg-slate-950 border-x border-white/10 font-mono text-xs select-text overflow-x-auto selection:bg-emerald-400 selection:text-black">
              <pre className="text-emerald-400 whitespace-pre font-mono leading-relaxed">{selectedEmail.rawOutput}</pre>
            </div>
            
            {/* Footer notice */}
            <div className="bg-white/[0.02] text-[9.5px] font-mono p-3 border-t border-white/[0.06] text-center text-white/45 select-none uppercase tracking-wider">
              SMTP MOCK INTERFACE OPERATIONAL • PACKET TRACING SECURED
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
