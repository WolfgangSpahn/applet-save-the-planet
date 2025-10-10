const Info = (props) => {
  return (
    <div class="mt-6 px-8 py-4 rounded-xl border-2 border-white text-white text-xl font-bold bg-white/20 backdrop-blur shadow flex flex-col items-center gap-2 max-w-xs">
      {(() => {
        // Get Erden and CH4 values for current year from YAML, fallback to earths() if not loaded
        const y = props.year();
        const data = props.indicators();
        let erden = data && data.erden && data.erden.values && data.erden.values[y] !== undefined
          ? data.erden.values[y]
          : props.earths();

        let humanity = data && data.humanity_index && data.humanity_index.values && data.humanity_index.values[y] !== undefined
          ? data.humanity_index.values[y]
          : 0.6;

        // Map Erden -> color (1.0 => green, 1.5 => yellow, 2.0+ => orange)
        const minE = 1.0;
        const maxE = 2.0;
        const tRaw = (erden - minE) / (maxE - minE);
        const t = Math.max(0, Math.min(1, tRaw));
        const hue = 60 - 50 * t; // 60 (yellow) -> ~10 (red/orange)
        const erdenColor = `hsl(${hue}, 95%, 55%)`;

        return (
          <>
            {/* Erden row */}
            <span class="text-4xl font-bold year-stroke" style={`color: ${erdenColor};`}>
              {erden.toFixed(1)} Erden
            </span>
            <div class="flex items-center gap-2">
              {Array.from({ length: Math.floor(erden) }).map((_, i) => (
                <img src="/src/assets/earth.png" alt="Earth" class="w-20 h-20" style="object-fit: contain;" />
              ))}
              {erden % 1 !== 0 && (
                <div class="relative w-20 h-20 overflow-hidden">
                  <img
                    src="/src/assets/earth.png"
                    alt="Partial Earth"
                    class="w-20 h-20 absolute left-0 top-0"
                    style={`clip-path: inset(0 ${(1 - (erden % 1)) * 100}% 0 0); object-fit: contain;`}
                  />
                  <img src="/src/assets/earth.png" alt="Partial Earth faded" class="w-20 h-20 absolute left-0 top-0 opacity-20" style="object-fit: contain;" />
                </div>
              )}
            </div>

            {/* row for Humanity index*/}
            {data && (
              <>
                <span class="text-4xl font-bold year-stroke" style={`color: ${erdenColor};`}>
                  {humanity.toFixed(1)} Wohlstand
                </span>
                <div class="relative w-20 h-20 overflow-hidden">
                  <img
                    src="/src/assets/Wohlstand.png"
                    alt="Wohlstand"
                    class="w-20 h-20 absolute left-0 top-0"
                    style={`clip-path: inset(0 ${(1 - humanity) * 100}% 0 0); object-fit: contain;`}
                  />
                </div>
              </>
            )}

            {/* CH4 row with partial cow */}
            {data && data.ch4_emission && data.ch4_emission.values && data.ch4_emission.values[y] !== undefined && (
              <div class="flex flex-col items-center mt-2">
                <span class="text-lg font-semibold text-white">
                  CH₄: {data.ch4_emission.values[y].toFixed(1)} {data.ch4_emission.unit || 'Mt/a'}
                </span>
                <div class="flex items-center gap-1 mt-1">
                  {(() => {
                    const n = data.ch4_emission.values[y] / 100;
                    const full = Math.floor(n);
                    const frac = n - full;
                    return [
                      ...Array.from({ length: full }).map(() => (
                        <img src="/src/assets/cow.png" alt="Kuh" class="w-8 h-8" style="object-fit: contain;" />
                      )),
                      frac > 0 && (
                        <div class="relative w-8 h-8 overflow-hidden">
                          <img
                            src="/src/assets/cow.png"
                            alt="Partial Kuh"
                            class="w-8 h-8 absolute left-0 top-0"
                            style={`clip-path: inset(0 ${(1 - frac) * 100}% 0 0); object-fit: contain;`}
                          />
                          <img src="/src/assets/cow.png" alt="Partial Kuh faded" class="w-8 h-8 absolute left-0 top-0 opacity-20" style="object-fit: contain;" />
                        </div>
                      ),
                    ];
                  })()}
                </div>
              </div>
            )}
          </>
        );
      })()}
    </div>
  );
};

export default Info;
