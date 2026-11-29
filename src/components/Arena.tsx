import { currentChapter as getCurrentChapter } from '../game/data/chapterSelectors';
import { gameplaySpeed } from '../game/domain/presentationTiming';
import {encounterName} from '../game/domain/encounterVeil';
import { BattlePartyRail } from './BattlePartyRail';
import { BattleSprite } from './BattleSprite';
import { BattleTimeline } from './BattleTimeline';
import { TrainerPresentation } from './TrainerPresentation';
import { FieldPresentation } from './FieldPresentation';
import { railLayout } from '../game/presentation/railLayout';
import { automaticBall } from '../game/domain/chapterOne';
import { useArenaEffects } from '../game/presentation/useArenaEffects';
import React, { useState, useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';
import {
  POKEMON_SPECIES_MAP,
  getItemSpriteUrl,
  getPokemonSpriteUrl,
  getPokemonSpecies,
} from '../data/pokemonData';
import { ALL_CHAPTERS, DEFAULT_CHAPTER, chapterIcon } from '../data/chaptersData';
import { runDitherTransition } from '../utils/ditherTransition';
import SPRITE_BOUNDS from '../data/spriteBounds.json';

// Animated pixel rain canvas matching Poke'Catch
const RainEffect: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const width = (canvas.width = canvas.parentElement?.clientWidth || 710);
    const height = (canvas.height = canvas.parentElement?.clientHeight || 460);

    const drops = Array.from({ length: 90 }, () => ({
      x: Math.random() * (width + 60),
      y: Math.random() * height,
      len: 12 + Math.random() * 16,
      speed: 11 + Math.random() * 8,
      slant: -2.8,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = 'rgba(215, 235, 255, 0.42)';
      ctx.lineWidth = 1.6;

      ctx.beginPath();
      for (const d of drops) {
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + d.slant, d.y + d.len);
        d.y += d.speed;
        d.x += d.slant;
        if (d.y > height) {
          d.y = -d.len;
          d.x = Math.random() * (width + 60);
        }
      }
      ctx.stroke();

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="weather-fx absolute inset-0 w-full h-full pointer-events-none z-15"
    />
  );
};

export const Arena: React.FC = () => {
  const [gameClock, setGameClock] = useState(() => new Date());
  const {
    encounter,
    party,
    activePartyIndex,
    setActivePartyIndex,
    enemy,
    currentChapterId,
    chapterRun,
    currentStep,
    battleLog,
    gameSpeed,
    setGameSpeed,
    playerAttacking,
    enemyAttacking,
    combatEffect,
    arenaShaking,
    nodeType,
    isCatchable,
    activeTrainer,
    bossIntroActive,
    allyRecalling,
    allySendingOut,
    enemyRecalling,
    newCatchCard,
    dismissNewCatchCard,
    chapterCompleteBanner,
    activeDrop,
    berryBuffs,
    skipHeal,
    enemyStatus,
    damagePopups,
    isCatchSequenceActive,
    catchPhase,
    trainerOnField,
    transitionTick,
    duplicatePopup,
    sidebarExpPopups,
    selectedBall,
    pokedexCaught,
    resolveCombatImpact,
    finishCombatEffect,
    capturePresentation,
    finishCapturePresentation,
    healPresentation,
    finishHealPresentation,
    finishItemDrop,
    autoCatch,
  } = useGameStore();

  const activeCatchBall = React.useMemo(() => {
    const ball = capturePresentation?.ball || (enemy ? automaticBall(enemy.speciesId) : selectedBall);
    if (ball === 'ultraball') return '/assets/items/ultra-ball.png';
    if (ball === 'greatball') return '/assets/items/great-ball.png';
    if (ball === 'masterball') return '/assets/items/master-ball.png';
    return '/assets/items/poke-ball.png';
  }, [capturePresentation?.ball, enemy?.speciesId, selectedBall]);

  const arenaRef = useRef<HTMLDivElement | null>(null);
  const [stageWidth, setStageWidth] = useState(710);
  const [stageHeight, setStageHeight] = useState(400);
  useEffect(() => {
    if (!arenaRef.current) return;
    const observer = new ResizeObserver(([entry]) => { setStageWidth(entry.contentRect.width); setStageHeight(entry.contentRect.height); });
    observer.observe(arenaRef.current);
    return () => observer.disconnect();
  }, []);
  const spriteScale = Math.max(2, Math.round(stageWidth * .24 / 68));
  const { tile:partyTile,padding:railTopGap } = railLayout(stageWidth,stageHeight,party.length,window.innerWidth);
  const spriteTop = (_speciesId: number) => 0;
  const railContainerRef = useRef<HTMLDivElement | null>(null);
  const activeNodeRef = useRef<HTMLDivElement | null>(null);
  const fxContainerRef = useRef<HTMLDivElement | null>(null);
  const playerMonRef = useRef<HTMLDivElement | null>(null);
  const enemyMonRef = useRef<HTMLDivElement | null>(null);
  const enemySpriteRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const clockTimer = window.setInterval(() => setGameClock(new Date()), 30_000);
    return () => window.clearInterval(clockTimer);
  }, []);

  // Scroll only the timeline: scrollIntoView also scrolls document ancestors,
  // including while this arena stays mounted behind Team/PC or Pokédex.
  useEffect(() => {
    const node = activeNodeRef.current, rail = railContainerRef.current;
    if (!node || !rail) return;
    const nodeRect = node.getBoundingClientRect(), railRect = rail.getBoundingClientRect();
    rail.scrollTo({
      left: rail.scrollLeft + nodeRect.left - railRect.left - (rail.clientWidth - nodeRect.width) / 2,
      behavior: 'smooth',
    });
  }, [currentStep]);

  const currentChapter =
    getCurrentChapter({currentChapterId,chapterRun});
  const steps = currentChapter.steps;
  const activeMon = party[activePartyIndex];
  const activeSpecies = activeMon ? getPokemonSpecies(activeMon.speciesId) : null;
  const enemySpecies = enemy ? getPokemonSpecies(enemy.speciesId) : null;

  // Format buff duration
  const formatSecs = (sec: number) => {
    if (sec <= 0) return '';
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) {
      return `${h}:${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    }
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const stepNode = currentChapter.steps[currentStep-1];
  const currentZoneTitle = nodeType === 'center' && stepNode?.type !== 'center' ? 'Pokémon Center' : stepNode?.name || currentChapter.name;
  // A defeat heals without moving the route cursor until the heal completes.
  const stageBackground = nodeType === 'center' ? '/assets/bg/scenes/50-centre-pokemon-v2-710x400.webp' : stepNode?.scene || currentChapter.bgScene;

  // Use a single transition when the chapter or actual scene changes
  const previousSceneKey = useRef(`${currentChapterId}:${stageBackground}`);
  useEffect(() => {
    const sceneKey = `${currentChapterId}:${stageBackground}`;
    if (previousSceneKey.current === sceneKey) return;
    const [previousChapterId] = previousSceneKey.current.split(':', 1);
    const chapterChanged = previousChapterId !== currentChapterId;
    previousSceneKey.current = sceneKey;
    if(useGameStore.getState().fieldPresentation?.kind==='entry')return;

    if (!arenaRef.current) return;
    runDitherTransition(arenaRef.current, {
      color: '#0b0d14',
      sweep: 'diag',
      durationMs: (chapterChanged ? 460 : 380) / gameplaySpeed(gameSpeed),
    });
  }, [currentChapterId, stageBackground, gameSpeed]);

  // Run dither transition when step advances
  const prevTransitionTick = useRef(transitionTick);
  useEffect(() => {
    if (prevTransitionTick.current === transitionTick || transitionTick === 0) {
      prevTransitionTick.current = transitionTick;
      return;
    }
    prevTransitionTick.current = transitionTick;
    if(useGameStore.getState().fieldPresentation?.kind==='entry')return;
    if (!arenaRef.current) return;
    runDitherTransition(arenaRef.current, {
      color: '#0b0d14',
      sweep: 'diag',
      durationMs: 380 / gameplaySpeed(gameSpeed),
    });
  }, [transitionTick, gameSpeed]);

  useArenaEffects({ arenaRef, fxContainerRef, playerMonRef, enemyMonRef, enemySpriteRef, currentChapter });

  const isRaining = currentChapterId === 'kanto-7' ? currentStep <= 5 : currentChapter.weather === 'rain';
  const clockLabel = gameClock.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const rainEndLabel = `${String((gameClock.getHours() + 1) % 24).padStart(2, '0')}:00`;

  return (
    <div className="battle-column flex-1 flex flex-col gap-2.5 min-w-0 font-game">
      <BattleTimeline chapter={currentChapter} currentStep={currentStep} zone={currentZoneTitle} railRef={railContainerRef} activeRef={activeNodeRef}/>

      {/* 2. Main Pixel Arena Stage */}
      <div
        ref={arenaRef}
        className="battle-stage relative w-full overflow-hidden bg-cover bg-center select-none"
        style={{ backgroundImage: `url("${stageBackground}")`, '--k': spriteScale, '--tile': `${partyTile}px`, '--rail-top-gap': `${railTopGap}px` } as React.CSSProperties}
      >
        {/* Animated Pixel Rain Layer */}
        {isRaining && nodeType !== 'center' && <RainEffect />}

        {/* Official Canvas FX Container for 503 Moves and Pixel Particle Dissolve */}
        <div
          ref={fxContainerRef}
          id="arena-fx"
          className="absolute inset-0 pointer-events-none z-30 overflow-hidden"
        />

        {/* Daytime / Nighttime & Weather Pills (Top Left) */}
        <div className="battle-weather absolute z-20 flex items-center text-white">
          <span aria-hidden="true">{gameClock.getHours() >= 6 && gameClock.getHours() < 18 ? '☀️' : '🌙'}</span>
          <span className="sb-clock tabular-nums">{clockLabel}</span>
          <span className="mx-0.5 h-6 w-px bg-white/30" />
          <span aria-hidden="true">{isRaining ? '🌧️' : '⛅'}</span>
          <span className={isRaining ? 'text-sky-100' : 'text-slate-200'}>
            {isRaining ? `Rain until ${rainEndLabel}` : 'Clear skies'}
          </span>
        </div>

        {/* Trainer Card on Top Right (During Trainer Battles) */}
        {activeTrainer && (
          <div className="battle-trainer-card absolute top-3 right-3 z-20 flex flex-col items-end gap-1 pointer-events-none">
            <div className="bg-[#181d2e]/95 border border-slate-600/90 rounded-2xl px-3.5 py-1.5 shadow-xl flex flex-col items-center">
              <span className="font-bold text-white text-xs tracking-tight">
                {activeTrainer.name}
              </span>
              <div className="flex items-center gap-1.5 mt-1">
                {activeTrainer.team.map((m, i) => (
                  <img
                    key={i}
                    src="/assets/ui/poke-ball.png"
                    alt="Ball"
                    className={`w-3.5 h-3.5 pixel-art ${
                      m.fainted ? 'grayscale opacity-40 brightness-75' : 'brightness-110 drop-shadow'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        <TrainerPresentation arena={arenaRef} fx={fxContainerRef} />
        <FieldPresentation arena={arenaRef} fx={fxContainerRef} />

        {chapterCompleteBanner && (
          <div className="gym-chapter-banner" aria-live="polite">
            <strong>Chapter complete!</strong>
            <span>{chapterCompleteBanner}</span>
          </div>
        )}

        {/* Floating Berry Buff Badges on Right Edge inside Arena */}
        <div className="buff-stack absolute z-20 flex flex-col items-end pointer-events-none">
          {berryBuffs.greatBall > 0 && (
            <div className="flex flex-col items-center">
              <img
                src="/assets/ui/razz-berry.png"
                alt="Razz Berry"
                className="w-7 h-7 object-contain pixel-art drop-shadow"
              />
              <span className="text-[10px] font-black text-amber-300 drop-shadow-[0_1px_2px_#000] -mt-0.5">
                {formatSecs(berryBuffs.greatBall)}
              </span>
            </div>
          )}
          {berryBuffs.nanab > 0 && (
            <div className="flex flex-col items-center">
              <img
                src="/assets/ui/nanab-berry.png"
                alt="Nanab Berry"
                className="w-7 h-7 object-contain pixel-art drop-shadow"
              />
              <span className="text-[10px] font-black text-amber-300 drop-shadow-[0_1px_2px_#000] -mt-0.5">
                {formatSecs(berryBuffs.nanab)}
              </span>
            </div>
          )}
        </div>

        <BattlePartyRail tile={partyTile} />

        {/* Floating Damage Numbers */}
        {damagePopups.map((dmg) => (
          <div
            key={dmg.id}
            className={`retro-damage-number ${
              dmg.target === 'player' ? 'damage-target-player text-[#ff4d4d]' : 'damage-target-enemy text-white'
            } ${dmg.isCrit ? 'damage-critical text-amber-300' : ''}`}
          >
            {dmg.text}
          </div>
        ))}

        {/* Duplicate EXP Flying Particles (positioned directly over caught enemy at left: 78%) */}
        {duplicatePopup && useGameStore.getState().fieldPresentation?.kind!=='duplicate' && (
          <>
            <div
              className="xp-pop dup"
              style={{ left: '78%', top: '58%' }}
            >
              <small className="dup-tag">DUPLICATE</small>
              {duplicatePopup.text}
            </div>
            <div
              className="xp-ball"
              style={{ left: '78%', top: '63%' }}
            />
          </>
        )}

        {/* Main Stage Arena Area */}
        {nodeType === 'center' || nodeType === 'question' ? null : (
          <div className="relative z-10 w-full h-full pointer-events-none">
            {/* Red Trainer (Slides in to left of hero during catch sequence only) */}
            {trainerOnField && !bossIntroActive && (
              <div className="capture-trainer hero absolute left-[19%] bottom-[22%] -translate-x-1/2 flex flex-col items-center z-20 pointer-events-auto">
                <img
                  src={`/assets/trainers/${useGameStore.getState().trainerSprite}.png`}
                  onLoad={event=>{const img=event.currentTarget,scale=Math.min(1,80/img.naturalHeight);img.style.setProperty('--trainer-width',`${Math.round(img.naturalWidth*scale)}px`);img.style.setProperty('--trainer-height',`${Math.round(img.naturalHeight*scale)}px`);}}
                  alt="Red"
                  className="h-32 sm:h-36 w-auto object-contain pixel-art -scale-x-100"
                />

              </div>
            )}

            {/* PLAYER SIDE: Active Pokémon (left: 30%, bottom: 22%) */}
            {activeMon && activeSpecies && !bossIntroActive && (
              <div
                key={`ally-${encounter.encounterId}-${party[activePartyIndex]?.uid}`}
                ref={playerMonRef}
                className={`battle-mon ally absolute pointer-events-auto z-10${activeMon.currentHp<=0?' ko':''}`}
                style={{ '--sprite-top': `${spriteTop(activeMon.speciesId)}px` } as React.CSSProperties}
              >
                <div
                  className="relative"
                >
                  {/* Authentic mini-hp pill bar above head (hidden when HP <= 0 or recalling) */}
                  {activeMon.currentHp > 0 && !allyRecalling && (
                    <div className="mini-hp">
                      <div className="hp">
                        <div
                          style={{
                            width: `${(activeMon.currentHp / activeMon.maxHp) * 100}%`,
                            background: (activeMon.currentHp / activeMon.maxHp) > 0.2 ? '#f0607a' : '#d6334f',
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Authentic pixel ground shadow (behind sprite) */}
                  {activeMon.currentHp > 0 && !allyRecalling && (
                    <div className="cb-shadow-pixel" />
                  )}

                  {/* Clean sprite with KO red-glow silhouette (stays visible until recalled into Pokéball) */}
                  <BattleSprite
                    idNumber={activeMon.speciesId} shiny={activeMon.isShiny}
                    alt={activeSpecies.name}
                    className={`battle-sprite pixel-art select-none -scale-x-100 ${
                      activeMon.currentHp <= 0
                        ? !allyRecalling
                          ? 'mon-ko [filter:brightness(0)_invert(1)_drop-shadow(0_0_2px_#ff3b3b)_drop-shadow(0_0_5px_#ff3b3b)]'
                          : 'mon-ko'
                        : ''
                    }`}
                  />

                  {/* Authentic mini-lv text below feet (hidden when HP <= 0 or recalling) */}
                  {activeMon.currentHp > 0 && !allyRecalling && (
                    <div className="mini-lv">
                      <span className="lvn">Lv.{activeMon.level}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* OPPONENT TRAINER (During Trainer Battles: right 4%, bottom 24%) */}
            {activeTrainer && currentChapterId !== 'special-mewtwo' && !bossIntroActive && (useGameStore.getState().trainerPresentation?.stage==='victory'||(useGameStore.getState().trainerPresentation?.stage==='sendout'&&useGameStore.getState().trainerPresentation?.enterTrainer)) && (
              <div className="trainer-slot absolute inset-0 pointer-events-none">
                <div className="battle-opponent-trainer trainer absolute flex flex-col items-center">
                  <div className="cb-shadow-pixel z-0" />
                  <img
                    src={`/assets/trainers/${activeTrainer.sprite}.png`}
                    onLoad={event => { const image=event.currentTarget,scale=image.naturalHeight>100?80/image.naturalHeight:1;image.style.setProperty('--trainer-width',`${Math.round(image.naturalWidth*scale)}px`);image.style.setProperty('--trainer-height',`${Math.round(image.naturalHeight*scale)}px`); }}
                    alt={activeTrainer.name}
                    className="relative z-[1] w-24 h-24 sm:w-28 sm:h-28 object-contain pixel-art"
                  />
                </div>
              </div>
            )}

            {/* ENEMY SIDE: Wild Pokémon, Trainer Mon, or Caught Pokéball (left: 78%, bottom: 25%) */}
            <div
              key={`enemy-${encounter.encounterId}-${enemy?.uid}`}
              ref={enemyMonRef}
              className={`battle-mon enemy absolute pointer-events-auto z-10${enemy?.veiled?' veiled':''}${enemy&&enemy.currentHp<=0?' ko':''}`}
              style={{ '--sprite-top': `${spriteTop(enemy?.speciesId || 16)}px` } as React.CSSProperties}
            >
              {enemy && enemySpecies && !bossIntroActive && useGameStore.getState().trainerPresentation?.stage!=='victory' ? (
                <div
                  key={enemy.uid}
                  className="relative"
                >
                  {/* Sleeping 'Z' */}
                  {enemyStatus === 'SLP' && (
                    <span className="absolute -top-7 right-4 text-white font-pixel text-sm animate-sleep-z pointer-events-none">
                      Z
                    </span>
                  )}

                  {/* Authentic mini-hp pill bar above head (hidden during faint/capture/recall) */}
                  {enemy.currentHp > 0 && !isCatchSequenceActive && !capturePresentation && !enemyRecalling && (
                    <div className="mini-hp">
                      <div className="hp">
                        <div
                          style={{
                            width: `${(enemy.currentHp / enemy.maxHp) * 100}%`,
                            background: (enemy.currentHp / enemy.maxHp) > 0.2 ? '#f0607a' : '#d6334f',
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Authentic pixel ground shadow (behind sprite, hidden when in-ball/fainted/recalling) */}
                  {enemy.currentHp > 0 && !isCatchSequenceActive && !capturePresentation && !enemyRecalling && (
                    <div className="cb-shadow-pixel" />
                  )}

                  {/* Clean sprite with KO fade-out (wild) or KO red glow (trainer) */}
                  <BattleSprite
                    ref={enemySpriteRef}
                    idNumber={enemy.speciesId} shiny={enemy.isShiny}
                    alt={encounterName(enemy)}
                    className={`battle-sprite pixel-art select-none ${
                      enemy.currentHp <= 0
                        ? isCatchSequenceActive
                          ? 'mon-ko'
                          : activeTrainer
                            ? !enemyRecalling
                              ? 'mon-ko [filter:brightness(0)_invert(1)_drop-shadow(0_0_2px_#ff3b3b)_drop-shadow(0_0_5px_#ff3b3b)]'
                              : 'mon-ko'
                            : !(autoCatch && isCatchable)
                              ? 'mon-ko animate-faint'
                              : 'mon-ko'
                        : ''
                    }`}
                  />

                  {/* Authentic mini-lv text below feet (hidden when HP <= 0 or in-ball/recalling) */}
                  {enemy.currentHp > 0 && !isCatchSequenceActive && !capturePresentation && !enemyRecalling && (
                    <div className="mini-lv">
                      {enemyStatus === 'SLP' && (
                        <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-emerald-700 text-white uppercase mr-1">
                          SLP
                        </span>
                      )}
                      <span className="lvn">Lv.{enemy.level}</span>
                      {!enemy.veiled&&pokedexCaught.includes(enemy.speciesId) && (
                        <img
                          src="/assets/items/poke-ball.png"
                          alt="Caught"
                          className="owned ml-1"
                          title="Already caught"
                        />
                      )}
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        )}

        {/* Lightweight Wild KO Money Text (Item/Money Drops at '?' nodes use authentic ItemFX engine) */}
        {activeDrop && activeDrop.type === 'money-text' && (
          <div
            key={activeDrop.id}
            className="absolute bottom-20 z-30 flex flex-col items-center pointer-events-none transition-all duration-300"
            style={{ left: `${activeDrop.xPercent ?? 65}%` }}
          >
            <div className="text-sm font-black text-[#ffcb05] drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] animate-drop-text font-game whitespace-nowrap mb-1">
              +{activeDrop.title}
            </div>
          </div>
        )}

        {/* Bottom Bar: White RPG Dialog during Combat, or Speed Multipliers on the right */}
        <div className="battle-bottom absolute z-30 flex pointer-events-auto">
          {nodeType !== 'center' ? (
            <div className="battle-log flex min-w-0 flex-1 items-center bg-white text-slate-900 border-[4px] border-[#3a4a6b] rounded-[10px] px-4 py-2 shadow-[inset_0_0_0_3px_#a9c1e8] text-[16px] font-bold truncate tracking-tight font-pixel">
              {battleLog}
            </div>
          ) : (
            <div className="flex-1" />
          )}

          <div className="battle-speed flex items-center shrink-0">
            {([1, 2, 3] as const).map((spd) => (
              <button
                key={spd}
                onClick={() => setGameSpeed(spd)}
                className={`flex-1 py-1 rounded-lg text-xs font-black transition ${gameSpeed===spd?'speed-active':''} ${
                  gameSpeed === spd
                    ? 'bg-[#e3353b] text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                x{spd}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Community Feats Card matching original screenshot dab26b22 */}
      <div className="battle-news flex flex-col items-center justify-center text-center bg-[#10131f]">
        <p className="text-xs font-bold text-[#8e95ac]">
          Other trainers' feats show up here.
        </p>
      </div>


    </div>
  );
};
