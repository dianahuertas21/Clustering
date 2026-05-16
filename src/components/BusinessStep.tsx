import React from 'react';
import { Target, ArrowRight } from 'lucide-react';
import { AnalysisState } from '../types';

interface Props {
  state: AnalysisState;
  setState: React.Dispatch<React.SetStateAction<AnalysisState>>;
  onNext: () => void;
}

export default function BusinessStep({ state, setState, onNext }: Props) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setState(prev => ({
      ...prev,
      businessContext: { ...prev.businessContext, [name]: value }
    }));
  };

  const isComplete = state.businessContext.sector && state.businessContext.problem && state.businessContext.objective;

  return (
    <div className="space-y-8">
      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center border border-blue-100">
            <Target className="text-blue-600 w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-800 tracking-tight uppercase">Contexto de Negocio</h2>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Marco estratégico del análisis</p>
          </div>
        </div>

        <div className="space-y-8">
          <div className="group">
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 group-focus-within:text-blue-600 transition-colors">Sector de la Empresa</label>
            <input
              type="text"
              name="sector"
              value={state.businessContext.sector}
              onChange={handleChange}
              placeholder="Ej: Retail, Banca, E-commerce..."
              className="w-full px-5 py-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-slate-800"
            />
          </div>

          <div className="group">
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 group-focus-within:text-blue-600 transition-colors">Problema de Negocio</label>
            <textarea
              name="problem"
              value={state.businessContext.problem}
              onChange={handleChange}
              placeholder="Describe el reto actual..."
              className="w-full px-5 py-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-slate-800 min-h-[120px] resize-none"
            />
          </div>

          <div className="group">
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 group-focus-within:text-blue-600 transition-colors">Objetivo Estratégico</label>
            <textarea
              name="objective"
              value={state.businessContext.objective}
              onChange={handleChange}
              placeholder="¿Qué esperas lograr?"
              className="w-full px-5 py-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-slate-800 min-h-[120px] resize-none"
            />
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-r-xl">
        <h3 className="font-black text-blue-900 mb-2 flex items-center gap-2 text-sm uppercase tracking-widest">
           ¿Por qué usar Clustering?
        </h3>
        <p className="text-blue-800/80 text-xs leading-relaxed font-medium">
          El clustering no solo agrupa datos matemáticamente; permite descubrir patrones ocultos en el comportamiento de tus clientes o productos. 
          Al segmentar, dejas de tratar a tu base como un todo y empiezas a tomar decisiones personalizadas que maximizan el ROI y la satisfacción.
        </p>
      </div>

      <div className="flex justify-end pt-4">
        <button
          onClick={onNext}
          disabled={!isComplete}
          className={`flex items-center gap-3 px-10 py-5 rounded-xl font-black uppercase tracking-widest text-xs transition-all ${
            isComplete 
              ? "bg-slate-900 text-white hover:bg-black shadow-xl hover:-translate-y-1" 
              : "bg-slate-200 text-slate-400 cursor-not-allowed"
          }`}
        >
          Continuar a Carga de Datos
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
