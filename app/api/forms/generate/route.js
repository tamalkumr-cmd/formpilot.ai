import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(request) {
  try {
    // Read the authorization header passed from the client front-end
    const authHeader = request.headers.get('Authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Authentication token missing.' }, { status: 401 });
    }

    // Initialize Supabase with the user's specific token context
   // 🛠️ FIX: Clean up hardcoded secret strings to bypass GitHub's push block
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  { global: { headers: { Authorization: authHeader } } }
);

    // Get user details to confirm validity
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Invalid security authorization credentials.' }, { status: 401 });
    }

    const { prompt } = await request.json();
    if (!prompt) return NextResponse.json({ error: 'Prompt required.' }, { status: 400 });

    const formGenerationSchema = {
      type: 'object',
      properties: {
        title: { type: 'string' },
        description: { type: 'string' },
        fields: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              label: { type: 'string' },
              type: { type: 'string', enum: ['text', 'number', 'textarea', 'checkbox'] },
              required: { type: 'boolean' }
            },
            required: ['name', 'label', 'type', 'required']
          }
        }
      },
      required: ['title', 'description', 'fields']
    };

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: `Create a form template based on: "${prompt}"`,
      config: { responseMimeType: 'application/json', responseSchema: formGenerationSchema }
    });

    const generatedForm = JSON.parse(response.text);

    // The database automatically binds user_id via RLS using the authentication token context
    const { data, error } = await supabase
      .from('forms')
      .insert([
        { 
          title: generatedForm.title, 
          description: generatedForm.description, 
          schema_json: generatedForm.fields 
        }
      ])
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, formId: data.id }, { status: 201 });

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}