import { PiGraduationCap } from "react-icons/pi";
import { BsSuitcaseLg } from "react-icons/bs";

export interface CardType {
  category: string;
  year: string;
  title: string;
  desc: string;
}

const Card = ({ category, year, title, desc }: CardType) => {
  return (
    <div className="relative pb-4 pl-12 before:absolute before:left-1 before:bottom-1.5 before:top-[30px] before:w-px before:bg-[var(--border-color)] before:content-['']">
      {category === "education" ? (
        <PiGraduationCap className="absolute -left-[0.4375rem] top-0 text-2xl text-[var(--primary-color)]" />
      ) : (
        <BsSuitcaseLg className="absolute -left-[0.4375rem] top-0 text-2xl text-[var(--primary-color)]" />
      )}
      <span className="block text-sm leading-6 text-[var(--muted-color)]">
        {year}
      </span>
      <h3 className="my-1 text-xl">{title}</h3>
      <p className="text-xs">{desc}</p>
    </div>
  );
};

export default Card;
