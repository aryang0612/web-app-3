import { gifiMap } from './gifiMap';

export interface CategoryData {
  accountCode: number;
  name: string;
  amount: number;
}

export interface GIFIData {
  accountCode: number;
  accountName: string;
  amount: number;
  gifiCode: string;
  gifiDescription: string;
}

export function mapToGIFI(categories: CategoryData[]): GIFIData[] {
  return categories.map(category => {
    const gifi = gifiMap[category.accountCode];
    
    return {
      accountCode: category.accountCode,
      accountName: category.name,
      amount: category.amount,
      gifiCode: gifi?.gifiCode || 'N/A',
      gifiDescription: gifi?.description || 'Unknown',
    };
  });
} 