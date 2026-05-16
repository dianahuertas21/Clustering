import React from 'react';
import { BarChart3, ArrowRight, Info, Check } from 'lucide-react';
import { AnalysisState } from '../types';

interface Props {
  state: AnalysisState;
  setState: React.Dispatch<React.SetStateAction<AnalysisState>>;
  onNext: () => void;
}

export default function VariableStep({ state, setState, onNext }: Props) {
  const toggleVariable = (name: string) => {
    setState(prev => {
      const isSelected = prev.selectedVariables.includes(name);
      return {
        ...prev,
        selectedVariables: isSelected 
          ? prev.selectedVariables.filter(v => v !== name)
          : [...prev.selectedVariables, name]
      };
    });
  };

  const numericColumns = state.columns.filter(c => c.type === 'numeric');

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center border border-blue-100">
            <BarChart3 className="text-blue-600 w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-800 tracking-tight uppercase">Selección de Variables</h2>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Elige las dimensiones cuantitativas para el clustering</p>
          </div>
        </div>

        <div className="bg-slate-900 border-l-4 border-blue-500 p-6 rounded-r-xl mb-8 flex gap-5">
          <Info className="w-6 h-6 text-blue-400 shrink-0 mt-1" />
          <div className="text-xs text-slate-300 leading-relaxed font-medium">
            <p className="font-black text-white mb-2 uppercase tracking-widest underline">Protocolo de Análisis:</p>
            El clustering K-Means es altamente sensible a la escala. Solo las variables **cuantitativas** con varianza significativa deben ser seleccionadas. Las dimensiones cualitativas se utilizarán posteriormente para enriquecer la interpretación de los segmentos.
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {numericColumns.map((col) => {
            const isSelected = state.selectedVariables.includes(col.name);
            return (
              <div 
                key={col.name}
                onClick={() => toggleVariable(col.name)}
                className={`p-6 rounded-xl border-2 cursor-pointer transition-all flex flex-col justify-between group h-40 ${
                  isSelected 
                    ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-200" 
                    : "border-slate-100 hover:border-blue-300 bg-slate-50 text-slate-800"
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isSelected ? "bg-white/20" : "bg-white shadow-sm border border-slate-100"}`}>
                    <BarChart3 className={`w-5 h-5 ${isSelected ? "text-white" : "text-blue-600"}`} />
                  </div>
                  {isSelected && (
                    <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-md animate-in zoom-in duration-300">
                      <Check className="w-4 h-4 text-blue-600" />
                    </div>
                  )}
                </div>
                
                <div>
                  <h3 className="font-black text-sm mb-1 truncate w-full uppercase tracking-tight" title={col.name}>{col.name}</h3>
                  <div className="flex items-center gap-2">
                    <span className={`text-[9px] uppercase tracking-widest font-black px-1.5 py-0.5 rounded ${isSelected ? "bg-white/20 text-white" : "bg-slate-200 text-slate-500"}`}>
                      {col.uniqueCount} VALS
                    </span>
                    <span className={`text-[9px] uppercase tracking-widest font-black ${isSelected ? "text-blue-100" : "text-slate-400"}`}>
                      Numérica
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {numericColumns.length === 0 && (
          <div className="p-12 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">No se detectaron variables cuantitativas válidas.</p>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Configuración Actual</p>
          <p className="text-sm font-black text-slate-800">
            {state.selectedVariables.length} <span className="text-blue-600 font-bold uppercase text-[10px]">Dimensiones Activas</span>
          </p>
        </div>
        <button
          onClick={onNext}
          disabled={state.selectedVariables.length === 0}
          className={`flex items-center gap-3 px-10 py-5 rounded-xl font-black uppercase tracking-widest text-xs transition-all ${
            state.selectedVariables.length > 0
              ? "bg-slate-900 text-white hover:bg-black shadow-xl hover:-translate-y-1" 
              : "bg-slate-200 text-slate-400 cursor-not-allowed"
          }`}
        >
          Análisis Exploratorio
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
