import React, { useState, useEffect } from 'react';
import { Download, FileText, CheckCircle2, RefreshCw, Printer, Mail } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { AnalysisState } from '../types';
import { generateFinalReport } from '../services/geminiService';

interface Props {
  state: AnalysisState;
  setState: React.Dispatch<React.SetStateAction<AnalysisState>>;
}

export default function ReportStep({ state, setState }: Props) {
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!state.report && state.clusteringResults) {
      handleGenerate();
    }
  }, []);

  const handleGenerate = async () => {
    setIsGenerating(true);
    const reportText = await generateFinalReport(state);
    setState(prev => ({ ...prev, report: reportText }));
    setIsGenerating(false);
  };

  const downloadReport = () => {
    if (!state.report) return;
    const blob = new Blob([state.report], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Informe_Clustering_${state.businessContext.sector.replace(/\s+/g, '_')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="flex items-center justify-between bg-white px-8 py-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-green-50 rounded-xl flex items-center justify-center border border-green-100 shadow-sm">
            <CheckCircle2 className="text-green-600 w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-800 tracking-tight uppercase leading-none">Intelligence Report</h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2 px-2 py-0.5 bg-slate-50 rounded inline-block">Análisis Estratégico Consolidado</p>
          </div>
        </div>
        
        <div className="flex gap-3">
           <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-12 h-12 flex items-center justify-center bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-blue-300 transition-all text-slate-600 disabled:opacity-50 shadow-sm"
              title="Regenerar Informe"
           >
              <RefreshCw className={`w-5 h-5 ${isGenerating ? "animate-spin" : ""}`} />
           </button>
           <button
             onClick={downloadReport}
             disabled={!state.report || isGenerating}
             className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-xl font-black uppercase tracking-widest text-[10px] transition-all hover:bg-black shadow-xl hover:-translate-y-1 active:translate-y-0 disabled:opacity-50"
           >
             <Download className="w-4 h-4" />
             Exportar MD
           </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden min-h-[600px] flex flex-col relative">
        <div className="h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-slate-900" />
        
        {isGenerating ? (
          <div className="flex-1 flex flex-col items-center justify-center p-20 text-center bg-slate-50/50">
             <div className="w-20 h-20 bg-white rounded-2xl border border-slate-100 shadow-xl flex items-center justify-center mb-8 animate-bounce">
                <FileText className="w-10 h-10 text-blue-600" />
             </div>
             <h3 className="text-sm font-black uppercase tracking-widest text-slate-800 mb-2">Compilando Síntesis Ejecutiva</h3>
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest max-w-sm leading-relaxed">
               La IA está procesando los centroides estadísticos para transformarlos en planes de acción tácticos.
             </p>
             <div className="mt-10 w-48 h-1 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 animate-[loading_1.5s_infinite_linear]" />
             </div>
          </div>
        ) : (
          <div className="p-12 md:p-20 prose prose-slate max-w-none 
            prose-headings:font-black prose-headings:tracking-tighter prose-headings:uppercase prose-headings:text-slate-900
            prose-p:text-slate-600 prose-p:font-medium prose-p:text-sm prose-p:leading-relaxed
            prose-li:text-slate-600 prose-li:text-sm prose-strong:text-blue-600 prose-strong:font-black
            prose-h1:text-5xl prose-h1:border-b-4 prose-h1:border-blue-600 prose-h1:pb-6 prose-h1:mb-12
            prose-h2:text-2xl prose-h2:mt-16 prose-h2:pb-3 prose-h2:border-b prose-h2:border-slate-100
            prose-blockquote:border-l-4 prose-blockquote:border-blue-600 prose-blockquote:bg-blue-50/50 prose-blockquote:p-6 prose-blockquote:rounded-r-xl prose-blockquote:not-italic
          ">
             {state.report ? (
               <ReactMarkdown>{state.report}</ReactMarkdown>
             ) : (
               <div className="text-center py-20 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Inicie la regeneración para compilar el reporte.</p>
               </div>
             )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
         {[
           { icon: Printer, title: 'Exportación Directa', desc: 'Presiona Ctrl+P para guardar como PDF ejecutivo desde el navegador.', color: 'text-slate-800' },
           { icon: Mail, title: 'Distribución', desc: 'Sincroniza estos hallazgos con el equipo de mercadeo y ventas.', color: 'text-slate-800' },
           { icon: CheckCircle2, title: 'Turn Key', desc: 'Análisis finalizado bajo estricta validación estadística y estratégica.', color: 'text-white', bg: 'bg-slate-900' }
         ].map((item, idx) => (
           <div key={idx} className={`${item.bg || 'bg-white'} p-8 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center text-center transition-transform hover:-translate-y-1`}>
              <item.icon className={`w-8 h-8 ${item.color} mb-4`} />
              <h4 className={`text-[10px] font-black uppercase tracking-widest mb-2 ${item.bg ? 'text-white' : 'text-slate-400'}`}>{item.title}</h4>
              <p className={`text-xs font-medium leading-relaxed ${item.bg ? 'text-slate-400' : 'text-slate-600'}`}>{item.desc}</p>
           </div>
         ))}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes loading {
          0% { width: 0%; transform: translateX(-100%); }
          50% { width: 100%; transform: translateX(0%); }
          100% { width: 0%; transform: translateX(100%); }
        }
      `}} />
    </div>
  );
}
