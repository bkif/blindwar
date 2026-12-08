import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { GameRulesSection } from './components/GameRulesSection';
import { PlayableDemoSection } from './components/PlayableDemoSection';
import { TacticalBoardSimulator } from './components/TacticalBoardSimulator';
import { CharacterRosterSection } from './components/CharacterRosterSection';
import { TrailerConceptSection } from './components/TrailerConceptSection';
import { Footer } from './components/Footer';

export function App() {
  return (
    <div className="min-h-screen bg-[#0B0E14] text-[#F3F5F8]">
      <a
        href="#contenu-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-[#E5A93C] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0B0E14]"
      >
        Aller au contenu principal
      </a>

      <Navbar />

      <main id="contenu-principal">
        <HeroSection />
        <GameRulesSection />
        <PlayableDemoSection />
        <TacticalBoardSimulator />
        <CharacterRosterSection />
        <TrailerConceptSection />
      </main>

      <Footer />
    </div>
  );
}

export default App;
