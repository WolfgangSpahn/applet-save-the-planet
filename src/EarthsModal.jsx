import { createSignal } from "solid-js";

const EarthsModal = (props) => {
  // Accept earths and onClose as props
  const earths = () => props.earths ?? 1.8;
  const wellbeing = () => props.wellbeing ?? 0.6;
  const economy = () => props.economy ?? 0.9;
  // get year from from props
  const year = () => props.year ?? new Date().getFullYear();
  return (
    <div
      class="fixed inset-0 bg-black/20 flex items-center justify-center z-[100]"
      onClick={e => { if (e.target === e.currentTarget && props.onClose) props.onClose(); }}
      tabIndex={-1}
      aria-modal="true"
      role="dialog"
    >
      <div
        class="bg-gray-800/60 backdrop-blur-md rounded-xl p-10 max-w-xl w-full mx-8 flex flex-col items-center relative border border-white/10 shadow-xl"
        onClick={e => e.stopPropagation()}
        tabIndex={0}
      >
        {/* Header */}
        <div class="text-center mb-8">
          <h1 class="text-2xl font-bold text-white mb-2">Status {year()}</h1>
        </div>

        {/* Metrics Row */}
        <div class="grid grid-cols-3 gap-6 w-full mb-8">

          {/* Economy Section */}
          <div class="flex flex-col items-center text-center">
            <h2 class="text-base font-medium text-white/70 mb-3">Wirtschaft</h2>
            <div class="text-4xl font-bold text-green-400 mb-2">{economy().toFixed(1)}</div>
            <div class="relative w-28 h-14 overflow-hidden rounded-lg">
              <img
                src="/src/assets/economy.png"
                alt="Economy"
                class="w-28 h-14 absolute left-0 top-0 object-cover"
                style={`clip-path: inset(0 ${(1 - economy()) * 100}% 0 0);`}
              />
              <div class="absolute inset-0 bg-white/10 rounded-lg" style={`clip-path: inset(0 0 0 ${economy() * 100}%);`}></div>
            </div>  
          </div>

          {/* Wellbeing Section */}
          <div class="flex flex-col items-center text-center">
            <h2 class="text-base font-medium text-white/70 mb-3">Wohlstand</h2>
            <div class="text-4xl font-bold text-orange-400 mb-2">{wellbeing().toFixed(1)}</div>
            <div class="relative w-16 h-16 overflow-hidden rounded-full">
              <img
                src="/src/assets/Wohlstand.png"
                alt="Wohlstand"
                class="w-16 h-16 absolute left-0 top-0 object-cover"
                style={`clip-path: inset(0 ${(1 - wellbeing()) * 100}% 0 0);`}
              />
              <div class="absolute inset-0 bg-white/10 rounded-full" style={`clip-path: inset(0 0 0 ${wellbeing() * 100}%);`}></div>
            </div>
          </div>

          {/* Earth Consumption Section */}
          <div class="flex flex-col items-center text-center">
            <h2 class="text-base font-medium text-white/70 mb-3">Erden Verbrauch</h2>
            <div class="text-4xl font-bold text-red-400 mb-2">{earths().toFixed(1)}</div>
            <div class="flex items-center gap-1">
              {Array.from({length: Math.min(Math.floor(earths()), 2)}).map((_, i) => (
                <img src="/src/assets/earth.png" alt="Earth" class="w-18 h-18 object-contain" />
              ))}
              {earths() % 1 !== 0 && Math.floor(earths()) < 2 && (
                <div class="relative w-18 h-18 overflow-hidden">
                  <img src="/src/assets/earth.png" alt="Partial Earth" class="w-18 h-18 absolute left-0 top-0 object-contain" style={`clip-path: inset(0 ${(1-earths()%1)*100}% 0 0);`} />
                  <img src="/src/assets/earth.png" alt="Partial Earth faded" class="w-18 h-18 absolute left-0 top-0 opacity-20 object-contain" />
                </div>
              )}
              {earths() > 2 && <span class="text-white/40 text-xs">+</span>}
            </div>
          </div>
        </div>
        {/* Summary */}
        <div class="text-center mb-6">
          <p class="text-white/80 text-base italic mb-3">
            Die Wirtschaft brummt: <span class="font-semibold text-green-400">{economy().toFixed(1)}</span> Bei einem <span class="font-semibold text-orange-400">{wellbeing().toFixed(1)}</span> Wohlstandsniveau verbrauchen wir
            <span class="font-semibold text-red-400"> {earths().toFixed(1)} Erden</span>
          </p>
          <p class="text-white/60 text-base font-bold">
            Wie reduzieren wir den Verbrauch und fördern den globalen Wohlstand, bei Anpassung der Wirtschaft?
          </p>
        </div>

        {/* Action Button */}
        <button
          class="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-2 rounded-lg transition-colors duration-200"
          onClick={props.onClose}
        >
          Los geht's
        </button>
      </div>
    </div>
  );
};

export default EarthsModal;
