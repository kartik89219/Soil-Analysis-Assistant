import { useState } from 'react';
import { Upload, FileText, Image, File } from 'lucide-react';

type FileUploadProps = {
  onFileSelect: (file: File, text: string) => void;
  language: 'English' | 'Marathi' | 'Hindi';
};

export function FileUpload({ onFileSelect, language }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [processing, setProcessing] = useState(false);

  const labels = {
    English: {
      title: 'Upload Soil Report',
      subtitle: 'Upload your soil testing report (PDF, Image, or Text)',
      dragText: 'Drag and drop your file here, or click to browse',
      formats: 'Supported formats: PDF, JPG, PNG, TXT, CSV',
      processing: 'Processing file...',
    },
    Marathi: {
      title: 'माती अहवाल अपलोड करा',
      subtitle: 'तुमचा माती चाचणी अहवाल अपलोड करा (PDF, प्रतिमा किंवा मजकूर)',
      dragText: 'तुमची फाइल येथे ड्रॅग आणि ड्रॉप करा, किंवा ब्राउझ करण्यासाठी क्लिक करा',
      formats: 'समर्थित स्वरूप: PDF, JPG, PNG, TXT, CSV',
      processing: 'फाइल प्रक्रिया करत आहे...',
    },
    Hindi: {
      title: 'मिट्टी रिपोर्ट अपलोड करें',
      subtitle: 'अपनी मिट्टी परीक्षण रिपोर्ट अपलोड करें (PDF, छवि या टेक्स्ट)',
      dragText: 'अपनी फाइल यहां खींचें और छोड़ें, या ब्राउज़ करने के लिए क्लिक करें',
      formats: 'समर्थित प्रारूप: PDF, JPG, PNG, TXT, CSV',
      processing: 'फाइल प्रोसेस हो रही है...',
    },
  };

  const text = labels[language];

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file: File) => {
    setProcessing(true);

    try {
      let extractedText = '';

      if (file.type === 'text/plain' || file.type === 'text/csv') {
        extractedText = await file.text();
      } else if (file.type.startsWith('image/')) {
        extractedText = `Image file: ${file.name}. Please use OCR or manual entry for image analysis.`;
      } else if (file.type === 'application/pdf') {
        extractedText = `PDF file: ${file.name}. Please use PDF extraction or manual entry.`;
      } else {
        extractedText = `File: ${file.name}. Type: ${file.type}`;
      }

      onFileSelect(file, extractedText);
    } catch (error) {
      console.error('Error processing file:', error);
      alert('Error processing file. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <Image className="w-8 h-8" />;
    if (type === 'application/pdf') return <FileText className="w-8 h-8" />;
    return <File className="w-8 h-8" />;
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">{text.title}</h2>
        <p className="text-gray-600 mb-6 text-center">{text.subtitle}</p>

        <form
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className="relative"
        >
          <input
            type="file"
            id="file-upload"
            className="hidden"
            onChange={handleChange}
            accept=".pdf,.jpg,.jpeg,.png,.txt,.csv"
            disabled={processing}
          />

          <label
            htmlFor="file-upload"
            className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
              dragActive
                ? 'border-green-500 bg-green-50'
                : 'border-gray-300 bg-gray-50 hover:bg-gray-100'
            } ${processing ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              {processing ? (
                <>
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
                  <p className="text-sm text-gray-600">{text.processing}</p>
                </>
              ) : (
                <>
                  <Upload className="w-12 h-12 text-gray-400 mb-4" />
                  <p className="mb-2 text-sm text-gray-700 text-center px-4">
                    {text.dragText}
                  </p>
                  <p className="text-xs text-gray-500">{text.formats}</p>
                </>
              )}
            </div>
          </label>
        </form>
      </div>
    </div>
  );
}
