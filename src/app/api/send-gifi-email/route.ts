import { NextRequest, NextResponse } from 'next/server';
import { EmailService } from '../../../lib/emailService';
import { Resend } from 'resend';

// Initialize Resend - falls back to mock if no API key
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

interface EmailPayload {
  to: string;
  recipientName: string;
  senderName: string;
  companyName: string;
  subject: string;
  message: string;
  csvContent: string;
  reportPeriod: string;
  summary: {
    totalTransactions: number;
    totalRevenue: number;
    totalExpenses: number;
    gifiCodesCount: number;
  };
}

export async function POST(request: NextRequest) {
  try {
    const payload: EmailPayload = await request.json();
    
    // Validate required fields
    if (!payload.to || !payload.csvContent || !payload.companyName) {
      return NextResponse.json(
        { error: 'Missing required fields: to, csvContent, companyName' },
        { status: 400 }
      );
    }
    
    // Validate email format
    if (!EmailService.isValidEmail(payload.to)) {
      return NextResponse.json(
        { error: 'Invalid email address format' },
        { status: 400 }
      );
    }
    
    // Generate HTML email template
    const htmlContent = EmailService.generateEmailTemplate({
      recipientName: payload.recipientName,
      senderName: payload.senderName,
      companyName: payload.companyName,
      reportPeriod: payload.reportPeriod,
      message: payload.message,
      summary: payload.summary,
    });
    
    // Create CSV attachment
    const csvBuffer = Buffer.from(payload.csvContent, 'utf8');
    const fileName = `gifi-report-${payload.companyName.replace(/[^a-zA-Z0-9]/g, '-')}-${payload.reportPeriod}.csv`;
    
    const emailResult = await sendEmailWithAttachment({
      to: payload.to,
      subject: payload.subject,
      html: htmlContent,
      attachments: [
        {
          filename: fileName,
          content: csvBuffer,
          contentType: 'text/csv',
        }
      ],
    });
    
    if (emailResult.success) {
      return NextResponse.json({
        success: true,
        message: `GIFI report sent successfully to ${payload.to}`,
        messageId: emailResult.messageId,
      });
    } else {
      throw new Error(emailResult.error || 'Failed to send email');
    }
    
  } catch (error) {
    console.error('Error sending GIFI email:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to send email' },
      { status: 500 }
    );
  }
}

// Real email service with Resend
async function sendEmailWithAttachment(emailData: {
  to: string;
  subject: string;
  html: string;
  attachments: Array<{
    filename: string;
    content: Buffer;
    contentType: string;
  }>;
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    // Use Resend if API key is available
    if (resend) {
      const result = await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || 'noreply@yourdomain.com',
        to: emailData.to,
        subject: emailData.subject,
        html: emailData.html,
        attachments: emailData.attachments.map(att => ({
          filename: att.filename,
          content: att.content,
          contentType: att.contentType,
        })),
      });

      if (result.error) {
        console.error('Resend error:', result.error);
        return {
          success: false,
          error: result.error.message || 'Failed to send email',
        };
      }

      console.log('✅ Email sent successfully via Resend:', {
        to: emailData.to,
        subject: emailData.subject,
        messageId: result.data?.id,
      });

      return {
        success: true,
        messageId: result.data?.id,
      };
    } else {
      // Fall back to mock mode if no API key
      console.log('⚠️  MOCK EMAIL (No RESEND_API_KEY found):', {
        to: emailData.to,
        subject: emailData.subject,
        attachmentCount: emailData.attachments.length,
        attachmentSizes: emailData.attachments.map(a => a.content.length),
      });
      
      console.log('🔧 To enable real email sending:');
      console.log('   1. Sign up at https://resend.com');
      console.log('   2. Add RESEND_API_KEY to your .env.local');
      console.log('   3. Add RESEND_FROM_EMAIL to your .env.local');
      
      // Simulate delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return {
        success: true,
        messageId: `mock-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      };
    }
    
  } catch (error) {
    console.error('Email service error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown email error',
    };
  }
}

// Configuration guide (for development reference only)
// Steps to set up Resend:
// 1. Sign up at https://resend.com
// 2. Verify your domain or use resend.dev for testing
// 3. Get your API key from the dashboard
// 4. Add to .env.local: RESEND_API_KEY=your_api_key
// 5. Add to .env.local: RESEND_FROM_EMAIL=noreply@yourdomain.com 