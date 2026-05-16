import React, { useRef, useState } from 'react';
import { Upload, FileType, CheckCircle2, AlertCircle, Trash2, ArrowRight } from 'lucide-react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { AnalysisState, DataColumn } from '../types';

interface Props {
  state: AnalysisState;
  setState: React.Dispatch<React.SetStateAction<AnalysisState>>;
  onNext: () => void;
}

export default function UploadStep({ state, setState, onNext }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processData = (data: any[]) => {
    if (data.length === 0) {
      setError("El archivo está vacío");
      return;
    }

    const firstRow = data[0];
    const columns: DataColumn[] = Object.keys(firstRow).map(key => {
      const values = data.map(d => d[key]);
      const sampleValues = values.slice(0, 5);
      const isNumeric = values.every(v => v === null || v === undefined || !isNaN(Number(v)));
      
      return {
        name: key,
        type: isNumeric ? 'numeric' : 'categorical',
        sampleValues,
        isMissing: values.some(v => v === null || v === undefined || v === ""),
        uniqueCount: new Set(values).size
      };
    });

    setState(prev => ({
      ...prev,
      rawData: data,
      columns,
      selectedVariables: columns.filter(c => c.type === 'numeric').map(c => c.name)
    }));
    setLoading(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);

    const extension = file.name.split('.').pop()?.toLowerCase();

    if (extension === 'csv') {
      Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        complete: (results) => processData(results.data),
        error: (err) => {
          setError(`Error al leer CSV: ${err.message}`);
          setLoading(false);
        }
      });
    } else if (extension === 'xlsx' || extension === 'xls') {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const bstr = evt.target?.result;
          const wb = XLSX.read(bstr, { type: 'binary' });
          const wsname = wb.SheetNames[0];
          const ws = wb.Sheets[wsname];
          const data = XLSX.utils.sheet_to_json(ws);
          processData(data);
        } catch (err) {
          setError("Error al procesar archivo Excel");
          setLoading(false);
        }
      };
      reader.readAsBinaryString(file);
    } else {
      setError("Formato no soportado. Usa CSV o Excel.");
      setLoading(false);
    }
  };

  const clearData = () => {
    setState(prev => ({ ...prev, rawData: null, columns: [], selectedVariables: [] }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center border border-blue-100">
              <Upload className="text-blue-600 w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-800 tracking-tight uppercase">Carga de Datos</h2>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Sube tu base de datos en CSV o Excel</p>
            </div>
          </div>
          {state.rawData && (
            <button 
              onClick={clearData}
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-600 px-4 py-2 hover:bg-red-50 rounded-lg transition-all"
            >
              <Trash2 className="w-3 h-3" />
              Eliminar Datos
            </button>
          )}
        </div>

        {!state.rawData ? (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-200 hover:border-blue-500 hover:bg-slate-50 rounded-2xl p-16 flex flex-col items-center justify-center cursor-pointer transition-all group relative overflow-hidden"
          >
            <div className="w-16 h-16 bg-white shadow-sm border border-slate-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform z-10">
              <FileType className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-black text-slate-800 mb-2 z-10">Haz clic para subir o arrastra un archivo</h3>
            <p className="text-xs font-medium text-slate-400 text-center max-w-sm z-10">
              Soportamos formatos CSV (.csv) y Excel (.xlsx, .xls). Asegúrate de que la primera fila contenga los nombres de las columnas.
            </p>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden" 
              accept=".csv, .xlsx, .xls"
            />
            <div className="absolute inset-0 bg-blue-500/0 group-hover:bg-blue-500/5 transition-colors" />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-green-50 border-l-4 border-green-500 p-6 rounded-r-xl flex items-center gap-5">
              <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-green-200">
                <CheckCircle2 className="text-white w-7 h-7" />
              </div>
              <div className="flex-1">
                <h3 className="font-black text-green-900 text-base uppercase tracking-tight">Base de datos cargada correctamente</h3>
                <p className="text-xs font-semibold text-green-800/70 uppercase tracking-widest">{state.rawData.length} registros • {state.columns.length} dimensiones</p>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white shadow-sm">
              <table className="w-full text-left text-xs uppercase tracking-tight">
                <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-black text-slate-400 tracking-widest">
                  <tr>
                    <th className="px-6 py-4">Columna</th>
                    <th className="px-6 py-4">Tipo</th>
                    <th className="px-6 py-4 text-center">Unicidad</th>
                    <th className="px-6 py-4">Integridad</th>
                    <th className="px-6 py-4">Muestra</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
                  {state.columns.map((col) => (
                    <tr key={col.name} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-black text-slate-800">{col.name}</td>
                      <td className="px-6 py-4 shrink-0">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black tracking-widest uppercase ${
                          col.type === 'numeric' ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-600'
                        }`}>
                          {col.type === 'numeric' ? 'QTY' : 'CAT'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center font-mono">{col.uniqueCount}</td>
                      <td className="px-6 py-4">
                        {col.isMissing ? (
                          <span className="flex items-center gap-1.5 text-orange-600 font-black">
                            <AlertCircle className="w-3 h-3" /> Faltantes
                          </span>
                        ) : (
                          <span className="text-green-600 font-black">100% OK</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-400 text-[10px] font-mono truncate max-w-[180px]">
                        {col.sampleValues.join(", ")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-xl flex items-center gap-3 text-red-900 text-xs font-bold uppercase tracking-wider animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="w-4 h-4 grow-0 shrink-0 text-red-600" />
            <p>{error}</p>
          </div>
        )}

        {loading && (
          <div className="absolute inset-0 bg-slate-900/10 backdrop-blur-[2px] flex items-center justify-center z-10 rounded-xl">
            <div className="bg-white p-8 rounded-2xl shadow-2xl flex flex-col items-center">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
              <p className="font-black text-slate-800 uppercase tracking-widest text-xs">Ingeniería en proceso...</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end pt-4">
        <button
          onClick={onNext}
          disabled={!state.rawData}
          className={`flex items-center gap-3 px-10 py-5 rounded-xl font-black uppercase tracking-widest text-xs transition-all ${
            state.rawData 
              ? "bg-slate-900 text-white hover:bg-black shadow-xl hover:-translate-y-1" 
              : "bg-slate-200 text-slate-400 cursor-not-allowed"
          }`}
        >
          Confirmar y Continuar
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
