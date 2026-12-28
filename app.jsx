const { useEffect, useRef, useState } = React;

function TileLines({ y0, y1, x0, x1, count, color }) {
  const lines = [];
  for (let i = 1; i < count; i++) {
    const t = i / count;
    lines.push(
      <line
        key={i}
        x1={x0 + (x1 - x0) * t * 0.15}
        y1={y0 + (y1 - y0) * t}
        x2={x1 - (x1 - x0) * t * 0.15}
        y2={y0 + (y1 - y0) * t}
        stroke={color}
        strokeWidth="1"
        opacity="0.35"
      />
    );
  }
  return <>{lines}</>;
}

function RoofShape({ dest }) {
  if (dest.roofImage) {
    return <img src={dest.roofImage} className="roof-img" key={dest.id} />;
  }
  const { roofColor, trimColor, type, id } = dest;
  const fillStyle = { fill: roofColor, transition: "fill 0.6s ease" };
  let content;

  if (type === "pagoda") {
    content = (
      <>
        <path d="M40 190 Q65 168 105 163 L300 78 L495 163 Q535 168 560 190 Q430 179 300 179 Q170 179 40 190 Z" style={fillStyle} />
        <path d="M115 150 Q140 132 168 129 L300 60 L432 129 Q460 132 485 150 Q392 141 300 141 Q208 141 115 150 Z" style={fillStyle} opacity="0.94" />
        <TileLines x0={40} x1={560} y0={165} y1={188} count={4} color={trimColor} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <rect key={i} x={150 + i * 50} y={i === 3 ? 8 : 42} width="3" height={i === 3 ? 54 : 18} fill={trimColor} />
        ))}
      </>
    );
  } else if (type === "yurt") {
    content = (
      <>
        <rect x="150" y="140" width="300" height="50" fill={roofColor} style={fillStyle} />
        <path d="M150 140 Q300 20 450 140 Z" style={fillStyle} />
        {[80, 140, 200, 260, 320, 360, 400, 440].map((x, i) => (
          <line key={i} x1={x} y1="140" x2="300" y2="30" stroke={trimColor} strokeWidth="1.5" opacity="0.45" />
        ))}
        <rect x="150" y="136" width="300" height="6" fill={trimColor} opacity="0.6" />
        <circle cx="300" cy="28" r="8" fill={trimColor} />
      </>
    );
  } else if (type === "stave") {
    content = (
      <>
        <path d="M60 190 L300 40 L540 190 Z" style={fillStyle} />
        <TileLines x0={60} x1={540} y0={60} y1={188} count={6} color={trimColor} />
        <line x1="300" y1="40" x2="300" y2="190" stroke={trimColor} strokeWidth="1" opacity="0.3" />
        <path d="M300 40 L280 10 L300 20 L320 10 Z" fill={trimColor} />
        <path d="M60 190 L40 200 L70 196 Z" fill={trimColor} />
        <path d="M540 190 L560 200 L530 196 Z" fill={trimColor} />
      </>
    );
  } else if (type === "chhatri") {
    content = (
      <>
        <path d="M70 190 L300 70 L530 190 Z" style={fillStyle} />
        <TileLines x0={70} x1={530} y0={90} y1={188} count={5} color={trimColor} />
        <rect x="282" y="35" width="36" height="18" fill={roofColor} />
        <path d="M282 35 Q300 8 318 35 Z" fill={trimColor} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={288 + i * 8} y1="35" x2={288 + i * 8} y2="53" stroke={trimColor} strokeWidth="1" opacity="0.5" />
        ))}
      </>
    );
  } else {
    content = (
      <>
        <path d="M30 190 L300 30 L570 190 Z" style={fillStyle} />
        <TileLines x0={30} x1={570} y0={55} y1={188} count={6} color={trimColor} />
        <line x1="300" y1="30" x2="300" y2="190" stroke={trimColor} strokeWidth="1" opacity="0.3" />
        <rect x="440" y="60" width="26" height="45" fill={trimColor} opacity="0.85" />
      </>
    );
  }

  return (
    <svg viewBox="0 0 600 200" className="roof-svg" key={id}>
      {content}
    </svg>
  );
}

function App() {
  const canvasRef = useRef(null);
  const physicsRef = useRef(null);
  const mouseRef = useRef({ x: 0, y: 0, active: false });
  const frameRef = useRef(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [entering, setEntering] = useState(true);
  const dest = DESTINATIONS[activeIdx];

  useEffect(() => {
    const canvas = canvasRef.current;
    const width = canvas.parentElement.clientWidth;
    const height = 420;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    physicsRef.current = new CordPhysics({
      width,
      height,
      anchorY: 30,
      cordCount: dest.cordCount,
      pointsPerCord: 16,
      restLength: 22,
    });

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
    };
    const onLeave = () => (mouseRef.current.active = false);
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("mouseleave", onLeave);

    const loop = () => {
      const p = physicsRef.current;
      p.applyCursor(mouseRef.current.x, mouseRef.current.y, mouseRef.current.active);
      p.step();
      p.draw(ctx, dest.cordColor);
      frameRef.current = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(frameRef.current);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  useEffect(() => {
    if (physicsRef.current) physicsRef.current.setDensity(dest.cordCount);
  }, [activeIdx]);

  const selectDestination = (idx) => {
    if (idx === activeIdx) return;
    setEntering(false);
    setTimeout(() => {
      setActiveIdx(idx);
      setEntering(true);
    }, 220);
  };

  return (
    <div className="stage" style={{ backgroundColor: dest.bg }}>
      <div className="grid-container">
        <div className="text-column">
          <p className="eyebrow">Showcase — Destinations</p>
          <h1 className={`headline ${entering ? "fade-in" : "fade-out"}`}>{dest.country}</h1>
          <p className={`tagline ${entering ? "fade-in" : "fade-out"}`}>{dest.tagline}</p>
          <div className="switcher">
            {DESTINATIONS.map((d, i) => (
              <button
                key={d.id}
                className={`switch-btn ${i === activeIdx ? "active" : ""}`}
                onClick={() => selectDestination(i)}
              >
                {d.country}
              </button>
            ))}
          </div>
        </div>

        <div className="canvas-column">
          <div className="roof-wrap">
            <RoofShape dest={dest} />
          </div>
          <canvas ref={canvasRef} className="cord-canvas" />
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);