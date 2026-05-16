import React, { useState } from 'react';
import { Users, ArrowRight, Sparkles, Target, TrendingUp, CheckCircle2 } from 'lucide-react';
import { AnalysisState } from '../types';
import { interpretClusters } from '../services/geminiService';

interface Props {
  state: AnalysisState;
  setState: React.Dispatch<React.SetStateAction<AnalysisState>>;
  onNext: () => void;
  isDetailed?: boolean;
}

export default function InterpretationStep({ state, setState, onNext, isDetailed = false }: Props) {
  const [isInterpreting, setIsInterpreting] = useState(false);

  const handleInterpret = async () => {
    if (!state.clusteringResults) return;
    setIsInterpreting(true);
    
    const results = await interpretClusters(
      state.businessContext,
      state.clusteringResults,
      state.selectedVariables
    );

    setState(prev => ({ ...prev, clusteringResults: results }));
    setIsInterpreting(false);
  };

  const COLORS = ['#0066FF', '#FF6600', '#00CC66', '#9933FF', '#CC0000', '#00CCCC', '#CCCC00', '#666666'];

  const renderCentroidsTable = () => (
    <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-10 pb-6 border-b border-slate-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center border border-blue-100">
            <Users className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="font-black text-xl uppercase tracking-tighter text-slate-800 leading-none">Matriz de Centroides</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">Promedios brutos por variable</p>
          </div>
        </div>
        <button
          onClick={handleInterpret}
          disabled={isInterpreting}
          className="group relative flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-blue-200 hover:bg-black hover:shadow-black/20 transition-all disabled:opacity-50"
        >
          {isInterpreting ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4 group-hover:rotate-12 transition-transform" />
          )}
          {isInterpreting ? "Procesando..." : "Bautizar con IA"}
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse" />
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-100">
        <table className="w-full text-left text-[11px] uppercase tracking-tight">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr className="text-[9px] font-black text-slate-400 tracking-widest">
              <th className="px-6 py-4">Segmento / Identidad</th>
              <th className="px-6 py-4 text-center">Magnitud</th>
              {state.selectedVariables.map(v => (
                <th key={v} className="px-6 py-4 text-right">{v}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 font-medium text-slate-600">
            {state.clusteringResults?.map((c, i) => (
              <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="font-black text-slate-800">{c.label || `SEGMENTO_0${i + 1}`}</span>
                  </div>
                </td>
                <td className="px-6 py-5 text-center">
                  <span className="px-2.5 py-1 bg-slate-900 text-white rounded-lg text-[10px] font-black">{((c.size / state.rawData!.length) * 100).toFixed(1)}%</span>
                </td>
                {state.selectedVariables.map(v => (
                  <td key={v} className="px-6 py-5 text-right font-mono text-[10px] text-slate-400">{c.centroid[v]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderDetailedProfiles = () => (
    <div className="space-y-8 animate-in fade-in duration-700">
      {state.clusteringResults?.map((c, i) => (
        <div key={i} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row group hover:border-blue-400 transition-all">
          <div className="w-full md:w-72 p-10 flex flex-col items-center justify-center text-center text-white relative overflow-hidden" style={{ backgroundColor: COLORS[i % COLORS.length] }}>
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Users className="w-32 h-32 rotate-12" />
            </div>
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mb-6 backdrop-blur-sm border border-white/30 shadow-2xl relative z-10">
              <Users className="w-10 h-10 text-white" />
            </div>
            <h3 className="font-black text-2xl mb-1 tracking-tighter uppercase relative z-10">{c.label || `SEGMENTO_0${i + 1}`}</h3>
            <p className="text-[10px] opacity-70 uppercase tracking-[0.2em] font-black relative z-10">Clasificación Automática</p>
            <div className="mt-8 pt-8 border-t border-white/20 w-full relative z-10">
              <p className="text-4xl font-black">{((c.size / state.rawData!.length) * 100).toFixed(0)}%</p>
              <p className="text-[9px] uppercase font-black tracking-widest opacity-60 mt-2">de la población analizada</p>
            </div>
          </div>
          
          <div className="flex-1 p-10 grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="space-y-8">
              <div>
                <h4 className="text-[10px] uppercase tracking-widest font-black text-slate-400 mb-4 flex items-center gap-2">
                  <Target className="w-4 h-4 text-blue-600" /> Arquetipo y Comportamiento
                </h4>
                <p className="text-slate-600 text-sm font-medium leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100 italic">
                  "{c.description || "Este segmento ha sido extraído matemáticamente por balanceo de variables cuantitativas para optimizar la homogeneidad intragrupo."}"
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Estrategia Precio', value: c.strategy?.pricing, icon: 'bg-blue-50' },
                  { label: 'Mercadeo Dirigido', value: c.strategy?.marketing, icon: 'bg-indigo-50' },
                  { label: 'Fidelización', value: c.strategy?.loyalty, icon: 'bg-purple-50' },
                  { label: 'Canal Sugerido', value: c.strategy?.communication, icon: 'bg-slate-50' }
                ].map((item, idx) => (
                  <div key={idx} className={`${item.icon} p-4 rounded-xl border border-slate-100 flex flex-col`}>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.1em] mb-2">{item.label}</p>
                    <p className="text-[11px] font-black text-slate-800 uppercase tracking-tight leading-tight">{item.value || "PENDIENTE IA"}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="text-[10px] uppercase tracking-widest font-black text-slate-400 mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-600" /> Tácticas de Alto Impacto
              </h4>
              <div className="space-y-3">
                {c.strategy?.recommendations ? c.strategy.recommendations.map((rec, rIdx) => (
                  <div key={rIdx} className="flex items-start gap-4 p-4 rounded-xl bg-green-50/50 border border-green-100 group-hover:bg-green-50 transition-colors">
                    <div className="mt-1 w-5 h-5 bg-green-200 rounded-full flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-3 h-3 text-green-700" />
                    </div>
                    <span className="text-xs font-semibold text-slate-700 leading-normal">{rec}</span>
                  </div>
                )) : (
                  <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ejecuta el protocolo de IA para desbloquear recomendaciones tácticas.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex items-center justify-between bg-white px-8 py-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100 shadow-sm">
            <Users className="text-blue-600 w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-800 tracking-tight uppercase leading-none">
              {isDetailed ? 'Inteligencia de Segmentación' : 'Análisis de Centroides'}
            </h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">
              {isDetailed ? 'Acciones comerciales por grupo' : 'Traducción de coordenadas a perfiles de negocio'}
            </p>
          </div>
        </div>
      </div>

      {!isDetailed ? renderCentroidsTable() : renderDetailedProfiles()}

      <div className="flex justify-end gap-4 pt-4">
         {!state.clusteringResults?.[0]?.label && (
            <button
               onClick={handleInterpret}
               disabled={isInterpreting}
               className="flex items-center gap-3 px-8 py-5 bg-blue-50 text-blue-700 rounded-xl font-black uppercase tracking-widest text-[10px] border border-blue-100 hover:bg-blue-100 transition-all shadow-sm"
            >
               <Sparkles className="w-4 h-4" />
               Enriquecer con IA
            </button>
         )}
        <button
          onClick={onNext}
          className="flex items-center gap-3 px-10 py-5 bg-slate-900 text-white rounded-xl font-black uppercase tracking-widest text-xs transition-all hover:bg-black shadow-xl hover:-translate-y-1 active:translate-y-0"
        >
          {isDetailed ? 'Compilar Informe Final' : 'Abrir Fichas de Segmento'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
