import React from 'react';
import { SportEvent } from '../types';

interface EventCardProps {
    event: SportEvent;
    onClick?: () => void;
}

export const EventCard: React.FC<EventCardProps> = ({ event, onClick }) => {
    const isFinished = event.intHomeScore !== null;
    const eventDate = new Date(event.dateEvent);

    return (
        <div 
          onClick={onClick}
          className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer group"
        >
          {/* Header */}
          <div className="px-4 pt-4 pb-2 flex justify-between items-center text-xs font-bold uppercase tracking-wide text-slate-400">
            <span>{event.strLeague}</span>
            <span className={isFinished ? 'text-slate-400' : 'text-blue-600'}>
              {isFinished ? "Full Time" : `${event.strTime.slice(0,5)}`}
            </span>
          </div>
          
          {/* Body */}
          <div className="px-4 pb-4 flex items-center justify-between">
            {/* Home Team */}
            <div className="flex flex-col items-center flex-1 text-center">
              <div className="w-12 h-12 mb-2 flex items-center justify-center">
                {event.strHomeTeamBadge ? (
                  <img src={event.strHomeTeamBadge} alt={event.strHomeTeam} className="max-w-full max-h-full object-contain" />
                ) : (
                  <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 font-bold text-sm">
                    {event.strHomeTeam.charAt(0)}
                  </div>
                )}
              </div>
              <span className="text-sm font-bold text-slate-800 leading-tight">{event.strHomeTeam}</span>
            </div>

            {/* Score/VS */}
            <div className="flex flex-col items-center px-4">
              {isFinished ? (
                <div className="text-2xl font-black text-slate-900 tracking-tight">
                  {event.intHomeScore} - {event.intAwayScore}
                </div>
              ) : (
                <div className="bg-slate-100 text-slate-600 px-3 py-1 rounded text-xs font-bold">
                  VS
                </div>
              )}
              <div className="text-[10px] font-bold text-slate-400 uppercase mt-2">
                {eventDate.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
              </div>
            </div>

            {/* Away Team */}
            <div className="flex flex-col items-center flex-1 text-center">
              <div className="w-12 h-12 mb-2 flex items-center justify-center">
                {event.strAwayTeamBadge ? (
                  <img src={event.strAwayTeamBadge} alt={event.strAwayTeam} className="max-w-full max-h-full object-contain" />
                ) : (
                  <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 font-bold text-sm">
                    {event.strAwayTeam.charAt(0)}
                  </div>
                )}
              </div>
              <span className="text-sm font-bold text-slate-800 leading-tight">{event.strAwayTeam}</span>
            </div>
          </div>
          
          {/* Footer Highlights */}
          {(event.strVideo || onClick) && (
            <div className="bg-slate-50 border-t border-slate-100 py-2 text-center">
              <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 flex items-center justify-center gap-1 group-hover:text-blue-700">
                {onClick ? (
                    <>
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        AI Analysis Available
                    </>
                ) : (
                    <>
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" /></svg>
                        Highlights
                    </>
                )}
              </span>
            </div>
          )}
        </div>
    );
};
