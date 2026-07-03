import { DailyCard } from "@/components/daily/DailyCard";
import {
  demoItems,
  todayDate,
  morningGreeting,
} from "@/components/daily/HourlyData";

export function DailyCardDemo() {
  return (
    <DailyCard
      date={todayDate()}
      greeting={morningGreeting()}
      items={demoItems}
    />
  );
}
