import { Chart } from '@wolfgangspahn/solidjs-charts';
import { createMemo } from 'solid-js';

const ChartModal = ({ indicators, onClose, show }) => {
  // Debug: log when the component is rendered
  console.log('ChartModal rendered, show:', show(), 'indicators:', indicators());
  
  // Create chart data from the indicators
  const chartData = createMemo(() => {
    console.log('chartData memo running, indicators:', indicators());
    if (!indicators()) {
      console.log('No indicators data available');
      return null;
    }

    const years = [];
    const co2Data = [];
    const wasteData = [];
    const ch4Data = [];

    // Extract data for all years from 1980 to 2025
    for (let year = 1980; year <= 2025; year += 5) {
      years.push(year.toString());
      
      const co2Value = indicators().co2_emission?.values?.[year];
      const wasteValue = indicators().waste_dump?.values?.[year];
      const ch4Value = indicators().ch4_emission?.values?.[year];
      
      co2Data.push(co2Value || 0);
      wasteData.push(wasteValue || 0);
      ch4Data.push(ch4Value || 0);
    }

    return {
      labels: years,
      datasets: [
        {
          label: 'CO₂ Emission (Gt/a)',
          data: co2Data,
          backgroundColor: 'rgba(239, 68, 68, 0.2)',
          borderColor: 'rgba(239, 68, 68, 1)',
          borderWidth: 3,
          fill: false,
          tension: 0.1
        },
        {
          label: 'Mining Waste (Gt/a)',
          data: wasteData,
          backgroundColor: 'rgba(168, 85, 247, 0.2)',
          borderColor: 'rgba(168, 85, 247, 1)',
          borderWidth: 3,
          fill: false,
          tension: 0.1
        },
        {
          label: 'CH₄ Emission (Mt/a)',
          data: ch4Data.map(val => val / 10), // Scale down CH4 for better visualization
          backgroundColor: 'rgba(34, 197, 94, 0.2)',
          borderColor: 'rgba(34, 197, 94, 1)',
          borderWidth: 3,
          fill: false,
          tension: 0.1
        }
      ]
    };
  });

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: 'white',
          font: {
            size: 14,
            weight: 'bold'
          }
        }
      },
      title: {
        display: true,
        text: 'Environmental Impact Over Time',
        color: 'white',
        font: {
          size: 18,
          weight: 'bold'
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.2)'
        },
        ticks: {
          color: 'white',
          font: {
            weight: 'bold'
          }
        },
        title: {
          display: true,
          text: 'Year',
          color: 'white',
          font: {
            weight: 'bold'
          }
        }
      },
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.2)'
        },
        ticks: {
          color: 'white',
          font: {
            weight: 'bold'
          }
        },
        title: {
          display: true,
          text: 'Values',
          color: 'white',
          font: {
            weight: 'bold'
          }
        }
      }
    }
  };

  if (!show()) return null;

  console.log('ChartModal should be visible, chartData:', chartData());

  if (!chartData()) {
    return (
      <div
        class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        tabIndex={-1}
        aria-modal="true"
        role="dialog"
      >
        <div class="bg-black/70 backdrop-blur-md rounded-2xl p-8 max-w-4xl w-full mx-8 border border-white/20">
          <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-bold text-white">Environmental Data Chart</h2>
            <button
              onClick={onClose}
              class="text-white/70 hover:text-white text-3xl font-bold transition-colors"
              aria-label="Close chart"
            >
              ×
            </button>
          </div>
          <div class="text-white text-center">
            Loading data... Please wait.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      tabIndex={-1}
      aria-modal="true"
      role="dialog"
    >
      <div class="bg-black/70 backdrop-blur-md rounded-2xl p-8 max-w-4xl w-full mx-8 border border-white/20">
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-2xl font-bold text-white">Environmental Data Chart</h2>
          <button
            onClick={onClose}
            class="text-white/70 hover:text-white text-3xl font-bold transition-colors"
            aria-label="Close chart"
          >
            ×
          </button>
        </div>
        
        <div class="h-96 w-full">
          <Chart
            type="line"
            data={chartData()}
            options={chartOptions}
            width={800}
            height={400}
          />
        </div>
        
        <div class="mt-4 text-sm text-white/70">
          <p>* CH₄ values are scaled down by factor of 10 for better visualization</p>
        </div>
      </div>
    </div>
  );
};

export default ChartModal;