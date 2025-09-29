import { createSignal } from "solid-js";

const EarthsModal = (props) => {
  // Accept earths and onClose as props
  const earths = () => props.earths ?? 1.8;
  // get year from from props
  const year = () => props.year ?? new Date().getFullYear();
  return (
    <div
      class="fixed inset-0 bg-black/40 flex items-center justify-center z-[100]"
      onClick={e => { if (e.target === e.currentTarget && props.onClose) props.onClose(); }}
      tabIndex={-1}
      aria-modal="true"
      role="dialog"
    >
      <div
        class="bg-white rounded-xl shadow-2xl p-8 min-w-[320px] flex flex-col items-center relative"
        onClick={e => e.stopPropagation()}
        tabIndex={0}
      >
        <div class="text-3xl font-bold mb-4 text-gray-800">Erden Verbrauch in {year()}</div>
        <span class="text-3xl font-bold mb-4 text-gray-800 text-red-500">{earths().toFixed(1)}</span>
        <div class="flex items-center gap-2 mb-6">
          {Array.from({length: Math.floor(earths())}).map((_, i) => (
            <img src="/src/assets/earth.png" alt="Earth" class="w-40 h-40" style="object-fit: contain;" />
          ))}
          {earths() % 1 !== 0 && (
            <div class="relative w-40 h-40 overflow-hidden">
              <img src="/src/assets/earth.png" alt="Partial Earth" class="w-40 h-40 absolute left-0 top-0" style={`clip-path: inset(0 ${(1-earths()%1)*100}% 0 0); object-fit: contain;`} />
              <img src="/src/assets/earth.png" alt="Partial Earth faded" class="w-40 h-40 absolute left-0 top-0 opacity-20" style="object-fit: contain;" />
            </div>
          )}
        </div>
          <div class="text-gray-700 text-base text-lg mb-6 text-center max-w-xl">
            <span class="font-bold">Im Jahr 2025 verbrauchen wir schon 1,8 Erden.</span> Wenn wir so weitermachen wie heute, zeigen Prognosen, dass es im Jahr 2070 ganze <span class="font-bold">4 Erden</span> sein werden. Das kann nicht funktionieren.
            <br/><br/>
            <span class="font-bold">Definiere Maßnahmen, damit wir unseren Verbrauch an belebter und unbelebteter Natur bis 2070 auf 1 Erde reduzieren.</span>
          </div>
        <button
          class="px-6 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 transition mt-2"
          onClick={props.onClose}
        >
          Los geht's
        </button>
      </div>
    </div>
  );
};

export default EarthsModal;
