import { onMount, onCleanup, createMemo, createEffect, createSignal } from 'solid-js';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,
  ScatterController,
  BarElement,
  BarController,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,
  ScatterController,
  BarElement,
  BarController,
  Title,
  Tooltip,
  Legend
);


// Modal to display the chart, assuming data and indicators are passed as props
// indicators: { indicator_key: { category, unit, values: { year: value, ... } }, ... }
// indicatorKey: signal function that returns the current indicator key
// onApplyIntervention: function to apply an intervention when strategy is selected
// worldData: signal function that returns the raw world simulation data
const WorkingChartModal = ({ interventions, indicators, worldData, indicatorKey, setIndicatorKey, onClose, onApplyIntervention }) => {
  let canvasRef;
  let chartInstance;

  // Check props and props function return values
  if (typeof onClose !== 'function') {
    console.error('WorkingChartModal: onClose prop is not a function');
  }
  if (typeof onApplyIntervention !== 'function') {
    console.error('WorkingChartModal: onApplyIntervention prop is not a function');
  }
  if (!interventions) {
    console.error('WorkingChartModal: interventions prop is null or undefined');
  }
  if (!indicators) {
    console.error('WorkingChartModal: indicators prop is null or undefined');
  }
  if (!indicatorKey || typeof indicatorKey !== 'function') {
    console.error('WorkingChartModal: indicatorKey prop is missing or not a signal function');
  }

  // Explicit state management with indices - NO AUTO-SYNCING
  const [catIndex, setCatIndex] = createSignal(0); // Index of selected category
  const [indicatorIndex, setIndicatorIndex] = createSignal(0); // Index of selected indicator within category
  const [selectedStrategies, setSelectedStrategies] = createSignal({}); // Map of indicatorKey -> strategyIndex
  const [applyingIntervention, setApplyingIntervention] = createSignal(false); // Flag to prevent resets during intervention application
  
  // Get current strategy for the current indicator
  const currentSelectedStrategy = createMemo(() => {
    const currentIndicatorKey = indicatorKey();
    const strategies = selectedStrategies();
    return strategies[currentIndicatorKey] || '0'; // Default to first strategy
  });
  
  // Function to set strategy for current indicator
  const setCurrentStrategy = (strategyKey) => {
    const currentIndicatorKey = indicatorKey();
    setSelectedStrategies(prev => ({
      ...prev,
      [currentIndicatorKey]: strategyKey
    }));
  };
  
  // Create categorized indicators memo
  const categorizedIndicators = createMemo(() => {
    const indicatorsData = indicators();
    if (!indicatorsData) return {};
    
    const categories = {};
    Object.entries(indicatorsData).forEach(([key, indicator]) => {
      const category = indicator.category || 'Other';
      if (!categories[category]) {
        categories[category] = [];
      }
      categories[category].push({
        key,
        name: indicator.name || key.replace(/_/g, ' ').toUpperCase(),
        indicator
      });
    });
    return categories;
  });

  // Get available categories
  const availableCategories = createMemo(() => {
    return Object.keys(categorizedIndicators()).sort();
  });

  // Get current selected category based on index
  const selectedCategory = createMemo(() => {
    const categories = availableCategories();
    const index = catIndex();
    return categories[index] || categories[0] || 'Environmental';
  });

  // Get indicators for selected category
  const availableIndicators = createMemo(() => {
    const category = selectedCategory();
    return categorizedIndicators()[category] || [];
  });

  // Get current selected indicator based on index
  const selectedIndicatorData = createMemo(() => {
    const indicators = availableIndicators();
    const index = indicatorIndex();
    return indicators[index] || indicators[0];
  });

  // Event handlers - ONLY these change the state
  const handleCategoryChange = (newCategoryValue) => {
    const categories = availableCategories();
    const newIndex = categories.indexOf(newCategoryValue);
    if (newIndex >= 0) {
      setCatIndex(newIndex);
      setIndicatorIndex(0); // Reset to first indicator in new category
      // Update the parent's indicatorKey
      const newIndicators = categorizedIndicators()[newCategoryValue] || [];
      if (newIndicators.length > 0 && setIndicatorKey) {
        setIndicatorKey(newIndicators[0].key);
      }
    }
  };

  const handleIndicatorChange = (newIndicatorKey) => {
    const indicators = availableIndicators();
    const newIndex = indicators.findIndex(ind => ind.key === newIndicatorKey);
    if (newIndex >= 0) {
      setIndicatorIndex(newIndex);
      // Update the parent's indicatorKey
      if (setIndicatorKey) {
        setIndicatorKey(newIndicatorKey);
      }
    }
  };

  // Derived signal for current indicator (reusable throughout component)
  const currentIndicator = createMemo(() => {
    const indicatorsData = indicators();
    const currentIndicatorKey = indicatorKey();
    return indicatorsData?.[currentIndicatorKey];
  });

  // Get available strategies from interventions for current indicator
  const availableStrategies = createMemo(() => {
    const interventionsData = interventions();
    const currentIndicatorKey = indicatorKey();
    
    if (!interventionsData || !currentIndicatorKey) {
      return [];
    }
    
    const indicatorInterventions = interventionsData[currentIndicatorKey];
    
    if (!indicatorInterventions || !Array.isArray(indicatorInterventions)) {
      return [];
    }
    
    return indicatorInterventions.map((intervention, index) => ({
      key: index.toString(),
      name: intervention.description || `Strategy ${index + 1}`,
      description: intervention.description || `Strategy ${index + 1}`

    }));
  });

  // Get current strategy data
  const currentStrategy = createMemo(() => {
    const interventionsData = interventions();
    const currentIndicatorKey = indicatorKey();
    const strategyIndex = parseInt(currentSelectedStrategy());
    
    if (!interventionsData || !currentIndicatorKey || isNaN(strategyIndex)) return null;
    
    const indicatorInterventions = interventionsData[currentIndicatorKey];
    if (!indicatorInterventions || !Array.isArray(indicatorInterventions)) return null;
    
    return indicatorInterventions[strategyIndex];
  });

  // Create chart data from the indicators
  const chartData = createMemo(() => {
    const indicatorsData = indicators();
    console.log('WorkingChartModal chartData memo running, indicators:', indicatorsData);

    // Helper function to create datasets including trends
    const createDualDataset = (label, valuePoints = [], ratePoints = [], trendPoints = []) => {
      return {
        datasets: [
          {
            label: `Werte`,
            data: valuePoints,
            backgroundColor: 'rgba(248, 113, 113, 0.4)',
            borderColor: 'rgba(248, 113, 113, 0.7)',
            borderWidth: 2,
            pointRadius: 8,
            pointHoverRadius: 12,
            yAxisID: 'y-left',
            order: 2,
            type: 'line', // Changed to line type to show connections
            fill: false,
            tension: 0.1
          },
          {
            label: `Jährliche Veränderung`,
            data: ratePoints,
            backgroundColor: 'rgba(147, 197, 253, 0)',
            borderColor: 'rgba(147, 197, 253, 0.9)',
            borderWidth: 2,
            pointRadius: 8,
            pointHoverRadius: 12,
            pointStyle: 'rect',
            yAxisID: 'y-right',
            order: 1,
            type: 'scatter'
          },
          {
            label: `Trends (Δ)`,
            data: trendPoints,
            backgroundColor: 'rgba(0, 0, 0, 0)', // Transparent background (no fill)
            borderColor: 'rgba(156, 163, 175, 1)', // Gray color matching the scale
            borderWidth: 2,
            pointRadius: 8,
            pointHoverRadius: 12,
            pointStyle: 'triangle',
            yAxisID: 'y-trends',
            order: 0,
            type: 'scatter', // Changed back to scatter for trends
            fill: false
          }
        ]
      };
    };

    // Check if indicators data is available
    if (!indicatorsData) {
      console.warn('WorkingChartModal: indicators data is null or undefined');
      return createDualDataset('Loading...');
    }

    // Extract data for the selected indicatorKey
    const currentIndicatorKey = indicatorKey();
    const indicator = indicatorsData[currentIndicatorKey];
    
    if (!indicator) {
      console.warn(`Indicator key "${currentIndicatorKey}" not found in indicators.`);
      return createDualDataset('Unknown Indicator');
    }

    const years = Object.keys(indicator.values).map(year => parseInt(year));
    const values = Object.values(indicator.values);
    const rates = Object.values(indicator.rates || {});
    const trends = Object.values(indicator.trends || {}); // Get trends from indicators just like values and rates
    
    const valuePoints = years.map((year, index) => ({ x: year, y: values[index] }));
    const ratePoints = years.map((year, index) => ({ x: year, y: rates[index] }));

    // Add trend data from indicators - filter to key years for clarity
    const keyYears = ['1980', '1995', '2010', '2025', '2040', '2055', '2070']; // Key milestone years
    const trendPoints = years
      .filter(year => keyYears.includes(year.toString())) // Only include key years
      .map((year, originalIndex) => {
        const yearIndex = Object.keys(indicator.values).indexOf(year.toString());
        return { 
          x: year, 
          y: trends[yearIndex] || 0 
        };
      })
      .sort((a, b) => a.x - b.x); // Sort by year for proper line connection

    console.log('Trend points being used in chart:', trendPoints);
    console.log('Trends from indicator:', trends);
    
    return createDualDataset(`${indicator.category}`, valuePoints, ratePoints, trendPoints);
  });

  const createChart = () => {
    if (!canvasRef || !chartData()) return;
    
    const ctx = canvasRef.getContext('2d');

    // Get current indicator to access unit information
    const currentIndicatorData = currentIndicator();
    const unit = currentIndicatorData?.unit || '';

    const config = {
      type: 'scatter',
      data: chartData(),
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              color: 'white',
              font: {
                size: 13,
                weight: 'bold'
              }
            }
          },
          title: {
            display: true,
            text: `${currentIndicatorData?.name || indicatorKey()?.replace(/_/g, ' ').toUpperCase() || 'Indicator'} over Time`,
            color: 'white',
            font: {
              size: 16,
              weight: 'bold'
            }
          }
        },
        scales: {
          x: {
            type: 'linear',
            position: 'bottom',
            grid: {
              color: 'rgba(255, 255, 255, 0.4)'
            },
            ticks: {
              stepSize: 15,
              color: 'white',
              font: {
                weight: 'bold',
                size: 16
              },
              callback: function(value) {
                return Math.round(value); // Display as integer years (2025 not 2.025)
              }
            },
            title: {
              display: true,
              text: 'Historie    |    Zukunft',
              color: 'white',
              font: {
                weight: 'bold',
                size: 18
              }
            }
          },
          'y-left': {
            type: 'linear',
            position: 'left',
            grid: {
              color: 'rgba(255, 255, 255, 0.4)'
            },
            ticks: {
              color: 'rgba(248, 113, 113, 1)',
              font: {
                weight: 'bold',
                size: 16
              }
            },
            title: {
              display: true,
              text: unit || 'Values',
              color: 'rgba(248, 113, 113, 1)',
              font: {
                weight: 'bold',
                size: 18
              }
            }
          },
          'y-right': {
            type: 'linear',
            position: 'right',
            grid: {
              drawOnChartArea: false,
            },
            ticks: {
              color: 'rgba(147, 197, 253, 1)',
              font: {
                weight: 'bold',
                size: 16
              }
            },
            title: {
              display: true,
              text: unit ? `${unit}/a` : 'Rates',
              color: 'rgba(147, 197, 253, 1)',
              font: {
                weight: 'bold',
                size: 18
              }
            }
          },
          'y-trends': {
            type: 'linear',
            position: 'right',
            offset: true,
            grid: {
              drawOnChartArea: false,
            },
            ticks: {
              color: 'rgba(156, 163, 175, 1)',
              font: {
                weight: 'bold',
                size: 12
              }
            },
            title: {
              display: true,
              text: unit ? `(${unit}/a)/a` : 'Trends',
              color: 'rgba(156, 163, 175, 1)',
              font: {
                weight: 'bold',
                size: 14
              }
            }
          }
        }
      }
    };

    chartInstance = new ChartJS(ctx, config);
  };

  onMount(() => {
    if (canvasRef) {
      createChart();
    }
  });

  // Update chart when indicatorKey or indicators change
  createEffect(() => {
    const currentChartData = chartData();
    if (chartInstance && currentChartData) {
      // Update chart data
      chartInstance.data = currentChartData;
      
      // Update chart title and axis labels based on current indicator
      const currentIndicatorData = currentIndicator();
      const unit = currentIndicatorData?.unit || '';
      
      // Update chart title
      chartInstance.options.plugins.title.text = `${currentIndicatorData?.name || indicatorKey()?.replace(/_/g, ' ').toUpperCase() || 'Indicator'} over Time`;
      
      // Update axis titles
      chartInstance.options.scales['y-left'].title.text = unit || 'Values';
      chartInstance.options.scales['y-right'].title.text = unit ? `${unit}/a` : 'Rates';
      chartInstance.options.scales['y-trends'].title.text = unit ? `(${unit}/a)/a` : 'Trends';
      
      chartInstance.update();
    }
  });

  onCleanup(() => {
    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }
  });

  return (
    <div class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div class="bg-gray-800/80 backdrop-blur-md rounded-xl p-10 max-w-4xl w-full mx-8 flex flex-col relative border border-white/20 shadow-xl">
        {/* Header */}
        <div class="text-center mb-8">
          <h1 class="text-2xl font-bold text-white mb-2">{(() => {
            const currentIndicatorData = currentIndicator();
            const category = currentIndicatorData?.category || '---';
            const category_ = category.endsWith('_') ? category.slice(0, -1) + 's' : category
            const article = category.endsWith('_') ? 'des' : 'der';
            return `Entwicklung ${article} ${category_}`;
          })()}</h1>
          <button
            onClick={onClose}
            class="absolute top-6 right-6 text-white hover:bg-white/30 text-2xl font-extrabold px-2 py-1 rounded"
          >
            ×
          </button>
        </div>
        {/* Controls Section */}
        <div class="mb-8 p-6 bg-white/5 rounded-xl border border-white/10">
          {/* <h3 class="text-lg font-medium text-white/90 mb-4">Auswahl</h3> */}
          <div class="space-y-4">
            {/* Category Selector */}
            <div class="flex items-center space-x-3">
              <label class="text-white/80 font-medium text-base min-w-[80px]">Kategorie:</label>
              <select 
                value={selectedCategory()}
                onInput={(e) => handleCategoryChange(e.target.value)}
                class="bg-gray-700 text-white border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400 flex-1"
              >
                {availableCategories().map(category => (
                  <option value={category}>{category}</option>
                ))}
              </select>
            </div>
            
            {/* Indicator Selector */}
            <div class="flex items-center space-x-3">
              <label class="text-white/80 font-medium text-base min-w-[80px]">Indikator:</label>
              <select 
                value={indicatorKey()}
                onInput={(e) => handleIndicatorChange(e.target.value)}
                class="bg-gray-700 text-white border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400 flex-1"
              >
                {availableIndicators().map(indicator => (
                  <option value={indicator.key}>{indicator.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Strategy Section */}
        <div class="mb-8 p-6 bg-white/5 rounded-xl border border-white/10">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-lg font-medium text-white/90">Strategie</h3>
            <div class="text-sm text-white/70 space-y-1">
              {(() => {
                const indicatorsData = indicators();
                const results = [];
                
                // Reaction Fund
                if (indicatorsData && indicatorsData.reaction_per_cap) {
                  const reactionFund = indicatorsData.reaction_per_cap;
                  const values = reactionFund.values;
                  
                  if (values) {
                    // Calculate sum from 2025 to 2070
                    const years = Object.keys(values)
                      .map(year => parseInt(year))
                      .filter(year => year >= 2025 && year <= 2070)
                      .sort();
                    
                    let totalSum = 0;
                    years.forEach(year => {
                      const value = values[year.toString()];
                      if (typeof value === 'number') {
                        totalSum += value;
                      }
                    });
                    
                    if (totalSum !== 0) {
                      // Remove "per year" from the unit since we're showing a cumulative total
                      let adjustedUnit = reactionFund.unit || '';
                      if (adjustedUnit) {
                        adjustedUnit = adjustedUnit
                          .replace(/\s*per\s*year/i, '')
                          .replace(/\/a$/, '')
                          .trim();
                      }
                      
                      results.push(
                        <div>
                          Reaction Fund 2025-2070: <span class="text-blue-300 font-medium">
                            {totalSum.toLocaleString('de-DE')}
                            {adjustedUnit ? ` ${adjustedUnit}` : ''}
                          </span>
                        </div>
                      );
                    }
                  }
                }
                
                // Debt (Depth) 2025 and 2070
                if (indicatorsData && indicatorsData.debt_per_cap) {
                  const debt = indicatorsData.debt_per_cap;
                  const value2025 = debt.values?.['2025'];
                  const value2070 = debt.values?.['2070'];
                  
                  if (value2025 !== undefined && value2070 !== undefined) {
                    results.push(
                      <div>
                        Debt 2025: <span class="text-red-300 font-medium">
                          {typeof value2025 === 'number' ? value2025.toLocaleString('de-DE') : value2025}
                          {debt.unit ? ` ${debt.unit}` : ''}
                        </span>
                        {' | '}
                        2070: <span class="text-red-300 font-medium">
                          {typeof value2070 === 'number' ? value2070.toLocaleString('de-DE') : value2070}
                          {debt.unit ? ` ${debt.unit}` : ''}
                        </span>
                      </div>
                    );
                  } else if (value2025 !== undefined) {
                    results.push(
                      <div>
                        Debt 2025: <span class="text-red-300 font-medium">
                          {typeof value2025 === 'number' ? value2025.toLocaleString('de-DE') : value2025}
                          {debt.unit ? ` ${debt.unit}` : ''}
                        </span>
                      </div>
                    );
                  } else if (value2070 !== undefined) {
                    results.push(
                      <div>
                        Debt 2070: <span class="text-red-300 font-medium">
                          {typeof value2070 === 'number' ? value2070.toLocaleString('de-DE') : value2070}
                          {debt.unit ? ` ${debt.unit}` : ''}
                        </span>
                      </div>
                    );
                  }
                }
                
                return results.length > 0 ? results : null;
              })()}
            </div>
          </div>
          <div class="space-y-3">
            {availableStrategies().map((strategy, index) => (
              <div
                class={`p-4 rounded-lg border cursor-pointer transition-all duration-200 ${
                  currentSelectedStrategy() === strategy.key
                    ? 'bg-blue-600/20 border-blue-400 text-blue-200'
                    : 'bg-gray-700/50 border-gray-600 text-white/80 hover:bg-gray-600/50'
                }`}
                onClick={() => {
                  console.log('Strategy clicked, setting flag and applying intervention');
                  setCurrentStrategy(strategy.key);
                  // Apply the intervention when strategy is selected
                  if (onApplyIntervention) {
                    setApplyingIntervention(true); // Set flag before applying intervention
                    const currentIndicatorKey = indicatorKey();
                    const strategyIndex = parseInt(strategy.key);
                    console.log('Applying intervention for', currentIndicatorKey, 'strategy', strategyIndex);
                    onApplyIntervention(currentIndicatorKey, strategyIndex);
                    // Use a longer timeout to ensure data has settled
                    setTimeout(() => {
                      console.log('Clearing intervention flag after timeout');
                      setApplyingIntervention(false);
                    }, 1000); // Much longer timeout
                  }
                }}
              >
                <div class="text-sm leading-relaxed whitespace-pre-wrap">
                  {strategy.description}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chart Container */}         
        <div class="h-96 w-full mb-4 p-4 bg-white/5 rounded-xl border border-white/10">
          <canvas ref={canvasRef} style="width: 100%; height: 100%;"></canvas>
          <div class="mt-2 text-right">
            <span class="text-white/60 text-xs">Quelle: </span>
            <span class="text-white/80 text-xs italic">{currentIndicator()?.source || 'Unknown'}</span>
          </div>
        </div>


      </div>
    </div>
  );
};

export default WorkingChartModal;