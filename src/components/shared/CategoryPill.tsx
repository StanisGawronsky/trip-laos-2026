import { categoryLabel } from "../../utils/constants";

interface Props {
  category: string;
}

export function CategoryPill({ category }: Props) {
  return (
    <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-sand-dark text-amber-800">
      {categoryLabel(category)}
    </span>
  );
}
