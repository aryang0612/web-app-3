import { mapToGIFI, CategoryData } from './mapToGIFI';
import Papa from 'papaparse';

export interface EmailGIFIRequest {
  recipientEmail: string;
  recipientName?: string;
  senderName: string;
  companyName: string;
  message?: string;
  categories: CategoryData[];
  reportPeriod: string;
}

export interface EmailResponse {
  success: boolean;
  message: string;
  messageId?: string;
}

export class EmailService {
  /**
   * Sends GIFI report via email
   */
  static async sendGIFIReport(request: EmailGIFIRequest): Promise<EmailResponse> {
    try {
      // Generate GIFI data
      const gifiData = mapToGIFI(request.categories);
      
      // Sort by account code for better organization
      const sortedData = gifiData.sort((a, b) => a.accountCode - b.accountCode);
      
      // Format the data for CSV
      const csvData = sortedData.map(item => ({
        'Account Code': item.accountCode,
        'Account Name': item.accountName,
        'Amount': item.amount.toFixed(2),
        'GIFI Code': item.gifiCode,
        'GIFI Description': item.gifiDescription,
      }));
      
      // Generate CSV content
      const csvContent = Papa.unparse(csvData, {
        header: true,
        delimiter: ',',
      });
      
      // Create email payload
      const emailPayload = {
        to: request.recipientEmail,
        recipientName: request.recipientName || 'Valued Client',
        senderName: request.senderName,
        companyName: request.companyName,
        subject: `GIFI Tax Report - ${request.companyName} (${request.reportPeriod})`,
        message: request.message || `Please find attached the GIFI tax report for ${request.companyName} for the period ${request.reportPeriod}.`,
        csvContent,
        reportPeriod: request.reportPeriod,
        summary: {
          totalTransactions: request.categories.length,
          totalRevenue: gifiData.filter(item => item.amount > 0).reduce((sum, item) => sum + item.amount, 0),
          totalExpenses: Math.abs(gifiData.filter(item => item.amount < 0).reduce((sum, item) => sum + item.amount, 0)),
          gifiCodesCount: new Set(gifiData.map(item => item.gifiCode).filter(code => code !== 'N/A')).size,
        }
      };
      
      // Send email via API route
      const response = await fetch('/api/send-gifi-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emailPayload),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to send email');
      }
      
      const result = await response.json();
      
      return {
        success: true,
        message: `GIFI report successfully sent to ${request.recipientEmail}`,
        messageId: result.messageId,
      };
      
    } catch (error) {
      console.error('Error sending GIFI report:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to send GIFI report',
      };
    }
  }
  
  /**
   * Validates email address
   */
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
  
  /**
   * Generates email template for GIFI report
   */
  static generateEmailTemplate(data: {
    recipientName: string;
    senderName: string;
    companyName: string;
    reportPeriod: string;
    message: string;
    summary: {
      totalTransactions: number;
      totalRevenue: number;
      totalExpenses: number;
      gifiCodesCount: number;
    };
  }): string {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>GIFI Tax Report - ${data.companyName}</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center; }
        .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
        .summary { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }
        .summary-item { display: flex; justify-content: space-between; margin: 10px 0; }
        .button { display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 15px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📊 GIFI Tax Report</h1>
            <p>${data.companyName}</p>
            <p>Report Period: ${data.reportPeriod}</p>
        </div>
        
        <div class="content">
            <p>Dear ${data.recipientName},</p>
            
            <p>${data.message}</p>
            
            <div class="summary">
                <h3>📈 Report Summary</h3>
                <div class="summary-item">
                    <span>Total Transactions:</span>
                    <strong>${data.summary.totalTransactions}</strong>
                </div>
                <div class="summary-item">
                    <span>Total Revenue:</span>
                    <strong>$${data.summary.totalRevenue.toLocaleString('en-CA', { minimumFractionDigits: 2 })}</strong>
                </div>
                <div class="summary-item">
                    <span>Total Expenses:</span>
                    <strong>$${data.summary.totalExpenses.toLocaleString('en-CA', { minimumFractionDigits: 2 })}</strong>
                </div>
                <div class="summary-item">
                    <span>GIFI Codes Mapped:</span>
                    <strong>${data.summary.gifiCodesCount}</strong>
                </div>
                <div class="summary-item">
                    <span>Net Income:</span>
                    <strong style="color: ${data.summary.totalRevenue - data.summary.totalExpenses >= 0 ? '#28a745' : '#dc3545'}">
                        $${(data.summary.totalRevenue - data.summary.totalExpenses).toLocaleString('en-CA', { minimumFractionDigits: 2 })}
                    </strong>
                </div>
            </div>
            
            <p><strong>📎 Attachment:</strong> gifi-report-${data.companyName.replace(/[^a-zA-Z0-9]/g, '-')}-${data.reportPeriod}.csv</p>
            
            <p>This CSV file contains all transactions mapped to appropriate GIFI codes for Canadian tax filing purposes. You can import this directly into your tax preparation software.</p>
            
            <p>If you have any questions about this report, please don't hesitate to contact me.</p>
            
            <p>Best regards,<br>
            <strong>${data.senderName}</strong><br>
            <em>Generated by Accrued</em></p>
        </div>
        
        <div class="footer">
            <p>This report was automatically generated by Accrued bookkeeping system.</p>
            <p>For support, visit our help center or contact your bookkeeper.</p>
        </div>
    </div>
</body>
</html>
    `.trim();
  }
} 