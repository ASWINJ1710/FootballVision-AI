import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Edit3,
  Film,
  MapPin,
  Plus,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import { createMatch, fetchMatches, updateMatch } from '../api/matches';
import { DEMO_MATCHES } from '../data/demoData';
import type { Match } from '../types';
import { DataSourceBadge, MatchStatusBadge } from '../components/common/StatusBadge';

export const MatchesPage: React.FC = () => {
  const [matches, setMatches] = useState<Match[]>(DEMO_MATCHES);
  const [isLive, setIsLive] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selected, setSelected] = useState<Match | null>(DEMO_MATCHES[0]);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [formTitle, setFormTitle] = useState('');
  const [formCompetition, setFormCompetition] = useState('');
  const [formVenue, setFormVenue] = useState('');
  const [formDate, setFormDate] = useState('2026-03-16');
  const [formHomeName, setFormHomeName] = useState('');
  const [formHomeFormation, setFormHomeFormation] = useState('4-3-3');
  const [formAwayName, setFormAwayName] = useState('');
  const [formAwayFormation, setFormAwayFormation] = useState('4-2-3-1');

  useEffect(() => {
    void (async () => {
      const res = await fetchMatches();
      if (res.isLive && res.matches.length > 0) {
        setMatches(res.matches);
        setSelected(res.matches[0]);
        setIsLive(true);
      }
    })();
  }, []);

  const openCreateModal = () => {
    setFormTitle('');
    setFormCompetition('Premier League');
    setFormVenue('');
    setFormDate('2026-03-16');
    setFormHomeName('');
    setFormHomeFormation('4-3-3');
    setFormAwayName('');
    setFormAwayFormation('4-2-3-1');
    setModalMode('create');
  };

  const openEditModal = (m: Match) => {
    setFormTitle(m.title);
    setFormCompetition(m.competition);
    setFormVenue(m.venue);
    setFormDate(m.matchDate);
    setFormHomeName(m.homeTeam.name);
    setFormHomeFormation(m.homeTeam.formation);
    setFormAwayName(m.awayTeam.name);
    setFormAwayFormation(m.awayTeam.formation);
    setSelected(m);
    setModalMode('edit');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const computedTitle =
      formTitle.trim() || `${formHomeName.trim()} vs ${formAwayName.trim()}`;

    if (modalMode === 'create') {
      const payload: Omit<Match, 'id' | 'status' | 'source'> = {
        title: computedTitle,
        competition: formCompetition.trim() || 'Friendly',
        venue: formVenue.trim() || 'TBD',
        matchDate: formDate,
        durationMinutes: 90,
        homeTeam: {
          name: formHomeName.trim() || 'Home FC',
          shortName: (formHomeName.trim() || 'HOM').slice(0, 3).toUpperCase(),
          primaryColor: '#7dfaa8',
          formation: formHomeFormation,
          score: 0,
        },
        awayTeam: {
          name: formAwayName.trim() || 'Away FC',
          shortName: (formAwayName.trim() || 'AWY').slice(0, 3).toUpperCase(),
          primaryColor: '#38bdf8',
          formation: formAwayFormation,
          score: 0,
        },
        playersDetected: 0,
        possessionHome: 50,
        possessionAway: 50,
      };

      const res = await createMatch(payload);
      if (res.match) {
        setMatches((prev) => [res.match!, ...prev]);
        setSelected(res.match);
        setFeedback('Match created on Django backend.');
      } else {
        const localDemo: Match = {
          ...payload,
          id: `demo-${Date.now()}`,
          status: 'pending',
          source: 'demo',
        };
        setMatches((prev) => [localDemo, ...prev]);
        setSelected(localDemo);
        setFeedback('Backend /api/matches/ unavailable — saved to local preview list.');
      }
    } else if (modalMode === 'edit' && selected) {
      const updated: Match = {
        ...selected,
        title: computedTitle,
        competition: formCompetition,
        venue: formVenue,
        matchDate: formDate,
        homeTeam: { ...selected.homeTeam, name: formHomeName, formation: formHomeFormation },
        awayTeam: { ...selected.awayTeam, name: formAwayName, formation: formAwayFormation },
      };
      await updateMatch(selected.id, updated);
      setMatches((prev) => prev.map((m) => (m.id === selected.id ? updated : m)));
      setSelected(updated);
      setFeedback('Match metadata updated.');
    }

    setModalMode(null);
  };

  const filtered = matches.filter((m) => {
    const matchesSearch =
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.competition.toLowerCase().includes(search.toLowerCase()) ||
      m.venue.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || m.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="fv-card rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search fixture, competition, venue..."
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] py-2 pl-9 pr-3 text-sm text-white placeholder-white/40 outline-none focus:border-[#7dfaa8]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#07111e] px-3 py-2 text-xs font-semibold text-white outline-none focus:border-[#7dfaa8]"
          >
            <option value="all">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="processing">Processing</option>
            <option value="queued">Queued</option>
            <option value="pending">Pending</option>
          </select>

          <DataSourceBadge mode={isLive ? 'live' : 'demo'} />
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-[#7dfaa8] px-4 py-2 text-xs font-bold text-[#04170f] transition hover:bg-[#9ff0e2]"
        >
          <Plus className="h-4 w-4" />
          Create Match
        </button>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#7dfaa8]/30 bg-[#7dfaa8]/10 px-4 py-2.5 text-xs text-[#7dfaa8] flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)} className="text-white/60 hover:text-white">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Match Listing + Details Panel */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-3">
          {filtered.length === 0 ? (
            <div className="fv-card rounded-2xl p-10 text-center text-sm text-white/50">
              No matches found matching your filter.
            </div>
          ) : (
            filtered.map((m) => {
              const isSelected = selected?.id === m.id;
              return (
                <div
                  key={m.id}
                  onClick={() => setSelected(m)}
                  className={`fv-card rounded-2xl p-5 cursor-pointer transition-all ${
                    isSelected
                      ? 'border-[#7dfaa8]/60 bg-[#0b1f2c]'
                      : 'hover:border-white/25'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#7dfaa8]">{m.competition}</span>
                        <DataSourceBadge mode={m.source} />
                      </div>
                      <h3 className="mt-1 font-ui text-lg font-bold text-white">{m.title}</h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-white/55">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" /> {m.matchDate}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" /> {m.venue}
                        </span>
                      </div>
                    </div>
                    <MatchStatusBadge status={m.status} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-white/[0.03] p-3 border border-white/5 text-xs">
                    <div>
                      <span className="text-white/45">Home ({m.homeTeam.formation})</span>
                      <div className="font-semibold text-white mt-0.5">
                        {m.homeTeam.name} — {m.homeTeam.score}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-white/45">Away ({m.awayTeam.formation})</span>
                      <div className="font-semibold text-white mt-0.5">
                        {m.awayTeam.name} — {m.awayTeam.score}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Selected Match Details */}
        <div className="fv-card rounded-2xl p-6 h-fit sticky top-24">
          {selected ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#7dfaa8]">
                    Match Details
                  </span>
                  <h2 className="mt-1 font-ui text-lg font-bold text-white">{selected.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => openEditModal(selected)}
                  className="rounded-lg border border-white/15 bg-white/5 p-2 text-white/70 hover:text-white hover:bg-white/10"
                  title="Edit match"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span className="text-white/50">Competition</span>
                  <span className="font-semibold text-white">{selected.competition}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span className="text-white/50">Venue</span>
                  <span className="font-semibold text-white">{selected.venue}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span className="text-white/50">Video Asset</span>
                  <span className="font-mono text-white/85 truncate max-w-[180px]">
                    {selected.videoFilename || 'Not uploaded'}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span className="text-white/50">Players Tracked</span>
                  <span className="font-semibold text-white">{selected.playersDetected ?? 0}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-white/50">Duration</span>
                  <span className="font-semibold text-white">{selected.durationMinutes} min</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <Link
                  to={`/analysis?match=${selected.id}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#7dfaa8] py-2.5 text-xs font-bold text-[#04170f] hover:bg-[#9ff0e2] transition"
                >
                  <Film className="h-3.5 w-3.5" />
                  Open Analysis
                </Link>
                <Link
                  to={`/upload?match=${selected.id}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition"
                >
                  <Trophy className="h-3.5 w-3.5" />
                  Upload Video
                </Link>
              </div>
            </div>
          ) : (
            <div className="text-center text-sm text-white/50 py-12">
              Select a match to view metadata.
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="fv-card w-full max-w-lg rounded-3xl p-6 sm:p-7">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-ui text-lg font-bold text-white">
                {modalMode === 'create' ? 'Create New Match' : 'Edit Match Metadata'}
              </h2>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="rounded-lg p-1.5 text-white/50 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1">Home Team</label>
                  <input
                    required
                    value={formHomeName}
                    onChange={(e) => setFormHomeName(e.target.value)}
                    placeholder="Arsenal FC"
                    className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white outline-none focus:border-[#7dfaa8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1">Away Team</label>
                  <input
                    required
                    value={formAwayName}
                    onChange={(e) => setFormAwayName(e.target.value)}
                    placeholder="Chelsea FC"
                    className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white outline-none focus:border-[#7dfaa8]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1">Home Formation</label>
                  <input
                    value={formHomeFormation}
                    onChange={(e) => setFormHomeFormation(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white outline-none focus:border-[#7dfaa8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1">Away Formation</label>
                  <input
                    value={formAwayFormation}
                    onChange={(e) => setFormAwayFormation(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white outline-none focus:border-[#7dfaa8]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1">Competition</label>
                  <input
                    value={formCompetition}
                    onChange={(e) => setFormCompetition(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white outline-none focus:border-[#7dfaa8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1">Match Date</label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white outline-none focus:border-[#7dfaa8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1">Venue</label>
                <input
                  value={formVenue}
                  onChange={(e) => setFormVenue(e.target.value)}
                  placeholder="Stadium name"
                  className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white outline-none focus:border-[#7dfaa8]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-white/80 hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#7dfaa8] px-5 py-2 text-xs font-bold text-[#04170f] hover:bg-[#9ff0e2]"
                >
                  {modalMode === 'create' ? 'Create Match' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
