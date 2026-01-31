import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  // Simple health check endpoint that returns status OK
  // Used for network connectivity checks
  return NextResponse.json({ status: 'ok', timestamp: new Date().toISOString() });
}

export async function HEAD(request: NextRequest) {
  // Even more minimal for HEAD requests (used for lightweight connectivity checks)
  return new NextResponse(null, { status: 200 });
} 