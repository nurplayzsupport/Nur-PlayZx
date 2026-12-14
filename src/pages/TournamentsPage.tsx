import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, Shield, Trophy, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MediaImage } from '../components/MediaImage';
import type { Tournament, TournamentFormat } from '../types/nurplayz';
import { formatInr, validateTournamentRegistration } from '../utils/nurPlayzLogic';

export function TournamentsPage() {
  const {
    games,
    tournaments,
    registrations,
    user,
    profile,
    navigate,
    registerForTournament,
    showToast,
  } = useApp();

  const [gameFilter, setGameFilter] = useState<string>('all');
  const [formatFilter, setFormatFilter] = useState<'All' | TournamentFormat>('All');
  const [activeTournament, setActiveTournament] = useState<Tournament | null>(null);

  const [playerName, setPlayerName] = useState('');
  const [gamerId, setGamerId] = useState('');
  const [teamName, setTeamName] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const filtered = tournaments.filter((t) => {
    const matchGame = gameFilter === 'all' || t.gameSlug === gameFilter;
    const matchFormat = formatFilter === 'All' || t.format === formatFilter;
    return matchGame && matchFormat;
  });

  const openDetails = (t: Tournament) => {
    setActiveTournament(t);
    setPlayerName(profile?.username || '');
    setGamerId(profile?.gamerId || '');
    setTeamName('');
    setFormError(null);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTournament) return;
    if (!user) {
      navigate('/login');
      showToast('Please sign in with Google before registering.', 'info');
      return;
    }

    const validation = validateTournamentRegistration({
      playerName,
      gamerId,
      teamName,
      format: activeTournament.format,
      registeredCount: activeTournament.registeredCount,
      maxParticipants: activeTournament.maxParticipants,
      status: activeTournament.status,
    });
    if (!validation.valid) {
      setFormError(validation.error || 'Please check your registration details.');
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      await registerForTournament({
        tournament: activeTournament,
        playerName,
        gamerId,
        teamName,
      });
      setActiveTournament(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to submit registration.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <div className="text-xs text-slate-400">
          Home <span aria-hidden="true">/</span> Tournaments
        </div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-white">
          Esports Tournaments &amp; Custom Rooms
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">
          Dedicated Solo, Duo, and Squad community events organized per game with clear fair-play
          rules, schedules, and admin-verified registrations.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setGameFilter('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap ${
              gameFilter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-[#0D1426] border border-slate-800 text-slate-300'
            }`}
          >
            All Games
          </button>
          {games.map((g) => (
            <button
              key={g.slug}
              type="button"
              onClick={() => setGameFilter(g.slug)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap ${
                gameFilter === g.slug
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#0D1426] border border-slate-800 text-slate-300'
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0D1426] border border-slate-800 self-start">
          {(['All', 'Solo', 'Duo', 'Squad'] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setFormatFilter(fmt)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                formatFilter === fmt ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>
      </div>

      {/* Tournament Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((t) => {
          const gameName = games.find((g) => g.slug === t.gameSlug)?.name || t.gameSlug;
          return (
            <article
              key={t.id}
              className="rounded-2xl overflow-hidden bg-[#0B1020] border border-slate-800 flex flex-col justify-between"
            >
              <div className="h-44 overflow-hidden relative">
                <MediaImage src={t.bannerUrl} alt={t.title} />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-black/30 to-transparent" />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="text-xs text-slate-400">
                    <span className="text-blue-300">{gameName}</span>
                    <span className="mx-1.5">·</span>
                    <span className="text-violet-300">{t.format}</span>
                    <span className="mx-1.5">·</span>
                    <span className="capitalize">{t.status}</span>
                  </div>
                  <h2 className="text-lg font-display font-bold text-white leading-snug">
                    {t.title}
                  </h2>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {t.description}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-800/80 text-xs">
                  <div className="grid grid-cols-2 gap-2 text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-blue-400" />
                      <span className="truncate">{t.startDate}</span>
                    </div>
                    <div className="flex items-center gap-1.5 tabular-nums">
                      <Users className="w-3.5 h-3.5 text-violet-400" />
                      <span>
                        {t.registeredCount}/{t.maxParticipants} Slots
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Entry: {t.entryFeeInr === 0 ? 'Free' : formatInr(t.entryFeeInr)}</span>
                    <span className="text-emerald-400 font-medium truncate max-w-[160px]">
                      {t.prizePool}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openDetails(t)}
                    className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors min-h-[40px]"
                  >
                    Inspect Rules &amp; Register
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* User's Registrations Section */}
      {user && (
        <section className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 space-y-4">
          <h2 className="text-lg font-display font-bold text-white">Your Tournament Registrations</h2>
          {registrations.length === 0 ? (
            <p className="text-xs text-slate-400">
              You have not registered for any tournaments yet. Select an upcoming tournament above to apply.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2 pr-4">Tournament</th>
                    <th className="py-2 pr-4">Player / UID</th>
                    <th className="py-2 pr-4">Team</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-200">
                  {registrations.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 pr-4 font-medium">{r.tournamentTitle}</td>
                      <td className="py-3 pr-4 font-mono">
                        {r.playerName} ({r.gamerId})
                      </td>
                      <td className="py-3 pr-4">{r.teamName || 'Solo'}</td>
                      <td className="py-3 capitalize font-medium text-blue-300">{r.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Tournament Details & Registration Modal */}
      {activeTournament && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div
            role="dialog"
            aria-label={`Tournament details for ${activeTournament.title}`}
            className="w-full max-w-2xl bg-[#0B1020] border border-slate-800 rounded-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
          >
            <div className="px-6 py-4 bg-[#0E162A] border-b border-slate-800 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs text-violet-300 font-medium">
                  {activeTournament.format} · {activeTournament.startDate}
                </div>
                <h2 className="text-lg font-display font-bold text-white">
                  {activeTournament.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTournament(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-200 hover:bg-slate-700"
              >
                Close
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {activeTournament.announcement && (
                <div className="rounded-xl bg-blue-500/10 border border-blue-500/25 px-4 py-3 text-xs text-blue-200">
                  <strong className="font-semibold">Announcement:</strong> {activeTournament.announcement}
                </div>
              )}

              {/* Schedule */}
              {activeTournament.schedule.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-display font-bold text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-400" />
                    Match Schedule
                  </h3>
                  <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-xl px-4">
                    {activeTournament.schedule.map((s, idx) => (
                      <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                        <span className="text-white font-medium">{s.round}</span>
                        <span className="text-slate-400">{s.mapOrMode}</span>
                        <span className="font-mono text-blue-300 tabular-nums">{s.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Rules */}
              <div className="space-y-2">
                <h3 className="text-sm font-display font-bold text-white flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  Official Fair-Play Rules
                </h3>
                <ul className="space-y-2 text-xs text-slate-300">
                  {activeTournament.rules.map((rule, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Registration Form */}
              <form onSubmit={handleRegister} className="pt-4 border-t border-slate-800 space-y-4">
                <h3 className="text-sm font-display font-bold text-white flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-violet-400" />
                  Tournament Registration
                </h3>

                {!user ? (
                  <div className="rounded-xl bg-[#10182E] border border-slate-800 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <p className="text-xs text-slate-300">
                      Sign in with your Google account to register your Player UID and track approval status.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTournament(null);
                        navigate('/login');
                      }}
                      className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold whitespace-nowrap"
                    >
                      Sign In to Register
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="reg-player-name" className="block text-xs text-slate-400 mb-1">
                          Player / Captain Name
                        </label>
                        <input
                          id="reg-player-name"
                          type="text"
                          value={playerName}
                          onChange={(e) => setPlayerName(e.target.value)}
                          placeholder="e.g. NurPlayZ_OP"
                          required
                          className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="reg-gamer-id" className="block text-xs text-slate-400 mb-1">
                          In-Game UID / Gamer ID
                        </label>
                        <input
                          id="reg-gamer-id"
                          type="text"
                          value={gamerId}
                          onChange={(e) => setGamerId(e.target.value)}
                          placeholder="e.g. 1984720192"
                          required
                          className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>

                    {(activeTournament.format === 'Duo' || activeTournament.format === 'Squad') && (
                      <div>
                        <label htmlFor="reg-team-name" className="block text-xs text-slate-400 mb-1">
                          Team / Squad Name ({activeTournament.format})
                        </label>
                        <input
                          id="reg-team-name"
                          type="text"
                          value={teamName}
                          onChange={(e) => setTeamName(e.target.value)}
                          placeholder="e.g. Team Bengal Strikers"
                          required
                          className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                        />
                      </div>
                    )}

                    {formError && (
                      <div role="alert" className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
                        {formError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold"
                    >
                      {submitting ? 'Submitting Registration...' : 'Submit Tournament Registration'}
                    </button>
                  </>
                )}
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
