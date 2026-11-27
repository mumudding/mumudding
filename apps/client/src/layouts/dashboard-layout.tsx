import { Suspense } from "react";
import { Outlet } from "react-router-dom";

import Loading from "@/shared/components/loading";

const DashboardLayout = () => {
  return (
    <Suspense fallback={<Loading />}>
      <Outlet />
    </Suspense>
  );
};

export default DashboardLayout;
