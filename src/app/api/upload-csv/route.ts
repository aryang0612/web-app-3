import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  // This endpoint exists to handle any stray POST requests to /api/upload-csv
  // CSV upload is handled entirely on the frontend via the FileUpload component
  return NextResponse.json({ 
    error: 'CSV upload should be handled client-side. Use the file upload component instead.',
    redirect: '/',
    message: 'CSV files are processed directly in the browser using the FileUpload component. No server-side upload needed.'
  }, { status: 400 });
}

export async function GET() {
  return NextResponse.json({ 
    message: 'CSV upload is handled client-side. Visit the main page to upload files.',
    redirect: '/'
  });
} 