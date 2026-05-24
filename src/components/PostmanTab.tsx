import React, { useState } from 'react';
import { Copy, Check, FileCode, Download, ExternalLink, HelpCircle } from 'lucide-react';
import swaggerDoc from '../docs/openapi.json';
import postmanDoc from '../docs/postman.json';

export default function PostmanTab() {
  const [copiedSwagger, setCopiedSwagger] = useState(false);
  const [copiedPostman, setCopiedPostman] = useState(false);

  const copyText = (text: string, type: 'swagger' | 'postman') => {
    navigator.clipboard.writeText(text);
    if (type === 'swagger') {
      setCopiedSwagger(true);
      setTimeout(() => setCopiedSwagger(false), 2000);
    } else {
      setCopiedPostman(true);
      setTimeout(() => setCopiedPostman(false), 2000);
    }
  };

  const swaggerStr = JSON.stringify(swaggerDoc, null, 2);
  const postmanStr = JSON.stringify(postmanDoc, null, 2);

  return (
    <div className="space-y-6 text-white">
      <div>
        <h2 className="text-xl font-extrabold text-white tracking-tight font-sans uppercase">API specifications export</h2>
        <p className="text-xs text-white/40 font-mono uppercase tracking-widest mt-1">Acquire copyable JSON blocks for immediate import into Postman Desktop, Swagger UI, or Insomnia.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Swagger box */}
        <div className="bg-[#111625]/60 border border-white/[0.08] p-5 rounded-2xl flex flex-col justify-between backdrop-blur-sm">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-white/[0.06] pb-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
                  <FileCode className="w-4 h-4" />
                </span>
                <div>
                  <h4 className="font-extrabold text-xs text-white font-sans uppercase tracking-wider">OpenAPI 3.0.0 Spec (Swagger)</h4>
                  <p className="text-[10px] text-white/40 font-mono uppercase tracking-widest">Formal API JSON Schema</p>
                </div>
              </div>

              <button
                onClick={() => copyText(swaggerStr, 'swagger')}
                className="inline-flex items-center gap-1.5 h-8 px-3 bg-white/5 hover:bg-emerald-500 hover:text-black border border-white/10 hover:border-transparent transition rounded-lg text-xs font-mono font-black cursor-pointer uppercase"
              >
                {copiedSwagger ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-black" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Swagger JSON
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-white/50 mb-3.5 leading-relaxed font-sans">
              Provides complete route structures, secure authorization header bindings, request parameters, and mock responses. Copy it to visualize inside any swagger processor.
            </p>

            <div className="font-mono text-[10.5px] bg-black/45 text-emerald-400 p-4 rounded-xl border border-white/[0.08] h-80 overflow-y-auto select-all leading-normal">
              <pre className="whitespace-pre">{swaggerStr}</pre>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/[0.06] flex justify-between items-center text-[10px] font-mono uppercase tracking-widest text-[#00FF00]/70">
            <span>Schema Size: {(swaggerStr.length / 1024).toFixed(2)} KB</span>
            <span className="text-emerald-400 font-bold flex items-center gap-1 cursor-pointer hover:underline">Serves on /api/docs <ExternalLink className="w-3 h-3" /></span>
          </div>
        </div>

        {/* Postman box */}
        <div className="bg-[#111625]/60 border border-white/[0.08] p-5 rounded-2xl flex flex-col justify-between backdrop-blur-sm">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-white/[0.06] pb-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
                  <FileCode className="w-4 h-4" />
                </span>
                <div>
                  <h4 className="font-extrabold text-xs text-white font-sans uppercase tracking-wider">Postman Collection v2.1.0</h4>
                  <p className="text-[10px] text-white/40 font-mono uppercase tracking-widest">Importable request directory</p>
                </div>
              </div>

              <button
                onClick={() => copyText(postmanStr, 'postman')}
                className="inline-flex items-center gap-1.5 h-8 px-3 bg-white/5 hover:bg-emerald-500 hover:text-black border border-white/10 hover:border-transparent transition rounded-lg text-xs font-mono font-black cursor-pointer uppercase"
              >
                {copiedPostman ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-black" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Postman JSON
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-white/50 mb-3.5 leading-relaxed font-sans">
              Equips full directories for logging/registering, creating event resources, and completing reservations. Includes placeholder environment bindings for authentication.
            </p>

            <div className="font-mono text-[10.5px] bg-black/45 text-emerald-400 p-4 rounded-xl border border-white/[0.08] h-80 overflow-y-auto select-all leading-normal">
              <pre className="whitespace-pre">{postmanStr}</pre>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/[0.06] flex justify-between items-center text-[10px] font-mono uppercase tracking-widest text-[#00FF00]/70">
            <span>Schema Size: {(postmanStr.length / 1024).toFixed(2)} KB</span>
            <span className="text-emerald-400 font-bold flex items-center gap-1 cursor-pointer hover:underline">Pre-configured variables <ExternalLink className="w-3 h-3" /></span>
          </div>
        </div>

      </div>

      {/* Guide notice */}
      <div className="p-5 rounded-2xl border border-white/[0.08] bg-[#111625]/60 flex gap-3.5 text-xs text-white font-sans backdrop-blur-sm">
        <HelpCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-extrabold text-white text-xs uppercase tracking-widest font-sans">How to use inside Postman Desktop Client:</h4>
          <ol className="list-decimal list-inside space-y-2 mt-2 text-white/60 text-[11px] leading-relaxed font-sans">
            <li>Click <strong className="font-extrabold text-[#00FF00]">Copy Postman JSON</strong> above to lock the structured payload into your clipboard.</li>
            <li>Launch the official Postman Application and select <strong className="font-extrabold text-[#00FF00]">Import</strong> from the upper sidebar.</li>
            <li>Paste your raw clipboard state, and click <strong className="font-extrabold text-[#00FF00]">Import</strong>.</li>
            <li>Create an environment binding specifying <code>{"{{APP_URL}}"}</code> as your dev URL <code>https://...</code>.</li>
            <li>Extract the returned token from <code>POST /api/auth/login</code> and map it to <code>{"{{JWT_TOKEN}}"}</code> to unlock protected operations.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
