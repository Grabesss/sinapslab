import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Award,
  Brain,
  CheckCircle2,
  Flame,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  AttentionRound,
  FlexibilityRound,
  GAMES_CATALOG,
  GameId,
  LogicRound,
  MemoryRound,
  SpatialRound,
  SpeedRound,
  generateAttentionRound,
  generateFlexibilityRound,
  generateLogicRound,
  generateMemoryRound,
  generateSpatialRound,
  generateSpeedRound,
  nextAdaptiveLevel,
  scoreForCorrect,
} from './engine/games';
import {
  UserProfile,
  computeSinapsScore,
  loadProfile,
  saveProfile,
  swapWorkoutSlot,
} from './engine/profileStorage';

interface SessionResult {
  gameId: GameId;
  score: number;
  correct: number;
  total: number;
  accuracyPct: number;
  prevLevel: number;
  newLevel: number;
}

const ROUND_SECONDS = 25;

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [activeGameId, setActiveGameId] = useState<GameId | null>(null);
  const [result, setResult] = useState<SessionResult | null>(null);

  // Active game runtime state
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<'ok' | 'bad' | null>(null);

  // Per-game round state
  const [speedRound, setSpeedRound] = useState<SpeedRound | null>(null);
  const [attentionRound, setAttentionRound] = useState<AttentionRound | null>(null);
  const [flexRound, setFlexRound] = useState<FlexibilityRound | null>(null);
  const [logicRound, setLogicRound] = useState<LogicRound | null>(null);
  const [spatialRound, setSpatialRound] = useState<SpatialRound | null>(null);
  const [memoryRound, setMemoryRound] = useState<MemoryRound | null>(null);
  const [memoryShowTargets, setMemoryShowTargets] = useState(true);
  const [memoryPicked, setMemoryPicked] = useState<number[]>([]);

  const sinapsScore = useMemo(() => computeSinapsScore(profile), [profile]);
  const activeMeta = useMemo(
    () => GAMES_CATALOG.find((g) => g.id === activeGameId) ?? null,
    [activeGameId]
  );

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  function spawnRound(gameId: GameId, level: number) {
    setFeedback(null);
    if (gameId === 'speed') setSpeedRound(generateSpeedRound(level));
    if (gameId === 'attention') setAttentionRound(generateAttentionRound(level));
    if (gameId === 'flexibility') setFlexRound(generateFlexibilityRound(level));
    if (gameId === 'logic') setLogicRound(generateLogicRound(level));
    if (gameId === 'spatial') setSpatialRound(generateSpatialRound(level));
    if (gameId === 'memory') {
      setMemoryRound(generateMemoryRound(level));
      setMemoryPicked([]);
      setMemoryShowTargets(true);
      window.setTimeout(() => setMemoryShowTargets(false), 1100);
    }
  }

  function startGame(gameId: GameId) {
    setResult(null);
    setActiveGameId(gameId);
    setTimeLeft(ROUND_SECONDS);
    setScore(0);
    setStreak(0);
    setCorrect(0);
    setAttempts(0);
    spawnRound(gameId, profile.levels[gameId]);
  }

  function finishGame() {
    if (!activeGameId) return;
    const accuracyPct = attempts > 0 ? Math.round((correct / attempts) * 100) : 0;
    const prevLevel = profile.levels[activeGameId];
    const newLevel = nextAdaptiveLevel(prevLevel, accuracyPct);

    setProfile((prev) => ({
      ...prev,
      bestScores: {
        ...prev.bestScores,
        [activeGameId]: Math.max(prev.bestScores[activeGameId], score),
      },
      levels: { ...prev.levels, [activeGameId]: newLevel },
      mastery: {
        ...prev.mastery,
        [activeGameId]: Math.min(
          100,
          Math.max(prev.mastery[activeGameId], Math.round(prev.mastery[activeGameId] * 0.7 + accuracyPct * 0.35 + 4))
        ),
      },
      sessionsCompleted: prev.sessionsCompleted + 1,
    }));

    setResult({
      gameId: activeGameId,
      score,
      correct,
      total: attempts,
      accuracyPct,
      prevLevel,
      newLevel,
    });
    setActiveGameId(null);
  }

  useEffect(() => {
    if (!activeGameId) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeGameId]);

  useEffect(() => {
    if (activeGameId && timeLeft === 0) {
      finishGame();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, activeGameId]);

  function handleAnswer(isCorrect: boolean) {
    if (!activeGameId) return;
    const lvl = profile.levels[activeGameId];
    setAttempts((a) => a + 1);
    if (isCorrect) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setCorrect((c) => c + 1);
      setScore((s) => s + scoreForCorrect(lvl, nextStreak));
      setFeedback('ok');
    } else {
      setStreak(0);
      setFeedback('bad');
    }
    window.setTimeout(() => spawnRound(activeGameId, lvl), 220);
  }

  function handleMemoryCellClick(idx: number) {
    if (!memoryRound || memoryShowTargets || memoryPicked.includes(idx)) return;
    const nextPicked = [...memoryPicked, idx];
    setMemoryPicked(nextPicked);

    if (!memoryRound.targets.includes(idx)) {
      handleAnswer(false);
      return;
    }
    if (nextPicked.length === memoryRound.targets.length) {
      handleAnswer(true);
    }
  }

  function handleSwap(slotIndex: 0 | 1 | 2) {
    setProfile((prev) => ({
      ...prev,
      dailyWorkout: swapWorkoutSlot(prev.dailyWorkout, slotIndex),
    }));
  }

  return (
    <div className="lab-shell">
      <header className="lab-header">
        <button
          type="button"
          className="brand-btn"
          onClick={() => {
            setActiveGameId(null);
            setResult(null);
          }}
        >
          <span className="brand-badge">
            <Brain size={18} color="#0b1120" />
          </span>
          <div>
            <strong>SinapsLab</strong>
            <span>Ücretsiz · Reklamsız · Offline-First</span>
          </div>
        </button>

        <div className="header-stats">
          <div className="stat-pill" data-testid="sinaps-score">
            <Zap size={14} color="#f59e0b" />
            <span>Sinaps Skoru: <strong>{sinapsScore}</strong></span>
          </div>
          <div className="stat-pill">
            <Activity size={14} color="#06b6d4" />
            <span>Tur: <strong>{profile.sessionsCompleted}</strong></span>
          </div>
        </div>
      </header>

      <main className="lab-main">
        {/* Dashboard */}
        {!activeGameId && !result && (
          <div className="dashboard" data-testid="dashboard-view">
            <section className="hero-panel">
              <div>
                <span className="eyebrow">YZM301 Ödev 2 · Lumosity Özgün Alternatifi</span>
                <h1>İstediğin oyunu seç, istemediğini tek tıkla değiştir.</h1>
                <p>
                  Gerçek kullanıcı şikâyetlerinden yola çıkıldı: <strong>paywall yok</strong>,
                  hesap/reklam yok, zorunlu oyun rotasyonu yok ve doğru seriye göre{' '}
                  <strong>uyarlanabilir zorluk (Seviye 1→5)</strong>.
                </p>
              </div>
              <div className="mastery-grid">
                {GAMES_CATALOG.map((g) => (
                  <div key={g.id} className="mastery-row">
                    <div className="mastery-meta">
                      <span>{g.domain}</span>
                      <strong>%{profile.mastery[g.id]}</strong>
                    </div>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{ width: `${profile.mastery[g.id]}%`, background: g.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="section-block">
              <div className="section-head">
                <h2>Günün 3’lü Antrenmanı</h2>
                <span className="muted">Sevmediğin oyunu “Değiştir” ile takas edebilirsin</span>
              </div>
              <div className="workout-grid">
                {profile.dailyWorkout.map((gid, slotIdx) => {
                  const meta = GAMES_CATALOG.find((g) => g.id === gid)!;
                  return (
                    <div
                      key={`${slotIdx}-${gid}`}
                      className="workout-card"
                      data-testid={`workout-slot-${slotIdx}`}
                      style={{ borderTopColor: meta.color }}
                    >
                      <div className="workout-top">
                        <span className="domain-chip" style={{ color: meta.color }}>
                          {meta.domain}
                        </span>
                        <span className="lvl-chip">Sv {profile.levels[gid]}</span>
                      </div>
                      <h3>{meta.title}</h3>
                      <p>{meta.shortDesc}</p>
                      <div className="workout-actions">
                        <button
                          type="button"
                          className="btn-play"
                          style={{ background: meta.color }}
                          data-testid={`workout-play-${slotIdx}`}
                          onClick={() => startGame(gid)}
                        >
                          Oyna
                        </button>
                        <button
                          type="button"
                          className="btn-swap"
                          data-testid={`workout-swap-${slotIdx}`}
                          onClick={() => handleSwap(slotIdx as 0 | 1 | 2)}
                        >
                          <RefreshCw size={13} /> Değiştir
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="section-block">
              <div className="section-head">
                <h2>Tüm Bilişsel Oyunlar (6/6 Açık)</h2>
                <span className="muted">Kilitli içerik veya abonelik yok</span>
              </div>
              <div className="catalog-grid">
                {GAMES_CATALOG.map((meta) => (
                  <div key={meta.id} className="catalog-card">
                    <div className="workout-top">
                      <span className="domain-chip" style={{ color: meta.color }}>
                        {meta.domain}
                      </span>
                      <span className="lvl-chip">En İyi: {profile.bestScores[meta.id]}</span>
                    </div>
                    <h3>{meta.title}</h3>
                    <p>{meta.shortDesc}</p>
                    <button
                      type="button"
                      className="btn-play full"
                      style={{ background: meta.color }}
                      data-testid={`play-${meta.id}`}
                      onClick={() => startGame(meta.id)}
                    >
                      {meta.title} Oyna (Sv {profile.levels[meta.id]})
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Active Game Arena */}
        {activeGameId && activeMeta && (
          <section className="arena" data-testid={`arena-${activeGameId}`}>
            <div className="arena-hud">
              <button
                type="button"
                className="btn-swap"
                onClick={finishGame}
                data-testid="finish-game-btn"
              >
                Turu Bitir
              </button>
              <div className="hud-center">
                <strong>{activeMeta.title}</strong>
                <span>{activeMeta.howToPlay}</span>
              </div>
              <div className="hud-metrics">
                <span className="hud-badge">Süre: {timeLeft}s</span>
                <span className="hud-badge" data-testid="live-score">Skor: {score}</span>
                <span className="hud-badge streak">
                  <Flame size={12} /> {streak}
                </span>
              </div>
            </div>

            <div className={`arena-board ${feedback ?? ''}`}>
              {activeGameId === 'speed' && speedRound && (
                <div className="round-stack">
                  <div className="big-prompt">{speedRound.expression} = ?</div>
                  <div className="opts-2x2">
                    {speedRound.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="opt-btn"
                        data-testid={`speed-opt-${opt === speedRound.answer ? 'correct' : 'wrong'}`}
                        onClick={() => handleAnswer(opt === speedRound.answer)}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeGameId === 'attention' && attentionRound && (
                <div className="round-stack">
                  <span className="sub-prompt">Kelimeyi değil, YAZI RENGİNİ seç:</span>
                  <div className="big-prompt" style={{ color: attentionRound.inkHex }}>
                    {attentionRound.wordLabel}
                  </div>
                  <div className="opts-2x2">
                    {attentionRound.options.map((opt) => (
                      <button
                        key={opt.name}
                        type="button"
                        className="opt-btn"
                        data-testid={`attn-opt-${opt.name === attentionRound.inkColorName ? 'correct' : 'wrong'}`}
                        onClick={() => handleAnswer(opt.name === attentionRound.inkColorName)}
                      >
                        {opt.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeGameId === 'flexibility' && flexRound && (
                <div className="round-stack">
                  <div className="rule-banner">{flexRound.ruleLabel}</div>
                  <div
                    className="flex-card"
                    style={{ background: flexRound.colorHex }}
                  >
                    {flexRound.number}
                  </div>
                  <div className="opts-1x2">
                    <button
                      type="button"
                      className="opt-btn"
                      data-testid="flex-yes"
                      onClick={() => handleAnswer(flexRound.expected === true)}
                    >
                      Evet
                    </button>
                    <button
                      type="button"
                      className="opt-btn"
                      data-testid="flex-no"
                      onClick={() => handleAnswer(flexRound.expected === false)}
                    >
                      Hayır
                    </button>
                  </div>
                </div>
              )}

              {activeGameId === 'logic' && logicRound && (
                <div className="round-stack">
                  <span className="sub-prompt">Diziyi tamamlayan sayı hangisi?</span>
                  <div className="seq-row">
                    {logicRound.sequence.map((n, i) => (
                      <span key={i} className="seq-box">{n}</span>
                    ))}
                    <span className="seq-box mystery">?</span>
                  </div>
                  <div className="opts-2x2">
                    {logicRound.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="opt-btn"
                        data-testid={`logic-opt-${opt === logicRound.answer ? 'correct' : 'wrong'}`}
                        onClick={() => handleAnswer(opt === logicRound.answer)}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeGameId === 'spatial' && spatialRound && (
                <div className="round-stack">
                  <span className="sub-prompt">Yalnızca ORTADAKİ ok hangi yönü gösteriyor?</span>
                  <div className="arrow-row">
                    {spatialRound.arrows.map((dir, i) => (
                      <span key={i} className={`arrow-cell ${i === 2 ? 'center' : ''}`}>
                        {dir === 'L' ? <ArrowLeft size={36} /> : <ArrowRight size={36} />}
                      </span>
                    ))}
                  </div>
                  <div className="opts-1x2">
                    <button
                      type="button"
                      className="opt-btn"
                      data-testid="spatial-L"
                      onClick={() => handleAnswer(spatialRound.center === 'L')}
                    >
                      <ArrowLeft size={18} /> Sol
                    </button>
                    <button
                      type="button"
                      className="opt-btn"
                      data-testid="spatial-R"
                      onClick={() => handleAnswer(spatialRound.center === 'R')}
                    >
                      Sağ <ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              )}

              {activeGameId === 'memory' && memoryRound && (
                <div className="round-stack">
                  <span className="sub-prompt">
                    {memoryShowTargets
                      ? 'Parlayan kareleri ezberle...'
                      : `Kareleri işaretle (${memoryPicked.length}/${memoryRound.targets.length})`}
                  </span>
                  <div
                    className="memory-grid"
                    style={{
                      gridTemplateColumns: `repeat(${memoryRound.gridSize}, 72px)`,
                    }}
                  >
                    {Array.from(
                      { length: memoryRound.gridSize * memoryRound.gridSize },
                      (_, i) => {
                        const isTarget = memoryRound.targets.includes(i);
                        const lit = memoryShowTargets && isTarget;
                        const picked = memoryPicked.includes(i);
                        return (
                          <button
                            key={i}
                            type="button"
                            data-testid={`mem-cell-${i}`}
                            data-target={isTarget ? 'true' : 'false'}
                            className={`mem-cell ${lit ? 'lit' : ''} ${picked ? 'picked' : ''}`}
                            onClick={() => handleMemoryCellClick(i)}
                            aria-label={`Kare ${i + 1}`}
                          />
                        );
                      }
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Result Summary */}
        {result && (
          <section className="result-card" data-testid="result-view">
            <Award size={36} color="#f59e0b" />
            <h1>Tur Tamamlandı!</h1>
            <p className="muted">
              {GAMES_CATALOG.find((g) => g.id === result.gameId)?.title} · Doğruluk: %{result.accuracyPct}
            </p>
            <div className="result-stats">
              <div>
                <span>Skor</span>
                <strong data-testid="result-score">{result.score}</strong>
              </div>
              <div>
                <span>Doğru</span>
                <strong>
                  {result.correct}/{result.total}
                </strong>
              </div>
              <div>
                <span>Seviye</span>
                <strong>
                  Sv {result.prevLevel} → Sv {result.newLevel}
                </strong>
              </div>
            </div>
            <div className="result-actions">
              <button
                type="button"
                className="btn-play"
                style={{ background: '#06b6d4' }}
                onClick={() => startGame(result.gameId)}
              >
                <RotateCcw size={15} /> Tekrar Oyna
              </button>
              <button
                type="button"
                className="btn-swap"
                data-testid="back-dashboard-btn"
                onClick={() => setResult(null)}
              >
                <Sparkles size={15} /> Ana Panele Dön
              </button>
            </div>
            <div className="saved-hint">
              <CheckCircle2 size={14} color="#10b981" />
              <span>Profilin ve ustalığın tarayıcıya kaydedildi.</span>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
