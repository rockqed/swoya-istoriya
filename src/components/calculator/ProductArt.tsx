import type { Family } from "./embroidery";

const OUT = 3.2;
const DET = 2.2;
const STITCH = 1.7;
const DASH = "4.5 4";

/** Мягкая тень под изделием. */
function Shadow({ cy, rx, ry = 10 }: { cy: number; rx: number; ry?: number }) {
  return <ellipse cx="200" cy={cy} rx={rx} ry={ry} className="si-shadow" />;
}

function Tshirt({ back }: { back: boolean }) {
  const neck = back ? "C 174 68 226 68 234 56" : "C 174 90 226 90 234 56";
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <Shadow cy={364} rx={118} ry={10} />
      <path
        d={`M 234 56 C 244 59 256 64 266 68 L 342 108 L 370 164 L 312 196 L 276 150 C 280 214 282 292 278 352 Q 200 368 122 352 C 118 292 120 214 124 150 L 88 196 L 30 164 L 58 108 L 134 68 C 144 64 156 59 166 56 ${neck} Z`}
        className="si-fabric si-edge"
        strokeWidth={OUT}
      />
      {!back ? (
        <path d="M 166 56 C 174 70 226 70 234 56 C 226 90 174 90 166 56 Z" className="si-fabric-deep" />
      ) : null}
      <g className="si-seam" fill="none" strokeWidth={STITCH} strokeDasharray={DASH}>
        <path d="M 134 68 C 130 100 126 128 124 150" />
        <path d="M 266 68 C 270 100 274 128 276 150" />
        <path d="M 122 341 Q 200 357 278 341" />
        <path d="M 35.5 155.5 L 93.5 187.5" />
        <path d="M 364.5 155.5 L 306.5 187.5" />
        {back ? <path d="M 142 88 Q 200 98 258 88" /> : null}
      </g>
    </g>
  );
}

function Hoodie({ back }: { back: boolean }) {
  const neck = back ? "C 174 88 226 88 238 76" : "C 170 98 230 98 238 76";
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <Shadow cy={380} rx={118} ry={10} />

      {!back ? (
        <>
          {/* капюшон за шеей */}
          <path
            d="M 154 82 C 128 40 156 14 200 14 C 244 14 272 40 246 82 C 230 104 170 104 154 82 Z"
            className="si-fabric si-edge"
            strokeWidth={OUT}
          />
          <path d="M 164 76 C 176 42 224 42 236 76" className="si-seam" fill="none" strokeWidth={DET} />
        </>
      ) : null}

      <path
        d={`M 238 76 C 248 78 260 82 270 86 L 344 128 L 368 274 L 328 286 L 280 170 C 284 236 286 304 280 368 Q 200 384 120 368 C 114 304 116 236 120 170 L 72 286 L 32 274 L 56 128 L 130 86 C 140 82 152 78 162 76 ${neck} Z`}
        className="si-fabric si-edge"
        strokeWidth={OUT}
      />

      {!back ? (
        <>
          {/* шнурки */}
          <g className="si-seam" fill="none" strokeWidth={2.4}>
            <path d="M 183 98 C 181 116 179 132 177 148" />
            <path d="M 217 98 C 219 116 221 132 223 148" />
          </g>
          <rect x="174.6" y="147" width="4.8" height="11" rx="2.4" className="si-edge-fill" />
          <rect x="220.6" y="147" width="4.8" height="11" rx="2.4" className="si-edge-fill" />

          {/* карман-кенгуру */}
          <path
            d="M 146 218 L 254 218 L 266 296 Q 200 306 134 296 Z"
            className="si-fabric si-edge"
            strokeWidth={DET + 0.4}
          />
          <g className="si-seam" fill="none" strokeWidth={STITCH} strokeDasharray={DASH}>
            <path d="M 154 226 L 246 226 L 256 287 Q 200 296 144 287 Z" />
          </g>
        </>
      ) : (
        <>
          {/* капюшон на спине */}
          <path
            d="M 158 70 C 140 40 162 16 200 16 C 238 16 260 40 242 70 C 248 96 234 112 200 112 C 166 112 152 96 158 70 Z"
            className="si-fabric si-edge"
            strokeWidth={OUT}
          />
          <path d="M 168 74 C 178 50 222 50 232 74" className="si-seam" fill="none" strokeWidth={DET} />
        </>
      )}

      <g className="si-seam" fill="none" strokeWidth={STITCH} strokeDasharray={DASH}>
        <path d="M 120 360 Q 200 376 280 360" />
        <path d="M 365 265 L 325 277" />
        <path d="M 35 265 L 75 277" />
      </g>
    </g>
  );
}

function Robe({ back }: { back: boolean }) {
  const neck = back ? "C 224 78 176 78 168 54 Z" : "L 200 126 Z";
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <Shadow cy={378} rx={128} ry={10} />
      <path
        d={`M 168 54 C 156 58 144 62 132 68 L 62 122 L 44 250 L 86 260 L 128 154 C 120 226 112 306 114 368 Q 200 384 286 368 C 288 306 280 226 272 154 L 314 260 L 356 250 L 338 122 L 268 68 C 256 62 244 58 232 54 ${neck}`}
        className="si-fabric si-edge"
        strokeWidth={OUT}
      />

      {!back ? (
        <>
          <path d="M 168 54 L 200 126 L 187 132 L 155 60 Z" className="si-fabric-deep si-edge" strokeWidth={2.2} />
          <path d="M 232 54 L 200 126 L 213 132 L 245 60 Z" className="si-fabric-deep si-edge" strokeWidth={2.2} />
        </>
      ) : null}

      {/* пояс */}
      <path
        d="M 119.5 236 L 280.5 236 L 282.7 256 L 117.3 256 Z"
        className="si-fabric-deep si-edge"
        strokeWidth={2.6}
      />
      {!back ? (
        <>
          <path d="M 186 258 L 178 288 L 192 290 L 196 260 Z" className="si-fabric-solid si-edge" strokeWidth={2.2} />
          <path d="M 214 258 L 222 288 L 208 290 L 204 260 Z" className="si-fabric-solid si-edge" strokeWidth={2.2} />
          <rect x="187" y="230" width="26" height="32" rx="7" className="si-fabric-solid si-edge" strokeWidth={2.4} />
        </>
      ) : null}

      <g className="si-seam" fill="none" strokeWidth={STITCH} strokeDasharray={DASH}>
        <path d="M 114 356 Q 200 372 286 356" />
        <path d="M 51.5 243 L 93.5 253" />
        <path d="M 348.5 243 L 306.5 253" />
        {back ? <path d="M 162 70 C 180 84 220 84 238 70" /> : null}
      </g>
    </g>
  );
}

function Towel() {
  const fringe: number[] = [];
  for (let x = 123, i = 0; x <= 277; x += 6.8, i++) fringe.push(x + (i % 2 ? 0.6 : 0));
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <Shadow cy={368} rx={100} ry={8} />
      {/* штанга */}
      <line x1="50" y1="56" x2="350" y2="56" className="si-wood" strokeWidth="8" />
      <circle cx="50" cy="56" r="9" className="si-wood-fill" strokeWidth="2.4" />
      <circle cx="350" cy="56" r="9" className="si-wood-fill" strokeWidth="2.4" />

      {/* полотно */}
      <path
        d="M 116 64 C 160 50 240 50 284 64 L 286 330 Q 286 345 271 345 L 129 345 Q 114 345 114 330 Z"
        className="si-fabric si-edge"
        strokeWidth={OUT}
      />
      {/* добби-полосы */}
      <rect x="115" y="88" width="170" height="7" className="si-fabric-deep" />
      <rect x="114" y="292" width="172" height="8" className="si-fabric-deep" />
      <rect x="114" y="308" width="172" height="11" className="si-fabric-deep" />

      <g className="si-seam" fill="none" strokeWidth={STITCH} strokeDasharray={DASH}>
        <path d="M 124 78 C 164 66 236 66 276 78" />
        <path d="M 126 337 H 274" />
      </g>

      {/* бахрома */}
      <g className="si-seam" fill="none" strokeWidth={2.2}>
        {fringe.map((x, i) => (
          <line key={i} x1={x} y1="345" x2={x} y2={355 + ((i % 3) - 1) * 1.2} />
        ))}
      </g>
    </g>
  );
}

function Pillow() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <Shadow cy={332} rx={108} ry={9} />
      <rect x="88" y="88" width="224" height="224" rx="54" className="si-fabric si-edge" strokeWidth={OUT} />
      <rect
        x="99"
        y="99"
        width="202"
        height="202"
        rx="45"
        className="si-seam"
        fill="none"
        strokeWidth={STITCH}
        strokeDasharray={DASH}
      />
      <g className="si-seam" fill="none" strokeWidth={1.6} strokeDasharray="3 4">
        <path d="M 106 110 C 114 118 122 124 134 130" />
        <path d="M 294 110 C 286 118 278 124 266 130" />
        <path d="M 106 290 C 114 282 122 276 134 270" />
        <path d="M 294 290 C 286 282 278 276 266 270" />
      </g>
    </g>
  );
}

function Metric() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <Shadow cy={372} rx={116} ry={9} />
      {/* подвес и винт */}
      <circle cx="200" cy="26" r="9" className="si-wood" fill="none" strokeWidth="4.5" />
      <rect x="184" y="40" width="32" height="34" rx="6" className="si-fabric-solid si-edge" strokeWidth={OUT} />
      <rect x="214" y="50" width="24" height="10" rx="5" className="si-wood-fill" strokeWidth="2.2" />

      {/* ткань и пяльцы */}
      <circle cx="200" cy="208" r="136" className="si-fabric" />
      <circle cx="200" cy="208" r="143" className="si-wood" fill="none" strokeWidth="15" />
      <circle cx="200" cy="208" r="151" className="si-wood-edge" fill="none" strokeWidth="2.2" />
      <circle cx="200" cy="208" r="135" className="si-wood-edge" fill="none" strokeWidth="2" />
      <circle
        cx="200"
        cy="208"
        r="124"
        className="si-seam"
        fill="none"
        strokeWidth={STITCH}
        strokeDasharray={DASH}
      />
    </g>
  );
}

function Patch() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <Shadow cy={350} rx={86} ry={8} />
      <path
        d="M 200 50 L 296 84 Q 308 88 308 102 L 304 186 Q 302 240 268 276 Q 232 314 200 332 Q 168 314 132 276 Q 98 240 96 186 L 92 102 Q 92 88 104 84 Z"
        className="si-fabric si-edge"
        strokeWidth={OUT}
      />
      <path
        d="M 200 68 L 290 99 Q 296 101 296 108 L 292 184 Q 290 232 260 265 Q 228 298 200 314 Q 172 298 140 265 Q 110 232 108 184 L 104 108 Q 104 101 110 99 Z"
        className="si-fabric-deep si-seam"
        strokeWidth={2}
      />
    </g>
  );
}

export function ProductArt({ family, back }: { family: Family; back: boolean }) {
  if (family === "tshirt") return <Tshirt back={back} />;
  if (family === "hoodie") return <Hoodie back={back} />;
  if (family === "robe") return <Robe back={back} />;
  if (family === "towel") return <Towel />;
  if (family === "pillow") return <Pillow />;
  if (family === "metric") return <Metric />;
  return <Patch />;
}
