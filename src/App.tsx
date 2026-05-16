/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Database, 
  FileText, 
  LayoutDashboard, 
  Layers, 
  LineChart, 
  Settings2, 
  Target, 
  Users, 
  ChevronRight, 
  Menu,
  Download,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AnalysisState, BusinessContext, ClusterResult } from './types';
import { cn } from './lib/utils';

// Step components (to be implemented)
import BusinessStep from './components/BusinessStep';
import UploadStep from './components/UploadStep';
import VariableStep from './components/VariableStep';
import EDAStep from './components/EDAStep';
import NormalizationStep from './components/NormalizationStep';
import ModelStep from './components/ModelStep';
import InterpretationStep from './components/InterpretationStep';
import ReportStep from './components/ReportStep';

const STEPS = [
  { id: 1, title: 'Entendimiento del Negocio', icon: Target },
  { id: 2, title: 'Estructura e Ingeniería de Datos', icon: Database },
  { id: 3, title: 'Identificación de Variables', icon: BarChart3 },
  { id: 4, title: 'Análisis Exploratorio (EDA)', icon: LineChart },
  { id: 5, title: 'Correlaciones y Negocio', icon: Settings2 },
  { id: 6, title: 'Normalización de Datos', icon: Layers },
  { id: 7, title: 'Modelo de Clustering', icon: LayoutDashboard },
  { id: 8, title: 'Centroides e Interpretación', icon: Users },
  { id: 9, title: 'Perfiles Estratégicos', icon: FileText },
  { id: 10, title: 'Informe Final', icon: Download },
];

export default function App() {
  const [state, setState] = useState<AnalysisState>({
    step: 1,
    businessContext: { sector: '', problem: '', objective: '' },
    rawData: null,
    columns: [],
    selectedVariables: [],
    normalizationMethod: 'StandardScaler',
    clusterCount: 3,
    clusteringResults: null,
    assignedClusters: null,
    pcaData: null,
    report: null,
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Auto-save or state persistence could be added here

  const goToStep = (s: number) => {
    // Validation logic could go here
    if (s > 1 && !state.businessContext.sector) {
      alert("Por favor, completa el entendimiento del negocio primero.");
      return;
    }
    if (s > 2 && !state.rawData) {
      alert("Por favor, carga una base de datos primero.");
      return;
    }
    setState(prev => ({ ...prev, step: s }));
  };

  const renderStep = () => {
    switch (state.step) {
      case 1: return <BusinessStep state={state} setState={setState} onNext={() => goToStep(2)} />;
      case 2: return <UploadStep state={state} setState={setState} onNext={() => goToStep(3)} />;
      case 3: return <VariableStep state={state} setState={setState} onNext={() => goToStep(4)} />;
      case 4: return <EDAStep state={state} setState={setState} onNext={() => goToStep(5)} mode="eda" />;
      case 5: return <EDAStep state={state} setState={setState} onNext={() => goToStep(6)} mode="correlation" />;
      case 6: return <NormalizationStep state={state} setState={setState} onNext={() => goToStep(7)} />;
      case 7: return <ModelStep state={state} setState={setState} onNext={() => goToStep(8)} />;
      case 8: return <InterpretationStep state={state} setState={setState} onNext={() => goToStep(9)} />;
      case 9: return <InterpretationStep state={state} setState={setState} onNext={() => goToStep(10)} isDetailed={true} />;
      case 10: return <ReportStep state={state} setState={setState} />;
      default: return null;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {/* Sidebar - Professional Polish Style */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="bg-slate-800 text-slate-300 flex flex-col z-20 border-r border-slate-700 shadow-xl"
      >
        <div className={cn("h-20 flex items-center px-6 border-b border-slate-700 bg-slate-900/50", isSidebarOpen ? "justify-between" : "justify-center")}>
          {isSidebarOpen && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-900/20">
                <LayoutDashboard className="text-white w-5 h-5" />
              </div>
              <span className="font-bold text-lg tracking-tight text-white">ClusterPro</span>
            </div>
          )}
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-white">
            <Menu className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-4 text-[10px] uppercase tracking-widest font-black text-slate-500">
          {isSidebarOpen ? 'Flujo de Análisis' : 'Pasos'}
        </div>

        <nav className="flex-1 overflow-y-auto py-2 scrollbar-hide space-y-1 px-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            const isActive = state.step === step.id;
            const isCompleted = state.step > step.id;
            const isLocked = !state.rawData && step.id > 2;

            return (
              <button
                key={step.id}
                onClick={() => !isLocked && goToStep(step.id)}
                disabled={isLocked}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all relative group text-xs",
                  isActive 
                    ? "text-white bg-blue-600 font-bold shadow-lg shadow-blue-900/20" 
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-700/50",
                  isLocked && "opacity-30 cursor-not-allowed",
                  isCompleted && !isActive && "text-slate-500"
                )}
              >
                <div className="flex items-center justify-center w-5 h-5 shrink-0">
                  <span className={cn("text-[10px] font-mono", isActive ? "text-blue-100" : "text-slate-600")}>
                    {step.id}.
                  </span>
                </div>
                {isSidebarOpen && (
                  <span className="truncate w-full text-left">{step.title}</span>
                )}
                {isSidebarOpen && isCompleted && !isActive && (
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500/50 ml-auto" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <button 
            onClick={() => goToStep(Math.min(state.step + 1, 10))}
            className="w-full py-2.5 bg-blue-500 hover:bg-blue-400 text-white text-[10px] font-black rounded-lg transition-all uppercase tracking-widest shadow-lg shadow-blue-900/20 active:scale-95"
          >
            {isSidebarOpen ? 'Ejecutar Fase Actual' : 'NEXT'}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header - Professional Polish Style */}
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 shadow-sm z-10">
          <div className="flex flex-col">
            <h1 className="text-lg font-black text-slate-800 tracking-tight uppercase leading-none">
              Modelo Inteligente de Clustering
            </h1>
            <p className="text-[10px] text-blue-600 font-bold tracking-widest uppercase mt-1">
              Decisiones estratégicas basadas en datos
            </p>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Estado del Sistema</span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-bold text-slate-600 uppercase">Proporcional_Ready</span>
              </div>
            </div>
            
            <div className="h-10 w-[1px] bg-slate-200" />
            
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sesión</p>
                <p className="text-xs font-bold text-slate-800">Analista_BI</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shadow-sm">
                <Users className="w-5 h-5 text-slate-600" />
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 relative scrollbar-hide bg-slate-50/50">
          <div className="max-w-6xl mx-auto">
            {/* Quick Stats Bar (Only if data loaded) */}
            {state.rawData && state.step > 2 && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-4 gap-4 mb-8"
              >
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Registros</p>
                  <p className="text-xl font-black text-slate-800">{state.rawData.length.toLocaleString()}</p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Variables</p>
                  <p className="text-xl font-black text-blue-600">{state.selectedVariables.length}</p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">k-Clusters</p>
                  <p className="text-xl font-black text-slate-800">{state.clusterCount}</p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Escalado</p>
                  <p className="text-xs font-black text-slate-500 uppercase mt-1.5">{state.normalizationMethod}</p>
                </div>
              </motion.div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={state.step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              >
                {renderStep()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Footer Status Bar */}
        <footer className="h-10 bg-white border-t border-slate-200 px-8 flex items-center justify-between z-10">
          <div className="flex items-center gap-6 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span>Sistema Operativo</span>
            </div>
            <span>Lib: Scikit-learn Native</span>
            <span>Proc: Client-Side Engine</span>
          </div>
          <div className="text-[10px] font-mono text-slate-300">v1.2.0-STABLE</div>
        </footer>
      </main>
    </div>
  );
}
