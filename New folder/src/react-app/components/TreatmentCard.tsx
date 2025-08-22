import { Treatment } from '@/shared/types';

interface TreatmentCardProps {
  treatment: Treatment;
}

export default function TreatmentCard({ treatment }: TreatmentCardProps) {
  const formatPrice = (min: number | null, max: number | null) => {
    if (!min || !max) return 'Price varies';
    return `$${min} - $${max}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">{treatment.name}</h3>
        <span className="text-sm bg-pink-100 text-pink-700 px-3 py-1 rounded-full">
          {treatment.category || 'Treatment'}
        </span>
      </div>
      
      <p className="text-gray-600 text-sm mb-4 leading-relaxed">
        {treatment.description || 'Professional aesthetic treatment tailored to your needs.'}
      </p>
      
      <div className="flex items-center justify-between">
        <span className="text-lg font-bold text-pink-600">
          {formatPrice(treatment.price_range_min, treatment.price_range_max)}
        </span>
        <button className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:from-pink-600 hover:to-rose-600 transition-all transform hover:scale-105">
          Learn More
        </button>
      </div>
    </div>
  );
}
