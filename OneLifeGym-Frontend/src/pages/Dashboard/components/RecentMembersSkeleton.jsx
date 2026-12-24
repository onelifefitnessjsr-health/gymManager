import { TableSkeleton } from "@/components/ui/Spinner";

function MobileSkeleton() {
  return (
    <div className="sm:hidden space-y-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="bg-gray-50 rounded-lg p-4 border border-gray-200 animate-pulse">
          <div className="flex justify-between items-start mb-3">
            <div className="h-6 bg-gray-200 rounded w-1/3"></div>
            <div className="h-6 bg-gray-200 rounded w-16"></div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between"><div className="h-4 bg-gray-200 rounded w-1/4"></div><div className="h-4 bg-gray-200 rounded w-1/4"></div></div>
            <div className="flex justify-between"><div className="h-4 bg-gray-200 rounded w-1/4"></div><div className="h-4 bg-gray-200 rounded w-1/6"></div></div>
            <div className="flex justify-between"><div className="h-4 bg-gray-200 rounded w-1/4"></div><div className="h-4 bg-gray-200 rounded w-1/3"></div></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function RecentMembersSkeleton() {
  return (
    <div className="dashboard-recent py-2">
      <div className="hidden sm:block">
        <TableSkeleton rows={6} />
      </div>
      <MobileSkeleton />
    </div>
  );
}
