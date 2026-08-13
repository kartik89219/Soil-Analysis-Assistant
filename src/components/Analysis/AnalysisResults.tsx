import { ReportAnalysis } from '../../lib/supabase';
import { CheckCircle, AlertCircle, XCircle } from 'lucide-react';

type AnalysisResultsProps = {
  analysis: ReportAnalysis;
  language: 'English' | 'Marathi' | 'Hindi';
};

export function AnalysisResults({ analysis, language }: AnalysisResultsProps) {
  const labels = {
    English: {
      summary: 'Summary',
      soilParameters: 'Soil Parameters',
      parameter: 'Parameter',
      value: 'Value',
      status: 'Status',
      recommendations: 'Improvement Recommendations',
      issue: 'Issue',
      solution: 'Solution',
      quantity: 'Quantity',
      method: 'Application Method',
      timing: 'Timing',
      confidence: 'Analysis Confidence',
      assumptions: 'Assumptions Made',
    },
    Marathi: {
      summary: 'सारांश',
      soilParameters: 'माती मापदंड',
      parameter: 'मापदंड',
      value: 'मूल्य',
      status: 'स्थिती',
      recommendations: 'सुधारणा शिफारसी',
      issue: 'समस्या',
      solution: 'उपाय',
      quantity: 'प्रमाण',
      method: 'वापरण्याची पद्धत',
      timing: 'वेळ',
      confidence: 'विश्लेषण विश्वास',
      assumptions: 'गृहितके',
    },
    Hindi: {
      summary: 'सारांश',
      soilParameters: 'मिट्टी के मापदंड',
      parameter: 'मापदंड',
      value: 'मूल्य',
      status: 'स्थिति',
      recommendations: 'सुधार की सिफारिशें',
      issue: 'समस्या',
      solution: 'समाधान',
      quantity: 'मात्रा',
      method: 'उपयोग की विधि',
      timing: 'समय',
      confidence: 'विश्लेषण विश्वास',
      assumptions: 'मान्यताएं',
    },
  };

  const text = labels[language];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'OPTIMUM':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'LOW':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      case 'HIGH':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPTIMUM':
        return 'bg-green-100 text-green-800';
      case 'LOW':
        return 'bg-yellow-100 text-yellow-800';
      case 'HIGH':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {analysis.summary_text && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-3">{text.summary}</h2>
          <p className="text-gray-700 leading-relaxed">{analysis.summary_text}</p>

          {analysis.confidence && (
            <div className="mt-4 flex items-center gap-2">
              <span className="text-sm font-medium text-gray-600">{text.confidence}:</span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                analysis.confidence === 'high' ? 'bg-green-100 text-green-800' :
                analysis.confidence === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {analysis.confidence.toUpperCase()}
              </span>
            </div>
          )}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">{text.soilParameters}</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">
                  {text.parameter}
                </th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">
                  {text.value}
                </th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">
                  {text.status}
                </th>
              </tr>
            </thead>
            <tbody>
              {analysis.status_table.map((item, index) => (
                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-gray-900">{item.parameter}</td>
                  <td className="py-3 px-4 text-gray-700">
                    {item.value} {item.unit}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(item.status)}
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(item.status)}`}>
                        {item.status}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {analysis.issues_and_solutions && analysis.issues_and_solutions.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">{text.recommendations}</h2>
          <div className="space-y-4">
            {analysis.issues_and_solutions.map((item, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <h3 className="font-bold text-lg text-gray-900 mb-2">{item.parameter}</h3>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">{text.issue}:</p>
                    <p className="text-gray-800">{item.issue}</p>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">{text.solution}:</p>
                    <p className="text-gray-800">{item.solution}</p>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">{text.quantity}:</p>
                    <p className="text-gray-800">{item.quantity}</p>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">{text.method}:</p>
                    <p className="text-gray-800">{item.method}</p>
                  </div>

                  <div className="md:col-span-2">
                    <p className="text-sm font-semibold text-gray-600 mb-1">{text.timing}:</p>
                    <p className="text-gray-800">{item.timing}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {analysis.assumptions && analysis.assumptions.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">{text.assumptions}:</h3>
          <ul className="list-disc list-inside space-y-1">
            {analysis.assumptions.map((assumption, index) => (
              <li key={index} className="text-blue-800">{assumption}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
