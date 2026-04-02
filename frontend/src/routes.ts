import { createBrowserRouter } from "react-router-dom";
import { Home } from "./Pages/Home";
import { Parking } from "./Pages/Parking";
import { Reservation } from "./Pages/Reservation";
import { Test } from "./Pages/Test";
export const router = createBrowserRouter([
  {
    path: "/",
    children: [
      { index: true, Component: Home },
      { path: "parkings", Component:Parking },
      { path: "reservations", Component: Reservation },
      { path: "test", Component: Test },
    ],
  },
]);