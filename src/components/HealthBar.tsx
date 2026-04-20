import { IHeartbeat } from "@/interfaces/monitor.interface";
import clsx from "clsx";
import { FC, ReactElement } from "react";

interface HealthBarProps {
  heartbeats: IHeartbeat[];
  size: string;
}

const HealthBar: FC<HealthBarProps> = ({ heartbeats, size }): ReactElement => {
  return (
    <div
      className={clsx("flex items-center", {
        "gap-[3px]": size === "large",
        "gap-1": size === "small",
      })}
    >
      {heartbeats?.map((heartbeat, index) => (
        <div
          key={index}
          title="testing"
          className={clsx("rounded-full transition-transform hover:scale-150", {
            "h-4 w-[5px]": size === "small",
            "h-8 w-2": size === "large",
            "bg-green-500": heartbeat.status === 0,
            "bg-red-500": heartbeat.status === 1,
          })}
        />
      ))}
    </div>
  );
};

export default HealthBar;
