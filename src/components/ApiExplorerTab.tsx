import React, { useState } from 'react';
import { Send, Key, Lock, Compass, CheckCircle, RefreshCw, Layers, ShieldCheck, HelpCircle } from 'lucide-react';
import { apiRequest } from '../utils/api';

interface ApiExplorerTabProps {
  token: string | null;
  user: any;
}

interface EndpointDef {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  category: 'Authentication' | 'Events' | 'Bookings' | 'Administrations & Analytics';
  description: string;
  security: 'Public' | 'Authenticated (Any)' | 'Organizer & Admin Only' | 'Admin Only';
  sampleBody: any;
  pathParams?: string[];
  paramDefaults?: Record<string, string>;
}

export default function ApiExplorerTab({ token, user }: ApiExplorerTabProps) {
  const endpoints: EndpointDef[] = [
    {
      method: 'POST',
      path: '/api/auth/register',
      category: 'Authentication',
      description: 'Register a new user account and sign automatically signed JWT token headers.',
      security: 'Public',
      sampleBody: {
        username: 'sam_smith',
        email: 'sam@tickethub.corp',
        password: 'samsecret123',
        role: 'User'
      }
    },
    {
      method: 'POST',
      path: '/api/auth/login',
      category: 'Authentication',
      description: 'Authenticate with email and password, issuing a signed JWT token valid for 72 hours.',
      security: 'Public',
      sampleBody: {
        email: 'alex@gmail.com',
        password: 'user123'
      }
    },
    {
      method: 'GET',
      path: '/api/auth/profile',
      category: 'Authentication',
      description: 'Acquire profile fields of currently authenticated JWT bearer credential.',
      security: 'Authenticated (Any)',
      sampleBody: null
    },
    {
      method: 'GET',
      path: '/api/events',
      category: 'Events',
      description: 'Query list of active, upcoming, or past events with full search terms, category filters, and pagination parameters.',
      security: 'Public',
      sampleBody: null,
      pathParams: ['search', 'categoryId', 'venueId', 'page', 'limit'],
      paramDefaults: { search: '', categoryId: '', venueId: '', page: '1', limit: '10' }
    },
    {
      method: 'GET',
      path: '/api/events/:id',
      category: 'Events',
      description: 'Fetch detailed populated information of a single event by ID.',
      security: 'Public',
      sampleBody: null,
      pathParams: ['id'],
      paramDefaults: { id: 'evt_nextjs_summit' }
    },
    {
      method: 'POST',
      path: '/api/events',
      category: 'Events',
      description: 'Publish a new Event listing with designated pricing and capacity size.',
      security: 'Organizer & Admin Only',
      sampleBody: {
        title: 'Full-Stack Edge Compute Panel 2026',
        description: 'Debating cold starts, WebAssembly runtimes, and distributed state routing machines.',
        dateTime: '2026-10-14T14:00:00Z',
        venueId: 'venue_silicon_hall',
        price: 55.00,
        maxAttendees: 150,
        categoryId: 'cat_tech',
        imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800'
      }
    },
    {
      method: 'PUT',
      path: '/api/events/:id',
      category: 'Events',
      description: 'Update pricing or capacity of an existing event details (restricted to creators or admins).',
      security: 'Organizer & Admin Only',
      sampleBody: {
        price: 99.00,
        maxAttendees: 180
      },
      pathParams: ['id'],
      paramDefaults: { id: 'evt_nextjs_summit' }
    },
    {
      method: 'DELETE',
      path: '/api/events/:id',
      category: 'Events',
      description: 'Delete event item from catalog (Admin privilege only). Purges matching booking tickets cascade-style.',
      security: 'Admin Only',
      sampleBody: null,
      pathParams: ['id'],
      paramDefaults: { id: 'evt_past_retro' }
    },
    {
      method: 'POST',
      path: '/api/bookings',
      category: 'Bookings',
      description: 'Issue ticket book orders. Prevents overbooking and expired dates, generates uniquely referenced admissions.',
      security: 'Authenticated (Any)',
      sampleBody: {
        eventId: 'evt_nextjs_summit',
        quantity: 2
      }
    },
    {
      method: 'GET',
      path: '/api/bookings',
      category: 'Bookings',
      description: 'Query bookings history (Users can view their own; Organizers and Admins can audit all records).',
      security: 'Authenticated (Any)',
      sampleBody: null
    },
    {
      method: 'GET',
      path: '/api/bookings/:id',
      category: 'Bookings',
      description: 'Get deep ticket invoice specifications by booking ID.',
      security: 'Authenticated (Any)',
      sampleBody: null,
      pathParams: ['id'],
      paramDefaults: { id: 'bkg_1' }
    },
    {
      method: 'DELETE',
      path: '/api/bookings/:id',
      category: 'Bookings',
      description: 'Cancel booking seat order. Returns seat vacancies back to event and turns status to Cancelled.',
      security: 'Authenticated (Any)',
      sampleBody: null,
      pathParams: ['id'],
      paramDefaults: { id: 'bkg_1' }
    },
    {
      method: 'GET',
      path: '/api/users',
      category: 'Administrations & Analytics',
      description: 'Retrieve users registration table with passwords stripped out.',
      security: 'Admin Only',
      sampleBody: null
    },
    {
      method: 'GET',
      path: '/api/analytics',
      category: 'Administrations & Analytics',
      description: 'Retrieve aggregated database summaries, cash flows, and category densities.',
      security: 'Organizer & Admin Only',
      sampleBody: null
    }
  ];

  const [activeEndpoint, setActiveEndpoint] = useState<EndpointDef>(endpoints[0]);
  const [paramValues, setParamValues] = useState<Record<string, string>>({});
  const [requestBodyText, setRequestBodyText] = useState<string>('');
  const [executing, setExecuting] = useState(false);
  const [testResponse, setTestResponse] = useState<any | null>(null);

  const selectEndpoint = (ep: EndpointDef) => {
    setActiveEndpoint(ep);
    setTestResponse(null);
    
    // Initialize defaults
    const initialParams: Record<string, string> = {};
    if (ep.pathParams) {
      ep.pathParams.forEach(p => {
        initialParams[p] = ep.paramDefaults?.[p] || '';
      });
    }
    setParamValues(initialParams);

    // Initialize raw body
    if (ep.sampleBody) {
      setRequestBodyText(JSON.stringify(ep.sampleBody, null, 2));
    } else {
      setRequestBodyText('');
    }
  };

  const executeTest = async () => {
    setExecuting(true);
    setTestResponse(null);

    // Build functional target URL replacing parameters
    let path = activeEndpoint.path;
    const queryParams = new URLSearchParams();

    if (activeEndpoint.pathParams) {
      activeEndpoint.pathParams.forEach(param => {
        const val = paramValues[param] || '';
        if (path.includes(`:${param}`)) {
          path = path.replace(`:${param}`, val);
        } else {
          // It's a query parameter instead
          if (val) {
            queryParams.append(param, val);
          }
        }
      });
    }

    const queryString = queryParams.toString();
    const finalURL = queryString ? `${path}?${queryString}` : path;

    // Body if applicable
    let parsedBody = undefined;
    if (requestBodyText && ['POST', 'PUT'].includes(activeEndpoint.method)) {
      try {
        parsedBody = JSON.parse(requestBodyText);
      } catch (e) {
        setExecuting(false);
        setTestResponse({
          status: 400,
          statusText: 'Malformed Payload JSON',
          duration: 0,
          headers: {},
          data: { success: false, message: 'Local client error: Body text area does not contain valid JSON content.' }
        });
        return;
      }
    }

    const res = await apiRequest(activeEndpoint.method, finalURL, parsedBody, token || undefined);
    
    setExecuting(false);
    setTestResponse(res);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Sidebar: endpoints hierarchy list */}
      <div className="lg:col-span-4 bg-[#111625]/60 border border-white/[0.08] p-5 rounded-2xl space-y-5 flex flex-col justify-between backdrop-blur-sm">
        <div className="space-y-4">
          <div>
            <h3 className="font-extrabold text-white text-xs uppercase tracking-widest font-sans">SWAGGER_ENDPOINTS</h3>
            <p className="text-[10px] text-white/40 font-mono uppercase tracking-widest mt-1">Pick route to test parameter values dynamically</p>
          </div>

          <div className="space-y-4 overflow-y-auto max-h-[480px] -mx-1 px-1">
            {['Authentication', 'Events', 'Bookings', 'Administrations & Analytics'].map(cat => {
              const matched = endpoints.filter(e => e.category === cat);
              return (
                <div key={cat} className="space-y-1.5">
                  <span className="text-[10px] font-black font-mono text-white/30 uppercase tracking-widest block px-1">{cat.toUpperCase()}</span>
                  {matched.map(ep => {
                    const isActive = activeEndpoint.path === ep.path && activeEndpoint.method === ep.method;
                    return (
                      <button
                        key={`${ep.method}-${ep.path}`}
                        onClick={() => selectEndpoint(ep)}
                        className={`w-full p-2.5 rounded-xl text-left border text-xs flex items-center justify-between gap-2.5 transition font-mono ${
                          isActive 
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-500 border-transparent text-black font-black shadow-lg shadow-emerald-500/10' 
                            : 'bg-black/40 hover:bg-white/5 border-white/[0.06] text-white/80'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className={`px-2 py-0.5 rounded-md text-[8px] font-black font-mono uppercase inline-block shrink-0 ${
                            isActive
                              ? 'bg-black text-emerald-400'
                              : ep.method === 'GET' ? 'bg-blue-950/45 text-blue-400 border border-blue-500/30' :
                                ep.method === 'POST' ? 'bg-[#002200]/45 text-emerald-400 border border-emerald-500/25' :
                                ep.method === 'PUT' ? 'bg-amber-955/45 text-amber-400 border border-amber-500/30' :
                                'bg-rose-955/45 text-rose-450 border border-rose-500/30'
                          }`}>
                            {ep.method}
                          </span>
                          <span className="font-mono text-[10.5px] truncate font-semibold">{ep.path}</span>
                        </div>
                        <Lock className={`w-3 h-3 ${isActive ? 'text-black/60' : 'text-white/45'} shrink-0 ${ep.security === 'Public' ? 'opacity-25' : ''}`} />
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="pt-3 border-t border-white/[0.06] text-[10px] text-white/40 font-mono uppercase tracking-widest">
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            ROLE_HEADER: <strong className="text-white font-black">@{user ? user.role.toUpperCase() : 'GUEST'}</strong>
          </p>
        </div>
      </div>

      {/* Main Sandbox Terminal Console */}
      <div className="lg:col-span-8 space-y-5">
        
        {/* Endpoint Detail & Params */}
        <div className="bg-[#111625]/60 rounded-2xl border border-white/[0.08] p-6 space-y-4 text-white backdrop-blur-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-md text-xs font-black font-mono tracking-widest text-[#0c0f16] ${
                  activeEndpoint.method === 'GET' ? 'bg-blue-400' :
                  activeEndpoint.method === 'POST' ? 'bg-emerald-400' :
                  activeEndpoint.method === 'PUT' ? 'bg-amber-450' : 'bg-rose-450'
                }`}>
                  {activeEndpoint.method}
                </span>
                <span className="font-mono text-sm font-black text-white select-all">{activeEndpoint.path}</span>
              </div>
              <p className="text-xs text-white/50 mt-2 font-sans font-normal leading-relaxed">{activeEndpoint.description}</p>
            </div>

            <div>
              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[9px] font-mono font-black border uppercase tracking-widest ${
                activeEndpoint.security === 'Public' ? 'bg-white/5 text-white/50 border-white/10' :
                activeEndpoint.security === 'Authenticated (Any)' ? 'bg-blue-950/30 text-blue-400 border-blue-500/35' :
                'bg-emerald-950/35 text-emerald-400 border-emerald-500/30'
              }`}>
                {activeEndpoint.security}
              </span>
            </div>
          </div>

          {/* Parameters input grid */}
          {activeEndpoint.pathParams && activeEndpoint.pathParams.length > 0 && (
            <div>
              <span className="text-[9.5px] font-mono font-black text-white/40 uppercase tracking-widest mb-2 block">URI Query & Path Parameters:</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-black/30 p-3.5 border border-white/[0.06] rounded-xl">
                {activeEndpoint.pathParams.map(param => (
                  <div key={param}>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-white/40 mb-1">
                      {param} {activeEndpoint.path.includes(`:${param}`) ? <span className="text-rose-400 font-black">* [PATH]</span> : <span className="text-emerald-400 font-bold">[QUERY]</span>}
                    </label>
                    <input
                      type="text"
                      className="block w-full text-xs p-2 bg-[#0c0f16]/60 border border-white/[0.08] outline-none focus:border-emerald-500 font-mono font-semibold text-white rounded-lg"
                      value={paramValues[param] || ''}
                      onChange={e => setParamValues({ ...paramValues, [param]: e.target.value })}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* JSON Payload input */}
          {['POST', 'PUT'].includes(activeEndpoint.method) && (
            <div>
              <label className="text-[9.5px] font-mono font-black text-emerald-400 uppercase tracking-widest mb-1.5 block">Request JSON Payload Body:</label>
              <textarea
                rows={5}
                className="w-full font-mono text-xs p-3.5 bg-black/45 text-emerald-400 border border-white/[0.08] rounded-xl outline-none focus:border-emerald-500 select-all leading-normal"
                value={requestBodyText}
                onChange={e => setRequestBodyText(e.target.value)}
              />
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <span className="text-[10px] font-mono uppercase text-white/45 tracking-widest">
              {activeEndpoint.security !== 'Public' && !token ? '⚠️ SIGN_IN REQUIRED FOR SECURITY_CONTEXT' : '✓ CONTEXT_VALIDATED'}
            </span>
            <button
              onClick={executeTest}
              disabled={executing}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-95 text-black text-xs font-mono font-black uppercase tracking-widest rounded-xl transition border-none cursor-pointer shadow-lg shadow-emerald-500/10"
            >
              {executing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
                  REQUESTING_SERVER_LOGS...
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5 shrink-0" />
                  EXECUTE_REQUEST_BLOCK
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live Terminal outputs */}
        <div className="bg-[#111625]/60 border border-white/[0.08] rounded-2xl shadow-none p-5 flex flex-col min-h-60 justify-between select-text text-white backdrop-blur-sm">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3 mb-4 text-xs font-black font-mono tracking-widest uppercase">
            <span className="text-white/40">RESPONSE_STREAM</span>
            {testResponse ? (
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded-md text-[9.5px] font-black text-black uppercase ${
                  testResponse.success ? 'bg-emerald-400' : 'bg-rose-450'
                }`}>
                  {testResponse.status} {testResponse.statusText.toUpperCase()}
                </span>
                <span className="text-white/40">{testResponse.duration}ms</span>
              </div>
            ) : (
              <span className="text-white/20">IDLE / STANDBY</span>
            )}
          </div>

          <div className="flex-1 max-h-[280px] overflow-y-auto font-mono text-xs mb-3 text-emerald-400 select-text selection:bg-emerald-400 selection:text-black">
            {testResponse ? (
              <pre className="whitespace-pre-wrap select-text">{JSON.stringify(testResponse.data, null, 2)}</pre>
            ) : (
              <div className="text-center text-white/30 py-16 flex flex-col items-center select-none font-sans uppercase tracking-widest">
                <HelpCircle className="w-8 h-8 opacity-25 mb-1.5 text-emerald-400" />
                <p className="text-[10px] leading-relaxed">Trigger custom API test vectors to inspect telemetry packets.</p>
              </div>
            )}
          </div>

          {testResponse && (
            <div className="pt-2 border-t border-white/[0.06] flex flex-wrap justify-between text-[9.5px] text-white/45 font-mono uppercase tracking-widest">
              <span className="truncate">Remote Endpoint: http://localhost:3000{activeEndpoint.path}</span>
              <span>Headers: {Object.keys(testResponse.headers).length} fields</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
