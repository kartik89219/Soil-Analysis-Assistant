import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { analyzeSoilReport, generateFertilizerPlan, AnalysisResult } from '../services/openai';
import { FileUpload } from '../components/Upload/FileUpload';
import { AnalysisResults } from '../components/Analysis/AnalysisResults';
import { FertilizerPlanView } from '../components/Fertilizer/FertilizerPlanView';
import { ArrowLeft, Loader, Sprout } from 'lucide-react';

type AnalyzePageProps = {
  onBack: () => void;
  language: 'English' | 'Marathi' | 'Hindi';
};

export function AnalyzePage({ onBack, language }: AnalyzePageProps) {
  const { user } = useAuth();
  const [step, setStep] = useState<'upload' | 'analyze' | 'results' | 'fertilizer'>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [reportText, setReportText] = useState('');
  const [farmDetails, setFarmDetails] = useState({ farmName: '', location: '', area: '' });
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const [reportId, setReportId] = useState<string>('');
  const [analysisId, setAnalysisId] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [explanation, setExplanation] = useState('');

  const [cropName, setCropName] = useState('');
  const [loadingFertilizer, setLoadingFertilizer] = useState(false);
  const [fertilizerPlan, setFertilizerPlan] = useState<any>(null);
  const [fertilizerExplanation, setFertilizerExplanation] = useState('');

  const labels = {
    English: {
      back: 'Back',
      analyzeReport: 'Analyze Soil Report',
      farmDetails: 'Farm Details (Optional)',
      farmName: 'Farm Name',
      location: 'Location',
      areaHectares: 'Area (Hectares)',
      analyzing: 'Analyzing your soil report...',
      pleaseWait: 'This may take a minute. Please wait...',
      analyze: 'Analyze Report',
      cropRecommendation: 'Get Crop-Specific Fertilizer Plan',
      enterCrop: 'Enter Crop Name',
      cropPlaceholder: 'e.g., Rice, Wheat, Cotton',
      generatePlan: 'Generate Fertilizer Plan',
      generating: 'Generating fertilizer plan...',
      explanation: 'Detailed Explanation',
    },
    Marathi: {
      back: 'मागे',
      analyzeReport: 'माती अहवाल विश्लेषण',
      farmDetails: 'शेत तपशील (पर्यायी)',
      farmName: 'शेताचे नाव',
      location: 'स्थान',
      areaHectares: 'क्षेत्रफळ (हेक्टर)',
      analyzing: 'तुमच्या माती अहवालाचे विश्लेषण करत आहे...',
      pleaseWait: 'यास एक मिनिट लागू शकते. कृपया प्रतीक्षा करा...',
      analyze: 'अहवाल विश्लेषण करा',
      cropRecommendation: 'पीक-विशिष्ट खत योजना मिळवा',
      enterCrop: 'पीकाचे नाव प्रविष्ट करा',
      cropPlaceholder: 'उदा., तांदूळ, गहू, कापूस',
      generatePlan: 'खत योजना तयार करा',
      generating: 'खत योजना तयार करत आहे...',
      explanation: 'तपशीलवार स्पष्टीकरण',
    },
    Hindi: {
      back: 'वापस',
      analyzeReport: 'मिट्टी रिपोर्ट विश्लेषण',
      farmDetails: 'खेत विवरण (वैकल्पिक)',
      farmName: 'खेत का नाम',
      location: 'स्थान',
      areaHectares: 'क्षेत्रफल (हेक्टेयर)',
      analyzing: 'आपकी मिट्टी रिपोर्ट का विश्लेषण हो रहा है...',
      pleaseWait: 'इसमें एक मिनट लग सकता है। कृपया प्रतीक्षा करें...',
      analyze: 'रिपोर्ट विश्लेषण करें',
      cropRecommendation: 'फसल-विशिष्ट उर्वरक योजना प्राप्त करें',
      enterCrop: 'फसल का नाम दर्ज करें',
      cropPlaceholder: 'उदा., चावल, गेहूं, कपास',
      generatePlan: 'उर्वरक योजना बनाएं',
      generating: 'उर्वरक योजना बन रही है...',
      explanation: 'विस्तृत स्पष्टीकरण',
    },
  };

  const text = labels[language];

  const handleFileSelect = (file: File, extractedText: string) => {
    setSelectedFile(file);
    setReportText(extractedText);
    setStep('analyze');
  };

  const handleAnalyze = async () => {
    if (!user || !reportText) return;

    setAnalyzing(true);
    setError('');

    try {
      const { data: reportData, error: reportError } = await supabase
        .from('soil_reports')
        .insert({
          user_id: user.id,
          file_name: selectedFile?.name || 'Manual Entry',
          file_type: selectedFile?.type || 'text/plain',
          farm_name: farmDetails.farmName || null,
          location: farmDetails.location || null,
          area_hectares: farmDetails.area ? parseFloat(farmDetails.area) : null,
          status: 'analyzing',
        })
        .select()
        .single();

      if (reportError) throw reportError;

      setReportId(reportData.id);

      const { analysis, explanation: exp } = await analyzeSoilReport(reportText, language);

      const { data: analysisData, error: analysisError } = await supabase
        .from('report_analyses')
        .insert({
          report_id: reportData.id,
          user_id: user.id,
          language,
          parsed_values: analysis.parsed_values,
          status_table: analysis.status_table,
          issues_and_solutions: analysis.issues_and_solutions,
          summary_text: analysis.summary_text,
          assumptions: analysis.assumptions,
          confidence: analysis.confidence,
        })
        .select()
        .single();

      if (analysisError) throw analysisError;

      await supabase
        .from('soil_reports')
        .update({ status: 'completed' })
        .eq('id', reportData.id);

      setAnalysisId(analysisData.id);
      setAnalysisResult(analysis);
      setExplanation(exp);
      setStep('results');
    } catch (err) {
      console.error('Analysis error:', err);
      setError(err instanceof Error ? err.message : 'Failed to analyze report');

      if (reportId) {
        await supabase
          .from('soil_reports')
          .update({ status: 'failed' })
          .eq('id', reportId);
      }
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGenerateFertilizerPlan = async () => {
    if (!user || !analysisResult || !cropName.trim()) return;

    setLoadingFertilizer(true);
    setError('');

    try {
      const { plan, explanation: exp } = await generateFertilizerPlan(
        cropName,
        analysisResult,
        language
      );

      const { data: planData, error: planError } = await supabase
        .from('fertilizer_plans')
        .insert({
          analysis_id: analysisId,
          user_id: user.id,
          crop_name: cropName,
          language,
          npk_requirements: plan.npk_requirements,
          fertilizer_products: plan.fertilizer_products,
          application_schedule: plan.application_schedule,
          expected_yield: plan.expected_yield,
          profit_tips: plan.profit_tips,
        })
        .select()
        .single();

      if (planError) throw planError;

      setFertilizerPlan(planData);
      setFertilizerExplanation(exp);
      setStep('fertilizer');
    } catch (err) {
      console.error('Fertilizer plan error:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate fertilizer plan');
    } finally {
      setLoadingFertilizer(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5" />
            {text.back}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {step === 'upload' && <FileUpload onFileSelect={handleFileSelect} language={language} />}

        {step === 'analyze' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">{text.analyzeReport}</h2>

              <div className="space-y-4 mb-6">
                <h3 className="text-lg font-semibold text-gray-900">{text.farmDetails}</h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {text.farmName}
                  </label>
                  <input
                    type="text"
                    value={farmDetails.farmName}
                    onChange={(e) => setFarmDetails({ ...farmDetails, farmName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {text.location}
                  </label>
                  <input
                    type="text"
                    value={farmDetails.location}
                    onChange={(e) => setFarmDetails({ ...farmDetails, location: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {text.areaHectares}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={farmDetails.area}
                    onChange={(e) => setFarmDetails({ ...farmDetails, area: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              <button
                onClick={handleAnalyze}
                disabled={analyzing}
                className="w-full bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {analyzing ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader className="w-5 h-5 animate-spin" />
                    {text.analyzing}
                  </span>
                ) : (
                  text.analyze
                )}
              </button>

              {analyzing && (
                <p className="mt-4 text-center text-sm text-gray-600">{text.pleaseWait}</p>
              )}
            </div>
          </div>
        )}

        {step === 'results' && analysisResult && (
          <div className="space-y-6">
            {explanation && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-3">{text.explanation}</h3>
                <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">
                  {explanation}
                </div>
              </div>
            )}

            <AnalysisResults
              analysis={{
                id: analysisId,
                report_id: reportId,
                user_id: user?.id || '',
                language,
                parsed_values: analysisResult.parsed_values,
                status_table: analysisResult.status_table,
                issues_and_solutions: analysisResult.issues_and_solutions,
                summary_text: analysisResult.summary_text,
                assumptions: analysisResult.assumptions,
                confidence: analysisResult.confidence,
                analysis_date: new Date().toISOString(),
                created_at: new Date().toISOString(),
              }}
              language={language}
            />

            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Sprout className="w-6 h-6 text-green-600" />
                {text.cropRecommendation}
              </h3>

              <div className="flex gap-4">
                <input
                  type="text"
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                  placeholder={text.cropPlaceholder}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                />

                <button
                  onClick={handleGenerateFertilizerPlan}
                  disabled={!cropName.trim() || loadingFertilizer}
                  className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loadingFertilizer ? (
                    <span className="flex items-center gap-2">
                      <Loader className="w-5 h-5 animate-spin" />
                      {text.generating}
                    </span>
                  ) : (
                    text.generatePlan
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 'fertilizer' && fertilizerPlan && (
          <div className="space-y-6">
            {fertilizerExplanation && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-3">{text.explanation}</h3>
                <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">
                  {fertilizerExplanation}
                </div>
              </div>
            )}

            <FertilizerPlanView plan={fertilizerPlan} language={language} />

            <div className="flex justify-center">
              <button
                onClick={onBack}
                className="bg-green-600 text-white px-8 py-3 rounded-md hover:bg-green-700 transition-colors"
              >
                {text.back}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
