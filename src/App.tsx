import { Route, Routes } from "react-router-dom";
import { RootLayout } from "@/components/layout";
import { AboutPage } from "@/pages/about-page";
import { CategoryPage } from "@/pages/category-page";
import { ContrastToolPage } from "@/pages/contrast-tool-page";
import { HomePage } from "@/pages/home-page";
import { NotFoundPage } from "@/pages/not-found-page";
import { ShadowToolPage } from "@/pages/shadow-tool-page";
import { SuggestPage } from "@/pages/suggest-page";

export default function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="tools/shadow" element={<ShadowToolPage />} />
        <Route path="tools/contrast" element={<ContrastToolPage />} />
        <Route path="category/:categoryId" element={<CategoryPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="suggest" element={<SuggestPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
