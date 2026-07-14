'use client';

import { useState, useEffect, use } from 'react';
import { supabase } from '@/app/supabaseClient';

export default function PublicForm(props) {
  // Safe resolution tracking for serverless compilation routines
  const params = use(props.params);
  const formId = params.id;

  const [formConfig, setFormConfig] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  // Fetch the form schema definition from the database on mount
  useEffect(() => {
    async function fetchFormSchema() {
      if (!formId) return;
      try {
        const { data, error: fetchError } = await supabase
          .from('forms')
          .select('*')
          .eq('id', formId)
          .single();

        if (fetchError || !data) throw new Error('Form not found.');
        
        setFormConfig(data);
        
        // Initialize state object with empty keys based on configuration field names
        const initialAnswers = {};
        data.schema_json.forEach(field => {
          initialAnswers[field.name] = field.type === 'checkbox' ? false : '';
        });
        setAnswers(initialAnswers);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchFormSchema();
  }, [formId]);

  const handleInputChange = (fieldName, value) => {
    setAnswers(prev => ({ ...prev, [fieldName]: value }));
    // Clear field-specific validation errors dynamically as the user types
    if (fieldErrors[fieldName]) {
      setFieldErrors(prev => ({ ...prev, [fieldName]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setFieldErrors({});

    try {
      const response = await fetch('/api/submissions/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formId, answers }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 400 && data.details) {
          setFieldErrors(data.details);
          throw new Error('Please review the incomplete fields below.');
        }
        throw new Error(data.error || 'Unable to submit information.');
      }

      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const iosFontStack = {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
  };

  if (loading) {
    return (
      <main style={iosFontStack} className="min-h-screen bg-[#F2F2F7] text-[#8E8E93] flex items-center justify-center text-[14px]">
        <div className="flex items-center gap-2 animate-pulse font-medium">
          <span>Loading form setup...</span>
        </div>
      </main>
    );
  }

  if (error && !formConfig) {
    return (
      <main style={iosFontStack} className="min-h-screen bg-[#F2F2F7] text-[#000000] flex items-center justify-center p-6">
        <div className="w-full max-w-[440px] border border-[#E5E5EA] bg-[#FFFFFF] rounded-2xl p-6 text-center shadow-[0_8px_32px_rgba(0,0,0,0.04)]">
          <p className="text-[#FF3B30] text-[15px] font-semibold">Something went wrong</p>
          <p className="text-[#8E8E93] text-[14px] mt-1">{error}</p>
        </div>
      </main>
    );
  }

  return (
    <main style={iosFontStack} className="min-h-screen bg-[#F2F2F7] text-[#000000] flex items-center justify-center p-4 md:p-6 antialiased">
      <div className="w-full max-w-[540px] bg-[#FFFFFF] border border-[#E5E5EA] rounded-2xl p-6 md:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.05)] transition-all duration-300">
        
        {success ? (
          <div className="text-center py-8 space-y-3.5">
            <div className="h-12 w-12 rounded-full bg-[#34C759]/10 border border-[#34C759]/20 flex items-center justify-center mx-auto text-[#34C759] text-[20px] font-bold">
              ✓
            </div>
            <div className="space-y-1">
              <h2 className="text-[20px] font-bold tracking-tight text-[#000000]">Thank You</h2>
              <p className="text-[14px] text-[#8E8E93] max-w-xs mx-auto leading-normal">
                Your response has been securely recorded and sent successfully.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Header Content Section */}
            <div className="space-y-1.5 mb-6 border-b border-[#F2F2F7] pb-5">
              <h1 className="text-[22px] font-bold tracking-tight text-[#000000]">
                {formConfig.title}
              </h1>
              {formConfig.description && (
                <p className="text-[14px] text-[#8E8E93] leading-relaxed font-normal">
                  {formConfig.description}
                </p>
              )}
            </div>

            {/* Dynamic Rendering Form Loop */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {formConfig.schema_json.map((field) => (
                <div key={field.name} className="space-y-1.5">
                  <label className="text-[12px] uppercase tracking-wider font-semibold text-[#8E8E93] ml-0.5 flex items-center gap-0.5">
                    {field.label}
                    {field.required && <span className="text-[#FF3B30] font-normal">*</span>}
                  </label>

                  {field.type === 'textarea' ? (
                    <textarea
                      className={`w-full h-24 bg-[#F2F2F7] border ${fieldErrors[field.name] ? 'border-[#FF3B30] focus:ring-[#FF3B30]/10 focus:border-[#FF3B30]' : 'border-transparent focus:border-[#007AFF] focus:ring-[#007AFF]/20'} rounded-xl p-3.5 text-[15px] text-[#000000] focus:outline-none focus:ring-2 focus:bg-[#FFFFFF] transition-all duration-200 resize-none placeholder:text-[#C7C7CC]`}
                      placeholder="Type your response here..."
                      value={answers[field.name] || ''}
                      onChange={(e) => handleInputChange(field.name, e.target.value)}
                      disabled={submitting}
                    />
                  ) : field.type === 'checkbox' ? (
                    <div className="flex items-center h-10 px-0.5">
                      <input
                        type="checkbox"
                        id={field.name}
                        className="h-5 w-5 rounded-md border-[#C7C7CC] bg-[#F2F2F7] text-[#007AFF] accent-[#007AFF] focus:ring-0 cursor-pointer transition-all"
                        checked={!!answers[field.name]}
                        onChange={(e) => handleInputChange(field.name, e.target.checked)}
                        disabled={submitting}
                      />
                      <label htmlFor={field.name} className="ml-2.5 text-[14px] text-[#3A3A3C] font-medium select-none cursor-pointer">
                        I acknowledge and accept these terms
                      </label>
                    </div>
                  ) : (
                    <input
                      type={field.type === 'number' ? 'number' : 'text'}
                      className={`w-full h-11 bg-[#F2F2F7] border ${fieldErrors[field.name] ? 'border-[#FF3B30] focus:ring-[#FF3B30]/10 focus:border-[#FF3B30]' : 'border-transparent focus:border-[#007AFF] focus:ring-[#007AFF]/20'} rounded-xl px-3.5 text-[15px] text-[#000000] focus:outline-none focus:ring-2 focus:bg-[#FFFFFF] transition-all duration-200 placeholder:text-[#C7C7CC]`}
                      placeholder={field.type === 'number' ? '0' : 'Enter details...'}
                      value={answers[field.name] || ''}
                      onChange={(e) => handleInputChange(field.name, e.target.value)}
                      disabled={submitting}
                    />
                  )}

                  {/* Inline Error Readout */}
                  {fieldErrors[field.name] && (
                    <p className="text-[12px] text-[#FF3B30] font-medium tracking-wide pl-0.5">
                      {fieldErrors[field.name]}
                    </p>
                  )}
                </div>
              ))}

              {error && !Object.keys(fieldErrors).length && (
                <div className="border border-transparent bg-[#FF3B30]/10 rounded-xl p-4 text-[13px] text-[#FF3B30] font-medium leading-normal">
                  System alert: {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 bg-[#007AFF] text-[#FFFFFF] text-[15px] font-semibold rounded-xl transition-all duration-200 hover:bg-[#0066CC] active:scale-[0.99] disabled:bg-[#E5E5EA] disabled:text-[#AEAEB2] disabled:cursor-not-allowed shadow-[0_4px_12px_rgba(0,122,255,0.15)] flex items-center justify-center cursor-pointer tracking-tight"
              >
                {submitting ? 'Submitting...' : 'Submit Response'}
              </button>
            </form>
          </>
        )}
      </div>
    </main>
  );
}