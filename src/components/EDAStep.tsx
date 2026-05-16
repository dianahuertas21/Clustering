import React, { useMemo } from 'react';
import { LineChart as LineChartIcon, BarChart3, ArrowRight, Table, Info } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, ZAxis, Cell
} from 'recharts';
import { AnalysisState } from '../types';
import { calculateStats } from '../lib/utils';

interface Props {
  state: AnalysisState;
  setState: React.Dispatch<React.SetStateAction<AnalysisState>>;
  onNext: () => void;
  mode: 'eda' | 'correlation';
}

export default function EDAStep({ state, setState, onNext, mode }: Props) {
  const stats = useMemo(() => {
    if (!state.rawData) return [];
    return state.selectedVariables.map(v => ({
      column: v,
      ...calculateStats(state.rawData!, v)
    })).filter(s => s !== null);
  }, [state.rawData, state.selectedVariables]);

  // Calculate correlation matrix (simplified)
  const correlations = useMemo(() => {
    if (!state.rawData || state.selectedVariables.length < 2) return [];
    const vars = state.selectedVariables;
    const matrix: { x: string; y: string; value: number }[] = [];
    
    for (let i = 0; i < vars.length; i++) {
      for (let j = 0; j < vars.length; j++) {
        const x = vars[i];
        const y = vars[j];
        if (x === y) {
          matrix.push({ x, y, value: 1 });
          continue;
        }
        
        const xVals = state.rawData!.map(d => Number(d[x]));
        const yVals = state.rawData!.map(d => Number(d[y]));
        
        // Simple Pearson
        const n = xVals.length;
        const sumX = xVals.reduce((a, b) => a + b, 0);
        const sumY = yVals.reduce((a, b) => a + b, 0);
        const sumXY = xVals.reduce((a, b, i) => a + (b * yVals[i]), 0);
        const sumX2 = xVals.reduce((a, b) => a + (b * b), 0);
        const sumY2 = yVals.reduce((a, b) => a + (b * b), 0);
        
        const numerator = (n * sumXY) - (sumX * sumY);
        const denominator = Math.sqrt(((n * sumX2) - (sumX * sumX)) * ((n * sumY2) - (sumY * sumY)));
        
        const corr = denominator === 0 ? 0 : numerator / denominator;
        matrix.push({ x, y, value: parseFloat(corr.toFixed(2)) });
      }
    }
    return matrix;
  }, [state.rawData, state.selectedVariables]);

  const renderEDA = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
             <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center border border-slate-100">
               <Table className="w-5 h-5 text-blue-600" />
             </div>
             <div>
               <h3 className="font-black text-sm uppercase tracking-tight text-slate-800">Estadísticos Descriptivos</h3>
               <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Resumen cuantitativo</p>
             </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px] uppercase tracking-tight">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr className="text-[9px] font-black text-slate-400 tracking-widest">
                  <th className="px-4 py-3">Variable</th>
                  <th className="px-4 py-3 text-right">Media</th>
                  <th className="px-4 py-3 text-right">Std</th>
                  <th className="px-4 py-3 text-right">P25</th>
                  <th className="px-4 py-3 text-right text-blue-600">Median</th>
                  <th className="px-4 py-3 text-right">P75</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-medium text-slate-600">
                {stats.map((s: any) => (
                  <tr key={s.column} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3 font-black text-slate-800">{s.column}</td>
                    <td className="px-4 py-3 text-right">{s.mean.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right font-mono text-[10px] opacity-60 text-slate-400">{s.std.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right">{s.p25.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right text-blue-600 font-black">{s.median.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right">{s.p75.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="flex items-center gap-3 mb-6">
             <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center border border-slate-100">
               <BarChart3 className="w-5 h-5 text-blue-600" />
             </div>
             <div>
               <h3 className="font-black text-sm uppercase tracking-tight text-slate-800">Distribución de Registros</h3>
               <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Media por dimensión</p>
             </div>
          </div>
          <div className="flex-1 min-h-[250px]">
             <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.slice(0, 10)}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis 
                    dataKey="column" 
                    tick={{ fontSize: 9, fontWeight: 900, fill: '#64748B' }} 
                    axisLine={false}
                    tickLine={false}
                    dy={10}
                  />
                  <YAxis 
                    tick={{ fontSize: 9, fontWeight: 900, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip 
                    cursor={{ fill: '#F8FAFC' }}
                    contentStyle={{ 
                      borderRadius: '12px', 
                      border: '1px solid #E2E8F0', 
                      boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                      fontSize: '10px',
                      fontWeight: 900,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em'
                    }}
                  />
                  <Bar dataKey="mean" fill="#1E293B" radius={[6, 6, 0, 0]} barSize={32} />
                </BarChart>
             </ResponsiveContainer>
          </div>
          <div className="mt-6 flex items-center gap-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
            <Info className="w-3 h-3 text-slate-400" />
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-relaxed">
              *Muestra de las principales variables para análisis de escala relativa.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
         <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center border border-blue-100">
              <Info className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-black text-sm uppercase tracking-tight text-slate-800">Interpretación Primaria</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Hallazgos automáticos de negocio</p>
            </div>
         </div>
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.slice(0, 4).map((s: any) => (
               <div key={s.column} className="p-5 rounded-xl bg-slate-50 border border-slate-200/60 group hover:border-blue-300 transition-all">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2 group-hover:text-blue-600 transition-colors">{s.column}</p>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed">
                     {s.std > s.mean * 0.5 
                        ? "Alta variabilidad: Este campo presenta comportamientos muy diversos que enriquecerán el clustering."
                        : "Distribución compacta: La mayoría de registros presentan valores consistentes cerca de la media."}
                  </p>
               </div>
            ))}
         </div>
      </div>
    </div>
  );

  const renderCorrelation = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm overflow-x-auto relative">
        <div className="flex items-center gap-4 mb-10">
           <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center border border-blue-100">
             <LineChartIcon className="text-blue-600 w-6 h-6" />
           </div>
           <div>
              <h3 className="font-black text-xl uppercase tracking-tight text-slate-800 leading-none">Matriz de Correlaciones</h3>
              <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest mt-2 px-2 py-0.5 bg-blue-50 rounded inline-block">Interdependencia de dimensiones</p>
           </div>
        </div>

        {state.selectedVariables.length < 2 ? (
          <div className="p-20 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Se requieren al menos 2 dimensiones para el análisis de correlación.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="grid bg-slate-50 p-4 rounded-xl border border-slate-200" style={{ 
              gridTemplateColumns: `repeat(${state.selectedVariables.length}, minmax(100px, 1fr))`,
              gap: '4px'
            }}>
              {correlations.map((corr, idx) => {
                const colorVal = Math.abs(corr.value);
                const isPos = corr.value > 0;
                return (
                  <div 
                    key={idx} 
                    className="group relative h-20 flex flex-col items-center justify-center border rounded-lg transition-all shadow-sm hover:scale-105 hover:z-10 hover:shadow-xl cursor-help"
                    style={{ 
                      backgroundColor: isPos 
                        ? `rgba(37, 99, 235, ${colorVal})` 
                        : `rgba(220, 38, 38, ${colorVal})`,
                      borderColor: colorVal > 0.5 ? 'white' : 'rgba(255,255,255,0.3)',
                      color: colorVal > 0.6 ? 'white' : '#1e293b'
                    }}
                  >
                    <span className="text-sm font-black tracking-tighter">{corr.value > 0 ? `+${corr.value}` : corr.value}</span>
                    <div className="absolute hidden group-hover:flex flex-col items-center bottom-full left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-700 text-white text-[9px] font-black uppercase tracking-widest rounded-lg px-3 py-2 z-20 whitespace-nowrap mb-2 shadow-2xl">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-blue-400">{corr.x}</span>
                        <ArrowRight className="w-2 h-2 text-slate-500" />
                        <span className="text-blue-400">{corr.y}</span>
                      </div>
                      <span className="text-slate-400 font-mono">r = {corr.value}</span>
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div className="w-full max-w-2xl mt-12 bg-blue-50/50 p-6 rounded-xl border border-blue-100/50">
               <h4 className="font-black text-slate-800 text-xs flex items-center gap-2 uppercase tracking-widest mb-4">
                  <Info className="w-4 h-4 text-blue-600" />
                  Estrategia de Selección de Variables:
               </h4>
               <div className="grid grid-cols-2 gap-6">
                 <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Proximidad (&gt;0.8)</p>
                   <p className="text-xs text-slate-600 font-medium leading-relaxed">Considera eliminar redundancias (multicolinealidad) para no sesgar el centroide.</p>
                 </div>
                 <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Independencia (&lt;0.3)</p>
                   <p className="text-xs text-slate-600 font-medium leading-relaxed">Estas dimensiones aportan información única y separada al perfil del cliente.</p>
                 </div>
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between bg-white px-8 py-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100 shadow-sm">
            {mode === 'eda' 
              ? <BarChart3 className="text-blue-600 w-8 h-8" /> 
              : <LineChartIcon className="text-blue-600 w-8 h-8" />
            }
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-800 tracking-tight uppercase leading-none">
              {mode === 'eda' ? 'Auditoría Exploratoria' : 'Matriz Estratégica'}
            </h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">
              {mode === 'eda' ? 'Distribución y salud de los datos originales' : 'Análisis de interdependencia multivariante'}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Muestra Actual</span>
          <span className="text-sm font-black text-slate-800">{state.rawData?.length.toLocaleString()} <span className="text-blue-600">CASOS</span></span>
        </div>
      </div>

      {mode === 'eda' ? renderEDA() : renderCorrelation()}

      <div className="flex justify-end pt-4">
        <button
          onClick={onNext}
          className="flex items-center gap-3 px-10 py-5 bg-slate-900 text-white rounded-xl font-black uppercase tracking-widest text-xs transition-all hover:bg-black shadow-xl hover:-translate-y-1 active:translate-y-0"
        >
          {mode === 'eda' ? 'Ver Correlaciones' : 'Normalizar Escalas'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
