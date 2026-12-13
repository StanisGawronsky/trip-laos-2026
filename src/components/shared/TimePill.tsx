import { TIME_PILL } from "../../utils/constants";

interface Props {
  time: string;
}

export function TimePill({ time }: Props) {
  const cls = TIME_PILL[time] || "bg-gray-200 text-gray-800";
  return (
    <div className="mt-3 mb-1">
      <span className={`inline-block px-3 py-0.5 rounded-full text-xs font-bold ${cls}`}>
        {time}
      </span>
    </div>
  );
}
