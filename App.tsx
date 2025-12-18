import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { SportsApi } from './services/api';
import { League, Team, SportEvent, LiveScore, Player, Page, Tab } from './types';
import { EventCard } from './components/EventCard';
import { getMatchAnalysis, getTeamInsight } from './services/geminiService';
import { CUSTOM_DIVISIONS, CUSTOM_TEAMS, CUSTOM_SCHEDULES } from './constants';

const App: React.FC = () => {
    const [currentPage, setCurrentPage] = useState<Page>('home');
    const [activeTab, setActiveTab] = useState<Tab>('overview');
    const [scheduleFilter, setScheduleFilter] = useState<string>('all');

    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<{ leagues: League[], teams: Team[] }>({ leagues: [], teams: [] });
    const [featuredLeagues, setFeaturedLeagues] = useState<League[]>([]);
    const [liveScores, setLiveScores] = useState<LiveScore[]>([]);
    const [selectedLeague, setSelectedLeague] = useState<League | null>(null);
    const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
    const [leagueTeams, setLeagueTeams] = useState<Team[]>([]);
    const [nextMatches, setNextMatches] = useState<SportEvent[]>([]);
    const [prevMatches, setPrevMatches] = useState<SportEvent[]>([]);
    const [loading, setLoading] = useState(false);
    const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
    const [aiInsight, setAiInsight] = useState<string | null>(null);

    // Initialize data
    useEffect(() => {
        // Only use custom divisions as requested
        setFeaturedLeagues(CUSTOM_DIVISIONS);
        setLiveScores([]); // Remove global live scores
        setLoading(false);
    }, []);

    // Search Logic
    useEffect(() => {
        if (!searchQuery.trim()) {
            setSearchResults({ leagues: [], teams: [] });
            return;
        }

        const timer = setTimeout(() => {
            const query = searchQuery.toLowerCase();
            
            // Search local custom data only
            const matchedLeagues = CUSTOM_DIVISIONS.filter(l => 
                l.strLeague.toLowerCase().includes(query)
            );

            const allCustomTeams = Object.values(CUSTOM_TEAMS).flat();
            const matchedTeams = allCustomTeams.filter(t => 
                t.strTeam.toLowerCase().includes(query)
            );

            setSearchResults({
                leagues: matchedLeagues,
                teams: matchedTeams
            });
        }, 300);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    const handleLeagueClick = async (id: string) => {
        setLoading(true);
        setCurrentPage('leagueDetail');
        setActiveTab('overview');
        setScheduleFilter('all');
        setAiAnalysis(null);
        setSearchQuery(''); // Clear search on navigation

        const customLeague = CUSTOM_DIVISIONS.find(l => l.idLeague === id);
        if (customLeague) {
            setSelectedLeague(customLeague);
            setLeagueTeams(CUSTOM_TEAMS[id] || []);
            const allSchedules = CUSTOM_SCHEDULES[id] || [];
            setNextMatches(allSchedules.filter(s => s.intHomeScore === null));
            setPrevMatches(allSchedules.filter(s => s.intHomeScore !== null));
        } else {
            // Fallback for strict typing, though technically unreachable with current restrictions
            const [details, teams, next, prev] = await Promise.all([
                SportsApi.getLeagueDetails(id),
                SportsApi.getTeamsInLeague(id),
                SportsApi.getLeagueScheduleNext(id),
                SportsApi.getLeagueSchedulePrevious(id)
            ]);
            setSelectedLeague(details.lookup?.[0] || null);
            setLeagueTeams(teams.list || []);
            setNextMatches(next.schedule || []);
            setPrevMatches(prev.schedule || []);
        }
        setLoading(false);
    };

    const handleTeamClick = async (id: string) => {
        setLoading(true);
        setCurrentPage('teamDetail');
        setAiInsight(null);
        setSearchQuery('');

        let team: Team | null = null;
        // Check custom teams first
        for (const list of Object.values(CUSTOM_TEAMS)) {
            const found = list.find(t => t.idTeam === id);
            if (found) { team = found; break; }
        }

        if (team) {
            setSelectedTeam(team);
            const leagueId = team.idLeague;
            const schedules = CUSTOM_SCHEDULES[leagueId] || [];
            const teamSchedules = schedules.filter(s => s.idHomeTeam === id || s.idAwayTeam === id);
            setNextMatches(teamSchedules.filter(s => s.intHomeScore === null));
            setPrevMatches(teamSchedules.filter(s => s.intHomeScore !== null));
        } else {
             // Fallback for strict typing, though technically unreachable
            const [details, next, prev] = await Promise.all([
                SportsApi.getTeamDetails(id),
                SportsApi.getTeamScheduleNext(id),
                SportsApi.getTeamSchedulePrevious(id)
            ]);
            team = details.lookup?.[0] || null;
            setSelectedTeam(team);
            setNextMatches(next.schedule || []);
            setPrevMatches(prev.schedule || []);
        }

        if (team) {
            setLoading(true); // Keep loading while getting insight
            const insight = await getTeamInsight(team.strTeam, team.strDescriptionEN || team.strTeam);
            setAiInsight(insight);
            setLoading(false);
        } else {
            setLoading(false);
        }
    };

    const generateAnalysis = async (event: SportEvent) => {
        setAiAnalysis("Consulting Elite AI Analyst...");
        const analysis = await getMatchAnalysis(event.strEvent, event.strHomeTeam, event.strAwayTeam);
        setAiAnalysis(analysis);
    };

    const filteredMatches = useMemo(() => {
        const all = [...prevMatches, ...nextMatches];
        // Sort by date usually, but here just filter
        const filtered = scheduleFilter === 'all' 
            ? all 
            : all.filter(m => m.idHomeTeam === scheduleFilter || m.idAwayTeam === scheduleFilter);
        return filtered;
    }, [scheduleFilter, prevMatches, nextMatches]);

    return (
        <div className="bg-slate-50 min-h-screen text-slate-900 pb-12 font-sans">
            <Navbar onSearch={setSearchQuery} onNavigate={(page) => setCurrentPage(page)} />

            <main className="max-w-7xl mx-auto px-4 mt-8 relative min-h-[500px]">
                {loading && (
                    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center rounded-xl">
                        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                )}

                {/* Back Navigation */}
                {currentPage !== 'home' && !searchQuery && (
                    <button 
                        onClick={() => setCurrentPage('home')}
                        className="mb-6 px-4 py-2 bg-white hover:bg-slate-100 text-slate-600 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center transition-all border border-slate-200 shadow-sm"
                    >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                        </svg>
                        Back to Dashboard
                    </button>
                )}

                {/* Search Results */}
                {searchQuery && (
                    <div className="space-y-6">
                        <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">Search Results</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {searchResults.leagues.map(league => (
                                <div key={league.idLeague} onClick={() => handleLeagueClick(league.idLeague)} className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer flex items-center">
                                    <div className="w-12 h-12 mr-4 flex-shrink-0">
                                        <img src={league.strBadge} alt="" className="w-full h-full object-contain" />
                                    </div>
                                    <span className="font-bold text-slate-800">{league.strLeague}</span>
                                </div>
                            ))}
                            {searchResults.teams.map(team => (
                                <div key={team.idTeam} onClick={() => handleTeamClick(team.idTeam)} className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer flex items-center">
                                    <div className="w-12 h-12 mr-4 flex-shrink-0">
                                        <img src={team.strBadge} alt="" className="w-full h-full object-contain" />
                                    </div>
                                    <span className="font-bold text-slate-800">{team.strTeam}</span>
                                </div>
                            ))}
                            {searchResults.teams.length === 0 && searchResults.leagues.length === 0 && <p className="text-slate-500">No results found matching "{searchQuery}"</p>}
                        </div>
                    </div>
                )}

                {/* Home Page */}
                {!searchQuery && currentPage === 'home' && (
                    <div className="space-y-12">
                        {/* Featured Leagues */}
                        <section>
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">My Division</h2>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                {featuredLeagues.map(league => (
                                    <div 
                                        key={league.idLeague}
                                        onClick={() => handleLeagueClick(league.idLeague)}
                                        className={`group p-6 rounded-2xl flex flex-col items-center text-center cursor-pointer transition-all border hover:-translate-y-1 shadow-sm hover:shadow-lg ${
                                            league.isCustom 
                                            ? 'bg-blue-600 border-blue-600 text-white' 
                                            : 'bg-white border-slate-200 text-slate-800 hover:border-blue-400'
                                        }`}
                                    >
                                        <div className="w-16 h-16 mb-4 transition-transform group-hover:scale-110">
                                            <img src={league.strBadge} className="w-full h-full object-contain" alt="" />
                                        </div>
                                        <span className="text-[11px] font-black uppercase tracking-wider leading-tight">
                                            {league.strLeague}
                                        </span>
                                        {league.isCustom && <span className="mt-2 text-[10px] bg-white/20 px-2 py-0.5 rounded text-white font-medium">Men's</span>}
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Live Scores */}
                        {liveScores.length > 0 && (
                            <section>
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse-custom"></div>
                                    <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">Global Live Stats</h2>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                    {liveScores.slice(0, 4).map(score => (
                                        <div key={score.idLiveScore} className="bg-white p-5 rounded-xl border border-slate-200 border-b-4 border-b-blue-600 shadow-sm">
                                            <div className="flex justify-between items-center mb-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
                                                <span>{score.strLeague}</span>
                                                <span className="text-red-500">{score.strProgress}'</span>
                                            </div>
                                            <div className="space-y-3">
                                                <div className="flex justify-between items-center text-sm font-bold">
                                                    <span>{score.strHomeTeam}</span>
                                                    <span className="text-lg text-slate-900">{score.intHomeScore}</span>
                                                </div>
                                                <div className="flex justify-between items-center text-sm font-bold">
                                                    <span>{score.strAwayTeam}</span>
                                                    <span className="text-lg text-slate-900">{score.intAwayScore}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                )}

                {/* League Detail */}
                {!searchQuery && currentPage === 'leagueDetail' && selectedLeague && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Hero */}
                        <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-xl flex flex-col md:flex-row items-center text-center md:text-left gap-8">
                            <div className="w-32 h-32 bg-white/10 rounded-full p-4 flex-shrink-0 backdrop-blur-sm">
                                <img src={selectedLeague.strBadge} className="w-full h-full object-contain" alt="" />
                            </div>
                            <div>
                                <h1 className="text-4xl font-black uppercase tracking-tighter mb-2">{selectedLeague.strLeague}</h1>
                                <p className="text-slate-400 max-w-2xl text-sm font-medium leading-relaxed">{selectedLeague.strDescriptionEN?.substring(0, 300)}...</p>
                                {selectedLeague.isCustom && (
                                    <span className="inline-block mt-4 bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded">Men's</span>
                                )}
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="flex overflow-x-auto border-b border-slate-200 space-x-8 pb-px">
                            {(['overview', 'teams', 'schedules'] as Tab[]).map(t => (
                                <button 
                                    key={t} onClick={() => setActiveTab(t)}
                                    className={`pb-4 text-xs font-black uppercase tracking-widest transition-colors border-b-2 whitespace-nowrap ${
                                        activeTab === t ? 'text-blue-600 border-blue-600' : 'text-slate-400 border-transparent hover:text-slate-600'
                                    }`}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>

                        {/* Content */}
                        {activeTab === 'schedules' && (
                            <div className="space-y-6">
                                <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                                    <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">Filter By Team</span>
                                    <select 
                                        value={scheduleFilter}
                                        onChange={(e) => setScheduleFilter(e.target.value)}
                                        className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-xs font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-100 min-w-[200px]"
                                    >
                                        <option value="all">Complete Schedule</option>
                                        {leagueTeams.map(t => <option key={t.idTeam} value={t.idTeam}>{t.strTeam}</option>)}
                                    </select>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {filteredMatches.map(m => <EventCard key={m.idEvent} event={m} onClick={() => generateAnalysis(m)} />)}
                                </div>
                                {/* AI Box */}
                                {aiAnalysis && (
                                    <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-6 rounded-2xl shadow-lg shadow-blue-500/30 transform transition-all animate-[slideDown_0.3s_ease-out]">
                                        <h3 className="text-xs font-black uppercase tracking-widest mb-3 flex items-center text-blue-100">
                                            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"/></svg>
                                            Elite AI Analysis
                                        </h3>
                                        <div className="text-sm leading-relaxed opacity-95" dangerouslySetInnerHTML={{ __html: aiAnalysis.replace(/\n/g, '<br/>') }} />
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'teams' && (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                {leagueTeams.map(team => (
                                    <div key={team.idTeam} onClick={() => handleTeamClick(team.idTeam)} className="bg-white p-6 rounded-xl border border-slate-200 hover:border-blue-500 hover:shadow-lg transition-all cursor-pointer flex flex-col items-center text-center group">
                                        <div className="w-16 h-16 mb-4 group-hover:scale-110 transition-transform">
                                            <img src={team.strBadge} className="w-full h-full object-contain" alt="" />
                                        </div>
                                        <span className="text-[11px] font-black uppercase tracking-wide text-slate-800">{team.strTeam}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {activeTab === 'overview' && (
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-2 space-y-6">
                                    <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Latest History</h3>
                                    {prevMatches.slice(0, 3).map(m => <EventCard key={m.idEvent} event={m} />)}
                                </div>
                                <div className="bg-white p-6 rounded-xl border border-slate-200 h-fit">
                                    <h3 className="text-sm font-black uppercase tracking-widest text-slate-800 mb-6">Division Stats</h3>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                                            <span className="text-xs font-bold text-slate-400">Season Status</span>
                                            <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded">Active</span>
                                        </div>
                                        <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                                            <span className="text-xs font-bold text-slate-400">Participants</span>
                                            <span className="text-xs font-bold text-slate-800">{leagueTeams.length}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs font-bold text-slate-400">Source</span>
                                            <span className="text-xs font-bold text-slate-800">{selectedLeague.isCustom ? 'Men\'s' : 'TheSportsDB'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Team Detail */}
                {!searchQuery && currentPage === 'teamDetail' && selectedTeam && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-gradient-to-r from-blue-600 to-blue-500 text-white p-8 rounded-2xl shadow-lg flex flex-col md:flex-row items-center gap-8">
                            <div className="w-32 h-32 bg-white/20 rounded-xl p-4 flex items-center justify-center backdrop-blur-md shadow-inner">
                                <img src={selectedTeam.strBadge} className="w-full h-full object-contain" alt="" />
                            </div>
                            <div className="text-center md:text-left">
                                <h1 className="text-4xl font-black uppercase tracking-tighter mb-2">{selectedTeam.strTeam}</h1>
                                <span className="inline-block bg-blue-800/50 text-blue-100 border border-blue-400/30 px-3 py-1 rounded text-[10px] font-black uppercase tracking-widest">
                                    {selectedTeam.strLeague}
                                </span>
                            </div>
                        </div>

                        {aiInsight && (
                            <div className="bg-white border-l-4 border-blue-600 p-6 rounded-r-xl shadow-sm">
                                <h3 className="text-xs font-black uppercase tracking-widest text-blue-600 mb-2">Team Identity Insight</h3>
                                <div className="text-sm text-slate-600 leading-relaxed font-medium" dangerouslySetInnerHTML={{ __html: aiInsight.replace(/\n/g, '<br/>') }} />
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-4">Upcoming Schedule</h3>
                                <div className="space-y-4">
                                    {nextMatches.length > 0 ? nextMatches.map(m => <EventCard key={m.idEvent} event={m} />) : <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-400 text-sm font-bold">No upcoming matches scheduled.</div>}
                                </div>
                            </div>
                            <div>
                                <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-4">Recent Results</h3>
                                <div className="space-y-4 opacity-80 hover:opacity-100 transition-opacity">
                                    {prevMatches.map(m => <EventCard key={m.idEvent} event={m} />)}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Live Scores Page */}
                {!searchQuery && currentPage === 'livescores' && (
                    <div className="space-y-8">
                        <div className="flex items-center justify-between">
                            <h1 className="text-3xl font-black uppercase tracking-tighter text-slate-900">
                                Match <span className="text-blue-600">Sync</span>
                            </h1>
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse-custom"></span>
                                <span className="text-xs font-bold uppercase text-red-500 tracking-widest">Live Updates</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {liveScores.length > 0 ? liveScores.map(score => (
                                <div key={score.idLiveScore} className="bg-white p-6 rounded-2xl border border-slate-200 border-b-4 border-b-blue-600 shadow-md hover:shadow-lg transition-all">
                                    <div className="flex justify-between items-center mb-6">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 truncate max-w-[60%]">{score.strLeague}</span>
                                        <div className="flex items-center gap-2 text-red-500 bg-red-50 px-2 py-1 rounded">
                                            <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></span>
                                            <span className="text-[10px] font-black uppercase tracking-wider">{score.strProgress}'</span>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center group">
                                            <span className="text-sm font-bold text-slate-700">{score.strHomeTeam}</span>
                                            <span className="text-2xl font-black text-slate-900 bg-slate-50 px-3 py-1 rounded group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">{score.intHomeScore}</span>
                                        </div>
                                        <div className="flex justify-between items-center group">
                                            <span className="text-sm font-bold text-slate-700">{score.strAwayTeam}</span>
                                            <span className="text-2xl font-black text-slate-900 bg-slate-50 px-3 py-1 rounded group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">{score.intAwayScore}</span>
                                        </div>
                                    </div>
                                </div>
                            )) : (
                                <div className="col-span-full text-center py-20 bg-white rounded-2xl border border-slate-200 border-dashed">
                                    <p className="text-slate-400 font-bold">No active live syncs found.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default App;