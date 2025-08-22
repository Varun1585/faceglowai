import { useLocation, useNavigate } from 'react-router';
import { AIAnalysis, Treatment } from '@/shared/types';
import TreatmentCard from '@/react-app/components/TreatmentCard';
import { ArrowLeft, Sparkles, DollarSign, Target } from 'lucide-react';

interface ResultsState {
  analysis: AIAnalysis;
  treatments: Treatment[];
  estimatedCost: number;
  sessionId: string;
}

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as ResultsState;

  if (!state) {
    navigate('/');
    return null;
  }

  const { analysis, treatments, estimatedCost } = state;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-center mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center text-gray-600 hover:text-gray-800 transition-colors mr-4"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            New Analysis
          </button>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
            Your FaceGlow Results
          </h1>
        </div>

        {/* AI Analysis */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex items-center mb-6">
            <Sparkles className="w-6 h-6 text-pink-500 mr-3" />
            <h2 className="text-2xl font-semibold text-gray-800">AI Assessment</h2>
            <span className="ml-auto bg-pink-100 text-pink-700 px-3 py-1 rounded-full text-sm font-medium">
              {Math.round(analysis.confidence * 100)}% confident
            </span>
          </div>

          <div className="bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl p-6 mb-6">
            <p className="text-gray-700 leading-relaxed text-lg">
              {analysis.assessment}
            </p>
          </div>

          {analysis.keyAreas && analysis.keyAreas.length > 0 && (
            <div>
              <div className="flex items-center mb-4">
                <Target className="w-5 h-5 text-rose-500 mr-2" />
                <h3 className="text-lg font-semibold text-gray-800">Key Areas Identified</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {analysis.keyAreas.map((area, index) => (
                  <span
                    key={index}
                    className="bg-rose-100 text-rose-700 px-3 py-1 rounded-full text-sm font-medium"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Cost Summary */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex items-center mb-4">
            <DollarSign className="w-6 h-6 text-green-500 mr-3" />
            <h2 className="text-2xl font-semibold text-gray-800">Estimated Investment</h2>
          </div>
          
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-green-600 mb-2">
                ${estimatedCost.toFixed(0)}
              </p>
              <p className="text-gray-600">
                Average cost for recommended treatments
              </p>
            </div>
          </div>
        </div>

        {/* Recommended Treatments */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Recommended Treatments
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {treatments.map((treatment) => (
              <TreatmentCard key={treatment.id} treatment={treatment} />
            ))}
          </div>

          <div className="mt-8 p-6 bg-gray-50 rounded-xl">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Next Steps</h3>
            <ul className="space-y-2 text-gray-600">
              <li className="flex items-start">
                <span className="w-2 h-2 bg-pink-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                Consult with a licensed aesthetic professional
              </li>
              <li className="flex items-start">
                <span className="w-2 h-2 bg-pink-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                Discuss your goals and expectations
              </li>
              <li className="flex items-start">
                <span className="w-2 h-2 bg-pink-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                Get a personalized treatment plan
              </li>
            </ul>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-8">
          <button
            onClick={() => navigate('/')}
            className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-8 py-3 rounded-xl font-semibold hover:from-pink-600 hover:to-rose-600 transition-all transform hover:scale-105"
          >
            Try Another Analysis
          </button>
        </div>
      </div>
    </div>
  );
}
