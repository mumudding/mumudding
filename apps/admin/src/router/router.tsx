import { createBrowserRouter, redirect } from "react-router-dom";

import DashboardLayout from "@/layouts/dashboard-layout";
import ErrorPage from "@/pages/error/error-page";

import { lazy } from "./lazy";
import { PATH } from "./path";

export const router = createBrowserRouter([
  {
    path: PATH.ROOT,
    Component: DashboardLayout,
    ErrorBoundary: ErrorPage,
    children: [
      {
        index: true,
        loader: () => redirect(PATH.REGISTER),
      },
      {
        path: PATH.REGISTER,
        lazy: lazy.register,
      },
    ],
  },
  {
    path: PATH.NOT_FOUND,
    lazy: lazy.notFound,
  },
]);
