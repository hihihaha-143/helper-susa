import { Route, Routes } from "react-router-dom";
import { RootLayout } from "@/components/layout";
import { AboutPage } from "@/pages/about-page";
import { ContrastToolPage } from "@/pages/contrast-tool-page";
import { CssVariablesToolPage } from "@/pages/css-variables-tool-page";
import { HomePage } from "@/pages/home-page";
import { NotFoundPage } from "@/pages/not-found-page";
import { ShadowToolPage } from "@/pages/shadow-tool-page";
import { SuggestPage } from "@/pages/suggest-page";
import { TypeScaleToolPage } from "@/pages/type-scale-tool-page";

export default function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="tools/shadow" element={<ShadowToolPage />} />
        <Route path="tools/contrast" element={<ContrastToolPage />} />
        <Route path="tools/type-scale" element={<TypeScaleToolPage />} />
        <Route path="tools/css-variables" element={<CssVariablesToolPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="suggest" element={<SuggestPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
