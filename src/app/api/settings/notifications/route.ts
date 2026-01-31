import { NextRequest, NextResponse } from 'next/server';

export interface NotificationSettings {
  emailTransactionSync: boolean;
  monthlyReports: boolean;
  aiUpdates: boolean;
  securityAlerts: boolean;
}

const DEFAULT_SETTINGS: NotificationSettings = {
  emailTransactionSync: true,
  monthlyReports: true,
  aiUpdates: false,
  securityAlerts: true,
};

export async function GET(request: NextRequest) {
  try {
    // In a real app, this would fetch from database based on user ID
    // For now, return mock data
    return NextResponse.json(DEFAULT_SETTINGS);
  } catch (error) {
    console.error('Error fetching notification settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notification settings' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const settings: NotificationSettings = await request.json();
    
    // Validate the settings
    if (typeof settings.emailTransactionSync !== 'boolean' ||
        typeof settings.monthlyReports !== 'boolean' ||
        typeof settings.aiUpdates !== 'boolean' ||
        typeof settings.securityAlerts !== 'boolean') {
      return NextResponse.json(
        { error: 'Invalid notification settings' },
        { status: 400 }
      );
    }

    // In a real app, this would update the database
    console.log('Updating notification settings:', settings);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating notification settings:', error);
    return NextResponse.json(
      { error: 'Failed to update notification settings' },
      { status: 500 }
    );
  }
} 