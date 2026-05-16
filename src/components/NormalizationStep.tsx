import React from 'react';
import { Layers, ArrowRight, Info, CheckCircle2 } from 'lucide-react';
import { AnalysisState } from '../types';

interface Props {
  state: AnalysisState;
  setState: React.Dispatch<React.SetStateAction<AnalysisState>>;
  onNext: () => void;
}

const METHODS = [
  { 
    id: 'StandardScaler', 
    name: 'StandardScaler', 
    desc: 'Centra los datos con media 0 y desviación 1. Ideal para la mayoría de los casos.',
    icon: 'σ'
  },
  { 
    id: 'MinMaxScaler', 
    name: 'MinMaxScaler', 
    desc: 'Escala los datos entre 0 y 1. Útil si quieres preservar el peso proporcional de las variables.',
    icon: '0-1'
  },
  { 
    id: 'RobustScaler', 
    name: 'RobustScaler', 
    desc: 'Usa la mediana y el rango intercuartílico. Resistente a valores atípicos (outliers).',
    icon: 'R'
  },
] as const;

export default function NormalizationStep({ state, setState, onNext }: Props) {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center border border-blue-100">
            <Layers className="text-blue-600 w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-800 tracking-tight uppercase">Normalización de Datos</h2>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Sincronización de escalas para una comparación justa</p>
          </div>
        </div>

        <div className="bg-slate-900 border-l-4 border-blue-500 p-6 rounded-r-xl mb-8 flex gap-5">
          <Info className="w-6 h-6 text-blue-400 shrink-0 mt-1" />
          <div className="text-xs text-slate-300 leading-relaxed font-medium">
            <p className="font-black text-white mb-2 uppercase tracking-widest underline">Protocolo de Pre-Modelado:</p>
            El algoritmo K-Means usa distancias euclidianas. Si una variable tiene un rango de 0 a 1M (Ingresos) y otra de 0 a 10 (Frecuencia), la variable de mayores valores dominará el cálculo, sesgando el resultado. 
            **La normalización pone todas las variables en la misma "pista de carreras"**.
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {METHODS.map((method) => {
            const isSelected = state.normalizationMethod === method.id;
            return (
              <div 
                key={method.id}
                onClick={() => setState(s => ({ ...s, normalizationMethod: method.id }))}
                className={`p-8 rounded-xl border-2 cursor-pointer transition-all flex flex-col items-center text-center group ${
                  isSelected 
                    ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-200" 
                    : "border-slate-100 hover:border-blue-300 bg-slate-50 text-slate-800"
                }`}
              >
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center font-black text-xl mb-4 transition-transform group-hover:scale-110 ${
                  isSelected ? "bg-white/20" : "bg-white border border-slate-100 shadow-sm"
                }`}>
                  {method.icon}
                </div>
                <h3 className="font-black text-sm mb-2 uppercase tracking-widest">{method.name}</h3>
                <p className={`text-[10px] leading-relaxed font-medium uppercase tracking-tight ${isSelected ? "text-blue-50" : "text-slate-500"}`}>
                  {method.desc}
                </p>
                {isSelected && (
                   <div className="mt-4 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-lg animate-in zoom-in duration-300">
                     <CheckCircle2 className="w-4 h-4 text-blue-600" />
                   </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button
          onClick={onNext}
          className="flex items-center gap-3 px-10 py-5 bg-slate-900 text-white rounded-xl font-black uppercase tracking-widest text-xs transition-all hover:bg-black shadow-xl hover:-translate-y-1 active:translate-y-0"
        >
          Estandarizar y Modelar
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
