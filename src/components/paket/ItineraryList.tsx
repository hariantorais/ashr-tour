import { Calendar } from 'lucide-react';

interface ItineraryItem {
  day: number;
  title: string;
  description: string;
}

interface ItineraryListProps {
  items: ItineraryItem[];
}

export default function ItineraryList({ items }: ItineraryListProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-2xl font-bold text-secondary flex items-center gap-2">
        <Calendar className="h-6 w-6 text-primary" /> Rencana Perjalanan
        (Itinerary)
      </h3>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.day}
            className="p-4 bg-white border border-gray-200 rounded-xl flex gap-4 items-start shadow-xs hover:border-primary transition-colors"
          >
            <span className="bg-primary text-secondary font-extrabold rounded-full h-8 w-8 flex items-center justify-center flex-shrink-0 text-sm">
              H{item.day}
            </span>
            <div className="space-y-1">
              <h4 className="font-bold text-secondary text-base">
                {item.title}
              </h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
