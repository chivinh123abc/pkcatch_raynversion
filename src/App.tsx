import React, { useCallback, useEffect, useRef, useState } from 'react';
import { startGameplayLoop } from './game/runtime/gameLoop';
import { createKantoTestSave, kantoTestSaveActive } from './game/runtime/kantoTestSave';
import { addRarityTestPokemon } from './game/runtime/rarityTestSave';
import { GAME_SAVE_KEY, useGameStore } from './store/useGameStore';
import { TopBar } from './components/TopBar';
import {EvolutionPresentation} from './components/EvolutionPresentation';
import { LeftSidebar } from './components/LeftSidebar';
import { Arena } from './components/Arena';
import { RightPanel } from './components/RightPanel';
import { AdventurePage } from './components/AdventurePage';
import { CollectionPage } from './components/CollectionPage';
import { PokemonDetails } from './components/PokemonDetails';
import { StarterSelection } from './components/StarterSelection';
import { AdventureGiftDialog } from './components/AdventureGiftDialog';
import { ActivityPage, type Activity } from './components/ActivityPage';
import './styles/starter.css';

export function App() {
  const [collectionTab, setCollectionTab] = useState<'team' | 'pokedex' | null>(null);
  const [activity, setActivity] = useState<Activity | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [progressPreview,setProgressPreview]=useState<string|undefined>();
  const [saveLoaded, setSaveLoaded] = useState(false);
  const [sessionEntered, setSessionEntered] = useState(false);
  const loadedWithStarter = useRef(false);
  const closeCollection = useCallback(() => { setActivity(null); setCollectionTab(null); setMobileMenu(false); useGameStore.getState().closeAdventureModal(); }, []);
  const openCollection = useCallback((tab: 'team' | 'pokedex') => { useGameStore.getState().markCollectionVisited(tab); setActivity(null); setCollectionTab(tab); setMobileMenu(false); useGameStore.getState().closeAdventureModal(); }, []);
  const openActivity = (selected: Activity) => {
    closeCollection();
    setActivity(selected);
  };
  const showProgress = useCallback(() => { setActivity(null); setProgressPreview(undefined);setCollectionTab(null); setMobileMenu(false); useGameStore.getState().openAdventureModal(); }, []);
  const previewChapter=useCallback((id:string)=>{setActivity(null);setProgressPreview(id);setCollectionTab(null);setMobileMenu(false);useGameStore.getState().openAdventureModal();},[]);
  const {
    loadGame,
    starterChosen,
    isAdventureModalOpen,
    selectChapter,
    newCatchCard,
    dismissNewCatchCard,
  } = useGameStore();
  const pageOpen = isAdventureModalOpen || !!collectionTab || !!activity;
  const continueAdventure = (chapterId: string) => {
    const state = useGameStore.getState();
    const replayFinale = !state.isBattling && chapterId === 'kanto-14' && state.completedChapters.includes(chapterId);
    if (chapterId !== state.currentChapterId || replayFinale) {
      selectChapter(chapterId);
      useGameStore.setState({ isBattling: true });
    }
    closeCollection();
  };
  const restartAdventure = (chapterId: string) => {
    const state = useGameStore.getState();
    if (chapterId !== state.currentChapterId || !window.confirm('Restart the current chapter from its first step?')) return;
    useGameStore.setState({ isBattling: true });
    selectChapter(chapterId);
    useGameStore.getState().saveGame(true);
    closeCollection();
  };

  useEffect(() => {
    if (!sessionEntered || isAdventureModalOpen || !collectionTab) return;
    const syncVisited = () => {
      const s = useGameStore.getState();
      if (collectionTab === 'team') {
        if ([...s.party, ...s.pcBox].some((mon) => !s.teamReviewedUids.includes(mon.uid))) {
          s.markCollectionVisited('team');
        }
      } else if (s.pokedexCaught.some((id) => !s.dexNotifiedSpecies.includes(id))) {
        s.markCollectionVisited('pokedex');
      }
    };
    syncVisited();
    return useGameStore.subscribe(syncVisited);
  }, [collectionTab, isAdventureModalOpen, sessionEntered]);

  useEffect(() => {
    const url = new URL(window.location.href);
    let rarityTestReady = false;
    if (kantoTestSaveActive) {
      try {
        if (!sessionStorage.getItem(GAME_SAVE_KEY)) {
          useGameStore.setState(createKantoTestSave(useGameStore.runtime));
          useGameStore.getState().saveGame(true);
        }
      } catch (error) { console.warn('Unable to prepare the Kanto test save:', error); }
    }
    // Keep the fixture available for explicit use in a development or local preview session.
    const localTesting = import.meta.env.DEV || ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if (!kantoTestSaveActive && localTesting && url.searchParams.get('rarity-test') === '1') {
      try {
        addRarityTestPokemon(localStorage);
        rarityTestReady = true;
        url.searchParams.delete('rarity-test');
        window.history.replaceState(window.history.state, '', url);
      } catch (error) { console.warn('Unable to add rarity test Pokémon:', error); }
    }
    loadGame({ deferEncounter: true });
    loadedWithStarter.current = useGameStore.getState().starterChosen;
    setSaveLoaded(true);
    if (rarityTestReady) setCollectionTab('team');
  }, [loadGame, openCollection]);

  useEffect(() => {
    if (!sessionEntered) return;
    const save = () => useGameStore.getState().saveGame(true);
    const onVisibility = () => { if (document.visibilityState === 'hidden') save(); };
    const timer = window.setInterval(save, 15000);
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(timer);
      window.removeEventListener('pagehide', save);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [sessionEntered]);

  // A newly chosen starter enters this session; an existing save waits for Continue.
  useEffect(() => {
    if (saveLoaded && starterChosen && !loadedWithStarter.current) setSessionEntered(true);
  }, [saveLoaded, starterChosen]);
  useEffect(() => {
    if (sessionEntered && starterChosen) {
      const runtime=useGameStore.runtime,state=useGameStore.getState();runtime.fieldEffectsReady=true;
      if(state.isBattling&&state.nodeType==='grass'&&state.enemy&&!state.activeTrainer&&!state.fieldPresentation&&runtime.phase==='battle')state.beginFieldPresentation('entry');
      const stop=startGameplayLoop(useGameStore);return()=>{runtime.fieldEffectsReady=false;stop();};
    }
  }, [sessionEntered, starterChosen]);

  return (
    <div className={`game-shell min-h-screen w-full flex flex-col font-game select-none text-[#e8ecf4] ${mobileMenu ? 'mobile-menu-open' : ''}`}>
      {/* 1. Header Bar matching original gameplay video */}
      <TopBar />
      <EvolutionPresentation />

      {/* 2. Main 3-Column Layout matching original gameplay video */}
      <main className="mx-auto w-full max-w-[1580px] flex-1 px-4 py-3 flex gap-4 min-w-[1100px] items-start">
        {/* Left Column: Chapter progress, Navigation, Activities, Social */}
        <LeftSidebar onOpenCollection={openCollection} onOpenActivity={openActivity} activeView={isAdventureModalOpen ? 'progress' : collectionTab || activity || 'adventure'} onShowAdventure={showProgress} onResumeAdventure={closeCollection} />

        {/* Center Column: Route indicator, Battle field arena, RPG dialog, Community feats */}
        <div className="adventure-view" hidden={pageOpen} aria-hidden={pageOpen} ref={element => { if (element) element.inert = pageOpen; }}>
          <Arena />

        {/* Right Column: Consumables (Berries) & Found here encounters */}
          <RightPanel onPreviewChapter={previewChapter}/>
        </div>
        {isAdventureModalOpen ? <AdventurePage previewId={progressPreview} onContinue={continueAdventure} onRestart={restartAdventure} /> : collectionTab ? <CollectionPage key={collectionTab} tab={collectionTab} onPreviewChapter={previewChapter}/> : activity && <ActivityPage key={activity} activity={activity} />}
      </main>
      {mobileMenu && <button className="mobile-menu-backdrop" aria-label="Close navigation menu" onClick={() => setMobileMenu(false)} />}
      <nav className="mobile-navigation" aria-label="Mobile navigation">
        <button aria-current={isAdventureModalOpen || !collectionTab ? 'page' : undefined} onClick={showProgress}><img src="/assets/sidebar/progress.png" alt="" /><span>Progress</span></button>
        <button aria-current={collectionTab === 'team' ? 'page' : undefined} onClick={() => openCollection('team')}><img src="/assets/sidebar/team_pc.png" alt="" /><span>Team/PC</span></button>
        <button aria-current={collectionTab === 'pokedex' ? 'page' : undefined} onClick={() => openCollection('pokedex')}><img src="/assets/sidebar/pok_dex.png" alt="" /><span>Pokédex</span></button>
        <button aria-expanded={mobileMenu} onClick={() => setMobileMenu(!mobileMenu)}><span className="mobile-menu-icon">☰</span><span>Menu</span></button>
      </nav>
      {saveLoaded && (!starterChosen || !sessionEntered) && <StarterSelection hasSave={starterChosen} onContinue={() => { loadGame(); setSessionEntered(true); }} />}
      {sessionEntered && <AdventureGiftDialog />}

      {sessionEntered && newCatchCard && <PokemonDetails speciesId={newCatchCard.speciesId} level={newCatchCard.level} shiny={newCatchCard.isShiny} isNew={newCatchCard.isNew} gift={newCatchCard.source==='gift'} capture onClose={dismissNewCatchCard} />}
    </div>
  );
}

export default App;
