import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { text, voice_id } = await request.json();

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    // Hume API endpoint
    const url = 'https://api.hume.ai/v0/batch/jobs';
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'X-Hume-Api-Key': process.env.HUME_API_KEY || '',
      },
      body: JSON.stringify({
        model: {
          name: "llm-v2"
        },
        input: {
          type: "text",
          data: text
        },
        output: {
          type: "audio",
          model: "speech",
          voice: voice_id || "emma", // Emma is a cheerful female voice
          model_parameters: {
            voice_id: voice_id || "emma",
            stability: 0.5,
            similarity_boost: 0.5
          }
        }
      })
    });

    if (!response.ok) {
      console.error('Hume API error:', response.status, response.statusText);
      return NextResponse.json({ 
        error: 'Failed to generate speech',
        details: response.statusText 
      }, { status: response.status });
    }

    const jobData = await response.json();
    
    // Poll for job completion
    const jobId = jobData.id;
    let audioUrl = null;
    let attempts = 0;
    const maxAttempts = 30; // 30 seconds max wait

    while (attempts < maxAttempts) {
      const statusResponse = await fetch(`https://api.hume.ai/v0/batch/jobs/${jobId}`, {
        headers: {
          'X-Hume-Api-Key': process.env.HUME_API_KEY || '',
        }
      });

      if (statusResponse.ok) {
        const statusData = await statusResponse.json();
        
        if (statusData.status === 'completed') {
          audioUrl = statusData.outputs[0]?.data?.audio_url;
          break;
        } else if (statusData.status === 'failed') {
          throw new Error('Hume job failed');
        }
      }

      await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
      attempts++;
    }

    if (!audioUrl) {
      throw new Error('Audio generation timed out');
    }

    // Download the audio file
    const audioResponse = await fetch(audioUrl);
    if (!audioResponse.ok) {
      throw new Error('Failed to download audio');
    }

    const audioBuffer = await audioResponse.arrayBuffer();
    
    // Return the audio as a blob
    return new NextResponse(audioBuffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'no-cache',
      },
    });

  } catch (error) {
    console.error('Hume speak error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 