import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, SoilReport, ReportAnalysis, FertilizerPlan } from '../../lib/supabase';
import { FileText, Calendar, Sprout, LogOut, Plus, Globe } from 'lucide-react';

type DashboardProps = {
  onNewReport: () => void;
  onViewReport: (reportId: string) => void;
  language: 'English' | 'Marathi' | 'Hindi';
  onLanguageChange: (lang: 'English' | 'Marathi' | 'Hindi') => void;
};

type ReportWithData = SoilReport & {
  analysis?: ReportAnalysis;
  fertilizer_plans?: FertilizerPlan[];
};

export function Dashboard({ onNewReport, onViewReport, language, onLanguageChange }: DashboardProps) {
  const { user, profile, signOut, updateProfile } = useAuth();
  const [reports, setReports] = useState<ReportWithData[]>([]);
  const [loading, setLoading] = useState(true);

  const labels = {
    English: {
      welcome: 'Welcome',
      dashboard: 'Dashboard',
      myReports: 'My Soil Reports',
      newReport: 'New Report',
      noReports: 'No reports yet. Upload your first soil report to get started!',
      uploaded: 'Uploaded',
      status: 'Status',
      farmName: 'Farm',
      location: 'Location',
      viewReport: 'View Report',
      language: 'Language',
      signOut: 'Sign Out',
      pending: 'Pending',
      analyzing: 'Analyzing',
      completed: 'Completed',
      failed: 'Failed',
    },
    Marathi: {
      welcome: 'स्वागत',
      dashboard: 'डॅशबोर्ड',
      myReports: 'माझे माती अहवाल',
      newReport: 'नवीन अहवाल',
      noReports: 'अद्याप कोणतेही अहवाल नाहीत. सुरुवात करण्यासाठी तुमचा पहिला माती अहवाल अपलोड करा!',
      uploaded: 'अपलोड केले',
      status: 'स्थिती',
      farmName: 'शेत',
      location: 'स्थान',
      viewReport: 'अहवाल पहा',
      language: 'भाषा',
      signOut: 'साइन आउट',
      pending: 'प्रलंबित',
      analyzing: 'विश्लेषण',
      completed: 'पूर्ण',
      failed: 'अयशस्वी',
    },
    Hindi: {
      welcome: 'स्वागत',
      dashboard: 'डैशबोर्ड',
      myReports: 'मेरी मिट्टी रिपोर्ट',
      newReport: 'नई रिपोर्ट',
      noReports: 'अभी तक कोई रिपोर्ट नहीं है। शुरू करने के लिए अपनी पहली मिट्टी रिपोर्ट अपलोड करें!',
      uploaded: 'अपलोड किया गया',
      status: 'स्थिति',
      farmName: 'खेत',
      location: 'स्थान',
      viewReport: 'रिपोर्ट देखें',
      language: 'भाषा',
      signOut: 'साइन आउट',
      pending: 'लंबित',
      analyzing: 'विश्लेषण',
      completed: 'पूर्ण',
      failed: 'असफल',
    },
  };

  const text = labels[language];

  useEffect(() => {
    loadReports();
  }, [user]);

  const loadReports = async () => {
    if (!user) return;

    try {
      setLoading(true);

      const { data: reportsData, error: reportsError } = await supabase
        .from('soil_reports')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (reportsError) throw reportsError;

      const reportsWithData: ReportWithData[] = [];

      for (const report of reportsData || []) {
        const { data: analysis } = await supabase
          .from('report_analyses')
          .select('*')
          .eq('report_id', report.id)
          .maybeSingle();

        const { data: plans } = await supabase
          .from('fertilizer_plans')
          .select('*')
          .eq('analysis_id', analysis?.id || '')
          .order('created_at', { ascending: false });

        reportsWithData.push({
          ...report,
          analysis: analysis || undefined,
          fertilizer_plans: plans || [],
        });
      }

      setReports(reportsWithData);
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLanguageChange = async (newLang: 'English' | 'Marathi' | 'Hindi') => {
    try {
      await updateProfile({ preferred_language: newLang });
      onLanguageChange(newLang);
    } catch (error) {
      console.error('Error updating language:', error);
    }
  };

  const getStatusText = (status: string) => {
    const statusMap: Record<string, Record<string, string>> = {
      pending: text.pending,
      analyzing: text.analyzing,
      completed: text.completed,
      failed: text.failed,
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'analyzing':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{text.dashboard}</h1>
              <p className="text-gray-600">
                {text.welcome}, {profile?.full_name || user?.email}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-gray-600" />
                <select
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value as 'English' | 'Marathi' | 'Hindi')}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="English">English</option>
                  <option value="Marathi">मराठी</option>
                  <option value="Hindi">हिंदी</option>
                </select>
              </div>

              <button
                onClick={() => signOut()}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
              >
                <LogOut className="w-5 h-5" />
                {text.signOut}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-900">{text.myReports}</h2>
          <button
            onClick={onNewReport}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            {text.newReport}
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : reports.length === 0 ? (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-6">{text.noReports}</p>
            <button
              onClick={onNewReport}
              className="inline-flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              {text.newReport}
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reports.map((report) => (
              <div
                key={report.id}
                className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer"
                onClick={() => onViewReport(report.id)}
              >
                <div className="flex items-start justify-between mb-4">
                  <FileText className="w-8 h-8 text-green-600" />
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                    {getStatusText(report.status)}
                  </span>
                </div>

                <h3 className="font-bold text-lg text-gray-900 mb-2 truncate">
                  {report.file_name}
                </h3>

                {report.farm_name && (
                  <p className="text-sm text-gray-600 mb-1">
                    <span className="font-medium">{text.farmName}:</span> {report.farm_name}
                  </p>
                )}

                {report.location && (
                  <p className="text-sm text-gray-600 mb-1">
                    <span className="font-medium">{text.location}:</span> {report.location}
                  </p>
                )}

                <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
                  <Calendar className="w-4 h-4" />
                  {text.uploaded}: {new Date(report.upload_date).toLocaleDateString()}
                </div>

                {report.fertilizer_plans && report.fertilizer_plans.length > 0 && (
                  <div className="mt-3 flex items-center gap-2 text-sm text-green-600">
                    <Sprout className="w-4 h-4" />
                    {report.fertilizer_plans.length} {text.newReport}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
