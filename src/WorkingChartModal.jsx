import { onMount, onCleanup, createMemo, createEffect, createSignal } from 'solid-js';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,
  ScatterController,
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
  Title,
  Tooltip,
  Legend
);


// Modal to display the chart, assuming data and indicators are passed as props
// indicators: { indicator_key: { category, unit, values: { year: value, ... } }, ... }
// indicatorKey: signal function that returns the current indicator key
const WorkingChartModal = ({ indicators, indicatorKey, setIndicatorKey, onClose }) => {
  let canvasRef;
  let chartInstance;

  // Check props and props function return values
  if (typeof onClose !== 'function') {
    console.error('WorkingChartModal: onClose prop is not a function');
  }
  if (!indicators) {
    console.error('WorkingChartModal: indicators prop is null or undefined');
  }
  if (!indicatorKey || typeof indicatorKey !== 'function') {
    console.error('WorkingChartModal: indicatorKey prop is missing or not a signal function');
  }

  // Category and indicator selection signals
  const [selectedCategory, setSelectedCategory] = createSignal('Environmental');
  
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

  // Get indicators for selected category
  const availableIndicators = createMemo(() => {
    const category = selectedCategory();
    return categorizedIndicators()[category] || [];
  });

  // Update indicator key when category changes (select first indicator in category)
  createEffect(() => {
    const indicators = availableIndicators();
    if (indicators.length > 0 && setIndicatorKey) {
      const currentKey = indicatorKey();
      const keyExists = indicators.some(ind => ind.key === currentKey);
      if (!keyExists) {
        // Set to first indicator in category if current key doesn't exist in this category
        console.log('Auto-selecting first indicator in category:', indicators[0].key);
        setIndicatorKey(indicators[0].key);
      }
    }
  });

  // Sync category selection with current indicator
  createEffect(() => {
    const currentKey = indicatorKey();
    const indicatorsData = indicators();
    if (indicatorsData && currentKey && indicatorsData[currentKey]) {
      const currentCategory = indicatorsData[currentKey].category || 'Other';
      if (selectedCategory() !== currentCategory) {
        setSelectedCategory(currentCategory);
      }
    }
  });

  // Derived signal for current indicator (reusable throughout component)
  const currentIndicator = createMemo(() => {
    const indicatorsData = indicators();
    const currentIndicatorKey = indicatorKey();
    return indicatorsData?.[currentIndicatorKey];
  });

  // Create chart data from the indicators
  const chartData = createMemo(() => {
    const indicatorsData = indicators();
    console.log('WorkingChartModal chartData memo running, indicators:', indicatorsData);

    // Helper function to create dual datasets (rates and values)
    const createDualDataset = (label, valuePoints = [], ratePoints = []) => {
      // Calculate Y-axis range for the vertical line
      const allYValues = [...valuePoints.map(p => p.y), ...ratePoints.map(p => p.y)];
      const minY = Math.min(...allYValues) * 0.9;
      const maxY = Math.max(...allYValues) * 1.1;
      
      return {
        datasets: [
          {
            label: `Werte`,
            data: valuePoints,
            backgroundColor: 'rgba(248, 113, 113, 0.4)',
            borderColor: 'rgba(248, 113, 113, 0.7)',
            pointRadius: 8,
            pointHoverRadius: 12,
            yAxisID: 'y-left',
            order: 2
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
            order: 1
          },
          {
            label: '2025 (Present)',
            data: [
              { x: 2025, y: minY },
              { x: 2025, y: maxY }
            ],
            type: 'line',
            borderColor: 'rgba(255, 255, 255, 0.8)',
            borderWidth: 2,
            borderDash: [5, 5],
            pointRadius: 0,
            pointHoverRadius: 0,
            yAxisID: 'y-left',
            order: 0,
            showLine: true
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
    
    const valuePoints = years.map((year, index) => ({ x: year, y: values[index] }));
    const ratePoints = years.map((year, index) => ({ x: year, y: rates[index] }));

    return createDualDataset(`${indicator.category}`, valuePoints, ratePoints);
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
    <div class="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50">
      <div class="bg-gray-800/70 backdrop-blur rounded-xl p-6 max-w-4xl w-full mx-8 border-2 border-white shadow">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-extrabold text-white">{(() => {
            const currentIndicatorData = currentIndicator();
            const category = currentIndicatorData?.category || '---';
            const article = category.endsWith('_') ? 'des' : 'der';
            return `Entwicklung ${article} ${category}`;
          })()}</h2>
          <button
            onClick={onClose}
            class="text-white hover:bg-white/30 text-2xl font-extrabold px-2 py-1 rounded"
          >
            ×
          </button>
        </div>
        
        {/* Nested Selector */}
        <div class="mb-4 space-y-3">
          {/* Category Selector */}
          <div class="flex items-center space-x-3">
            <label class="text-white font-bold text-sm min-w-[80px]">Kategorie:</label>
            <select 
              value={selectedCategory()}
              onInput={(e) => setSelectedCategory(e.target.value)}
              class="bg-gray-700 text-white border border-gray-600 rounded px-3 py-2 focus:outline-none focus:border-blue-400 flex-1"
            >
              {availableCategories().map(category => (
                <option value={category}>{category}</option>
              ))}
            </select>
          </div>
          
          {/* Indicator Selector */}
          <div class="flex items-center space-x-3">
            <label class="text-white font-bold text-sm min-w-[80px]">Indikator:</label>
            <select 
              value={indicatorKey()}
              onInput={(e) => setIndicatorKey && setIndicatorKey(e.target.value)}
              class="bg-gray-700 text-white border border-gray-600 rounded px-3 py-2 focus:outline-none focus:border-blue-400 flex-1"
            >
              {availableIndicators().map(indicator => (
                <option value={indicator.key}>{indicator.name}</option>
              ))}
            </select>
          </div>

          {/* History Source from indicator data:source field, show by text */}
          <div class="flex items-center space-x-3">
            <label class="text-white font-bold text-sm min-w-[80px]">Quelle:</label>
            <span class="text-gray-300 text-sm italic">Historie: {currentIndicator()?.source || 'Unknown'}</span>
          </div>
          {/* Strategy */}
          <div>
            <div class="flex items-center space-x-3">
              <label class="text-white font-bold text-sm min-w-[80px]">Strategy:</label>
              <span class="font-bold text-blue-400 text-sm italic">{currentIndicator()?.strategy || 'Unknown'}</span>
            </div>
          </div>
          {/* Prognose */}
          <div class="flex items-center space-x-3">
            <label class="text-white font-bold text-sm min-w-[80px]">Prognose:</label>
            <span class="text-gray-300">Wir setzen die Trends fort und wenden natürliche Abhängigkeiten an. <span class="italic">Beispiel: Mehr CO2 Emission führt zu mehr Erderwärmung.</span></span>
          </div> 
        </div>

        {/* Chart Container */}         
        <div class="h-96 w-full">
          <canvas ref={canvasRef} style="width: 100%; height: 100%;"></canvas>
        </div>

        {/* Remark text */}
        <div class="mt-4 text-white">
          <span class="italic">Im Jahr 2025 verbrauchen wir schon 1,8 Erden.</span> Wenn wir so weitermachen wie heute, zeigen Prognosen, dass es im Jahr 2070 ganze <span class="font-bold text-white">4 Erden</span> sein werden. Das kann nicht funktionieren.
        </div>
      </div>
    </div>
  );
};

export default WorkingChartModal;