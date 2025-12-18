export interface League {
  idLeague: string;
  strLeague: string;
  strSport: string;
  strBadge?: string;
  strCountry?: string;
  strDescriptionEN?: string;
  strCurrentSeason?: string;
  isCustom?: boolean;
}

export interface Team {
  idTeam: string;
  strTeam: string;
  strBadge?: string;
  strLeague: string;
  idLeague: string;
  strCountry?: string;
  strDescriptionEN?: string;
  strManager?: string;
  strStadium?: string;
  strStadiumThumb?: string;
  intFormedYear?: string;
}

export interface SportEvent {
  idEvent: string;
  strEvent: string;
  strFilename?: string;
  idLeague: string;
  strLeague: string;
  dateEvent: string;
  strTime: string;
  strHomeTeam: string;
  strAwayTeam: string;
  idHomeTeam: string;
  idAwayTeam: string;
  intHomeScore: string | null;
  intAwayScore: string | null;
  strStatus?: string;
  strHomeTeamBadge?: string;
  strAwayTeamBadge?: string;
  strVideo?: string;
  strThumb?: string;
}

export interface LiveScore {
  idLiveScore: string;
  strLeague: string;
  strHomeTeam: string;
  strAwayTeam: string;
  intHomeScore: string;
  intAwayScore: string;
  strStatus: string;
  strProgress: string;
  strEventTime?: string;
}

export interface Player {
  idPlayer: string;
  strPlayer: string;
  strTeam: string;
  strPosition: string;
  strThumb?: string;
  strNationality?: string;
  strHeight?: string;
  strWeight?: string;
}

export type Page = 'home' | 'leagues' | 'leagueDetail' | 'teamDetail' | 'livescores';
export type Tab = 'overview' | 'teams' | 'schedules';
