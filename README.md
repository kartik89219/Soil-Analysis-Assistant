# Soil Analysis Assistant

A comprehensive web application for analyzing soil testing reports using AI-powered ChatGPT API integration. Provides detailed soil health analysis, improvement recommendations, and crop-specific fertilizer plans in multiple languages (English, Marathi, and Hindi).

## Features

### Core Functionality

1. **Soil Report Analysis**
   - Upload soil testing reports (PDF, images, text, CSV)
   - AI-powered extraction of all soil parameters
   - Complete analysis of pH, NPK, micronutrients, organic matter, EC, and more
   - Status evaluation (LOW, OPTIMUM, HIGH) for each parameter

2. **Multi-Language Support**
   - Full interface and analysis in English, Marathi, and Hindi
   - Farmer-friendly explanations in the selected language
   - Language preference saved in user profile

3. **Soil Improvement Solutions**
   - Detailed recommendations for imbalanced parameters
   - Exact amendment quantities (kg/ha or t/ha)
   - Application methods and timing
   - Expected improvement timeline

4. **Crop-Based Fertilizer Recommendations**
   - Complete NPK requirements calculation
   - Real fertilizer product recommendations (Urea, DAP, MOP, etc.)
   - Application schedule (Basal dose, Top dressing, Foliar spray)
   - Profit-maximizing tips for yield and quality

5. **User Dashboard**
   - View all past soil analyses
   - Track fertilizer plans by crop
   - Manage farm details and preferences
   - Secure authentication and data storage

## Technology Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Database**: Supabase (PostgreSQL with Row Level Security)
- **Authentication**: Supabase Auth (email/password)
- **AI Integration**: OpenAI ChatGPT API (GPT-4)

## Setup Instructions

### 1. Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_OPENAI_API_KEY=your_openai_api_key
```

### 2. Supabase Setup

The database schema has already been created with the migration. It includes:

- `profiles` - User profiles with language preferences
- `soil_reports` - Uploaded soil testing reports
- `report_analyses` - AI-generated analysis results
- `fertilizer_plans` - Crop-specific fertilizer recommendations
- `crops` - Master list of supported crops

All tables have Row Level Security (RLS) enabled, ensuring users can only access their own data.

### 3. OpenAI API Setup

1. Sign up at [OpenAI](https://platform.openai.com/)
2. Create an API key
3. Add the key to your `.env` file

### 4. Install Dependencies

```bash
npm install
```

### 5. Run Development Server

The development server starts automatically. If you need to run it manually:

```bash
npm run dev
```

### 6. Build for Production

```bash
npm run build
```

## Usage Guide

### For Users

1. **Sign Up / Sign In**
   - Create an account with email and password
   - Choose your preferred language

2. **Upload Soil Report**
   - Click "New Report" on the dashboard
   - Upload your soil testing report file
   - Add optional farm details (name, location, area)

3. **View Analysis**
   - Review the AI-generated summary
   - Check soil parameters status table
   - Read improvement recommendations for low/high parameters

4. **Get Fertilizer Plan**
   - Enter your crop name (e.g., Rice, Wheat, Cotton)
   - Generate a complete fertilizer plan
   - View NPK requirements and product recommendations
   - Follow the application schedule for best results

5. **Access Past Reports**
   - View all your previous analyses from the dashboard
   - Track fertilizer plans for different crops
   - Compare reports over time

### For Farmers

The application provides:
- Simple, easy-to-understand explanations
- Practical recommendations with exact quantities
- Step-by-step application instructions
- Tips to increase yield and profit

## Supported Crops

The system includes 10 pre-configured crops:
- Rice / तांदूळ / चावल
- Wheat / गहू / गेहूं
- Cotton / कापूस / कपास
- Sugarcane / ऊस / गन्ना
- Soybean / सोयाबीन / सोयाबीन
- Groundnut / शेंगदाणा / मूंगफली
- Tomato / टोमॅटो / टमाटर
- Potato / बटाटा / आलू
- Onion / कांदा / प्याज
- Maize / मका / मक्का

Additional crops can be analyzed by entering the crop name directly.

## Soil Parameters Analyzed

- **pH Level** - Soil acidity/alkalinity
- **Organic Matter (%)** - Soil health indicator
- **Macronutrients**:
  - Nitrogen (N)
  - Phosphorus (P)
  - Potassium (K)
  - Calcium (Ca)
  - Magnesium (Mg)
  - Sulphur (S)
- **Micronutrients**:
  - Zinc (Zn)
  - Iron (Fe)
  - Manganese (Mn)
  - Copper (Cu)
  - Boron (B)
- **Electrical Conductivity (EC)** - Salinity indicator
- **Soil Texture** - Sand, Silt, Clay composition

## Security Features

- Email/password authentication
- Row Level Security (RLS) on all database tables
- Users can only access their own data
- Secure API key handling
- No data exposure between users

## Future Enhancements

Potential features for future versions:
- PDF text extraction (OCR)
- Image analysis for soil reports
- Historical trend analysis
- Weather-based recommendations
- Pest and disease alerts
- Market price integration
- Multi-farm management
- Export reports as PDF

## Support

For issues or questions, please check:
1. Environment variables are correctly set
2. Supabase project is active
3. OpenAI API key has sufficient credits
4. Database migrations have been applied

## License

This project is built for agricultural development and farmer support.
