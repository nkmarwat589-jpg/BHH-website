export default function HostelsLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="space-y-2">
        <div className="h-8 w-64 bg-[#EFECE4] rounded-lg" />
        <div className="h-4 w-96 max-w-full bg-[#EFECE4] rounded-lg" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="hidden lg:block h-96 bg-white rounded-2xl border border-[rgba(22,27,38,0.09)]" />
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-96 bg-white rounded-2xl border border-[rgba(22,27,38,0.09)] overflow-hidden"
            >
              <div className="h-52 bg-[#EFECE4]" />
              <div className="p-5 space-y-3">
                <div className="h-5 w-3/4 bg-[#EFECE4] rounded-md" />
                <div className="h-4 w-1/2 bg-[#EFECE4] rounded-md" />
                <div className="h-8 w-full bg-[#F7F5F0] rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
