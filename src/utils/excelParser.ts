import * as XLSX from 'xlsx';
import { Transaction, AccountId, TransactionType } from '../types/finance';

export interface RawExcelRow {
  date?: string | number;
  Date?: string | number;
  type?: string;
  Type?: string;
  source_account?: string;
  'Source Account'?: string;
  dest_account?: string;
  'Destination Account'?: string;
  amount?: number | string;
  Amount?: number | string;
  is_cc_spend?: boolean | string | number;
  'Is CC Spend?'?: boolean | string | number;
  notes?: string;
  Notes?: string;
}

// Canonical account mapper to prevent data reading errors from slight typo variations
function normalizeAccountId(rawStr: string): AccountId | string {
  if (!rawStr) return 'KrisFlyer_CC';
  const clean = rawStr.toString().trim().toLowerCase().replace(/[^a-z0-9]/g, '');

  if (clean.includes('mybca') || clean === 'bca') return 'myBCA';
  if (clean.includes('superbank') || clean.includes('super')) return 'Superbank';
  if (clean.includes('livin') || clean.includes('mandiri')) return 'Livin';
  if (clean.includes('pluang')) return 'Pluang';
  if (clean.includes('bareksa')) return 'Bareksa';
  if (clean.includes('krisflyer') || clean.includes('cc') || clean.includes('credit')) return 'KrisFlyer_CC';

  return rawStr.toString().trim();
}

export function parseExcelOrCsvFile(file: File): Promise<Omit<Transaction, 'id'>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        const rawRows = XLSX.utils.sheet_to_json<RawExcelRow>(worksheet, { defval: '' });

        const parsedTransactions: Omit<Transaction, 'id'>[] = rawRows.map((row) => {
          const rawDate: any = row.date || row.Date || new Date().toISOString().split('T')[0];
          let formattedDate = new Date().toISOString().split('T')[0];
          
          if (rawDate instanceof Date) {
            formattedDate = rawDate.toISOString().split('T')[0];
          } else if (typeof rawDate === 'string' && rawDate.trim() !== '') {
            formattedDate = rawDate.trim();
          } else if (typeof rawDate === 'number') {
            const parsedDate = XLSX.SSF.parse_date_code(rawDate);
            if (parsedDate) {
              const yyyy = parsedDate.y;
              const mm = String(parsedDate.m).padStart(2, '0');
              const dd = String(parsedDate.d).padStart(2, '0');
              formattedDate = `${yyyy}-${mm}-${dd}`;
            }
          }

          const rawType = (row.type || row.Type || 'expense').toString().toLowerCase().trim();
          let type: TransactionType = 'expense';
          if (['transfer', 'internal_transfer', 'move'].includes(rawType)) {
            type = 'transfer';
          } else if (['cc_settlement', 'settlement', 'pay_cc', 'cc_bill'].includes(rawType)) {
            type = 'cc_settlement';
          } else if (['income', 'salary', 'deposit'].includes(rawType)) {
            type = 'income';
          } else if (['investment_rebalance', 'rebalance', 'market_update'].includes(rawType)) {
            type = 'investment_rebalance';
          }

          const rawSource = row.source_account || row['Source Account'] || 'KrisFlyer_CC';
          const sourceAccount = normalizeAccountId(rawSource);

          const rawDest = row.dest_account || row['Destination Account'] || 'General Spending';
          const normalizedDest = normalizeAccountId(rawDest);
          const destAccount = ['myBCA', 'Superbank', 'Livin', 'Pluang', 'Bareksa', 'KrisFlyer_CC'].includes(normalizedDest)
            ? normalizedDest
            : rawDest.toString().trim();

          const rawAmount = row.amount ?? row.Amount ?? 0;
          let amount = Math.abs(typeof rawAmount === 'number' ? rawAmount : parseFloat(String(rawAmount).replace(/[^0-9.-]+/g, '')) || 0);

          const rawCCSpend = row.is_cc_spend ?? row['Is CC Spend?'];
          let isCCSpend = false;
          if (typeof rawCCSpend === 'boolean') {
            isCCSpend = rawCCSpend;
          } else if (typeof rawCCSpend === 'string') {
            isCCSpend = ['true', 'yes', '1', 'y', 'eligible'].includes(rawCCSpend.toLowerCase().trim());
          } else if (typeof rawCCSpend === 'number') {
            isCCSpend = rawCCSpend === 1;
          } else {
            isCCSpend = sourceAccount === 'KrisFlyer_CC' && type === 'expense';
          }

          const notes = (row.notes || row.Notes || '').toString().trim();

          return {
            date: formattedDate,
            type,
            sourceAccount,
            destAccount,
            amount,
            isCCSpend,
            notes
          };
        }).filter(t => t.amount > 0);

        resolve(parsedTransactions);
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
}

export function downloadExcelTemplate() {
  const sampleData = [
    {
      Date: new Date().toISOString().split('T')[0],
      Type: 'expense',
      'Source Account': 'KrisFlyer_CC',
      'Destination Account': 'Dining & Groceries',
      Amount: 350000,
      'Is CC Spend?': true,
      Notes: 'Dinner at Bistro'
    },
    {
      Date: new Date().toISOString().split('T')[0],
      Type: 'transfer',
      'Source Account': 'myBCA',
      'Destination Account': 'Superbank',
      Amount: 1500000,
      'Is CC Spend?': false,
      Notes: 'Fund Superbank CC Escrow'
    },
    {
      Date: new Date().toISOString().split('T')[0],
      Type: 'cc_settlement',
      'Source Account': 'Superbank',
      'Destination Account': 'KrisFlyer_CC',
      Amount: 1200000,
      'Is CC Spend?': false,
      Notes: 'Pay off BCA KrisFlyer credit card statement'
    }
  ];

  const referenceData = [
    {
      'Valid Transaction Types': 'expense',
      'Valid Account Names': 'myBCA',
      'Spending Categories': 'Dining & Groceries',
      Description: 'Standard spending transaction'
    },
    {
      'Valid Transaction Types': 'transfer',
      'Valid Account Names': 'Superbank',
      'Spending Categories': 'Shopping & Retail',
      Description: 'Move funds between liquid accounts (e.g. myBCA -> Superbank)'
    },
    {
      'Valid Transaction Types': 'cc_settlement',
      'Valid Account Names': 'Livin',
      'Spending Categories': 'Travel & Flights',
      Description: 'Pay credit card bill (Superbank -> KrisFlyer_CC)'
    },
    {
      'Valid Transaction Types': 'income',
      'Valid Account Names': 'Pluang',
      'Spending Categories': 'Utilities & Bills',
      Description: 'Salary or external deposit into liquid account'
    },
    {
      'Valid Transaction Types': 'investment_rebalance',
      'Valid Account Names': 'Bareksa',
      'Spending Categories': 'General Spending',
      Description: 'Mark-to-market portfolio value update'
    },
    {
      'Valid Transaction Types': '',
      'Valid Account Names': 'KrisFlyer_CC',
      'Spending Categories': '',
      Description: ''
    },
    {
      'Valid Transaction Types': '',
      'Valid Account Names': 'Salary External',
      'Spending Categories': '',
      Description: ''
    }
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleData);
  const refWorksheet = XLSX.utils.json_to_sheet(referenceData);

  // Set column widths for clean presentation
  worksheet['!cols'] = [
    { wch: 12 }, // Date
    { wch: 22 }, // Type
    { wch: 22 }, // Source Account
    { wch: 26 }, // Destination Account
    { wch: 14 }, // Amount
    { wch: 16 }, // Is CC Spend?
    { wch: 40 }  // Notes
  ];

  refWorksheet['!cols'] = [
    { wch: 26 },
    { wch: 22 },
    { wch: 26 },
    { wch: 50 }
  ];

  // Add Excel Data Validation Rules (Dropdown list selectors in Excel)
  (worksheet as any)['!dataValidation'] = [
    {
      sqref: 'B2:B500',
      type: 'list',
      formula1: '"expense,transfer,cc_settlement,income,investment_rebalance"'
    },
    {
      sqref: 'C2:C500',
      type: 'list',
      formula1: '"myBCA,Superbank,Livin,Pluang,Bareksa,KrisFlyer_CC,Salary External"'
    },
    {
      sqref: 'D2:D500',
      type: 'list',
      formula1: '"myBCA,Superbank,Livin,Pluang,Bareksa,KrisFlyer_CC,Dining & Groceries,Shopping & Retail,Travel & Flights,Utilities & Bills,General Spending"'
    },
    {
      sqref: 'F2:F500',
      type: 'list',
      formula1: '"TRUE,FALSE"'
    }
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Weekly Transactions');
  XLSX.utils.book_append_sheet(workbook, refWorksheet, 'Selectable Values Reference');
  
  XLSX.writeFile(workbook, 'Weekly_Finance_Log_Template.xlsx');
}
