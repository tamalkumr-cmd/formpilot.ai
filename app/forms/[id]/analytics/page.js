'use client';

import { useState, useEffect, use } from 'react';
import { supabase } from '@/app/supabaseClient';
import * as XLSX from 'xlsx';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts';

export default function MachineryAnalytics(props) {
  const params = use(props.params);
  const formId = params.id;

  const [formConfig, setFormConfig] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [aiSummary, setAiSummary] = useState('');
  const [generatingSummary, setGeneratingSummary] = useState(false);

  useEffect(() => {
    async function fetchAnalyticsData() {
      if (!formId) return;
      try {
        const { data: formData, error: formError } = await supabase
          .from('forms')
          .select('*')
          .eq('id', formId)
          .single();

        if (formError || !formData) throw new Error('Could not parse form analytics configurations.');
        setFormConfig(formData);

        const { data: subData, error: subError } = await supabase
          .from('submissions')
          .select('*')
          .eq('form_id', formId)
          .order('submitted_at', { ascending: false });

        if (subError) throw subError;
        setSubmissions(subData || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchAnalyticsData();
  }, [formId]);

  const generateAiInsights = async () => {
    if (submissions.length === 0) return;
    setGeneratingSummary(true);
    try {
      const res = await fetch('/api/forms/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
        },
        body: JSON.stringify({ 
          prompt: `Analyze the submission dataset for form "${formConfig.title}". Context: ${JSON.stringify(submissions.map(s => s.answers_json))}. Provide a clean, modern executive analytical breakdown summarized in a short paragraph followed by 3 neat key bullet points. Do not include markdown code blocks.`
        }),
      });
      const data = await res.json();
      setAiSummary(data.error ? "Unable to compile summary insights at this time." : data.summary || "All data pipelines analyzed successfully.");
    } catch (err) {
      setAiSummary("Analytics engine connection timeout.");
    } finally {
      setGeneratingSummary(false);
    }
  };

  const exportToExcel = () => {
    if (submissions.length === 0) return;
    const flattenedData = submissions.map((sub) => {
      const row = { 'Submission Date': new Date(sub.submitted_at).toLocaleString() };
      formConfig.schema_json.forEach((field) => {
        const val = sub.answers_json?.[field.name];
        row[field.label] = typeof val === 'boolean' ? (val ? 'True' : 'False') : val ?? '';
      });
      return row;
    });
    const worksheet = XLSX.utils.json_to_sheet(flattenedData);
    const workbook = XLSX.utils.book_new();
    XXLSX.utils.book_append_sheet(workbook, worksheet, 'Submissions');
    XXLSX.writeFile(workbook, `Analytics_Report_${formId.slice(0, 8)}.xlsx`);
  };

  const iosFontStack = {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
  };

  if (loading) {
    return (
      <main style={iosFontStack} className="min-h-screen bg-[#F2F2F7] text-[#8E8E93] flex items-center justify-center text-[14px]">
        <div className="px-5 py-3 border border-[#E5E5EA] bg-[#FFFFFF] rounded-2xl shadow-[0_4px_16px_rgba(0,0,0,0.02)] animate-pulse font-medium">
          Loading analytics dashboard...
        </div>
      </main>
    );
  }

  const fields = formConfig?.schema_json || [];
  const firstField = fields[0];
  const chartDataMap = {};
  submissions.forEach(sub => {
    if (!firstField) return;
    const rawVal = sub.answers_json?.[firstField.name];
    if (rawVal !== undefined && rawVal !== null && rawVal !== '') {
      const displayVal = typeof rawVal === 'boolean' ? (rawVal ? 'True' : 'False') : String(rawVal);
      chartDataMap[displayVal] = (chartDataMap[displayVal] || 0) + 1;
    }
  });

  const aggregateChartData = Object.keys(chartDataMap).map(key => ({
    name: key,
    value: chartDataMap[key]
  }));

  // Clean, high-end iOS system tint accent variations
  const IOS_PALETTE = ['#007AFF', '#34C759', '#5856D6', '#AF52DE', '#FF9500', '#5AC8FA'];

  return (
    <main style={iosFontStack} className="min-h-screen bg-[#F2F2F7] text-[#000000] p-4 md:p-8 antialiased">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* DASHBOARD HEADER */}
        <div className="bg-[#FFFFFF] rounded-2xl p-5 border border-[#E5E5EA] flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <div className="space-y-0.5">
            <div className="text-[12px] font-semibold text-[#8E8E93] tracking-wide">
              <a href="/" className="hover:text-[#007AFF] transition-colors">Workspace</a> / Analytics
            </div>
            <h1 className="text-[20px] font-bold text-[#000000] tracking-tight">{formConfig.title}</h1>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <button 
              onClick={exportToExcel} 
              disabled={submissions.length === 0}
              className="text-[13px] bg-[#007AFF] text-[#FFFFFF] px-4 h-9 flex items-center rounded-xl font-semibold hover:bg-[#0066CC] disabled:bg-[#E5E5EA] disabled:text-[#AEAEB2] disabled:cursor-not-allowed transition-all active:scale-[0.97] shadow-sm"
            >
              Export Spreadsheet
            </button>
            <div className="bg-[#F2F2F7] px-3.5 h-9 flex items-center rounded-xl text-[13px] font-semibold text-[#3A3A3C]">
              {submissions.length} {submissions.length === 1 ? 'Response' : 'Responses'}
            </div>
          </div>
        </div>

        {submissions.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* AI DIAGNOSTICS BRIEF CARD */}
            <div className="lg:col-span-1 bg-[#FFFFFF] rounded-2xl p-6 border border-[#E5E5EA] flex flex-col justify-between shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              <div className="space-y-3">
                <div className="text-[12px] font-bold text-[#8E8E93] uppercase tracking-wider ml-0.5">AI Insights Brief</div>
                {aiSummary ? (
                  <div className="text-[14px] bg-[#F2F2F7]/60 p-4 rounded-xl border border-[#E5E5EA] text-[#3A3A3C] leading-relaxed max-h-64 overflow-y-auto whitespace-pre-wrap">
                    {aiSummary}
                  </div>
                ) : (
                  <div className="text-[13px] text-[#8E8E93] border border-dashed border-[#C7C7CC] rounded-xl p-8 text-center bg-[#F2F2F7]/30">
                    AI synthesis metrics breakdown engine is ready.
                  </div>
                )}
              </div>
              <button
                onClick={generateAiInsights}
                disabled={generatingSummary}
                className="w-full h-10 bg-[#F2F2F7] hover:bg-[#E5E5EA] text-[#007AFF] text-[13px] font-semibold rounded-xl transition-all active:scale-98 mt-5 flex items-center justify-center"
              >
                {generatingSummary ? 'Analyzing records...' : 'Generate Summary'}
              </button>
            </div>

            {/* CHART DISTRIBUTION PANELS */}
            <div className="lg:col-span-2 bg-[#FFFFFF] rounded-2xl p-6 border border-[#E5E5EA] space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              <div className="text-[12px] font-bold text-[#8E8E93] uppercase tracking-wider ml-0.5">
                Primary Metric Distribution: {firstField?.label || 'Data Fields'}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="h-60 bg-[#F2F2F7]/40 rounded-xl p-2 border border-[#E5E5EA]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={aggregateChartData}>
                      <XAxis dataKey="name" stroke="#8E8E93" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#8E8E93" fontSize={11} allowDecimals={false} tickLine={false} axisLine={false} />
                      <Tooltip cursor={{ fill: '#E5E5EA', opacity: 0.4 }} contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E5EA', borderRadius: '12px', fontSize: '13px', color: '#000000', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }} />
                      <Bar dataKey="value" radius={[5, 5, 0, 0]}>
                        {aggregateChartData.map((entry, i) => (
                          <Cell key={`cell-${i}`} fill={IOS_PALETTE[i % IOS_PALETTE.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="h-60 bg-[#F2F2F7]/40 rounded-xl p-2 border border-[#E5E5EA] flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={aggregateChartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={70}
                        innerRadius={48}
                        stroke="#FFFFFF"
                        strokeWidth={2}
                      >
                        {aggregateChartData.map((entry, i) => (
                          <Cell key={`cell-${i}`} fill={IOS_PALETTE[i % IOS_PALETTE.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E5EA', borderRadius: '12px', fontSize: '13px', color: '#000000', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* DATA SHEET TABLE VIEW */}
        <div className="bg-[#FFFFFF] border border-[#E5E5EA] rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden">
          <div className="p-4 bg-[#F2F2F7]/60 border-b border-[#E5E5EA] text-[12px] font-bold text-[#8E8E93] uppercase tracking-wider">
            Responses Log Index
          </div>
          {submissions.length === 0 ? (
            <div className="py-16 text-center text-[14px] text-[#8E8E93] italic">
              No response data recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[14px]">
                <thead>
                  <tr className="border-b border-[#E5E5EA] bg-[#F2F2F7]/30 text-[#8E8E93] font-semibold">
                    <th className="p-4 w-48">Date Submitted</th>
                    {fields.map(f => (
                      <th key={f.name} className="p-4">{f.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2F2F7] text-[#3A3A3C]">
                  {submissions.map((sub) => (
                    <tr key={sub.id} className="hover:bg-[#F2F2F7]/30 transition-colors">
                      <td className="p-4 text-[#8E8E93] whitespace-nowrap font-medium">
                        {new Date(sub.submitted_at).toLocaleDateString()} {new Date(sub.submitted_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      {fields.map((field) => {
                        const cellValue = sub.answers_json?.[field.name];
                        return (
                          <td key={field.name} className="p-4 max-w-sm truncate text-[#000000]">
                            {typeof cellValue === 'boolean' 
                              ? (cellValue ? <span className="text-[#34C759] bg-[#34C759]/10 px-2.5 py-0.5 rounded-full text-[12px] font-semibold">True</span> : <span className="text-[#8E8E93] bg-[#F2F2F7] px-2.5 py-0.5 rounded-full text-[12px] font-semibold">False</span>)
                              : cellValue !== undefined && cellValue !== null && cellValue !== '' ? String(cellValue) : <span className="text-[#C7C7CC]">—</span>
                            }
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </main>
  );
}