
import { createSignal, onCleanup, onMount, createEffect } from "solid-js";
import { parse } from 'yaml';
import Tooltip from "./Tooltip";
import TooltipSVG from "./TooltipSVG";
import Card from "./Card";
import Selector from "./Selector";
import { actions, investments } from "./data";
import EarthsModal from "./EarthsModal";
import { createMemo } from "solid-js";
import Info from "./Info";

const years_with_images = [1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020, 2025];

// Preload all background images to eliminate loading pauses
const preloadImages = () => {
  years_with_images.forEach(year => {
    const img = new Image();
    img.src = `/src/assets/landscape_${year}.png`;
  });
};

// load key_indicators.yaml



export const SaveThePlanet = () => {
  // Signal to hold loaded YAML data
  const [indicators, setIndicators] = createSignal(null);

  // Function to load and parse YAML
  async function loadIndicators() {
    const response = await fetch('/src/key_indicators.yaml');
    const text = await response.text();
    setIndicators(parse(text));
  }


  const [showType, setShowType] = createSignal(null); // 'investments' | 'actions' | null
  const [actionIdx, setActionIdx] = createSignal(0);
  const [investmentIdx, setInvestmentIdx] = createSignal(0);
  const [selected, setSelected] = createSignal(null);
  const [year, setYear] = createSignal(1980);
  const [backgroundPath, setBackgroundPath] = createSignal(null);
  const [previousBackgroundPath, setPreviousBackgroundPath] = createSignal(null);
  const [isTransitioning, setIsTransitioning] = createSignal(false);
  // (merged into single onMount above)
  const [earths, setEarths] = createSignal(1.8);
  const [showEarthModal, setShowEarthModal] = createSignal(false);


  onMount(() => {
    loadIndicators();
    // Preload all background images to prevent loading pauses
    preloadImages();
    const interval = setInterval(() => {
      setYear(y => (y < 2025 ? y + 5 : y));
    }, 2000);
    setBackgroundPath(`/src/assets/landscape_${year()}.png`);
    onCleanup(() => clearInterval(interval));
  });

  // Memo to pop up modal when year reaches 2025
  createMemo(() => {
    if (year() >= 2025) {
      // wait 10 seconds and then show modal
      setTimeout(() => {
        setShowEarthModal(true);
      }, 10000);
    }
  });

  // If modal is open and user doesn't click "Los geht's" for 10s, restart years from 1980
  createEffect(() => {
    if (showEarthModal()) {
      const timeoutId = setTimeout(() => {
        if (showEarthModal()) {
          setShowEarthModal(false);
          setYear(1980);
        }
      }, 10000);
      onCleanup(() => clearTimeout(timeoutId));
    }
  });

  const handleBackgroundClick = (e) => {
    // prevent closing if click is inside the modal itself, by checking that
    // the click happened on the same element that owns this onClick listener
    if (e.target === e.currentTarget) {
      setShowType(null);
    }
  };

	const handleNextAction = () => {
		setActionIdx(idx => (idx + 1) % actions.length);
	};
	const handleNextInvestment = () => {
		setInvestmentIdx(idx => (idx + 1) % investments.length);
	};

  const backgroundImage = createMemo(() => {
    // If year in years_with_images, use that year and update backgroundPath, else use the old backgroundPath
    if (years_with_images.includes(year())) {
      const newPath = `/src/assets/landscape_${year()}.png`;
      if (newPath !== backgroundPath()) {
        setPreviousBackgroundPath(backgroundPath());
        setBackgroundPath(newPath);
        setIsTransitioning(true);
        // Reset transition after a short delay
        setTimeout(() => setIsTransitioning(false), 500);
      }
    }
    return backgroundPath();
  });

  const previousBackgroundImage = createMemo(() => {
    return previousBackgroundPath();
  });

  return (
    <div
      class="w-screen h-screen relative bg-white"
      onClick={handleBackgroundClick}
    >
      {/* Previous background image (underneath) */}
      {previousBackgroundImage() && (
        <div
          class="absolute inset-0 bg-cover bg-center"
          style={{ 'background-image': `url('${previousBackgroundImage()}')` }}
        />
      )}
      
      {/* Current background image (on top) */}
      <div
        class="absolute inset-0 bg-cover bg-center transition-opacity duration-500"
        style={{ 'background-image': `url('${backgroundImage()}')` }}
      />
      
      {/* Content layer - positioned above backgrounds */}
      <div class="relative z-10 w-full h-full">
      {/* Year display */}
      <style>{`
        .year-stroke {
          -webkit-text-stroke: 1px black;
  }
      `}</style>
      <div
        class="fixed z-50 flex items-center gap-6 text-[7vw] font-extrabold text-white drop-shadow-2xl select-none cursor-pointer year-stroke opacity-60"
        style={{
          top: '4vh',
          left: '300px',
          position: 'fixed',
        }}
        onClick={() => setShowEarthModal(true)}
      >
        <span>{year()}</span>
      </div>

      {/* Waste dump indicator at 60vw/10vh */}
      {(() => {
        const y = year();
        const data = indicators();
        let waste = data && data.waste_dump && data.waste_dump.values && data.waste_dump.values[y] !== undefined
          ? data.waste_dump.values[y]
          : null;
        let wasteUnit = data && data.waste_dump && data.waste_dump.unit ? data.waste_dump.unit : "Gt/a";
        return waste !== null ? (
          <div
            class="fixed z-50 bg-white/20 px-6 py-3 rounded-xl text-3xl font-bold text-gray-500/90 shadow flex items-center"
            style={{
              top: '10vh',
              left: '38vw',
              position: 'fixed',
              fontSize: '2vw',
            }}
          >
            Abraum: <br/>
            {waste.toFixed(1)} {wasteUnit}
          </div>
        ) : null;
      })()}

        {/* CO2 visualization at 10vh/90vw (anchored from left) */}
      {(() => {
        const y = year();
        const data = indicators();
        let co2 = data && data.co2_emission && data.co2_emission.values && data.co2_emission.values[y] !== undefined
          ? data.co2_emission.values[y]
          : null;
        let co2unit = data && data.co2_emission && data.co2_emission.unit ? data.co2_emission.unit : "Gt/a";
        return co2 !== null ? (
          <div
            class="fixed z-50 bg-white/20 px-6 py-3 rounded-xl text-3xl font-bold text-gray-500/90"
            style={{top: '10vh', left: '80vw'}}
          >
            <span>CO₂: {co2.toFixed(1)} {co2unit}</span>
            <span class="flex items-center gap-1">
              {(() => {
                const n = co2 / 10;
                const full = Math.floor(n);
                const frac = n - full;
                return [
                  ...Array.from({length: full}).map((_, i) => (
                    <img src="/src/assets/coal.png" alt="Kohle" class="w-8 h-8" style="object-fit: contain;" />
                  )),
                  frac > 0 && (
                    <div class="relative w-8 h-8 overflow-hidden">
                      <img src="/src/assets/coal.png" alt="Partial Kohle" class="w-8 h-8 absolute left-0 top-0" style={`clip-path: inset(0 ${(1-frac)*100}% 0 0); object-fit: contain;`} />
                      <img src="/src/assets/coal.png" alt="Partial Kohle faded" class="w-8 h-8 absolute left-0 top-0 opacity-20" style="object-fit: contain;" />
                    </div>
                  )
                ];
              })()}
            </span>
          </div>
        ) : null;
      })()}

      {showEarthModal() && (
        <EarthsModal earths={earths()} year={year()} onClose={() => setShowEarthModal(false)} />
      )}
      <div class="absolute top-[25vh] left-8 flex flex-col gap-4 z-10">
        <Info year={year} indicators={indicators} earths={earths} />
        <button
          class="px-10 py-6 rounded-xl border-2 border-white text-white text-3xl font-extrabold bg-white/10 hover:bg-white/20 backdrop-blur transition shadow cursor-pointer tracking-wide"
          onClick={() => {
          setShowType('actions');
          setActionIdx(0);
          }}
        >
          Aktion
        </button>
        <button
          class="px-10 py-6 rounded-xl border-2 border-white text-white text-3xl font-extrabold bg-white/10 hover:bg-white/20 backdrop-blur transition shadow cursor-pointer tracking-wide"
          onClick={() => {
          setShowType('investments');
          setInvestmentIdx(0);
          }}
        >
          Investition
        </button>

  
      </div>

  <div class="absolute top-[10vh] left-72 z-20 flex flex-col gap-6 max-w-[600px]">
      {(showType() === 'investments') && (
        <Card
          title={investments[investmentIdx()].title}
          description={investments[investmentIdx()].description}
          index={investmentIdx()}
          max={investments.length}
          onNext={() => {
            if (showType() === 'investments') handleNextInvestment();
          }}
          onSelect={() => {
            if (showType() === 'investments') setSelected({ type: 'investment', idx: investmentIdx() });
          }}
          class="cursor-pointer"
        />
      )}
      {(showType() === 'actions') && (
        <Card
          title={actions[actionIdx()].title}
          description={actions[actionIdx()].description}
          index={actionIdx()}
          max={actions.length}
          onNext={() => {
            if (showType() === 'actions') handleNextAction();
          }}
          onSelect={() => {
            if (showType() === 'actions') setSelected({ type: 'action', idx: actionIdx() });
          }}
          class="cursor-pointer"
        />
      )}
      </div>

      {selected() !== null && (
        <div
          class="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
          tabIndex={-1}
          aria-modal="true"
          role="dialog"
        >
          <Selector onClose={() => setSelected(null)} betrag={'1000 Mrd$'}/>
        </div>
      )}
      </div> {/* Close content layer */}
    </div>
  );
}

export default SaveThePlanet;
