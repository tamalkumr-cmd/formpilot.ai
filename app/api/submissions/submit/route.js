import { NextResponse } from 'next/server';
import { supabase } from '@/app/supabaseClient';

export async function POST(request) {
  try {
    const { formId, answers } = await request.json();

    if (!formId) {
      return NextResponse.json({ error: 'Form ID identifier is required.' }, { status: 400 });
    }

    // 1. Retrieve the schema blueprint rules from the forms definition table
    const { data: form, error: formError } = await supabase
      .from('forms')
      .select('schema_json')
      .eq('id', formId)
      .single();

    if (formError || !form) {
      return NextResponse.json({ error: 'Target form context not found.' }, { status: 404 });
    }

    // 2. Run schema requirement validations
    const validationErrors = {};
    const schemaFields = form.schema_json || [];

    schemaFields.forEach((field) => {
      const value = answers[field.name];
      
      if (field.required) {
        if (field.type === 'checkbox' && value !== true) {
          validationErrors[field.name] = `${field.label} must be checked.`;
        } else if (field.type !== 'checkbox' && (value === undefined || value === null || String(value).trim() === '')) {
          validationErrors[field.name] = `${field.label} is a required field.`;
        }
      }
    });

    // If validations fail, reject early with explicit pointers
    if (Object.keys(validationErrors).length > 0) {
      return NextResponse.json({ 
        error: 'Validation constraints breached.', 
        details: validationErrors 
      }, { status: 400 });
    }

    // 3. Commit the raw key-value submission dataset payload into PostgreSQL
    const { data, error: insertError } = await supabase
      .from('submissions')
      .insert([
        {
          form_id: formId,
          answers_json: answers,
        }
      ])
      .select()
      .single();

    if (insertError) throw insertError;

    return NextResponse.json({ success: true, submissionId: data.id }, { status: 201 });

  } catch (error) {
    console.error('Submission processing failure:', error);
    return NextResponse.json({ error: error.message || 'Failed to process dataset record.' }, { status: 500 });
  }
}