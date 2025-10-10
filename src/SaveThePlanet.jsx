
import { createSignal, onCleanup, onMount, createEffect } from "solid-js";
import { fixTrendRate, projections, interventions, setTrend, calculate, interventionToTrends, getTrendsFromData, addTrends, applyTrend } from 'edu-world-model';
import Tooltip from "./Tooltip";
import TooltipSVG from "./TooltipSVG";
import Card from "./Card";
import Selector from "./Selector";
import { actions, investments } from "./data";
import EarthsModal from "./EarthsModal";
import WorkingChartModal from "./WorkingChartModal";
import { createMemo } from "solid-js";
import Info from "./Info";


const years_with_images = [1980, 1995, 2010, 2025];

// Preload all background images to eliminate loading pauses
const preloadImages = () => {
  years_with_images.forEach(year => {
    const img = new Image();
    img.src = `/src/assets/landscape_${year}.png`;
  });
};

// load key_indicators.yaml

export const SaveThePlanet = () => {
  // Signal to hold loaded simulation data
  const [worldData, setWorldData] = createSignal(null);
  const [interventions_, setInterventions_] = createSignal(interventions);
  const [indicators, setIndicators] = createSignal(null);
  const [indicatorKey, setIndicatorKey] = createSignal('co2_emissions'); // default indicator to show in chart
  

  // Function to load and initialize the world model
  async function loadWorldModel() {
    try {
      console.log('Loading world model data...');
      
      // get projections from edu-world-model
      const data = projections
      console.log('World model data loaded:', data);

      // Fix trends and rates for base data
      fixTrendRate(data, [[1980, 1995], [1995, 2010], [2010, 2025]]);
      
      // Calculate initial projections
      calculate(data);
      
      // Store the full data
      setWorldData(data);
      
      // Convert to indicators format for compatibility with existing code
      const indicatorsData = convertToIndicatorsFormat(data);
      console.log('Converted indicators data:', indicatorsData);
      setIndicators(indicatorsData);
      // check if indicators() returns null or undefined
      if (!indicatorsData) {
        console.error('Indicators data is null or undefined after conversion');
      } else {
        console.log('Indicators successfully loaded. Available indicators:', Object.keys(indicatorsData));
        // Check if CO2 data is there
        if (indicatorsData.co2_emissions) {
          console.log('CO2 emissions data:', indicatorsData.co2_emissions);
        } else {
          console.error('CO2 emissions data not found in indicators');
        }
      }
      
      console.log('Indicators converted:', indicatorsData);
    } catch (error) {
      console.error('Error loading world model:', error);
    }
  }

  // Convert edu-world-model data to the format expected by existing code
  // the output format is { indicator_key: { category, unit, values: { year: value, ... }, rates: { year: rate, ... } }, ... }
  function convertToIndicatorsFormat(worldData) {
    const indicators = {};
    
    // Define the specific years we want to show in 15-year steps
    const allowedYears = ['1980', '1995', '2010', '2025', '2040', '2055', '2070'];
    
    worldData.projections?.forEach(projection => {
      const { indicator_key, name, category, source, strategy, paths } = projection;
      
      if (paths?.data) {
        // Extract values, rates, and trends from each year's data object, filtering to allowed years only
        const values = {};
        const rates = {};
        const trends = {};
        Object.entries(paths.data).forEach(([year, dataObj]) => {
          if (allowedYears.includes(year)) {
            values[year] = dataObj.value || 0;
            rates[year] = dataObj.rate || 0;
            trends[year] = dataObj.trend || 0; // Add trend extraction
          }
        });

        indicators[indicator_key] = {
          name: name || indicator_key.replace(/_/g, ' ').toUpperCase(),
          category: category || indicator_key.replace(/_/g, ' ').toUpperCase(),
          source: source || 'Unknown',
          strategy: strategy || 'None',
          unit: paths.unit || '',
          values: values,
          rates: rates,
          trends: trends // Add trends to the indicator data
        };
      }
    });

    console.log('Converted indicators with filtered years:', indicators);
    // Log the years for the first indicator to verify only allowed years are included
    const firstIndicator = Object.values(indicators)[0];
    if (firstIndicator) {
      console.log('Filtered years available:', Object.keys(firstIndicator.values).sort());
      console.log('Sample rates for filtered years:', firstIndicator.rates);
      console.log('Sample trends for filtered years:', firstIndicator.trends);
    }
    return indicators;
  }


  // Function to apply a policy change and recalculate
  function applyPolicy(indicatorKey, startYear, trendChange) {
    const data = worldData();
    if (!data) {
      console.warn('No world data available for policy application');
      return;
    }

    try {
      console.log(`Applying policy: ${indicatorKey}, start: ${startYear}, trend: ${trendChange}`);
      
      // Apply the trend change
      setTrend(data, indicatorKey, startYear, trendChange);
      
      // Recalculate the projections
      calculate(data);
      
      // Update the indicators for the UI
      const updatedIndicators = convertToIndicatorsFormat(data);
      setIndicators(updatedIndicators);
      
      console.log('Policy applied and data updated');
    } catch (error) {
      console.error('Error applying policy:', error);
    }
  }

  // Function to apply intervention from interventions data and recalculate
  function applyIntervention(indicatorKey, strategyIndex) {
    const data = worldData();
    const interventionsData = interventions_();
    
    if (!data) {
      console.warn('No world data available for intervention application');
      return;
    }
    
    if (!interventionsData) {
      console.warn('No interventions data available');
      return;
    }

    try {
      console.log(`Applying intervention: ${indicatorKey}, strategy: ${strategyIndex}`);
      
      // Get the intervention for this indicator and strategy
      const indicatorInterventions = interventionsData[indicatorKey];
      
      if (!indicatorInterventions || !Array.isArray(indicatorInterventions)) {
        console.warn(`No interventions found for indicator: ${indicatorKey}`);
        return;
      }
      
      const intervention = indicatorInterventions[strategyIndex];
      if (!intervention) {
        console.warn(`No intervention found at index ${strategyIndex} for indicator: ${indicatorKey}`);
        return;
      }
      
      console.log('Selected intervention:', intervention);
      
      // Step 1: Get current trends from projections
      const currentTrends = getTrendsFromData(data);
      console.log('Current trends:', currentTrends);
      
      // Step 2: Convert intervention to trend updates
      const trendUpdates = interventionToTrends(intervention);
      console.log('Trend updates from intervention:', trendUpdates);
      
      // Step 3: Add intervention trends to current trends
      const newTrends = addTrends(currentTrends, trendUpdates);
      console.log('New combined trends:', newTrends);
      
      // Step 4: Apply the new trends to projections
      applyTrend(data, newTrends);
      
      // Step 5: Recalculate the projections
      calculate(data);
      
      // Update the indicators for the UI
      const updatedIndicators = convertToIndicatorsFormat(data);
      setIndicators(updatedIndicators);
      
      console.log('Intervention applied successfully');
    } catch (error) {
      console.error('Error applying intervention:', error);
    }
  }

  // Function to reset to baseline (reload original data)
  async function resetToBaseline() {
    console.log('Resetting to baseline...');
    await loadWorldModel();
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
  const [showChart, setShowChart] = createSignal(false);


  onMount(() => {

    loadWorldModel();
    // Preload all background images to prevent loading pauses
    preloadImages();
    const interval = setInterval(() => {
      setYear(y => (y < 2025 ? y + 15 : y));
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
      }, 3000);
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

  const handleOnClose = () => {
    setShowEarthModal(false);
    setShowChart(true);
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
        let waste = data && data.mining_waste_dump && data.mining_waste_dump.values && data.mining_waste_dump.values[y] !== undefined
          ? data.mining_waste_dump.values[y]
          : null;
        let wasteUnit = data && data.mining_waste_dump && data.mining_waste_dump.unit ? data.mining_waste_dump.unit : "Gt/a";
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
        let co2 = data && data.co2_emissions && data.co2_emissions.values && data.co2_emissions.values[y] !== undefined
          ? data.co2_emissions.values[y]
          : null;
        let co2unit = data && data.co2_emissions && data.co2_emissions.unit ? data.co2_emissions.unit : "Gt/a";
        return co2 !== null ? (
          <div
            class="fixed z-50 bg-white/20 px-6 py-3 rounded-xl text-3xl font-bold text-gray-500/90"
            style={{top: '10vh', left: '80vw'}}
          >
            <span>CO₂: {co2.toFixed(1)} {co2unit}</span>
            <span class="flex items-center gap-1">
              {(() => {
                const n = co2 / 1000;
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
        <EarthsModal earths={earths()} year={year()} onClose={handleOnClose} />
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
        <button
          class="px-10 py-6 rounded-xl border-2 border-white text-white text-3xl font-extrabold bg-white/10 hover:bg-white/20 backdrop-blur transition shadow cursor-pointer tracking-wide"
          onClick={() => setShowChart(true)}
        >
          Diagramm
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

      {showChart() && !indicators() && (
        <div class="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50">
          <div class="bg-gray-800/40 backdrop-blur rounded-xl p-6 border-2 border-white shadow">
            <div class="text-white text-xl font-bold">Loading chart data...</div>
          </div>
        </div>
      )}

      {showChart() && indicators() && (
        <WorkingChartModal
          interventions={interventions_}
          indicators={indicators}
          worldData={worldData}
          indicatorKey={indicatorKey}
          setIndicatorKey={setIndicatorKey}
          onClose={() => setShowChart(false)}
          onApplyIntervention={applyIntervention}
        />
      )}
      </div> {/* Close content layer */}
    </div>
  );
}

export default SaveThePlanet;
