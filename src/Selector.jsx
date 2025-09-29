import { createSignal } from "solid-js";

const Selector = (props) => {
  // Allow multiple selections
  const [selectedOptions, setSelectedOptions] = createSignal([]);

  const handleCheckbox = (value) => {
    setSelectedOptions((prev) =>
      prev.includes(value)
        ? prev.filter((v) => v !== value)
        : [...prev, value]
    );
  };
  return (
    <div
      class="bg-white rounded-xl shadow-2xl p-8 max-w-lg min-w-[320px] border border-gray-300 flex flex-col items-start"
      onClick={e => e.stopPropagation()}
      tabIndex={0}
    >
        <div class="font-bold text-2xl text-gray-900 mb-4">Wähle eine Finanzierungsquelle</div>
        {props.betrag && (
        <div class="text-base text-gray-700 mb-4">globaler Investitionsbetrag: <span class="font-semibold">{props.betrag}</span></div>
      )}


      <form class="flex flex-col gap-3 w-full mb-4">
        <label class="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" name="finanzierung" class="accent-blue-600" value="steuern"
            checked={selectedOptions().includes("steuern")}
            onInput={() => handleCheckbox("steuern")}
          />
          <span>Erhöhe Steuern</span>
        </label>
        <label class="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" name="finanzierung" class="accent-blue-600" value="schulden"
            checked={selectedOptions().includes("schulden")}
            onInput={() => handleCheckbox("schulden")}
          />
          <span>Mache Schulden</span>
        </label>
        <label class="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" name="finanzierung" class="accent-blue-600" value="sozialausgaben"
            checked={selectedOptions().includes("sozialausgaben")}
            onInput={() => handleCheckbox("sozialausgaben")}
          />
          <span>Reduziere Sozialausgaben</span>
        </label>
      </form>
      <div class="flex gap-2 w-full justify-end mt-2">
        <button
          class="px-4 py-2 rounded bg-yellow-400 text-gray-900 hover:bg-yellow-500 transition cursor-pointer"
          type="button"
        >
          Hole Rat
        </button>
        <button
          class="px-4 py-2 rounded bg-gray-300 text-gray-700 hover:bg-gray-400 transition cursor-pointer"
          onClick={props.onClose}
        >
          Verwerfen
        </button>
        <button
          class="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 transition cursor-pointer"
          onClick={props.onClose}
        >
          Einführen
        </button>
      </div>
    </div>
  );
};

export default Selector;
