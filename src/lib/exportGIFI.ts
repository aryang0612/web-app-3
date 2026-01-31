import { mapToGIFI, CategoryData } from './mapToGIFI';
import { saveAs } from 'file-saver';
import Papa from 'papaparse';

export function exportGIFI(categories: CategoryData[]): void {
  try {
    // Convert categories to GIFI format
    const gifiData = mapToGIFI(categories);
    
    // Sort by account code for better organization
    const sortedData = gifiData.sort((a, b) => a.accountCode - b.accountCode);
    
    // Format the data for CSV export
    const csvData = sortedData.map(item => ({
      'Account Code': item.accountCode,
      'Account Name': item.accountName,
      'Amount': item.amount.toFixed(2),
      'GIFI Code': item.gifiCode,
      'GIFI Description': item.gifiDescription,
    }));
    
    // Convert to CSV string
    const csv = Papa.unparse(csvData, {
      header: true,
      delimiter: ',',
      newline: '\n',
    });
    
    // Create filename with timestamp
    const timestamp = new Date().toISOString().slice(0, 10); // YYYY-MM-DD format
    const filename = `gifi-export-${timestamp}.csv`;
    
    // Create and download the file
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, filename);
    
    console.log(`✅ GIFI export completed: ${filename}`);
    console.log(`📊 Exported ${csvData.length} categories`);
    
  } catch (error) {
    console.error('❌ Error exporting GIFI data:', error);
    throw new Error('Failed to export GIFI data. Please try again.');
  }
} 