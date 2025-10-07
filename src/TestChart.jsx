import { Chart } from '@wolfgangspahn/solidjs-charts';

const TestChart = ({ show, onClose }) => {
  console.log('TestChart rendered, show:', show());
  
  if (!show()) return null;

  const simpleData = {
    labels: ['2020', '2021', '2022', '2023', '2024'],
    datasets: [{
      label: 'Test Data',
      data: [10, 20, 30, 40, 50],
      backgroundColor: 'rgba(75, 192, 192, 0.2)',
      borderColor: 'rgba(75, 192, 192, 1)',
      borderWidth: 2,
      fill: false
    }]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: 'white'
        }
      }
    },
    scales: {
      x: {
        ticks: { color: 'white' }
      },
      y: {
        ticks: { color: 'white' }
      }
    }
  };

  return (
    <div
      class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div class="bg-black/70 backdrop-blur-md rounded-2xl p-8 max-w-4xl w-full mx-8 border border-white/20">
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-2xl font-bold text-white">Test Chart</h2>
          <button
            onClick={onClose}
            class="text-white/70 hover:text-white text-3xl font-bold transition-colors"
          >
            ×
          </button>
        </div>
        
        <div class="h-96 w-full">
          <Chart
            type="line"
            data={simpleData}
            options={options}
            width={800}
            height={400}
          />
        </div>
      </div>
    </div>
  );
};

export default TestChart;