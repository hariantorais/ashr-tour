export default function Loading() {
  return (
    <div
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8 animate-pulse"
      aria-label="Memuat Konten"
    >
      {/* Skeleton Hero Banner */}
      <div className="h-96 bg-gray-200 rounded-2xl w-full" />

      {/* Skeleton Grid Content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="h-64 bg-gray-200 rounded-xl" />
        <div className="h-64 bg-gray-200 rounded-xl" />
        <div className="h-64 bg-gray-200 rounded-xl" />
      </div>
    </div>
  );
}
