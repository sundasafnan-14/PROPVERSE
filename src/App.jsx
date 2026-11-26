import React from "react";
import { HashRouter, Routes, Route } from "react-router-dom";
import { Provider, Layout } from "./ui.jsx";
import Home from "./Home.jsx";
import { Auth, Dashboard, Compare } from "./auth.jsx";
import { Listings, Detail, Sell, Invest, Explore, Favourites, About } from "./pages.jsx";

export default function App() {
  return (
    <HashRouter>
      <Provider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="buy" element={<Listings mode="Buy" />} />
            <Route path="rent" element={<Listings mode="Rent" />} />
            <Route path="property/:id" element={<Detail />} />
            <Route path="sell" element={<Sell />} />
            <Route path="invest" element={<Invest />} />
            <Route path="explore" element={<Explore />} />
            <Route path="favourites" element={<Favourites />} />
            <Route path="about" element={<About />} />
            <Route path="auth" element={<Auth />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="compare" element={<Compare />} />
            <Route path="*" element={<About />} />
          </Route>
        </Routes>
      </Provider>
    </HashRouter>
  );
}
