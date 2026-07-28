import React, { useState } from 'react';
import { X, FileSpreadsheet, Upload, Download, CheckCircle2, AlertCircle } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { parseExcelOrCsvFile, downloadExcelTemplate } from '../utils/excelParser';
import { Transaction } from '../types/finance';
import { formatIDR } from '../utils/formatters';

interface ExcelUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExcelUploadModal: React.FC<ExcelUploadModalProps> = ({ isOpen, onClose }) => {
  const { batchImportTransactions } = useFinance();

  const [parsedRows, setParsedRows] = useState<Omit<Transaction, 'id'>[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg('');
    setIsSuccess(false);
    setFileName(file.name);

    try {
      const rows = await parseExcelOrCsvFile(file);
      if (rows.length === 0) {
        setErrorMsg('No valid transactions found in file. Please ensure columns match the template.');
        setParsedRows([]);
      } else {
        setParsedRows(rows);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to parse file. Please verify it is a valid Excel (.xlsx) or CSV file.');
      setParsedRows([]);
    }
  };

  const handleImport = async () => {
    if (parsedRows.length === 0) return;
    setIsProcessing(true);

    try {
      await batchImportTransactions(parsedRows);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setParsedRows([]);
        setFileName('');
        onClose();
      }, 1500);
    } catch (err) {
      console.error(err);
      setErrorMsg('Error committing transactions to ledger.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="glass-panel w-full max-w-2xl p-6 bg-[#0f1422] border-[var(--border-glass-bright)] shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[var(--border-glass)] shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Batch Excel / CSV Transaction Log</h3>
              <p className="text-xs text-[var(--text-muted)]">Process weekly transaction spreadsheets automatically</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-[var(--text-muted)] hover:text-white hover:bg-white/10 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="space-y-4 overflow-y-auto pr-1 grow">
          {/* Action Bar & Template Download */}
          <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-emerald-300 block">Need a Spreadsheet Template?</span>
              <span className="text-[11px] text-[var(--text-muted)]">
                Download formatted Excel file with pre-set columns (Date, Type, Source, Dest, Amount, Is CC Spend).
              </span>
            </div>
            <button
              onClick={downloadExcelTemplate}
              className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10 shrink-0"
            >
              <Download className="w-4 h-4" />
              Download Template (.xlsx)
            </button>
          </div>

          {/* Upload Drop Zone */}
          <div className="border-2 border-dashed border-[var(--border-glass-bright)] hover:border-emerald-500/50 rounded-2xl p-6 text-center transition bg-white/[0.01]">
            <input
              type="file"
              accept=".xlsx, .xls, .csv"
              onChange={handleFileChange}
              className="hidden"
              id="excel-file-input"
            />
            <label htmlFor="excel-file-input" className="cursor-pointer flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-3">
                <Upload className="w-6 h-6 text-emerald-400" />
              </div>
              <span className="text-sm font-bold text-white mb-1">
                {fileName ? fileName : 'Click to select Excel (.xlsx) or CSV file'}
              </span>
              <span className="text-xs text-[var(--text-muted)]">Supports positive (+) and negative (-) amounts</span>
            </label>
          </div>

          {/* Errors */}
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Success */}
          {isSuccess && (
            <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>Successfully processed and committed {parsedRows.length} transactions to ledger!</span>
            </div>
          )}

          {/* Parsed Rows Preview */}
          {parsedRows.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">Parsed Transactions ({parsedRows.length})</span>
                <span className="text-xs text-emerald-400 font-mono">
                  Total: {formatIDR(parsedRows.reduce((sum, r) => sum + r.amount, 0))}
                </span>
              </div>

              <div className="max-h-48 overflow-y-auto border border-[var(--border-glass)] rounded-xl">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-[#121826] text-[var(--text-dim)] uppercase text-[9px] sticky top-0">
                    <tr>
                      <th className="p-2">Date</th>
                      <th className="p-2">Type</th>
                      <th className="p-2">Source → Dest</th>
                      <th className="p-2 text-right">Amount</th>
                      <th className="p-2">CC Miles</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-glass)]">
                    {parsedRows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-white/[0.02]">
                        <td className="p-2 text-[var(--text-muted)] font-mono">{row.date}</td>
                        <td className="p-2 font-semibold capitalize text-indigo-300">{row.type}</td>
                        <td className="p-2 text-white">
                          {row.sourceAccount} → {row.destAccount}
                        </td>
                        <td className="p-2 text-right font-mono font-bold amount-font text-emerald-400">
                          {formatIDR(row.amount)}
                        </td>
                        <td className="p-2">
                          {row.isCCSpend ? (
                            <span className="text-emerald-400 font-bold">Yes</span>
                          ) : (
                            <span className="text-[var(--text-dim)]">No</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 pt-4 mt-4 border-t border-[var(--border-glass)] shrink-0">
          <button type="button" onClick={onClose} className="btn-secondary text-xs py-2 px-4">
            Cancel
          </button>
          <button
            type="button"
            disabled={parsedRows.length === 0 || isProcessing}
            onClick={handleImport}
            className={`btn-emerald text-xs py-2 px-5 font-bold flex items-center gap-1.5 ${
              parsedRows.length === 0 ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {isProcessing ? 'Processing...' : `Process & Update Ledger (${parsedRows.length})`}
          </button>
        </div>
      </div>
    </div>
  );
};
