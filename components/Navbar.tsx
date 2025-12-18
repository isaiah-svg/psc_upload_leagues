import React from 'react';
import { Page } from '../types';

interface NavbarProps {
    onSearch: (query: string) => void;
    onNavigate: (page: Page) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onSearch, onNavigate }) => {
    return (
        <header className="bg-white border-b border-slate-200 px-4 py-6 sticky top-0 z-30">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
                
                {/* Brand */}
                <div 
                  className="flex items-center text-xl font-black italic uppercase tracking-tighter text-slate-900 cursor-pointer"
                  onClick={() => onNavigate('home')}
                >
                  <div className="bg-blue-600 text-white p-2 rounded-lg mr-3 flex items-center justify-center shadow-lg shadow-blue-500/30">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <span>
                    Elite<span className="text-blue-600">Sports</span>
                  </span>
                </div>

                {/* Search */}
                <div className="flex-1 max-w-lg relative group">
                  <input
                    type="text"
                    placeholder="Search teams, leagues..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-12 pr-4 text-sm font-medium outline-none transition-all focus:bg-white focus:ring-2 focus:ring-blue-100 focus:border-blue-500 placeholder:text-slate-400"
                    onChange={(e) => onSearch(e.target.value)}
                  />
                  <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-blue-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <button 
                    onClick={() => onNavigate('livescores')}
                    className="px-4 py-2 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-lg text-xs font-black uppercase tracking-widest flex items-center transition-colors"
                  >
                    <span className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse-custom"></span>
                    Live
                  </button>
                  <button 
                    onClick={() => onNavigate('home')}
                    className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-500/30 hover:shadow-blue-600/40"
                  >
                    Dashboard
                  </button>
                </div>
            </div>
        </header>
    );
};
