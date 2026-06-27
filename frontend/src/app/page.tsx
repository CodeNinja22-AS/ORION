'use client';
import { useState, useEffect } from 'react';

export default function Home() {
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTargetName, setNewTargetName] = useState('');
  const [newTargetDesc, setNewTargetDesc] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Fetch workspaces from the Fastify backend on mount
  const fetchWorkspaces = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/v1/workspaces', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setWorkspaces(data);
      }
    } catch (err) {
      console.error('Failed to fetch workspaces from backend', err);
    }
  };

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  const handleCreateTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch('http://localhost:3000/api/v1/workspaces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newTargetName, description: newTargetDesc })
      });
      if (res.ok) {
        await fetchWorkspaces();
        setIsModalOpen(false);
        setNewTargetName('');
        setNewTargetDesc('');
      }
    } catch (err) {
      console.error('Failed to create workspace', err);
    }
    setIsLoading(false);
  };

  // Simulated AI Feed
  const aiFeed = [
    { id: 1, text: "Normalizing Nmap scan results from Workspace Alpha", time: "Just now", status: "PROCESSING" },
    { id: 2, text: "Mapped OpenSSH 7.2p2 to MITRE T1190 (Exploit Public-Facing Application)", time: "2m ago", status: "COMPLETED" },
    { id: 3, text: "Generated C-Suite Executive Summary for Project Delta", time: "15m ago", status: "COMPLETED" }
  ];

  return (
    <div className="min-h-screen p-8 sm:p-12 font-sans bg-mesh text-[var(--color-on-surface)]">
      
      {/* HEADER */}
      <header className="mb-12 border-b border-[rgba(255,255,255,0.05)] pb-6 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-[var(--color-primary)] glow-text flex items-center gap-3">
            O.R.I.O.N.
            <span className="text-[var(--color-outline)] font-mono text-sm uppercase tracking-[0.2em] font-normal glow-text-none mt-2">v2.0.1</span>
          </h1>
          <p className="text-[var(--color-primary-container)] font-mono text-xs uppercase tracking-widest mt-1 opacity-80">Command & Control Dashboard</p>
        </div>
        <div className="text-[var(--color-primary-container)] uppercase text-xs tracking-widest font-mono font-bold border border-[var(--color-primary-container)] px-4 py-2 rounded glass-panel flex items-center gap-3 shadow-[0_0_15px_rgba(0,245,255,0.2)]">
          <div className="w-2 h-2 rounded-full bg-[var(--color-primary-container)] animate-pulse shadow-[0_0_8px_var(--color-primary-container)]"></div>
          Neural Engine Active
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
            <p className="text-5xl font-bold text-[var(--color-primary)]">3</p>
          </div>
          <div className="p-6 rounded-xl glass-panel relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-primary-container)] opacity-5 blur-[50px] group-hover:opacity-10 transition-opacity"></div>
            <h3 className="text-[var(--color-outline)] font-mono text-xs uppercase tracking-widest mb-3">AI Maps Generated</h3>
            <p className="text-5xl font-bold text-[var(--color-primary)]">14</p>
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
              <h2 className="text-sm font-mono uppercase tracking-widest text-[var(--color-primary)]">Capability Matrix</h2>
              <span className="text-[var(--color-outline)] text-xs font-mono">System Health: 100%</span>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
              <div className="border border-[rgba(255,255,255,0.05)] rounded p-4 bg-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.05)] transition-colors">
                <div className="flex justify-between items-start mb-4">
                  <h4 className="font-bold text-[var(--color-primary)]">Discovery Engine</h4>
                  <span className="text-[10px] uppercase tracking-widest px-2 py-1 bg-[rgba(0,245,255,0.1)] text-[var(--color-primary-container)] rounded">Online</span>
                </div>
                <p className="text-xs text-[var(--color-outline)]">Nmap / Amass integration ready. Capable of scanning IP ranges and domains autonomously.</p>
              </div>
              <div className="border border-[rgba(255,255,255,0.05)] rounded p-4 bg-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.05)] transition-colors">
                <div className="flex justify-between items-start mb-4">
                  <h4 className="font-bold text-[var(--color-primary)]">AI Analyzer</h4>
                  <span className="text-[10px] uppercase tracking-widest px-2 py-1 bg-[rgba(0,245,255,0.1)] text-[var(--color-primary-container)] rounded border border-[var(--color-primary-container)] shadow-[0_0_10px_rgba(0,245,255,0.2)]">Active</span>
                </div>
                <p className="text-xs text-[var(--color-outline)]">Powered by Hugging Face Llama-3. Listening on EventBus for MITRE ATT&CK mapping.</p>
              </div>
              <div className="border border-[rgba(255,255,255,0.05)] rounded p-4 bg-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.05)] transition-colors">
                <div className="flex justify-between items-start mb-4">
                  <h4 className="font-bold text-[var(--color-primary)]">Tactical Reporter</h4>
                  <span className="text-[10px] uppercase tracking-widest px-2 py-1 bg-[rgba(0,245,255,0.1)] text-[var(--color-primary-container)] rounded">Online</span>
                </div>
                <p className="text-xs text-[var(--color-outline)]">Auto-generating C-Suite Summaries and low-level Red Team exploit paths via AI.</p>
              </div>
              <div className="border border-[rgba(255,255,255,0.05)] rounded p-4 bg-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.05)] transition-colors">
                <div className="flex justify-between items-start mb-4">
                  <h4 className="font-bold text-[var(--color-primary)]">Exploit Recommender</h4>
                  <span className="text-[10px] uppercase tracking-widest px-2 py-1 bg-[rgba(0,245,255,0.1)] text-[var(--color-primary-container)] rounded">Online</span>
                </div>
                <p className="text-xs text-[var(--color-outline)]">Generates Metasploit & Nuclei payload recommendations based on MITRE mappings.</p>
              </div>
            </div>
          </section>

          {/* AI THREAT FEED */}
          <section className="rounded-xl glass-panel overflow-hidden flex flex-col">
            <div className="p-5 border-b border-[rgba(255,255,255,0.05)] bg-[rgba(0,0,0,0.3)]">
              <h2 className="text-sm font-mono uppercase tracking-widest text-[var(--color-primary)]">Live AI Feed</h2>
            </div>
            <div className="p-4 flex-1 overflow-y-auto">
              <ul className="space-y-4">
                {aiFeed.map(item => (
                  <li key={item.id} className="text-sm flex gap-3 relative pl-4 border-l border-[rgba(255,255,255,0.1)] before:content-[''] before:absolute before:w-2 before:h-2 before:rounded-full before:-left-[4.5px] before:top-1.5 before:bg-[var(--color-primary-container)]">
                    <div className="flex-1">
                      <p className="text-[var(--color-on-surface)] leading-relaxed">{item.text}</p>
                      <div className="flex justify-between mt-2">
                        <span className="text-[10px] font-mono text-[var(--color-outline)] uppercase">{item.time}</span>
                        <span className={`text-[10px] font-mono uppercase ${item.status === 'PROCESSING' ? 'text-[var(--color-secondary)]' : 'text-[var(--color-primary-container)]'}`}>{item.status}</span>
                      </div>
                    </div>
                  </li>
                ))}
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
                <p className="text-xs text-[var(--color-outline)] mt-2 opacity-70">The SQLite database is fresh. Create a target to begin reconnaissance.</p>
              </div>
            ) : (
              <ul className="divide-y divide-[rgba(255,255,255,0.05)]">
                {workspaces.map((w: any) => (
                  <li key={w.id} className="p-5 hover:bg-[rgba(255,255,255,0.02)] transition-colors flex justify-between items-center group">
                    <div>
                      <h4 className="font-bold text-[var(--color-primary)] text-lg">{w.name}</h4>
                      <p className="text-xs text-[var(--color-outline)] mt-1 font-mono">{w.id} | {w.description}</p>
                    </div>
                    <div className="flex items-center gap-6">
                      <span className="font-mono text-xs text-[var(--color-secondary)] uppercase px-3 py-1 bg-[rgba(255,179,178,0.1)] rounded">{w.status}</span>
                      <button className="text-[10px] uppercase font-mono tracking-widest text-[var(--color-outline)] hover:text-[var(--color-primary-container)] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2">
                        Generate Report &rarr;
                      </button>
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
                  placeholder="e.g. 192.168.1.100"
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
