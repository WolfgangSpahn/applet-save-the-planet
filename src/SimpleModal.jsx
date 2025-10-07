const SimpleModal = ({ show, onClose }) => {
  console.log('SimpleModal rendered, show:', show());
  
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
          <h2 class="text-2xl font-bold text-white">Simple Test Modal</h2>
          <button
            onClick={onClose}
            class="text-white/70 hover:text-white text-3xl font-bold transition-colors"
          >
            ×
          </button>
        </div>
        
        <div class="text-white text-center">
          <p>Modal is working! This proves the button click and modal display are functioning.</p>
        </div>
      </div>
    </div>
  );
};

export default SimpleModal;