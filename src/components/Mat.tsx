// What is printed on a cutting mat: numbers at the edge and a half circle with its angles.
// One square is 120 px wide, as in the styles.

const SQUARE = 120;
const CENTRE = { x: 4 * SQUARE, y: 8 * SQUARE };
const RADIUS = 3 * SQUARE;
const DEGREES = Array.from({ length: 37 }, (_, i) => i * 5);

function at(degrees: number, radius: number) {
  const angle = (degrees * Math.PI) / 180;
  return { x: CENTRE.x - Math.cos(angle) * radius, y: CENTRE.y - Math.sin(angle) * radius };
}

function Mat() {
  return (
    <svg className="mat" aria-hidden="true">
      {[1, 2, 3].map((squares) => (
        <path
          key={squares}
          d={`M ${CENTRE.x - squares * SQUARE} ${CENTRE.y} a ${squares * SQUARE} ${squares * SQUARE} 0 0 1 ${squares * SQUARE * 2} 0`}
        />
      ))}
      {DEGREES.map((degrees) => {
        const isLong = degrees % 30 === 0 || degrees % 45 === 0;
        const inner = at(degrees, isLong ? SQUARE / 2 : RADIUS - 14);
        const outer = at(degrees, RADIUS);
        const label = at(degrees, RADIUS + 20);
        return (
          <g key={degrees}>
            <line x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} />
            {isLong && degrees % 180 !== 0 && (
              <text x={label.x} y={label.y} textAnchor="middle" dominantBaseline="middle">
                {degrees}°
              </text>
            )}
          </g>
        );
      })}
      {Array.from({ length: 24 }, (_, i) => (
        <text key={i} x={(i + 1) * SQUARE + 6} y={16}>
          {(i + 1) * 5}
        </text>
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <text key={i} x={6} y={(i + 1) * SQUARE - 6}>
          {(i + 1) * 5}
        </text>
      ))}
    </svg>
  );
}

export default Mat;
