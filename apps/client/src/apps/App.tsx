import { RouterProvider } from "react-router-dom";

import { router } from "@/routers/router";

function App() {
  return (
    <div className="app-layout min-h-screen bg-default text-primary">
      <RouterProvider router={router} />
    </div>
  );
}

export default App;
