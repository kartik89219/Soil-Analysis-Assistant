const OPENAI_API_KEY=import.meta.env.VITE_OPENAI_API_KEY;

export type AnalysisResult = {
  parsed_values: Record<string, any>;
  status_table: Array<{
    parameter: string;
    value: string;
    status: 'LOW' | 'OPTIMUM' | 'HIGH';
    unit: string;
  }>;
  issues_and_solutions: Array<{
    parameter: string;
    issue: string;
    solution: string;
    quantity: string;
    method: string;
    timing: string;
  }>;
  summary_text: string;
  language_used: 'English' | 'Marathi' | 'Hindi';
  assumptions: string[];
  confidence: 'high' | 'medium' | 'low';
};

export type FertilizerRecommendation = {
  crop_name: string;
  npk_requirements: {
    nitrogen: number;
    phosphorus: number;
    potassium: number;
  };
  fertilizer_products: Array<{
    name: string;
    quantity_per_hectare: number;
    unit: string;
  }>;
  application_schedule: Array<{
    stage: string;
    products: string[];
    quantity: string;
    timing: string;
    method: string;
  }>;
  expected_yield: string;
  profit_tips: string[];
  explanation: string;
};

export async function analyzeSoilReport(
  reportText: string,
  language: 'English' | 'Marathi' | 'Hindi'
): Promise<{ analysis: AnalysisResult; explanation: string }> {
  if (!OPENAI_API_KEY) {
    throw new Error('OpenAI API key is not configured');
  }

  const systemPrompt = `You are an expert Soil Analysis Assistant for farmers. Analyze soil testing reports and provide comprehensive insights.

Extract ALL soil parameters from the report including:
- pH level
- Organic Matter (%)
- Nitrogen (N)
- Phosphorus (P)
- Potassium (K)
- Calcium, Magnesium, Sulphur
- Electrical Conductivity (EC)
- Micronutrients (Zn, Fe, Mn, Cu, B)
- Soil Texture

For each parameter:
1. Determine if it's LOW, OPTIMUM, or HIGH
2. Provide detailed explanation and solutions if not optimum
3. Give exact amendment quantities (kg/ha or t/ha)
4. Specify application methods and timing

Provide output in ${language} language that is simple and farmer-friendly.`;

  const userPrompt = `Analyze this soil testing report and provide a complete analysis in ${language}:

${reportText}

Return your response in this EXACT JSON format:
{
  "parsed_values": { "pH": 6.5, "nitrogen": 120, ... },
  "status_table": [
    {
      "parameter": "pH",
      "value": "6.5",
      "status": "OPTIMUM",
      "unit": ""
    }
  ],
  "issues_and_solutions": [
    {
      "parameter": "Nitrogen",
      "issue": "Low nitrogen affects crop growth",
      "solution": "Apply urea fertilizer",
      "quantity": "50 kg/ha",
      "method": "Broadcast application",
      "timing": "Before sowing"
    }
  ],
  "summary_text": "Brief 2-4 sentence summary in ${language}",
  "language_used": "${language}",
  "assumptions": ["List any assumptions made"],
  "confidence": "high"
}

Also provide a detailed farmer-friendly explanation in ${language} as separate text.`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 3000,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse JSON from response');
    }

    const analysis = JSON.parse(jsonMatch[0]) as AnalysisResult;
    const explanation = content.replace(jsonMatch[0], '').trim();

    return { analysis, explanation };
  } catch (error) {
    console.error('Error analyzing soil report:', error);
    throw error;
  }
}

export async function generateFertilizerPlan(
  cropName: string,
  soilAnalysis: AnalysisResult,
  language: 'English' | 'Marathi' | 'Hindi'
): Promise<{ plan: FertilizerRecommendation; explanation: string }> {
  if (!OPENAI_API_KEY) {
    throw new Error('OpenAI API key is not configured');
  }

  const systemPrompt = `You are an expert Agronomist specializing in crop nutrition and fertilizer management. Generate comprehensive fertilizer recommendations for maximum yield and profit.

Consider:
1. Crop nutrient requirements
2. Current soil nutrient status
3. Nutrient availability and uptake patterns
4. Application timing for optimal results
5. Cost-effective fertilizer combinations

Provide practical, implementable recommendations in ${language}.`;

  const userPrompt = `Generate a complete fertilizer plan for ${cropName} based on this soil analysis:

${JSON.stringify(soilAnalysis.parsed_values)}

Current soil status:
${JSON.stringify(soilAnalysis.status_table)}

Return response in this EXACT JSON format:
{
  "crop_name": "${cropName}",
  "npk_requirements": {
    "nitrogen": 120,
    "phosphorus": 60,
    "potassium": 40
  },
  "fertilizer_products": [
    {
      "name": "Urea (46% N)",
      "quantity_per_hectare": 260,
      "unit": "kg/ha"
    }
  ],
  "application_schedule": [
    {
      "stage": "Basal Dose",
      "products": ["DAP", "MOP"],
      "quantity": "130 kg DAP + 65 kg MOP",
      "timing": "At sowing time",
      "method": "Broadcast and incorporate"
    }
  ],
  "expected_yield": "Expected yield range",
  "profit_tips": [
    "Tip 1 in ${language}",
    "Tip 2 in ${language}"
  ],
  "explanation": "Detailed explanation in ${language}"
}`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 2500,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse JSON from response');
    }

    const plan = JSON.parse(jsonMatch[0]) as FertilizerRecommendation;
    const explanation = content.replace(jsonMatch[0], '').trim() || plan.explanation;

    return { plan, explanation };
  } catch (error) {
    console.error('Error generating fertilizer plan:', error);
    throw error;
  }
}
