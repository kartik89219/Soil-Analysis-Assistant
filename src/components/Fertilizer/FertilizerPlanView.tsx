import { FertilizerPlan } from '../../lib/supabase';
import { Sprout, Calendar, Package, TrendingUp, Lightbulb } from 'lucide-react';

type FertilizerPlanViewProps = {
  plan: FertilizerPlan;
  language: 'English' | 'Marathi' | 'Hindi';
};

export function FertilizerPlanView({ plan, language }: FertilizerPlanViewProps) {
  const labels = {
    English: {
      title: 'Fertilizer Plan',
      crop: 'Crop',
      npkRequirements: 'NPK Requirements',
      nitrogen: 'Nitrogen (N)',
      phosphorus: 'Phosphorus (P₂O₅)',
      potassium: 'Potassium (K₂O)',
      products: 'Fertilizer Products',
      product: 'Product',
      quantity: 'Quantity per Hectare',
      schedule: 'Application Schedule',
      stage: 'Stage',
      productsToApply: 'Products to Apply',
      applicationMethod: 'Application Method',
      timing: 'Timing',
      expectedYield: 'Expected Yield',
      profitTips: 'Tips to Increase Profit & Quality',
    },
    Marathi: {
      title: 'खत योजना',
      crop: 'पीक',
      npkRequirements: 'NPK गरजा',
      nitrogen: 'नायट्रोजन (N)',
      phosphorus: 'फॉस्फरस (P₂O₅)',
      potassium: 'पोटॅशियम (K₂O)',
      products: 'खत उत्पादने',
      product: 'उत्पादन',
      quantity: 'प्रति हेक्टर प्रमाण',
      schedule: 'वापर वेळापत्रक',
      stage: 'टप्पा',
      productsToApply: 'वापरण्यासाठी उत्पादने',
      applicationMethod: 'वापरण्याची पद्धत',
      timing: 'वेळ',
      expectedYield: 'अपेक्षित उत्पादन',
      profitTips: 'नफा आणि गुणवत्ता वाढवण्याच्या टिपा',
    },
    Hindi: {
      title: 'उर्वरक योजना',
      crop: 'फसल',
      npkRequirements: 'NPK आवश्यकताएं',
      nitrogen: 'नाइट्रोजन (N)',
      phosphorus: 'फास्फोरस (P₂O₅)',
      potassium: 'पोटाशियम (K₂O)',
      products: 'उर्वरक उत्पाद',
      product: 'उत्पाद',
      quantity: 'प्रति हेक्टेयर मात्रा',
      schedule: 'उपयोग समय सारणी',
      stage: 'चरण',
      productsToApply: 'उपयोग के लिए उत्पाद',
      applicationMethod: 'उपयोग की विधि',
      timing: 'समय',
      expectedYield: 'अपेक्षित उपज',
      profitTips: 'लाभ और गुणवत्ता बढ़ाने के टिप्स',
    },
  };

  const text = labels[language];

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-3 mb-2">
          <Sprout className="w-8 h-8" />
          <h2 className="text-2xl font-bold">{text.title}</h2>
        </div>
        <p className="text-green-50 text-lg">
          {text.crop}: <span className="font-semibold">{plan.crop_name}</span>
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Package className="w-6 h-6 text-green-600" />
          {text.npkRequirements}
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm font-medium text-blue-600 mb-1">{text.nitrogen}</p>
            <p className="text-2xl font-bold text-blue-900">
              {plan.npk_requirements.nitrogen} kg/ha
            </p>
          </div>
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <p className="text-sm font-medium text-orange-600 mb-1">{text.phosphorus}</p>
            <p className="text-2xl font-bold text-orange-900">
              {plan.npk_requirements.phosphorus} kg/ha
            </p>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <p className="text-sm font-medium text-purple-600 mb-1">{text.potassium}</p>
            <p className="text-2xl font-bold text-purple-900">
              {plan.npk_requirements.potassium} kg/ha
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">{text.products}</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">
                  {text.product}
                </th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">
                  {text.quantity}
                </th>
              </tr>
            </thead>
            <tbody>
              {plan.fertilizer_products.map((product, index) => (
                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-gray-900">{product.name}</td>
                  <td className="py-3 px-4 text-gray-700">
                    {product.quantity_per_hectare} {product.unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-green-600" />
          {text.schedule}
        </h3>
        <div className="space-y-4">
          {plan.application_schedule.map((schedule, index) => (
            <div
              key={index}
              className="border-l-4 border-green-500 bg-gray-50 rounded-r-lg p-4"
            >
              <h4 className="font-bold text-lg text-gray-900 mb-3">{schedule.stage}</h4>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-1">
                    {text.productsToApply}:
                  </p>
                  <p className="text-gray-800">{schedule.products.join(', ')}</p>
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-1">{text.quantity}:</p>
                  <p className="text-gray-800">{schedule.quantity}</p>
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-1">{text.timing}:</p>
                  <p className="text-gray-800">{schedule.timing}</p>
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-1">
                    {text.applicationMethod}:
                  </p>
                  <p className="text-gray-800">{schedule.method}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {plan.expected_yield && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h3 className="font-bold text-lg text-green-900 mb-2 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            {text.expectedYield}
          </h3>
          <p className="text-green-800">{plan.expected_yield}</p>
        </div>
      )}

      {plan.profit_tips && plan.profit_tips.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h3 className="font-bold text-lg text-yellow-900 mb-3 flex items-center gap-2">
            <Lightbulb className="w-5 h-5" />
            {text.profitTips}
          </h3>
          <ul className="space-y-2">
            {plan.profit_tips.map((tip, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-yellow-600 font-bold mt-1">•</span>
                <span className="text-yellow-900">{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
