import { onMount, onCleanup } from 'solid-js';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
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
  Title,
  Tooltip,
  Legend
);

const DirectChartModal = ({ indicators, onClose, show }) => {
  let canvasRef;
  let chartInstance;

  onMount(() => {
    if (canvasRef && show()) {
      const ctx = canvasRef.getContext('2d');
      
      // Simple test data
      const data = {
        labels: ['2020', '2021', '2022', '2023', '2024'],
        datasets: [{
          label: 'Test CO2 Data',
          data: [20, 25, 30, 35, 40],
          borderColor: 'rgb(239, 68, 68)',
          backgroundColor: 'rgba(239, 68, 68, 0.2)',
          tension: 0.1
        }]
      };

      const config = {
        type: 'line',
        data: data,
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              labels: {
                color: 'white'
              }
            },
            title: {
              display: true,
              text: 'Environmental Data',
              color: 'white'
            }
          },
          scales: {
            x: {
              grid: {
                color: 'rgba(255, 255, 255, 0.2)'
              },
              ticks: {
                color: 'white'
              }
            },
            y: {
              grid: {
                color: 'rgba(255, 255, 255, 0.2)'
              },
              ticks: {
                color: 'white'
              }
            }
          }
        }
      };

      chartInstance = new ChartJS(ctx, config);
    }
  });

  onCleanup(() => {
    if (chartInstance) {
      chartInstance.destroy();
    }
  });

  if (!show()) return null;

  return (
    <div
      class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div class="bg-black/70 backdrop-blur-md rounded-2xl p-8 max-w-4xl w-full mx-8 border border-white/20">
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-2xl font-bold text-white">Direct Chart.js Implementation</h2>
          <button
            onClick={onClose}
            class="text-white/70 hover:text-white text-3xl font-bold transition-colors"
          >
            ×
          </button>
        </div>
        
        <div class="h-96 w-full">
          <canvas ref={canvasRef} style="width: 100%; height: 100%;"></canvas>
        </div>
      </div>
    </div>
  );
};

export default DirectChartModal;