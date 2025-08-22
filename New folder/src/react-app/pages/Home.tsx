import { useState } from 'react';
import { useNavigate } from 'react-router';
import PhotoUpload from '@/react-app/components/PhotoUpload';
import LoadingSpinner from '@/react-app/components/LoadingSpinner';
import { AssessmentRequest, AssessmentResponse } from '@/shared/types';
import { Sparkles, Shield, Camera } from 'lucide-react';

export default function Home() {
  const [frontImage, setFrontImage] = useState('');
  const [profileLeftImage, setProfileLeftImage] = useState('');
  const [profileRightImage, setProfileRightImage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  const canAnalyze = frontImage && profileLeftImage && profileRightImage;

  const handleAnalyze = async () => {
    if (!canAnalyze) return;

    setIsLoading(true);
    setError('');

    try {
      const requestData: AssessmentRequest = {
        frontImage,
        profileLeftImage,
        profileRightImage,
        userSession: localStorage.getItem('faceglowSession') || undefined,
      };

      const response = await fetch('/api/assess', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze photos');
      }

      const data: AssessmentResponse = await response.json();
      
      // Store session ID for future reference
      localStorage.setItem('faceglowSession', data.sessionId);
      
      // Navigate to results page with data
      navigate('/results', { 
        state: { 
          analysis: data.analysis,
          treatments: data.treatments,
          estimatedCost: data.estimatedCost,
          sessionId: data.sessionId
        } 
      });

    } catch (err) {
      setError('Failed to analyze your photos. Please try again.');
      console.error('Analysis error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50">
        <div className="container mx-auto px-4 py-8">
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Sparkles className="w-8 h-8 text-pink-500 mr-2" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
              FaceGlow AI
            </h1>
          </div>
          <p className="text-lg text-gray-600 mb-6">
            Get personalized aesthetic treatment recommendations with AI-powered facial analysis
          </p>
          
          <div className="flex items-center justify-center bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
            <Shield className="w-5 h-5 text-yellow-600 mr-2" />
            <p className="text-sm text-yellow-700 font-medium">
              Disclaimer: This is not medical advice. For medical concerns, consult a healthcare professional.
            </p>
          </div>
        </div>

        {/* Photo Upload Section */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex items-center mb-6">
            <Camera className="w-6 h-6 text-pink-500 mr-3" />
            <h2 className="text-2xl font-semibold text-gray-800">Upload Your Photos</h2>
          </div>
          
          <p className="text-gray-600 mb-8">
            Upload 3 clear photos: one front-facing and two profile shots (left and right). 
            Make sure your face is well-lit and clearly visible.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <PhotoUpload
              label="Front View"
              onImageSelect={setFrontImage}
              selectedImage={frontImage}
            />
            <PhotoUpload
              label="Left Profile"
              onImageSelect={setProfileLeftImage}
              selectedImage={profileLeftImage}
            />
            <PhotoUpload
              label="Right Profile"
              onImageSelect={setProfileRightImage}
              selectedImage={profileRightImage}
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <button
            onClick={handleAnalyze}
            disabled={!canAnalyze || isLoading}
            className={`
              w-full py-4 px-6 rounded-xl font-semibold text-lg transition-all transform
              ${canAnalyze && !isLoading
                ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white hover:from-pink-600 hover:to-rose-600 hover:scale-105 shadow-lg'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }
            `}
          >
            {isLoading ? 'Analyzing...' : 'Analyze My Face ✨'}
          </button>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-pink-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">AI-Powered Analysis</h3>
            <p className="text-gray-600 text-sm">Advanced computer vision analyzes your facial features</p>
          </div>
          
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-rose-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Safe & Private</h3>
            <p className="text-gray-600 text-sm">Your photos are processed securely and not stored permanently</p>
          </div>
          
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Camera className="w-8 h-8 text-purple-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Personalized Results</h3>
            <p className="text-gray-600 text-sm">Get tailored treatment recommendations just for you</p>
          </div>
        </div>
      </div>
    </div>
  );
}
