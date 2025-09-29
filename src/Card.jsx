// Card.jsx

import { createSignal } from "solid-js";

const Card = (props) => {
  let touchStartX = null;
  let touchStartY = null;

  function handleTouchStart(e) {
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
  }

  function handleTouchEnd(e) {
    if (touchStartX === null || touchStartY === null) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartX;
    const dy = Math.abs(touch.clientY - touchStartY);
    // Trigger for horizontal swipe (right or left), not too diagonal, and min distance
    if ((Math.abs(dx) > 60) && dy < 50 && props.onNext) {
      props.onNext();
    }
    touchStartX = null;
    touchStartY = null;
  }

  return (
    <div
      class={`bg-white/80 rounded-xl shadow-lg p-6 border border-gray-200 backdrop-blur flex flex-col items-start min-h-[220px] max-h-[220px] w-full min-w-[336px] max-w-[504px] ${props.class || ''}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div class="flex w-full justify-between items-center mb-2">
        <div class="font-bold text-lg text-gray-800">{props.title}</div>
        {props.index !== undefined && props.max !== undefined && (
          <div class="text-xs text-gray-500 font-mono px-2 py-1 bg-gray-100 rounded">
            {props.index + 1}/{props.max}
          </div>
        )}
      </div>
      <div class="text-gray-700 text-sm mb-4 line-clamp-4 min-h-[88px]">{props.description}</div>
      <div class="flex gap-2 w-full justify-end mt-auto">
        <button
          class="px-4 py-2 rounded bg-yellow-400 text-gray-900 hover:bg-yellow-500 transition cursor-pointer"
          type="button"
        >
          Hole Rat
        </button>
        <button
          class="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 transition"
          onClick={props.onNext}
        >
          Nächste
        </button>
        <button
          class="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700 transition"
          onClick={props.onSelect}
        >
          Auswählen
        </button>
      </div>
    </div>
  );
};

export default Card;
