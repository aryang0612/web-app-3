import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient, getAuthenticatedSupabaseClient } from '../../../../../lib/supabase';

// ============================================================================
// KEYWORD EXPORT FUNCTIONALITY
// ============================================================================

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Keyword Export API: Starting export request');
    
    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format') || 'json';
    const includeInactive = searchParams.get('includeInactive') === 'true';
    const includeUsageStats = searchParams.get('includeUsageStats') === 'true';
    
    if (!['json', 'csv'].includes(format)) {
      return NextResponse.json({ 
        error: 'Invalid format', 
        details: ['Format must be either "json" or "csv"'] 
      }, { status: 400 });
    }
    
    const supabase = getSupabaseClient();
    if (!supabase) {
      console.error('❌ Supabase client not available');
      return NextResponse.json({ error: 'Database not available' }, { status: 503 });
    }

    // Authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.error('❌ No authorization header');
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      console.error('❌ Authentication failed:', authError);
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }

    console.log(`✅ User authenticated: ${user.email}`);

    // Create authenticated client
    const authenticatedSupabase = await getAuthenticatedSupabaseClient();
    if (!authenticatedSupabase) {
      console.error('❌ Failed to create authenticated client');
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }

    // Build query for keywords
    let query = authenticatedSupabase
      .from('user_categorization_rules')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    // Include inactive keywords if requested
    if (!includeInactive) {
      query = query.eq('is_active', true);
    }

    console.log(`🔍 Fetching keywords for export (includeInactive: ${includeInactive})`);
    
    const { data: keywords, error: keywordsError } = await query;

    if (keywordsError) {
      console.error('❌ Failed to fetch keywords:', keywordsError);
      return NextResponse.json({ error: 'Failed to fetch keywords' }, { status: 500 });
    }

    console.log(`✅ Fetched ${keywords?.length || 0} keywords for export`);

    // Transform data for export
    const exportData = (keywords || []).map(k => {
      const baseData = {
        keyword: k.keyword,
        category: k.category_code,
        matchType: k.match_type,
        isActive: k.is_active,
        createdAt: k.created_at,
        updatedAt: k.updated_at
      };

      if (includeUsageStats) {
        return {
          ...baseData,
          usageCount: k.usage_count,
          id: k.id
        };
      }

      return baseData;
    });

    // Generate export based on format
    if (format === 'json') {
      return exportAsJson(exportData, user.email || 'unknown');
    } else if (format === 'csv') {
      return exportAsCsv(exportData, user.email || 'unknown');
    }

    return NextResponse.json({ error: 'Invalid format' }, { status: 400 });

  } catch (error) {
    console.error('❌ Keyword Export API error:', error);
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: [error instanceof Error ? error.message : 'Unknown error'] 
    }, { status: 500 });
  }
}

// ============================================================================
// EXPORT FORMAT HANDLERS
// ============================================================================

function exportAsJson(data: any[], userEmail: string): NextResponse {
  const exportPackage = {
    metadata: {
      exportedAt: new Date().toISOString(),
      userEmail,
      totalKeywords: data.length,
      version: '1.0'
    },
    keywords: data
  };

  const jsonString = JSON.stringify(exportPackage, null, 2);
  const timestamp = new Date().toISOString().split('T')[0];
          const filename = `accrued_keywords_${timestamp}.json`;

  return new NextResponse(jsonString, {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': jsonString.length.toString()
    }
  });
}

function exportAsCsv(data: any[], userEmail: string): NextResponse {
  // CSV headers
  const headers = ['keyword', 'category', 'matchType', 'isActive', 'createdAt', 'updatedAt'];
  
  // Check if usage stats are included
  if (data.length > 0 && 'usageCount' in data[0]) {
    headers.push('usageCount', 'id');
  }

  // Generate CSV content
  const csvRows = [headers.join(',')];
  
  for (const item of data) {
    const row = headers.map(header => {
      const value = item[header];
      // Escape CSV values that contain commas or quotes
      if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value || '';
    });
    csvRows.push(row.join(','));
  }

  const csvContent = csvRows.join('\n');
  const timestamp = new Date().toISOString().split('T')[0];
          const filename = `accrued_keywords_${timestamp}.csv`;

  return new NextResponse(csvContent, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': csvContent.length.toString()
    }
  });
} 