import { useId, useMemo, useState } from 'react';
import { MAX_QUBITS, bloch, ket, parseCircuit, probabilities, run, sample, type Op } from '../lib/quantum';

const COL = 34, ROW = 36, LEFT = 34;

function Circuit({ n, ops }: { n: number; ops: Op[] }) {
  const w = LEFT + Math.max(ops.length, 3) * COL + 12;
  const y = (q: number) => 18 + q * ROW;
  return (
    <div className="overflow-x-auto">
      <svg width={w} height={n * ROW} role="img" aria-label={`Circuit with ${n} qubits and ${ops.length} gates`} className="font-sans text-neutral-800 dark:text-neutral-200">
        {Array.from({ length: n }, (_, q) => (
          <g key={q}>
            <text x={2} y={y(q) + 4} fontSize={12} fill="currentColor">q{q}</text>
            <line x1={LEFT - 10} x2={w} y1={y(q)} y2={y(q)} stroke="currentColor" opacity={0.35} />
          </g>
        ))}
        {ops.map((o, i) => {
          const x = LEFT + i * COL + 14;
          const all = [o.target, ...o.controls];
          return (
            <g key={i}>
              <line x1={x} x2={x} y1={y(Math.min(...all))} y2={y(Math.max(...all))} stroke="currentColor" />
              {o.controls.map((c) => <circle key={c} cx={x} cy={y(c)} r={4} fill="currentColor" />)}
              <rect x={x - 13} y={y(o.target) - 12} width={26} height={24} rx={3} className="fill-paper stroke-accent" />
              <text x={x} y={y(o.target) + 4} fontSize={o.label.length > 2 ? 9 : 12} textAnchor="middle" fill="currentColor">{o.label}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function Bloch({ v, q }: { v: [number, number, number]; q: number }) {
  const R = 34, C = 44;
  // oblique view: y to the right, z up, x towards the reader
  const px = C + R * (v[1] - 0.4 * v[0]), py = C - R * (v[2] - 0.3 * v[0]);
  const len = Math.hypot(...v);
  return (
    <figure className="m-0 text-center font-sans text-xs text-neutral-500">
      <svg width={88} height={88} role="img" aria-label={`Bloch vector of qubit ${q}: ${v.map((c) => c.toFixed(2)).join(', ')}`}>
        <circle cx={C} cy={C} r={R} fill="none" stroke="currentColor" opacity={0.5} />
        <ellipse cx={C} cy={C} rx={R} ry={R * 0.3} fill="none" stroke="currentColor" opacity={0.3} />
        <text x={C} y={8} fontSize={9} textAnchor="middle" fill="currentColor">0</text>
        <text x={C} y={87} fontSize={9} textAnchor="middle" fill="currentColor">1</text>
        <line x1={C} y1={C} x2={px} y2={py} className="stroke-accent" strokeWidth={2} />
        <circle cx={px} cy={py} r={3} className="fill-accent" />
      </svg>
      <figcaption>q{q}{len < 0.99 ? ` · length ${len.toFixed(2)}` : ''}</figcaption>
    </figure>
  );
}

const amp = (re: number, im: number) => {
  const f = (x: number) => (Math.abs(x) < 5e-4 ? 0 : x).toFixed(3);
  return Math.abs(im) < 5e-4 ? f(re) : `${f(re)} ${im < 0 ? '−' : '+'} ${f(Math.abs(im))}i`;
};

/** Type a circuit, see amplitudes, probabilities and Bloch vectors. Usage: <QuantumLab qubits={2} circuit="H 0; CX 0 1" /> */
export function QuantumLab({ qubits = 1, circuit = 'H 0' }: { qubits?: number; circuit?: string }) {
  const id = useId();
  const [n, setN] = useState(qubits);
  const [text, setText] = useState(circuit);
  const [counts, setCounts] = useState<number[] | null>(null);
  const parsed = useMemo(() => {
    try {
      const ops = parseCircuit(text, n);
      return { ops, state: run(n, ops) };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [text, n]);
  const change = (f: () => void) => { f(); setCounts(null); };
  const { state } = parsed;

  return (
    <div className="not-prose my-6 space-y-3 rounded-md border border-neutral-300 p-4 font-sans text-sm dark:border-neutral-700">
      <div className="flex flex-wrap items-center gap-2">
        <span className="label mr-auto">Quantum lab</span>
        <label className="text-xs text-neutral-500">
          Qubits{' '}
          <select className="field py-0.5" value={n} onChange={(e) => change(() => setN(Number(e.target.value)))}>
            {Array.from({ length: MAX_QUBITS }, (_, i) => <option key={i}>{i + 1}</option>)}
          </select>
        </label>
        <button className="btn" onClick={() => change(() => { setText(circuit); setN(qubits); })}>Reset</button>
      </div>
      <label htmlFor={id} className="sr-only">Circuit</label>
      <input id={id} className="field w-full font-mono" value={text} spellCheck={false} onChange={(e) => change(() => setText(e.target.value))} />
      <p className="text-xs text-neutral-500">Gates: X Y Z H S T, P(degrees), SWAP. Put C in front for a control: CX 0 1, CCZ 0 1 2.</p>

      {parsed.error !== undefined && <p role="alert" className="text-rose-700 dark:text-rose-400">{parsed.error}</p>}
      {state && (
        <>
          <Circuit n={n} ops={parsed.ops} />
          <div className="flex flex-wrap gap-3">{Array.from({ length: n }, (_, q) => <Bloch key={q} q={q} v={bloch(state, q)} />)}</div>
          <table className="w-full text-left">
            <thead className="text-xs text-neutral-500">
              <tr><th className="font-normal">State</th><th className="font-normal">Amplitude</th><th className="w-1/3 font-normal">Probability</th>{counts && <th className="font-normal">Seen</th>}</tr>
            </thead>
            <tbody className="font-mono text-xs">
              {probabilities(state).map((p, i) => (
                <tr key={i} className={p < 1e-9 ? 'opacity-40' : ''}>
                  <td className="py-0.5">{ket(i, n)}</td>
                  <td>{amp(state.re[i]!, state.im[i]!)}</td>
                  <td>
                    <span className="mr-2 inline-block w-12">{(p * 100).toFixed(1)}%</span>
                    <span className="inline-block h-2 bg-accent align-middle" style={{ width: `${p * 50}%` }} />
                  </td>
                  {counts && <td>{counts[i]}</td>}
                </tr>
              ))}
            </tbody>
          </table>
          <button className="btn" onClick={() => setCounts(sample(state, 100))}>Run and measure 100 times</button>
        </>
      )}
    </div>
  );
}
