import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: "green" | "yellow" | "red" | "blue";
}

const colorMap = {
  green: "bg-green-50 text-ethiopia-green",
  yellow: "bg-yellow-50 text-yellow-600",
  red: "bg-red-50 text-ethiopia-red",
  blue: "bg-blue-50 text-blue-600",
};

export default function StatCard({ title, value, icon: Icon, color }: StatCardProps) {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`rounded-xl p-3 ${colorMap[color]}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}
