import React, { useState, useEffect, useRef, useMemo } from 'react';
import { db } from './firebase'; // Import your config
import { ref, onValue, push, set, serverTimestamp } from 'firebase/database';
import { Activity, PauseOctagon, Play, Database, Save, WifiOff } from 'lucide-react';

/* --- HELPER HOOKS --- */

// Hook to manage LocalStorage with JSON parsing
function useStickyState(key, defaultValue) {
  const [value, setValue] = useState(() => {
    const stickyValue = window.localStorage.getItem(key);
    return stickyValue !== null ? JSON.parse(stickyValue) : defaultValue;
  });

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

/* --- THE CORE LOGIC HOOK --- */

const useUniverse = (universeName) => {
  // 1. Persistent State
  const [page, setPage] = useStickyState(`nebula_${universeName}_page`, 1);
  const [scrollPos, setScrollPos] = useStickyState(`nebula_${universeName}_scroll`, 0);
  const [isFrozen, setIsFrozen] = useStickyState(`nebula_${universeName}_frozen`, false);

  // 2. React State
  const [displayData, setDisplayData] = useState([]); // What the user SEES
  const [isPulseActive, setIsPulseActive] = useState(false);
  const [totalItems, setTotalItems] = useState(0);

  // 3. Refs for Buffer & Logic
  const realDataRef = useRef([]); // The actual latest data from DB
  const bufferRef = useRef([]);   // Items waiting in the "Temporal Buffer"
  const listRef = useRef(null);   // For scroll restoration
  
  const ITEMS_PER_PAGE = 5;

  // 4. Realtime Connection
  useEffect(() => {
    const universeRef = ref(db, universeName);
    
    // Listen for value changes
    const unsubscribe = onValue(universeRef, (snapshot) => {
      const rawData = snapshot.val();
      const parsedData = rawData 
        ? Object.entries(rawData).map(([key, val]) => ({ id: key, ...val })).reverse() 
        : [];

      // Always update the 'truth' ref
      realDataRef.current = parsedData;
      setTotalItems(parsedData.length);

      // TRIGGER PULSE (Visual feedback)
      setIsPulseActive(true);
      setTimeout(() => setIsPulseActive(false), 800);

      if (isFrozen) {
        // LOGIC: If frozen, calculate diff and store in buffer
        // (Simplified: We store the whole new state as the pending state)
        bufferRef.current = parsedData;
      } else {
        // LOGIC: If time flows, update UI immediately
        setDisplayData(parsedData);
      }
    });

    return () => unsubscribe();
  }, [universeName, isFrozen]);

  // 5. Handle Unfreeze (Flush Buffer)
  const toggleFreeze = () => {
    if (isFrozen) {
      // We are unfreezing: Flush the buffer to the UI
      if (bufferRef.current.length > 0) {
        setDisplayData(bufferRef.current);
        bufferRef.current = []; // Clear buffer
      } else {
        // If nothing in buffer, sync with real data just in case
        setDisplayData(realDataRef.current);
      }
    }
    setIsFrozen(!isFrozen);
  };

  // 6. Scroll Restoration
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = scrollPos;
    }
  }, [universeName]); // Restore when tab changes

  const handleScroll = (e) => {
    setScrollPos(e.target.scrollTop);
  };

  // 7. Pagination Logic (Client-side slicing for smooth animations)
  const paginatedData = useMemo(() => {
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    return displayData.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [displayData, page]);

  return {
    data: paginatedData,
    totalItems,
    page,
    setPage,
    totalPages: Math.ceil(totalItems / ITEMS_PER_PAGE),
    isFrozen,
    toggleFreeze,
    isPulseActive,
    listRef,
    handleScroll,
    pendingUpdatesCount: isFrozen ? Math.abs(realDataRef.current.length - displayData.length) : 0
  };
};

/* --- UI COMPONENTS --- */

const CreateItem = ({ universeName }) => {
  const [input, setInput] = useState('');

  const handleAdd = () => {
    if (!input.trim()) return;
    const universeRef = ref(db, universeName);
    const newItemRef = push(universeRef);
    set(newItemRef, {
      content: input,
      timestamp: Date.now(),
      status: 'active'
    });
    setInput('');
  };

  return (
    <div className="flex gap-2 mb-4">
      <input 
        type="text" 
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={`Add new entity to ${universeName}...`}
        className="flex-1 bg-black/30 border border-green-900/50 text-green-400 p-2 rounded focus:outline-none focus:border-green-400 font-mono"
      />
      <button 
        onClick={handleAdd}
        className="bg-green-900/20 border border-green-500 text-green-400 px-4 py-2 rounded hover:bg-green-500 hover:text-black transition-all font-mono uppercase text-sm"
      >
        <Save size={16} className="inline mr-2"/> Inject
      </button>
    </div>
  );
};

const UniverseTab = ({ name, isActive }) => {
  const { 
    data, page, setPage, totalPages, isFrozen, toggleFreeze, 
    isPulseActive, listRef, handleScroll, pendingUpdatesCount 
  } = useUniverse(name);

  if (!isActive) return null;

  return (
    <div className="animate-in fade-in zoom-in-95 duration-300 h-full flex flex-col">
      {/* Control Bar */}
      <div className="flex justify-between items-center mb-4 p-2 bg-black/40 border-l-2 border-green-500">
        <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full transition-all duration-500 ${isPulseActive ? 'bg-green-400 shadow-[0_0_10px_#4ade80]' : 'bg-gray-800'}`}></div>
            <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">Live Stream</span>
        </div>
        
        <button 
          onClick={toggleFreeze}
          className={`flex items-center gap-2 px-3 py-1 rounded border transition-all ${
            isFrozen 
              ? 'border-red-500 text-red-400 bg-red-900/10' 
              : 'border-blue-500 text-blue-400 bg-blue-900/10'
          }`}
        >
          {isFrozen ? <PauseOctagon size={16} /> : <Play size={16} />}
          <span className="font-mono text-xs uppercase">
            {isFrozen ? 'Temporal Freeze' : 'Time Flowing'}
          </span>
        </button>
      </div>

      {isFrozen && pendingUpdatesCount > 0 && (
         <div className="mb-2 text-center">
            <span className="text-xs font-mono text-yellow-400 bg-yellow-900/20 px-2 py-1 rounded border border-yellow-700">
               ⚠ {pendingUpdatesCount} updates buffered in stasis
            </span>
         </div>
      )}

      <CreateItem universeName={name} />

      {/* The List */}
      <div 
        ref={listRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar min-h-[300px]"
      >
        {data.length === 0 ? (
            <div className="text-gray-600 font-mono text-center mt-10">Void Detected.</div>
        ) : (
            data.map((item) => (
            <div key={item.id} className="p-3 border border-gray-800 bg-gray-900/50 hover:border-green-500/50 transition-colors group">
                <div className="flex justify-between items-start">
                    <span className="font-mono text-gray-300">{item.content}</span>
                    <span className="text-[10px] text-gray-600 font-mono uppercase">
                        {new Date(item.timestamp).toLocaleTimeString()}
                    </span>
                </div>
                <div className="h-0.5 w-0 group-hover:w-full bg-green-500 transition-all duration-700 mt-2 opacity-50"></div>
            </div>
            ))
        )}
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-4 pt-2 border-t border-gray-800">
        <button 
            disabled={page === 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
            className="text-xs font-mono text-green-400 disabled:opacity-30 hover:underline"
        >
            [PREV SECTOR]
        </button>
        <span className="text-xs font-mono text-gray-500">
            PAGE {page} / {totalPages || 1}
        </span>
        <button 
            disabled={page >= totalPages}
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            className="text-xs font-mono text-green-400 disabled:opacity-30 hover:underline"
        >
            [NEXT SECTOR]
        </button>
      </div>
    </div>
  );
};

export default function NebulaVault() {
  const [activeTab, setActiveTab] = useStickyState('nebula_active_tab', 'Artifacts');
  const tabs = ['Artifacts', 'Creatures', 'Logs'];

  return (
    <div className="min-h-screen bg-black text-gray-200 p-8 flex items-center justify-center font-sans">
      <div className="w-full max-w-2xl border border-gray-800 bg-gray-950 p-1 relative shadow-[0_0_50px_-12px_rgba(0,255,100,0.1)]">
        
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-gray-800 mb-4">
            <Database className="text-green-500" />
            <h1 className="text-2xl font-bold tracking-tighter text-white">NEBULA<span className="text-green-500">VAULT</span></h1>
            <div className="ml-auto flex gap-2">
                <div className="h-2 w-2 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-[10px] text-gray-500 font-mono uppercase">System Online</span>
            </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1 mb-6 px-4">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 text-sm font-mono border-b-2 transition-all hover:bg-white/5 ${
                activeTab === tab 
                  ? 'border-green-500 text-green-400 bg-green-900/10' 
                  : 'border-transparent text-gray-600'
              }`}
            >
              //{tab.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="px-4 pb-4 h-[500px]">
          {tabs.map(tab => (
             <UniverseTab key={tab} name={tab} isActive={activeTab === tab} />
          ))}
        </div>

      </div>
    </div>
  );
}
