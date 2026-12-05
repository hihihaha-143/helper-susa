import { Route, Routes } from "react-router-dom";
import { RootLayout } from "@/components/layout";
import { AboutPage } from "@/pages/about-page";
import { ContrastToolPage } from "@/pages/contrast-tool-page";
import { CssVariablesToolPage } from "@/pages/css-variables-tool-page";
import { EasingToolPage } from "@/pages/easing-tool-page";
import { FakeDataToolPage } from "@/pages/fake-data-tool-page";
import { GradientToolPage } from "@/pages/gradient-tool-page";
import { GridToolPage } from "@/pages/grid-tool-page";
import { HomePage } from "@/pages/home-page";
import { HtmlSymbolsToolPage } from "@/pages/html-symbols-tool-page";
import { IconsToolPage } from "@/pages/icons-tool-page";
import { KeycodesToolPage } from "@/pages/keycodes-tool-page";
import { MobilePaletteToolPage } from "@/pages/mobile-palette-tool-page";
import { NotFoundPage } from "@/pages/not-found-page";
import { PaletteToolPage } from "@/pages/palette-tool-page";
import { ShadesToolPage } from "@/pages/shades-tool-page";
import { ShadowToolPage } from "@/pages/shadow-tool-page";
import { SuggestPage } from "@/pages/suggest-page";
import { TriangleToolPage } from "@/pages/triangle-tool-page";
import { TypeScaleToolPage } from "@/pages/type-scale-tool-page";

export default function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="tools/shadow" element={<ShadowToolPage />} />
        <Route path="tools/gradient" element={<GradientToolPage />} />
        <Route path="tools/triangle" element={<TriangleToolPage />} />
        <Route path="tools/contrast" element={<ContrastToolPage />} />
        <Route path="tools/palette" element={<PaletteToolPage />} />
        <Route path="tools/shades" element={<ShadesToolPage />} />
        <Route
          path="tools/mobile-palette"
          element={<MobilePaletteToolPage />}
        />
        <Route path="tools/type-scale" element={<TypeScaleToolPage />} />
        <Route path="tools/grid" element={<GridToolPage />} />
        <Route path="tools/easing" element={<EasingToolPage />} />
        <Route path="tools/icons" element={<IconsToolPage />} />
        <Route path="tools/css-variables" element={<CssVariablesToolPage />} />
        <Route path="tools/keycodes" element={<KeycodesToolPage />} />
        <Route path="tools/fake-data" element={<FakeDataToolPage />} />
        <Route path="tools/html-symbols" element={<HtmlSymbolsToolPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="suggest" element={<SuggestPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
