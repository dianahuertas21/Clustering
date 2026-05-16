import React, { useState, useEffect, useMemo } from 'react';
import { LayoutDashboard, ArrowRight, Activity, Zap, Play, Info } from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, Cell, ZAxis
} from 'recharts';
import { kmeans } from 'ml-kmeans';
import { PCA } from 'ml-pca';
import { AnalysisState, ClusterResult } from '../types';
import { standardize, minMaxScale, robustScale } from '../lib/utils';

interface Props {
  state: AnalysisState;
  setState: React.Dispatch<React.SetStateAction<AnalysisState>>;
  onNext: () => void;
}

export default function ModelStep({ state, setState, onNext }: Props) {
  const [isCalculating, setIsCalculating] = useState(false);
  const [elbowData, setElbowData] = useState<{ k: number; wss: number }[]>([]);

  // Prepare normalized data
  const normalizedData = useMemo(() => {
    if (!state.rawData || state.selectedVariables.length === 0) return [];
    
    // Transpose and scale
    const columnsData = state.selectedVariables.map(varName => {
      const values = state.rawData!.map(d => Number(d[varName]));
      switch (state.normalizationMethod) {
        case 'StandardScaler': return standardize(values);
        case 'MinMaxScaler': return minMaxScale(values);
        case 'RobustScaler': return robustScale(values);
        default: return values;
      }
    });

    // Re-transpose back to rows
    const rows: number[][] = [];
    for (let i = 0; i < state.rawData!.length; i++) {
       rows.push(columnsData.map(col => col[i]));
    }
    return rows;
  }, [state.rawData, state.selectedVariables, state.normalizationMethod]);

  // Calculate Elbow Method (on mount if data ready)
  useEffect(() => {
    if (normalizedData.length === 0) return;
    
    const calculateElbow = () => {
      const data: { k: number; wss: number }[] = [];
      // Calculate WSS for k from 1 to 8
      for (let k = 1; k <= 8; k++) {
         const result = kmeans(normalizedData, k, { initialization: 'kmeans++' });
         // Simplified WSS calculation
         let wss = 0;
         result.clusters.forEach((clusterIdx, i) => {
            const centroid = result.centroids[clusterIdx];
            const point = normalizedData[i];
            const dist = point.reduce((sum, val, idx) => sum + Math.pow(val - centroid[idx], 2), 0);
            wss += dist;
         });
         data.push({ k, wss: parseFloat(wss.toFixed(2)) });
      }
      setElbowData(data);
    };

    calculateElbow();
  }, [normalizedData]);

  const runModel = async () => {
    if (normalizedData.length === 0) return;
    setIsCalculating(true);
    
    // Small delay for UI feel
    await new Promise(r => setTimeout(r, 800));

    const k = state.clusterCount;
    const result = kmeans(normalizedData, k, { initialization: 'kmeans++' });
    
    // Calculate PCA for visualization if dims > 2
    let pcaData: any[] = [];
    if (state.selectedVariables.length >= 2) {
       const pca = new PCA(normalizedData);
       const projected = (pca.predict(normalizedData) as any).to2DArray();
       pcaData = projected.map((p: any[], i: number) => ({
         x: p[0],
         y: p[1] || 0,
         cluster: result.clusters[i]
       }));
    }

    // Build cluster results
    const clusteringResults: ClusterResult[] = [];
    for (let i = 0; i < k; i++) {
        const indices = result.clusters.map((c, idx) => c === i ? idx : -1).filter(idx => idx !== -1);
        const centroidObj: Record<string, number> = {};
        state.selectedVariables.forEach((v, vIdx) => {
            // Unscale back to raw means for interpretation
            const rawVals = indices.map(idx => Number(state.rawData![idx][v]));
            const mean = rawVals.reduce((a, b) => a + b, 0) / rawVals.length;
            centroidObj[v] = parseFloat(mean.toFixed(2));
        });

        clusteringResults.push({
            clusterIndex: i,
            size: indices.length,
            centroid: centroidObj
        });
    }

    setState(prev => ({
      ...prev,
      clusteringResults,
      assignedClusters: result.clusters,
      pcaData
    }));
    
    setIsCalculating(false);
  };

  const COLORS = ['#0066FF', '#FF6600', '#00CC66', '#9933FF', '#CC0000', '#00CCCC', '#CCCC00', '#666666'];

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Elbow Chart */}
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm flex flex-col">
           <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center border border-purple-100">
                <Activity className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-black text-sm uppercase tracking-tight text-slate-800">Método del Codo (Elbow)</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none mt-1">Estimación de K-óptimo</p>
              </div>
           </div>
           <div className="flex-1 min-h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                 <LineChart data={elbowData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis 
                      dataKey="k" 
                      tick={{ fontSize: 9, fontWeight: 900, fill: '#64748B' }} 
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis 
                      tick={{ fontSize: 9, fontWeight: 900, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '12px', 
                        border: '1px solid #E2E8F0', 
                        boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                        fontSize: '10px',
                        fontWeight: 900,
                        textTransform: 'uppercase'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="wss" 
                      stroke="#8B5CF6" 
                      strokeWidth={4} 
                      dot={{ r: 4, fill: '#8B5CF6', stroke: '#FFF', strokeWidth: 2 }} 
                      activeDot={{ r: 7, fill: '#8B5CF6', stroke: '#FFF', strokeWidth: 2 }} 
                    />
                 </LineChart>
              </ResponsiveContainer>
           </div>
           <div className="mt-6 flex items-center gap-3 bg-slate-50 p-4 rounded-lg border border-slate-100">
              <Info className="w-4 h-4 text-slate-400 shrink-0" />
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-relaxed">
                 *El "codo" identifica el balance óptimo entre complejidad (k) e inercia del modelo.
              </p>
           </div>
        </div>

        {/* Model Configuration */}
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm flex flex-col">
           <div className="flex items-center gap-3 mb-10">
              <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center border border-orange-100">
                <Zap className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <h3 className="font-black text-sm uppercase tracking-tight text-slate-800">Hiperparámetros K-Means</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none mt-1">Configuración del motor</p>
              </div>
           </div>
           
           <div className="space-y-10 flex-1">
              <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                 <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6 text-center">Densidad de Clusters (k)</label>
                 <div className="flex items-center gap-8">
                    <input 
                      type="range" 
                      min="2" 
                      max="8" 
                      value={state.clusterCount}
                      onChange={(e) => setState(s => ({ ...s, clusterCount: parseInt(e.target.value) }))}
                      className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                    <div className="w-16 h-16 bg-slate-900 text-white rounded-xl flex flex-col items-center justify-center shadow-xl shadow-slate-900/20 relative group overflow-hidden">
                       <span className="text-2xl font-black">{state.clusterCount}</span>
                       <span className="text-[8px] font-black uppercase tracking-tighter opacity-50">GROUPS</span>
                       <div className="absolute inset-0 bg-blue-600 opacity-0 group-hover:opacity-10 transition-opacity" />
                    </div>
                 </div>
              </div>

              <div className="p-5 bg-blue-50/50 rounded-xl border border-blue-100 text-[10px] font-black text-blue-900/60 leading-relaxed uppercase tracking-widest flex gap-3">
                 <Info className="w-4 h-4 text-blue-600 shrink-0" />
                 <p>
                    Evita el "Overfitting": Un k excesivo dificultará la implementación comercial de las estrategias.
                 </p>
              </div>
           </div>

           <button
              onClick={runModel}
              disabled={isCalculating}
              className={`w-full mt-10 flex items-center justify-center gap-3 py-5 rounded-xl font-black uppercase tracking-widest text-xs transition-all ${
                isCalculating 
                ? "bg-slate-200 text-slate-400 cursor-wait" 
                : "bg-blue-600 text-white hover:bg-black shadow-xl shadow-blue-500/20 hover:-translate-y-1"
              }`}
            >
              {isCalculating ? (
                 <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
              ) : (
                 <Play className="w-4 h-4 fill-current" />
              )}
              {isCalculating ? "Computando Centroides..." : "Ejecutar Motor K-Means++"}
           </button>
        </div>
      </div>

      {state.clusteringResults && (
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm animate-in fade-in zoom-in duration-500">
           <div className="flex items-center justify-between mb-10 pb-6 border-b border-slate-100">
              <div>
                <h3 className="font-black text-xl uppercase tracking-tighter text-slate-800 leading-none">Distribución Espacial (PCA)</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2 px-2 py-0.5 bg-slate-50 rounded inline-block">Varianza Proyectada 2D</p>
              </div>
              <div className="flex gap-3 bg-slate-50 p-2 rounded-xl border border-slate-100">
                 {state.clusteringResults.map((c, i) => (
                    <div key={i} className="flex items-center gap-1.5 px-3 py-1 bg-white rounded-lg border border-slate-200 shadow-sm">
                       <div className="w-2 h-2 rounded-full shadow-sm" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                       <span className="text-[10px] font-black text-slate-600 uppercase tracking-tighter">S_{i+1}</span>
                    </div>
                 ))}
              </div>
           </div>

           <div className="h-[450px] relative">
              <ResponsiveContainer width="100%" height="100%">
                 <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis type="number" dataKey="x" hide />
                    <YAxis type="number" dataKey="y" hide />
                    <ZAxis type="number" range={[40, 300]} />
                    <Tooltip 
                      cursor={{ strokeDasharray: '3 3', stroke: '#CBD5E1' }}
                      contentStyle={{ 
                        borderRadius: '12px', 
                        border: '1px solid #E2E8F0', 
                        fontSize: '9px', 
                        fontWeight: 900,
                        backgroundColor: 'rgba(255,255,255,0.95)',
                        backdropFilter: 'blur(4px)'
                      }}
                    />
                    <Scatter name="Registros" data={state.pcaData || []}>
                       {state.pcaData?.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={COLORS[entry.cluster % COLORS.length]} 
                            opacity={0.5} 
                            className="hover:opacity-100 transition-opacity cursor-crosshair"
                          />
                       ))}
                    </Scatter>
                 </ScatterChart>
              </ResponsiveContainer>
              <div className="absolute bottom-0 left-0 right-0 py-4 flex justify-between px-10">
                <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Dim_1 (Componente_Principal)</span>
                <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Dim_2 (Varianza_Secundaria)</span>
              </div>
           </div>
           <div className="mt-10 bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-2xl">
              <p className="text-[10px] text-slate-400 text-center font-medium leading-relaxed uppercase tracking-wider">
                <span className="text-blue-400 font-black">PROTOCOLO PCA:</span> Hemos comprimido tus {state.selectedVariables.length} dimensiones originales en un plano euclidiano 2D para validar visualmente la cohesión de los grupos.
              </p>
           </div>
        </div>
      )}

      {state.clusteringResults && (
        <div className="flex justify-end pt-4">
          <button
            onClick={onNext}
            className="flex items-center gap-3 px-10 py-5 bg-slate-900 text-white rounded-xl font-black uppercase tracking-widest text-xs transition-all hover:bg-black shadow-xl hover:-translate-y-1 active:translate-y-0"
          >
            Interpretar Centroides
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
