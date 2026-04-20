import Link from "next/link";
import React, { FC } from "react";
import { FaLock, FaRegClock, FaTv, FaUser } from "react-icons/fa";
import SidebarMenu from "./SidebarMenu";
import { useRouter, useSearchParams } from "next/navigation";

const Sidebar: FC<{ type: string }> = ({ type }) => {
  const searchParams = useSearchParams();
  const router = useRouter();

  const openUptimeModal = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("open", JSON.stringify(true));
    router.push(`/status?${params}`);
  };

  return (
    <div className="h-[20%] w-full">
      {type === "sidebar" && (
        <div className="text-gray-100 text-xl">
          <div className="p-2 mt-1 flex items-center">
            <Link
              href="/status"
              className="relative z-10 px-2.5 flex items-center gap-2 cursor-pointer justify-center self-center text-2xl font-bold text-[#4aa1f3]"
            >
              <FaTv /> Uptimer
            </Link>

            <i className="bi bi-x cursor-pointer ml-28 lg:hidden" />
          </div>

          <div className="my-2 border-b border-[#e5f3ff] h-[1px]" />
        </div>
      )}

      <SidebarMenu
        menuText="Uptime"
        icon={<FaRegClock />}
        submenuTexts={[
          { name: "All Tests", url: "/status" },
          { name: "New Uptime Test", onClick: openUptimeModal },
        ]}
      />
      <SidebarMenu
        menuText="SSL"
        icon={<FaLock />}
        submenuTexts={[
          { name: "All Tests", url: "/ssl" },
          { name: "New SSL Test", url: "/ssl/create" },
        ]}
      />
      <SidebarMenu
        menuText="Contact Groups"
        icon={<FaUser />}
        submenuTexts={[
          { name: "All Contact Groups", url: "/contact" },
          { name: "New Contact Group", url: "/contact/create" },
        ]}
      />
    </div>
  );
};

export default Sidebar;
