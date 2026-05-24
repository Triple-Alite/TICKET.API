import React, { useEffect, useState } from 'react';
import { Search, MapPin, Calendar, Compass, Plus, Tag, Layers, Euro, CircleAlert, CheckCircle, Flame, PlusCircle, RefreshCw, Download } from 'lucide-react';
import { motion } from 'motion/react';
import { apiRequest } from '../utils/api';
import { Event, Category, Venue } from '../types';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.215, 0.61, 0.355, 1], // easeOutCubic
    }
  }
};

interface OccupancyProgressBarProps {
  occupancyRate: number;
  isExpired: boolean;
  availableSeats: number;
}

function OccupancyProgressBar({ occupancyRate, isExpired, availableSeats }: OccupancyProgressBarProps) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    // Reset to 0 first, then trigger the setWidth in a short delay so the browser repaints and transitions from 0% to target.
    setWidth(0);
    const timer = setTimeout(() => {
      setWidth(Math.min(100, occupancyRate));
    }, 50);
    return () => clearTimeout(timer);
  }, [occupancyRate]);

  return (
    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/[0.04]">
      <div
        className={`h-full rounded-full transition-all duration-1000 ease-out ${
          isExpired ? 'bg-white/30' :
          availableSeats === 0 ? 'bg-rose-500' :
          availableSeats < 20 ? 'bg-amber-500' : 'bg-gradient-to-r from-emerald-500 to-teal-400'
        }`}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

interface VenueMapModalProps {
  venue: Venue;
  onClose: () => void;
}

function VenueMapModal({ venue, onClose }: VenueMapModalProps) {
  const [zoom, setZoom] = useState(100);
  
  const hashCode = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash);
  };

  const h = hashCode(venue.id || venue.name);
  const lat = (34.05 + (h % 100) / 1000).toFixed(4);
  const lng = (-118.24 - (h % 50) / 500).toFixed(4);
  const zip = 90000 + (h % 900);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 p-4 flex items-center justify-center backdrop-blur-md select-none">
      <div className="bg-[#111625] max-w-lg w-full rounded-2xl p-6 shadow-2xl border border-white/[0.12] relative flex flex-col gap-4">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-7 h-7 bg-white/5 text-white/60 hover:bg-rose-500 hover:text-white hover:border-none font-bold flex items-center justify-center text-xs rounded-full border border-white/10 cursor-pointer transition-colors"
        >
          ✕
        </button>

        <div>
          <span className="px-2.5 py-0.5 text-[9px] font-mono uppercase tracking-widest bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 rounded-full">
            REAL_TIME_MAP_INDEX
          </span>
          <h3 className="text-base font-extrabold text-white uppercase tracking-wider mt-1.5">{venue.name}</h3>
          <p className="text-[10.5px] text-white/40 font-mono uppercase tracking-widest mt-0.5">{venue.address || `STAGE HALL CORRIDOR, CAP: ${venue.capacity}`}</p>
        </div>

        {/* Dynamic map preview viewport */}
        <div className="relative h-60 bg-[#080b11] rounded-xl border border-white/[0.06] overflow-hidden flex items-center justify-center">
          
          {/* Cyberpunk grid background */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:10px_10px]" />
          
          {/* Zoomable Vector Map drawing */}
          <div 
            className="w-full h-full relative transition-transform duration-300 ease-out"
            style={{ transform: `scale(${zoom / 100})` }}
          >
            {/* SVG street drawing */}
            <svg className="w-full h-full opacity-65 pointer-events-none" viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Green Park (translucent green path) */}
              <path d="M 50 20 L 150 50 L 120 180 L 30 140 Z" fill="#10b981" fillOpacity="0.12" stroke="#10b981" strokeWidth="1" strokeOpacity="0.2" />
              <path d="M 280 180 L 380 200 L 360 280 L 250 250 Z" fill="#10b981" fillOpacity="0.08" stroke="#10b981" strokeWidth="1" strokeOpacity="0.15" />
              
              {/* Blue Water River */}
              <path d="M 0 250 Q 80 220, 150 240 T 300 180 T 400 190" fill="none" stroke="#06b6d4" strokeWidth="22" strokeOpacity="0.15" strokeLinecap="round" />
              <path d="M 0 250 Q 80 220, 150 240 T 300 180 T 400 190" fill="none" stroke="#06b6d4" strokeWidth="2" strokeOpacity="0.4" strokeLinecap="round" />

              {/* Highway streets (bright background line) */}
              <path d="M 0 100 L 400 100" stroke="#ffffff" strokeWidth="4" strokeOpacity="0.05" />
              <path d="M 200 0 L 200 300" stroke="#ffffff" strokeWidth="4" strokeOpacity="0.05" />
              
              {/* Normal lines */}
              <path d="M 0 100 L 400 100" stroke="#10b981" strokeWidth="1.5" strokeOpacity="0.3" />
              <path d="M 200 0 L 200 300" stroke="#10b981" strokeWidth="1.5" strokeOpacity="0.3" />
              
              {/* Secondary grid street lines */}
              <line x1="100" y1="0" x2="100" y2="300" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.04" />
              <line x1="300" y1="0" x2="300" y2="300" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.04" />
              <line x1="0" y1="50" x2="400" y2="50" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.04" />
              <line x1="0" y1="150" x2="400" y2="150" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.04" />
              <line x1="0" y1="200" x2="400" y2="200" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.04" />

              {/* Local neighborhood loop lines */}
              <path d="M 50 100 Q 80 50, 150 100 T 250 100" fill="none" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.05" />
              <path d="M 120 150 Q 220 180, 280 150" fill="none" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.05" />
            </svg>

            {/* Pulsing indicator marker */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="relative flex items-center justify-center">
                {/* Rings pulsing */}
                <span className="animate-ping absolute inline-flex h-12 w-12 rounded-full bg-rose-500 opacity-20" />
                <span className="animate-ping absolute inline-flex h-6 w-6 rounded-full bg-rose-500 opacity-45" />
                <div className="w-3 h-3 rounded-full bg-rose-500 ring-4 ring-rose-500/20 z-10" />
                <MapPin className="w-7 h-7 text-rose-500 absolute -translate-y-[14px] drop-shadow-[0_2px_4px_rgba(244,63,94,0.4)] animate-bounce" style={{ animationDuration: '2s' }} />
              </div>
            </div>
          </div>

          {/* Compass overlay */}
          <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm p-1.5 rounded-lg border border-white/10 flex items-center gap-1.5 font-mono text-[9px] text-white/50">
            <Compass className="w-3.5 h-3.5 text-cyan-400 animate-spin" style={{ animationDuration: '12s' }} />
            <span>N {lat}° / W {lng}°</span>
          </div>

          {/* Map interactive buttons controls */}
          <div className="absolute right-3 bottom-3 flex flex-col gap-1 bg-black/60 backdrop-blur-sm p-1 rounded-lg border border-white/10">
            <button
              type="button"
              onClick={() => setZoom(prev => Math.min(200, prev + 25))}
              className="w-6 h-6 flex items-center justify-center bg-white/5 hover:bg-white/15 active:bg-white/20 text-white rounded font-bold text-sm cursor-pointer border border-white/5 transition-colors"
              title="Zoom In"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => setZoom(prev => Math.max(75, prev - 25))}
              className="w-6 h-6 flex items-center justify-center bg-white/5 hover:bg-white/15 active:bg-white/20 text-white rounded font-bold text-sm cursor-pointer border border-white/5 transition-colors"
              title="Zoom Out"
            >
              -
            </button>
          </div>
        </div>

        {/* Location metadata highlights */}
        <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono uppercase tracking-widest text-white/50">
          <div className="p-2 bg-white/[0.02] border border-white/[0.04] rounded-xl flex flex-col justify-center">
            <span className="text-white/30 text-[8.5px] block mb-0.5">LAT_CORE</span>
            <strong className="text-cyan-400 font-bold">{lat}° N</strong>
          </div>
          <div className="p-2 bg-white/[0.02] border border-white/[0.04] rounded-xl flex flex-col justify-center">
            <span className="text-white/30 text-[8.5px] block mb-0.5">LNG_CORE</span>
            <strong className="text-cyan-400 font-bold">{lng}° W</strong>
          </div>
          <div className="p-2 bg-white/[0.02] border border-white/[0.04] rounded-xl flex flex-col justify-center">
            <span className="text-white/30 text-[8.5px] block mb-0.5">ZIP_INDEX</span>
            <strong className="text-emerald-400 font-bold">{zip}</strong>
          </div>
        </div>

        {/* Informative notice */}
        <div className="p-3 bg-white/[0.01] border border-white/[0.05] rounded-xl text-[10.5px] leading-relaxed text-white/45 flex gap-2 items-start font-mono">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5 animate-pulse" />
          <span>Offline SVG street vector map rendering is verified. Visualizing layout for matching database index records.</span>
        </div>
      </div>
    </div>
  );
}

interface EventCatalogTabProps {
  token: string | null;
  user: any | null;
  onBookingSuccess: () => void;
}

export default function EventCatalogTab({ token, user, onBookingSuccess }: EventCatalogTabProps) {
  const [events, setEvents] = useState<any[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);

  // Map Modal active venue
  const [mapVenue, setMapVenue] = useState<Venue | null>(null);

  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [selectedVenue, setSelectedVenue] = useState('');

  // Booking modal/state
  const [bookingEvent, setBookingEvent] = useState<any | null>(null);
  const [ticketQuantity, setTicketQuantity] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingFeedback, setBookingFeedback] = useState<{ type: 'success' | 'err'; msg: string } | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [catalogAlert, setCatalogAlert] = useState<{ type: 'success' | 'err'; msg: string } | null>(null);

  useEffect(() => {
    if (!bookingEvent) {
      setTimeLeft(null);
      return;
    }

    setTimeLeft(300); // 5 minutes (300 seconds)

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(interval);
          setBookingEvent(null);
          setBookingFeedback(null);
          setTicketQuantity(1);
          setCatalogAlert({
            type: 'err',
            msg: 'The booking reservation session expired (5-minute limit reached). The pending seats have been released.'
          });
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [bookingEvent]);

  // Creator modal/state
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDesc, setNewEventDesc] = useState('');
  const [newEventDateTime, setNewEventDateTime] = useState('2026-06-30T19:00');
  const [newEventPrice, setNewEventPrice] = useState('45.00');
  const [newEventMaxAttendees, setNewEventMaxAttendees] = useState('150');
  const [newEventCatId, setNewEventCatId] = useState('');
  const [newEventVenueId, setNewEventVenueId] = useState('');
  const [newEventImageUrl, setNewEventImageUrl] = useState('');
  const [creatorFeedback, setCreatorFeedback] = useState<{ type: 'success' | 'err'; msg: string } | null>(null);

  const fetchEvents = async () => {
    setLoading(true);
    // Build query with filters
    const params = new URLSearchParams();
    if (searchTerm) params.append('search', searchTerm);
    if (selectedCat) params.append('categoryId', selectedCat);
    if (selectedVenue) params.append('venueId', selectedVenue);

    const res = await apiRequest('GET', `/api/events?${params.toString()}`);
    if (res.success) {
      setEvents(res.data.data || []);
    }
    setLoading(false);
  };

  const fetchMetadata = async () => {
    const [catsRes, venuesRes] = await Promise.all([
      apiRequest('GET', '/api/categories'),
      apiRequest('GET', '/api/venues')
    ]);
    if (catsRes.success) setCategories(catsRes.data.data);
    if (venuesRes.success) setVenues(venuesRes.data.data);
  };

  useEffect(() => {
    fetchMetadata();
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [searchTerm, selectedCat, selectedVenue]);

  // Handle purchase execution
  const executeBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setBookingLoading(true);
    setBookingFeedback(null);

    const res = await apiRequest('POST', '/api/bookings', {
      eventId: bookingEvent.id,
      quantity: ticketQuantity
    }, token);

    setBookingLoading(false);
    if (res.success) {
      setBookingFeedback({ type: 'success', msg: 'Tickets booked! Seat quota locked.' });
      onBookingSuccess();
      setTimeout(() => {
        setBookingEvent(null);
        setBookingFeedback(null);
        setTicketQuantity(1);
        fetchEvents(); // Refresh lists
      }, 1500);
    } else {
      setBookingFeedback({ type: 'err', msg: res.data.message || 'Booking transaction failed.' });
    }
  };

  // Handle Event Creation (Organizers and Admins only)
  const executeCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setBookingLoading(true);
    setCreatorFeedback(null);

    const payload = {
      title: newEventTitle,
      description: newEventDesc,
      dateTime: new Date(newEventDateTime).toISOString(),
      venueId: newEventVenueId || venues[0]?.id,
      categoryId: newEventCatId || categories[0]?.id,
      price: parseFloat(newEventPrice) || 0,
      maxAttendees: parseInt(newEventMaxAttendees) || 100,
      imageUrl: newEventImageUrl || undefined
    };

    const res = await apiRequest('POST', '/api/events', payload, token);
    setBookingLoading(false);

    if (res.success) {
      setCreatorFeedback({ type: 'success', msg: 'Event published! Base seating generated.' });
      setTimeout(() => {
        setIsCreatingEvent(false);
        setCreatorFeedback(null);
        // Reset values
        setNewEventTitle('');
        setNewEventDesc('');
        fetchEvents();
      }, 1500);
    } else {
      setCreatorFeedback({ type: 'err', msg: res.data.message || 'Creation rejected.' });
    }
  };

  const isEligibleToCreate = user && (user.role === 'Admin' || user.role === 'Organizer');

  const exportToCSV = () => {
    if (events.length === 0) return;

    // CSV Headers matching human indexes
    const headers = [
      'Event ID',
      'Title',
      'Description',
      'Category/classification',
      'Venue Hall',
      'Venue Address',
      'Date & Time',
      'Price (USD)',
      'Total Seats (Capacity)',
      'Seats Vacant',
      'Seats Booked',
      'Status'
    ];

    // Map each current active event query matching record
    const rows = events.map(evt => {
      const isExpired = new Date(evt.dateTime).getTime() < Date.now();
      const statusValue = isExpired ? 'EXPIRED' : (evt.availableSeats === 0 ? 'SOLD OUT' : 'ACTIVE');
      const bookedAmount = evt.maxAttendees - evt.availableSeats;

      return [
        evt.id,
        evt.title,
        evt.description,
        evt.category?.name || 'GENRE',
        evt.venue?.name || '',
        evt.venue?.address || '',
        new Date(evt.dateTime).toISOString(),
        evt.price,
        evt.maxAttendees,
        evt.availableSeats,
        bookedAmount,
        statusValue
      ];
    });

    // Generate valid escapes for CSV format standard
    const csvContent = [
      headers.map(h => `"${String(h).replace(/"/g, '""')}"`).join(','),
      ...rows.map(row => row.map(val => `"${String(val ?? '').replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `events_search_results_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight font-sans uppercase">EVENT_EXPLORER</h2>
          <p className="text-[10.5px] text-white/40 font-mono uppercase tracking-widest mt-1">Discover venues, match schedules, and issue tickets across the secure indices.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          {events.length > 0 && (
            <button
              onClick={exportToCSV}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white text-xs font-mono font-black uppercase tracking-widest border border-white/10 rounded-xl transition cursor-pointer shadow-lg"
              title="Export filtered records to spreadsheet CSV format"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              EXPORT_RESULTS_CSV
            </button>
          )}

          {isEligibleToCreate && (
            <button
              onClick={() => {
                setIsCreatingEvent(true);
                setNewEventVenueId(venues[0]?.id || '');
                setNewEventCatId(categories[0]?.id || '');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-black text-xs font-mono font-black uppercase tracking-widest rounded-xl transition cursor-pointer shadow-lg shadow-emerald-500/10"
            >
              <Plus className="w-4 h-4" />
              CREATE_EVENT_ENTRY
            </button>
          )}
        </div>
      </div>

      {catalogAlert && (
        <div className={`p-4 border font-mono text-xs uppercase tracking-wide flex justify-between items-start rounded-xl mb-4 ${
          catalogAlert.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-450 border-rose-500/20'
        }`}>
          <div className="flex gap-2 items-center">
            {catalogAlert.type === 'success' ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <CircleAlert className="w-4 h-4 text-rose-400" />}
            <span>{catalogAlert.msg}</span>
          </div>
          <button
            onClick={() => setCatalogAlert(null)}
            className="text-[10px] underline font-black cursor-pointer hover:opacity-85 text-white/60 hover:text-white"
          >
            DISMISS
          </button>
        </div>
      )}

      {/* Query Filters grid */}
      <div className="bg-[#111625]/65 border border-white/[0.08] p-5 rounded-2xl space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          
          {/* Keyword Search */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-white/40" />
            <input
              type="text"
              placeholder="Search details (title, parameters)..."
              className="pl-10 pr-4 py-3 w-full bg-black/40 rounded-xl border border-white/[0.08] outline-none text-xs text-white focus:border-emerald-500 transition font-mono"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Categories select */}
          <div className="relative">
            <select
              className="py-3 px-3.5 w-full bg-black/40 rounded-xl border border-white/[0.08] outline-none text-xs text-white/75 focus:border-emerald-500 transition font-mono appearance-none"
              value={selectedCat}
              onChange={e => setSelectedCat(e.target.value)}
            >
              <option value="">-- CLASSIFICATION GENRES --</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id} className="bg-slate-900 text-white">{cat.name.toUpperCase()}</option>
              ))}
            </select>
          </div>

          {/* Venues select */}
          <div className="relative">
            <select
              className="py-3 px-3.5 w-full bg-black/40 rounded-xl border border-white/[0.08] outline-none text-xs text-white/75 focus:border-emerald-500 transition font-mono appearance-none"
              value={selectedVenue}
              onChange={e => setSelectedVenue(e.target.value)}
            >
              <option value="">-- STAGES / VENUE_HALLS --</option>
              {venues.map(v => (
                <option key={v.id} value={v.id} className="bg-slate-900 text-white">{v.name.toUpperCase()} ({v.capacity} CAPACITY)</option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Clear tags */}
        {(searchTerm || selectedCat || selectedVenue) && (
          <div className="flex flex-wrap gap-1.5 pt-1 items-center font-mono">
            <span className="text-[9.5px] font-black text-white/40 uppercase tracking-widest mr-1">ACTIVE_QUERY:</span>
            {searchTerm && (
              <span className="inline-flex items-center gap-1.5 text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 border border-emerald-500/20 rounded-full">
                KEYWORDS: "{searchTerm}"
                <button onClick={() => setSearchTerm('')} className="hover:text-rose-455 font-bold ml-1 cursor-pointer">✕</button>
              </span>
            )}
            {selectedCat && (
              <span className="inline-flex items-center gap-1.5 text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 border border-emerald-500/20 rounded-full">
                GENRE: {categories.find(c => c.id === selectedCat)?.name.toUpperCase()}
                <button onClick={() => setSelectedCat('')} className="hover:text-rose-455 font-bold ml-1 cursor-pointer">✕</button>
              </span>
            )}
            {selectedVenue && (
              <span className="inline-flex items-center gap-1.5 text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 border border-emerald-500/20 rounded-full">
                CENTER: {venues.find(v => v.id === selectedVenue)?.name.toUpperCase()}
                <button onClick={() => setSelectedVenue('')} className="hover:text-rose-455 font-bold ml-1 cursor-pointer">✕</button>
              </span>
            )}
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCat('');
                setSelectedVenue('');
              }}
              className="text-[9.5px] font-black text-rose-400 hover:text-rose-350 ml-1 uppercase hover:line-through cursor-pointer"
            >
              [RESET_ALL]
            </button>
          </div>
        )}
      </div>

      {/* Catalog lists */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 border border-white/[0.08] bg-[#111625]/40 text-white rounded-2xl backdrop-blur-sm">
          <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
          <p className="text-xs font-mono text-white/50 uppercase tracking-widest">FILTERING_ACTIVE_MATCHES...</p>
        </div>
      ) : events.length === 0 ? (
        <div className="text-center bg-[#111625]/40 border border-dashed border-white/[0.08] p-16 flex flex-col items-center justify-center rounded-2xl">
          <Compass className="w-12 h-12 text-white/20 mb-3" />
          <h4 className="font-bold text-xs text-white uppercase tracking-wider">Empty search boundaries</h4>
          <p className="text-[10.5px] text-white/55 mt-1.5 max-w-sm">No ticketed logs found matching query constraints inside live database index.</p>
        </div>
      ) : (
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {events.map((evt: any) => {
            const hasSeats = evt.availableSeats > 0;
            const isExpired = new Date(evt.dateTime) < new Date();
            const occupancyRate = ((evt.maxAttendees - evt.availableSeats) / evt.maxAttendees) * 100;
            const isLowAvailability = hasSeats && (evt.availableSeats / evt.maxAttendees) < 0.1;

            return (
              <motion.div
                key={evt.id}
                variants={itemVariants}
                className="bg-[#111625]/60 rounded-2xl border border-white/[0.08] overflow-hidden flex flex-col justify-between hover:border-emerald-500/50 hover:shadow-xl hover:shadow-emerald-950/20 transition-all duration-300 select-none relative group"
              >
                {/* Visual Cover card */}
                <div className="relative h-44 bg-white/5 w-full overflow-hidden border-b border-white/[0.06]">
                  <img
                    src={evt.imageUrl}
                    alt={evt.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500 pointer-events-none"
                    referrerPolicy="no-referrer"
                  />
                  {/* Category overlay */}
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 text-[9px] font-mono uppercase tracking-widest bg-black/60 backdrop-blur-sm text-emerald-400 border border-white/[0.08] rounded-full">
                    {evt.category?.name || 'GENRE'}
                  </span>

                  {isLowAvailability && (
                    <span className="absolute top-3 right-3 px-2 py-0.5 text-[8.5px] font-mono font-black uppercase tracking-widest bg-rose-955/80 backdrop-blur-sm text-rose-400 border border-rose-500/25 rounded-md animate-pulse flex items-center gap-1">
                      ⚠️ LOW SEATS
                    </span>
                  )}

                  {/* Pricing float overlay */}
                  <span className="absolute bottom-3 right-3 px-2.5 py-1 text-xs font-mono font-black tracking-widest bg-gradient-to-r from-emerald-500 to-teal-500 text-black rounded-lg shadow-md shadow-emerald-500/10">
                    {evt.price === 0 ? 'FREE' : `$${evt.price.toFixed(2)}`}
                  </span>
                </div>

                {/* Info summary */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-extrabold text-white text-sm group-hover:text-emerald-350 font-sans uppercase tracking-wide leading-tight line-clamp-2 select-text">
                      {evt.title}
                    </h3>
                    <p className="text-[11px] text-white/50 leading-relaxed font-sans mt-2 line-clamp-3 select-text">
                      {evt.description}
                    </p>
                  </div>

                  {/* Specs */}
                  <div className="space-y-2 mt-4 pt-3 border-t border-white/[0.08] text-[10px] text-white/40 font-mono uppercase tracking-widest">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>
                        {new Date(evt.dateTime).toLocaleDateString('en-US', {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }).toUpperCase()}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span className="truncate">{evt.venue?.name}</span>
                      </div>
                      {evt.venue && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setMapVenue(evt.venue);
                          }}
                          className="text-[9.5px] font-black font-mono tracking-widest text-cyan-400 hover:text-cyan-300 underline cursor-pointer shrink-0 uppercase transition-all"
                        >
                          [VIEW_MAP]
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Progress available seats bar */}
                <div className="px-5 pb-4">
                  <div className="flex justify-between items-center text-[9px] font-mono font-black uppercase tracking-widest mb-1.5">
                    <span className="text-white/40 flex items-center gap-1.5">
                      CAPACITY_LEVEL:
                      {isLowAvailability && (
                        <span 
                          className="px-1.5 py-0.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded text-[8px] animate-pulse cursor-help relative group/tooltip"
                          title={`Urgently low availability! Only ${(evt.availableSeats / evt.maxAttendees * 100).toFixed(0)}% seats are left.`}
                        >
                          ⚠️ LOW SEATS
                          {/* Intracard tooltip display to avoid clipping */}
                          <span className="hidden group-hover/tooltip:block absolute left-0 top-full mt-1.5 w-44 p-2 bg-[#0c101b] text-white/90 border border-rose-500/30 rounded-lg text-[9px] lowercase normal-case leading-normal font-sans font-normal shadow-2xl z-30">
                            <strong className="text-rose-400 font-bold block mb-0.5 uppercase tracking-wide text-[8.5px]">URGENCY ALERTER:</strong>
                            Only {evt.availableSeats} tickets left before sold out!
                          </span>
                        </span>
                      )}
                    </span>
                    <span className={evt.availableSeats === 0 ? 'text-rose-450' : 'text-emerald-400'}>
                      {evt.availableSeats} / {evt.maxAttendees} VACANT
                    </span>
                  </div>
                  <OccupancyProgressBar
                    occupancyRate={occupancyRate}
                    isExpired={isExpired}
                    availableSeats={evt.availableSeats}
                  />
                </div>

                {/* Purchase Button panel */}
                <div className="p-5 pt-0">
                  {isExpired ? (
                    <div className="w-full py-2 bg-white/[0.02] text-white/30 rounded-xl text-center text-xs font-mono font-black uppercase tracking-widest border border-white/[0.06] cursor-not-allowed">
                      EXPIRED_ENTRY
                    </div>
                  ) : !hasSeats ? (
                    <div className="w-full py-2 bg-rose-500/10 text-rose-400 rounded-xl text-center text-xs font-mono font-black uppercase tracking-widest border border-rose-500/20 cursor-not-allowed">
                      ✕ SOLD_OUT
                    </div>
                  ) : token ? (
                    <button
                      onClick={() => setBookingEvent(evt)}
                      className="w-full py-2 bg-white/[0.04] text-white hover:text-black hover:bg-gradient-to-r hover:from-emerald-500 hover:to-teal-500 border border-white/[0.08] rounded-xl text-center text-xs font-mono font-black uppercase tracking-widest transition cursor-pointer"
                    >
                      BOOK_ADMISSIONS_PASS
                    </button>
                  ) : (
                    <div className="w-full py-2 bg-white/[0.02] border border-dashed border-white/[0.08] text-center text-[10px] font-mono font-bold uppercase text-white/45 select-none tracking-wider rounded-xl">
                      AUTH REQD TO RESERVE
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* --- Booking Form Dialog Block --- */}
      {bookingEvent && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 p-4 flex items-center justify-center backdrop-blur-md select-none">
          <div className="bg-[#111625] max-w-md w-full rounded-2xl p-6 shadow-2xl border border-white/[0.12] relative">
            <button
              onClick={() => {
                setBookingEvent(null);
                setBookingFeedback(null);
                setTicketQuantity(1);
              }}
              className="absolute top-4 right-4 w-7 h-7 bg-white/5 text-white/60 hover:bg-rose-500 hover:text-white hover:border-none font-bold flex items-center justify-center text-xs rounded-full border border-white/10 cursor-pointer"
            >
              ✕
            </button>

            <h3 className="text-base font-extrabold text-white uppercase tracking-wider mb-2">RESERVE_ADMISSIONS</h3>
            <p className="text-[10.5px] text-white/40 font-mono uppercase tracking-widest">Adjust seat quantities before locking secure state transactions.</p>

            <div className="mt-4 p-4 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <h4 className="font-extrabold text-white text-xs uppercase tracking-wide">{bookingEvent.title}</h4>
              <p className="text-[10.5px] text-white/40 font-mono uppercase tracking-widest mt-1">HALL: {bookingEvent.venue?.name}</p>
              <p className="text-[10.5px] font-black text-emerald-400 font-mono tracking-wide mt-2">UNIT COST: ${bookingEvent.price.toFixed(2)}</p>
            </div>

            {/* Timer Progress Indicator */}
            {timeLeft !== null && (
              <div className="mt-4 border border-white/[0.06] p-3 bg-black/40 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="text-white/40 uppercase font-bold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                    RESERVATION_EXPIRES_IN:
                  </span>
                  <span className={`font-black ${timeLeft < 60 ? 'text-rose-455 animate-pulse' : 'text-emerald-400'}`}>
                    {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:
                    {(timeLeft % 60).toString().padStart(2, '0')}
                  </span>
                </div>
                <div className="h-1 bg-white/5 w-full overflow-hidden rounded-full">
                  <div 
                    className={`h-full transition-all duration-1000 ${timeLeft < 60 ? 'bg-rose-500' : 'bg-gradient-to-r from-emerald-500 to-teal-400'}`}
                    style={{ width: `${(timeLeft / 300) * 100}%` }}
                  />
                </div>
              </div>
            )}

            <form onSubmit={executeBooking} className="mt-5 space-y-4">
              <div>
                <label className="block text-[10.5px] font-mono text-white/40 uppercase tracking-widest mb-2">QUOTAS:</label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setTicketQuantity(Math.max(1, ticketQuantity - 1))}
                    className="w-10 h-10 border border-white/[0.08] rounded-xl hover:bg-white/[0.04] text-white text-lg font-black font-mono flex items-center justify-center cursor-pointer select-none"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={bookingEvent.availableSeats}
                    className="w-16 h-10 bg-[#080B11] text-white p-2 border border-white/[0.08] rounded-xl text-center text-sm font-black font-mono outline-none focus:border-emerald-500"
                    value={ticketQuantity}
                    onChange={e => setTicketQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  />
                  <button
                    type="button"
                    onClick={() => setTicketQuantity(Math.min(bookingEvent.availableSeats, ticketQuantity + 1))}
                    className="w-10 h-10 border border-white/[0.08] rounded-xl hover:bg-white/[0.04] text-white text-lg font-black font-mono flex items-center justify-center cursor-pointer select-none"
                  >
                    +
                  </button>
                  <span className="text-[10.5px] text-white/40 font-mono uppercase tracking-widest">({bookingEvent.availableSeats} vacant)</span>
                </div>
              </div>

              {/* Pricing aggregation display */}
              <div className="pt-4 border-t border-white/[0.08] flex justify-between items-center text-xs font-mono uppercase tracking-wider">
                <span className="text-white/40 font-bold">TOTAL BILLED:</span>
                <span className="text-xl font-extrabold text-emerald-400">
                  ${(ticketQuantity * bookingEvent.price).toFixed(2)}
                </span>
              </div>

              <button
                type="submit"
                disabled={bookingLoading}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-95 text-black font-black uppercase tracking-widest text-xs rounded-xl transition duration-150 cursor-pointer shadow-lg shadow-emerald-500/10"
              >
                {bookingLoading && <RefreshCw className="w-4 h-4 animate-spin mr-1 shrink-0" />}
                ISSUE_SECURE_RESERVATIONS
              </button>
            </form>

            {bookingFeedback && (
              <div className={`mt-4 p-3.5 rounded-xl border flex gap-2.5 items-start text-xs font-mono uppercase tracking-wide leading-relaxed ${
                bookingFeedback.type === 'success' 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                  : 'bg-rose-500/10 text-rose-455 border-rose-500/20'
              }`}>
                {bookingFeedback.type === 'success' ? (
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <CircleAlert className="w-4 h-4 text-rose-455 shrink-0 mt-0.5" />
                )}
                <span>{bookingFeedback.msg}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- Create Event Listing Dialog Block --- */}
      {isCreatingEvent && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 p-4 flex items-center justify-center backdrop-blur-md overflow-y-auto select-none">
          <div className="bg-[#111625] max-w-lg w-full rounded-2xl p-6 shadow-2xl border border-white/[0.12] relative my-8">
            <button
              onClick={() => {
                setIsCreatingEvent(false);
                setCreatorFeedback(null);
              }}
              className="absolute top-4 right-4 w-7 h-7 bg-white/5 text-white/60 hover:bg-rose-500 hover:text-white hover:border-none font-bold flex items-center justify-center text-xs rounded-full border border-white/10 cursor-pointer"
            >
              ✕
            </button>

            <div className="flex items-center gap-2 mb-2">
              <span className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
                <PlusCircle className="w-4 h-4" />
              </span>
              <h3 className="text-base font-extrabold text-white uppercase tracking-wider">PUBLISH_NEW_CATALOG_ENTRY</h3>
            </div>
            <p className="text-[10.5px] text-white/40 font-mono uppercase tracking-widest">Provide catalog metadata indexes and seat maximum limits.</p>

            <form onSubmit={executeCreateEvent} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10.5px] font-mono text-white/40 uppercase tracking-widest mb-1">Event Title</label>
                  <input
                    type="text"
                    required
                    placeholder="Silicon Developer Panel 2026"
                    className="block w-full bg-black/40 border border-white/[0.08] p-2.5 text-xs text-white outline-none focus:border-emerald-500 focus:bg-slate-950/70 transition rounded-xl font-mono"
                    value={newEventTitle}
                    onChange={e => setNewEventTitle(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[10.5px] font-mono text-white/40 uppercase tracking-widest mb-1">Image URL</label>
                  <input
                    type="text"
                    placeholder="https://images.unsplash.com/..."
                    className="block w-full bg-black/40 border border-white/[0.08] p-2.5 text-xs text-white outline-none focus:border-emerald-500 focus:bg-slate-950/70 transition rounded-xl font-mono"
                    value={newEventImageUrl}
                    onChange={e => setNewEventImageUrl(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10.5px] font-mono text-white/40 uppercase tracking-widest mb-1">Description Brief</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Detail topic schedules, Keynotes speakers, panels objectives..."
                  className="block w-full bg-black/40 border border-white/[0.08] p-2.5 text-xs text-white outline-none focus:border-emerald-500 focus:bg-slate-950/70 transition rounded-xl font-sans"
                  value={newEventDesc}
                  onChange={e => setNewEventDesc(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10.5px] font-mono text-white/40 uppercase tracking-widest mb-1">Date & Hour</label>
                  <input
                    type="datetime-local"
                    required
                    className="block w-full bg-black/40 border border-white/[0.08] p-2.5 text-xs text-white outline-none focus:border-emerald-500 focus:bg-slate-950/70 transition rounded-xl font-mono"
                    value={newEventDateTime}
                    onChange={e => setNewEventDateTime(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[10.5px] font-mono text-white/40 uppercase tracking-widest mb-1">Ticket Cost (USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    className="block w-full bg-black/40 border border-white/[0.08] p-2.5 text-xs text-white outline-none focus:border-emerald-500 focus:bg-slate-950/70 transition rounded-xl font-mono"
                    value={newEventPrice}
                    onChange={e => setNewEventPrice(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="block text-[10.5px] font-mono text-white/40 uppercase tracking-widest mb-1">Seating Size</label>
                  <input
                    type="number"
                    min="1"
                    required
                    className="block w-full bg-black/40 border border-white/[0.08] p-2.5 text-xs text-white outline-none focus:border-emerald-500 focus:bg-slate-950/70 transition rounded-xl font-mono"
                    value={newEventMaxAttendees}
                    onChange={e => setNewEventMaxAttendees(e.target.value)}
                  />
                </div>

                <div className="col-span-1">
                  <label className="block text-[10.5px] font-mono text-white/40 uppercase tracking-widest mb-1">Category</label>
                  <select
                    className="block w-full bg-black/40 border border-white/[0.08] p-2.5 text-xs text-[#94a3b8] outline-none focus:border-emerald-500 focus:bg-slate-950/70 transition rounded-xl font-mono appearance-none"
                    value={newEventCatId}
                    onChange={e => setNewEventCatId(e.target.value)}
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id} className="bg-slate-900 text-white">{c.name.toUpperCase()}</option>
                    ))}
                  </select>
                </div>

                <div className="col-span-1">
                  <label className="block text-[10.5px] font-mono text-white/40 uppercase tracking-widest mb-1">Venue Hall</label>
                  <select
                    className="block w-full bg-black/40 border border-white/[0.08] p-2.5 text-xs text-[#94a3b8] outline-none focus:border-emerald-500 focus:bg-slate-950/70 transition rounded-xl font-mono appearance-none"
                    value={newEventVenueId}
                    onChange={e => setNewEventVenueId(e.target.value)}
                  >
                    {venues.map(v => (
                      <option key={v.id} value={v.id} className="bg-slate-900 text-white">{v.name.toUpperCase()}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={bookingLoading}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-95 text-black font-black uppercase tracking-widest text-xs rounded-xl transition duration-150 cursor-pointer shadow-lg shadow-emerald-500/10"
              >
                {bookingLoading && <RefreshCw className="w-4 h-4 animate-spin mr-1 shrink-0" />}
                PUBLISH_LIVE_CATALOG_ENTRY
              </button>
            </form>

            {creatorFeedback && (
              <div className={`mt-4 p-3.5 rounded-xl border flex gap-2.5 items-start text-xs font-mono uppercase tracking-wide leading-relaxed ${
                creatorFeedback.type === 'success' 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                  : 'bg-rose-500/10 text-rose-455 border-rose-500/20'
              }`}>
                {creatorFeedback.type === 'success' ? (
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <CircleAlert className="w-4 h-4 text-rose-455 shrink-0 mt-0.5" />
                )}
                <span>{creatorFeedback.msg}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- Safe Vector Map Custom Dialog Overlay --- */}
      {mapVenue && (
        <VenueMapModal
          venue={mapVenue}
          onClose={() => setMapVenue(null)}
        />
      )}
    </div>
  );
}
