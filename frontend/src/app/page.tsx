'use client';
import { useState, useEffect, useRef } from 'react';

export default function Home() {
  const [token, setToken] = useState<string | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [workspaces, setWorkspaces] = useState<Array<{ id: string; name: string; description?: string; status: string }>>([]);
  const [providers, setProviders] = useState<Array<Record<string, unknown>>>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTargetName, setNewTargetName] = useState('');
  const [newTargetDesc, setNewTargetDesc] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [aiFeed, setAiFeed] = useState<Array<{ id: number; text: string; time: string; status: string }>>([]);
  const feedIdRef = useRef(0);

  useEffect(() => {
    const savedToken = localStorage.getItem('orion_token');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (savedToken) setToken(savedToken);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3000/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (res.ok) {
        const data = await res.json();
        setToken(data.token);
        localStorage.setItem('orion_token', data.token);
      } else {
        alert('Invalid credentials');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('orion_token');
  };

  const fetchWorkspaces = async () => {
    if (!token) return;
    try {
      const res = await fetch('http://localhost:3000/api/v1/workspaces', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setWorkspaces(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProviders = async () => {
    if (!token) return;
    try {
      const res = await fetch('http://localhost:3000/api/v1/providers', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setProviders(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchWorkspaces();
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchProviders();

      // SSE connection
      const es = new EventSource('http://localhost:3000/api/v1/stream');
      
      const batchedUpdates: any[] = [];
      let updateTimeout: NodeJS.Timeout | null = null;

      es.onmessage = (event) => {
        const data = JSON.parse(event.data);
        feedIdRef.current += 1;
        
        let text = `Event: ${data.type}`;
        if (data.payload && data.payload.log) text = data.payload.log;
        else if (data.payload && data.payload.subdomain) text = `Found subdomain: ${data.payload.subdomain}`;
        else if (data.payload && data.payload.port) text = `Found open port ${data.payload.port} running ${data.payload.service}`;

        const newItem = {
          id: feedIdRef.current,
          text: text,
          time: new Date().toLocaleTimeString(),
          status: 'LIVE'
        };
        
        batchedUpdates.push(newItem);
        
        if (!updateTimeout) {
          updateTimeout = setTimeout(() => {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setAiFeed(prev => {
               const combined = [...batchedUpdates.reverse(), ...prev];
               batchedUpdates.length = 0; // clear buffer
               return combined.slice(0, 50);
            });
            updateTimeout = null;
          }, 100);
        }
      };

      return () => {
        es.close();
        if (updateTimeout) clearTimeout(updateTimeout);
      };
    }
  }, [token]);

  const handleCreateTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch('http://localhost:3000/api/v1/workspaces', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ name: newTargetName, description: newTargetDesc })
      });
      
      if (res.ok) {
        const workspace = await res.json();
        await fetchWorkspaces();

        // Also trigger Nmap execution automatically
        await fetch('http://localhost:3000/api/v1/execute', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
          },
          body: JSON.stringify({
            providerId: 'nmap-discovery',
            workspaceId: workspace.id,
            config: { target: newTargetName }
          })
        });

        setIsModalOpen(false);
        setNewTargetName('');
        setNewTargetDesc('');
      }
    } catch (err) {
      console.error(err);
    }
    setIsLoading(false);
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center font-sans bg-mesh text-[var(--color-on-surface)]">
        <form onSubmit={handleLogin} className="p-8 rounded-xl glass-panel border border-[rgba(255,255,255,0.05)] w-96 shadow-2xl">
          <h2 className="text-3xl font-black text-[var(--color-primary)] glow-text text-center mb-8">O.R.I.O.N.</h2>
          <div className="mb-4">
            <label className="block text-xs font-mono text-[var(--color-outline)] uppercase tracking-widest mb-2">Username</label>
            <input 
              type="text" required value={username} onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 rounded bg-[rgba(0,0,0,0.5)] border border-[rgba(255,255,255,0.1)] focus:border-[var(--color-primary-container)] outline-none text-white font-mono"
            />
          </div>
          <div className="mb-6">
            <label className="block text-xs font-mono text-[var(--color-outline)] uppercase tracking-widest mb-2">Password</label>
            <input 
              type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 rounded bg-[rgba(0,0,0,0.5)] border border-[rgba(255,255,255,0.1)] focus:border-[var(--color-primary-container)] outline-none text-white font-mono"
            />
          </div>
          <button type="submit" className="w-full py-2 bg-[rgba(0,245,255,0.1)] hover:bg-[rgba(0,245,255,0.2)] text-[var(--color-primary-container)] font-mono text-sm uppercase tracking-widest rounded border border-[var(--color-primary-container)] transition-colors">
            Access System
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 sm:p-12 font-sans bg-mesh text-[var(--color-on-surface)]">
      
      {/* HEADER */}
      <header className="mb-12 border-b border-[rgba(255,255,255,0.05)] pb-6 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-[var(--color-primary)] glow-text flex items-center gap-3">
            O.R.I.O.N.
            <span className="text-[var(--color-outline)] font-mono text-sm uppercase tracking-[0.2em] font-normal glow-text-none mt-2">v2.1.0</span>
          </h1>
          <p className="text-[var(--color-primary-container)] font-mono text-xs uppercase tracking-widest mt-1 opacity-80">Command & Control Dashboard</p>
        </div>
        <div className="flex gap-4 items-center">
          <div className="text-[var(--color-primary-container)] uppercase text-xs tracking-widest font-mono font-bold border border-[var(--color-primary-container)] px-4 py-2 rounded glass-panel flex items-center gap-3 shadow-[0_0_15px_rgba(0,245,255,0.2)]">
            <div className="w-2 h-2 rounded-full bg-[var(--color-primary-container)] animate-pulse shadow-[0_0_8px_var(--color-primary-container)]"></div>
            Neural Engine Active
          </div>
          <button onClick={handleLogout} className="px-4 py-2 text-xs font-mono uppercase tracking-widest text-[var(--color-error)] hover:bg-[rgba(255,0,0,0.1)] rounded transition-colors border border-[rgba(255,0,0,0.2)]">
            Log out
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto space-y-12">
        
        {/* TOP HUD METRICS */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-6 rounded-xl glass-panel relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-primary-container)] opacity-5 blur-[50px] group-hover:opacity-10 transition-opacity"></div>
            <h3 className="text-[var(--color-outline)] font-mono text-xs uppercase tracking-widest mb-3">Total Workspaces</h3>
            <p className="text-5xl font-bold text-[var(--color-primary)]">{workspaces.length}</p>
          </div>
          <div className="p-6 rounded-xl glass-panel relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-primary-container)] opacity-5 blur-[50px] group-hover:opacity-10 transition-opacity"></div>
            <h3 className="text-[var(--color-outline)] font-mono text-xs uppercase tracking-widest mb-3">Active Providers</h3>
            <p className="text-5xl font-bold text-[var(--color-primary)]">{providers.length}</p>
          </div>
          <div className="p-6 rounded-xl glass-panel relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-primary-container)] opacity-5 blur-[50px] group-hover:opacity-10 transition-opacity"></div>
            <h3 className="text-[var(--color-outline)] font-mono text-xs uppercase tracking-widest mb-3">AI Maps Generated</h3>
            <p className="text-5xl font-bold text-[var(--color-primary)]">0</p>
          </div>
          <div className="p-6 rounded-xl glass-panel relative overflow-hidden group border-b-2 border-b-[var(--color-error)]">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-error)] opacity-5 blur-[50px] group-hover:opacity-10 transition-opacity"></div>
            <h3 className="text-[var(--color-outline)] font-mono text-xs uppercase tracking-widest mb-3">Critical Threats</h3>
            <p className="text-5xl font-bold text-[var(--color-error)] glow-text-error">0</p>
          </div>
        </section>

        {/* MIDDLE SECTION: Matrix & Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* CAPABILITIES MATRIX */}
          <section className="lg:col-span-2 rounded-xl glass-panel overflow-hidden flex flex-col">
            <div className="p-5 border-b border-[rgba(255,255,255,0.05)] bg-[rgba(0,0,0,0.3)] flex justify-between items-center">
              <h2 className="text-sm font-mono uppercase tracking-widest text-[var(--color-primary)]">Registered Providers</h2>
              <span className="text-[var(--color-outline)] text-xs font-mono">System Health: 100%</span>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
              {providers.map(p => (
                <div key={p.id} className="border border-[rgba(255,255,255,0.05)] rounded p-4 bg-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.05)] transition-colors">
                  <div className="flex justify-between items-start mb-4">
                    <h4 className="font-bold text-[var(--color-primary)]">{p.name}</h4>
                    <span className="text-[10px] uppercase tracking-widest px-2 py-1 bg-[rgba(0,245,255,0.1)] text-[var(--color-primary-container)] rounded">v{p.version}</span>
                  </div>
                  <p className="text-xs text-[var(--color-outline)]">Type: {p.type} | ID: {p.id}</p>
                </div>
              ))}
              {providers.length === 0 && <p className="text-xs font-mono text-[var(--color-outline)]">Loading providers...</p>}
            </div>
          </section>

          {/* AI THREAT FEED */}
          <section className="rounded-xl glass-panel overflow-hidden flex flex-col">
            <div className="p-5 border-b border-[rgba(255,255,255,0.05)] bg-[rgba(0,0,0,0.3)] flex justify-between items-center">
              <h2 className="text-sm font-mono uppercase tracking-widest text-[var(--color-primary)]">Live AI Feed (SSE)</h2>
              <div className="w-2 h-2 rounded-full bg-[var(--color-primary-container)] animate-ping"></div>
            </div>
            <div className="p-4 flex-1 overflow-y-auto max-h-[400px]">
              <ul className="space-y-4">
                {aiFeed.map(item => (
                  <li key={item.id} className="text-sm flex gap-3 relative pl-4 border-l border-[rgba(255,255,255,0.1)] before:content-[''] before:absolute before:w-2 before:h-2 before:rounded-full before:-left-[4.5px] before:top-1.5 before:bg-[var(--color-primary-container)]">
                    <div className="flex-1">
                      <p className="text-[var(--color-on-surface)] leading-relaxed font-mono text-xs">{item.text}</p>
                      <div className="flex justify-between mt-2">
                        <span className="text-[10px] font-mono text-[var(--color-outline)] uppercase">{item.time}</span>
                        <span className={`text-[10px] font-mono uppercase ${item.status === 'PROCESSING' ? 'text-[var(--color-secondary)]' : 'text-[var(--color-primary-container)]'}`}>{item.status}</span>
                      </div>
                    </div>
                  </li>
                ))}
                {aiFeed.length === 0 && (
                  <p className="text-[10px] text-[var(--color-outline)] font-mono uppercase tracking-widest text-center mt-10">Awaiting events...</p>
                )}
              </ul>
            </div>
          </section>

        </div>

        {/* WORKSPACES TABLE */}
        <section className="rounded-xl glass-panel overflow-hidden">
          <div className="p-5 border-b border-[rgba(255,255,255,0.05)] bg-[rgba(0,0,0,0.3)] flex justify-between items-center">
            <h2 className="text-sm font-mono uppercase tracking-widest text-[var(--color-primary)]">Active Workspaces</h2>
            <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-[rgba(0,245,255,0.1)] hover:bg-[rgba(0,245,255,0.2)] text-[var(--color-primary-container)] font-mono text-xs uppercase tracking-widest rounded border border-[var(--color-primary-container)] transition-colors">
              + New Target
            </button>
          </div>
          <div className="p-0">
            {workspaces.length === 0 ? (
              <div className="p-12 text-center flex flex-col items-center">
                <div className="w-16 h-16 mb-4 rounded-full border border-dashed border-[var(--color-outline)] flex items-center justify-center opacity-50">
                  <span className="text-[var(--color-outline)] font-mono text-xl">?</span>
                </div>
                <p className="text-[var(--color-outline)] font-mono text-sm uppercase tracking-widest">No workspaces found.</p>
                <p className="text-xs text-[var(--color-outline)] mt-2 opacity-70">Create a target to begin reconnaissance.</p>
              </div>
            ) : (
              <ul className="divide-y divide-[rgba(255,255,255,0.05)]">
                {workspaces.map((w) => (
                  <li key={w.id} className="p-5 hover:bg-[rgba(255,255,255,0.02)] transition-colors flex justify-between items-center group">
                    <div>
                      <h4 className="font-bold text-[var(--color-primary)] text-lg">{w.name}</h4>
                      <p className="text-xs text-[var(--color-outline)] mt-1 font-mono">{w.id} | {w.description}</p>
                    </div>
                    <div className="flex items-center gap-6">
                      <span className="font-mono text-xs text-[var(--color-secondary)] uppercase px-3 py-1 bg-[rgba(255,179,178,0.1)] rounded">{w.status}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>

      {/* NEW TARGET MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 glass-panel rounded-xl border border-[rgba(255,255,255,0.1)] shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-primary-container)] opacity-10 blur-[50px]"></div>
            <h2 className="text-xl font-bold text-[var(--color-primary)] mb-4">Add New Target</h2>
            <form onSubmit={handleCreateTarget}>
              <div className="mb-4">
                <label className="block text-xs font-mono text-[var(--color-outline)] uppercase tracking-widest mb-2">Target IP or Domain</label>
                <input 
                  type="text" 
                  required
                  value={newTargetName}
                  onChange={(e) => setNewTargetName(e.target.value)}
                  className="w-full px-4 py-2 rounded bg-[rgba(0,0,0,0.5)] border border-[rgba(255,255,255,0.1)] text-[var(--color-on-surface)] font-mono outline-none focus:border-[var(--color-primary-container)] transition-colors"
                  placeholder="e.g. 127.0.0.1"
                />
              </div>
              <div className="mb-6">
                <label className="block text-xs font-mono text-[var(--color-outline)] uppercase tracking-widest mb-2">Description / Scope</label>
                <input 
                  type="text" 
                  value={newTargetDesc}
                  onChange={(e) => setNewTargetDesc(e.target.value)}
                  className="w-full px-4 py-2 rounded bg-[rgba(0,0,0,0.5)] border border-[rgba(255,255,255,0.1)] text-[var(--color-on-surface)] font-mono outline-none focus:border-[var(--color-primary-container)] transition-colors"
                  placeholder="Optional scope details"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-mono uppercase tracking-widest text-[var(--color-outline)] hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isLoading}
                  className="px-6 py-2 bg-[rgba(0,245,255,0.1)] hover:bg-[rgba(0,245,255,0.2)] text-[var(--color-primary-container)] font-mono text-xs uppercase tracking-widest rounded border border-[var(--color-primary-container)] transition-colors disabled:opacity-50"
                >
                  {isLoading ? 'Creating...' : 'Initialize Target'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
