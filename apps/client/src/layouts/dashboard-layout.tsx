import { Suspense } from "react";
import { Outlet } from "react-router-dom";

import Header from "@/shared/components/layouts/header";
import Loading from "@/shared/components/loading";

const DashboardLayout = () => {
  return (
    <>
      <Header title="11월 7일 (토)" />
      <Suspense fallback={<Loading />}>
        <Outlet />
      </Suspense>
    </>
  );
};

export default DashboardLayout;
