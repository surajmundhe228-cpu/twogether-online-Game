import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import { RoomProvider } from "./context/RoomContext";
import { SiteLayout } from "./components/SiteLayout";
import { Toaster } from "./components/Toaster";
import { ArcadeRoom } from "./components/ArcadeRoom";
import { Curtain } from "./components/Curtain";
import { initTheme } from "./lib/theme";
import Home from "./pages/Home";
import Games from "./pages/Games";
import HowItWorksPage from "./pages/HowItWorksPage";
import About from "./pages/About";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import CreateRoom from "./pages/CreateRoom";
import JoinRoom from "./pages/JoinRoom";
import CustomQuestions from "./pages/CustomQuestions";
import RoomPage from "./pages/Room";
import NotFound from "./pages/NotFound";

export default function App() {
  useEffect(() => {
    initTheme();
  }, []);

  return (
    <RoomProvider>
      <ArcadeRoom />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/games" element={<Games />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/create" element={<CreateRoom />} />
          <Route path="/join" element={<JoinRoom />} />
          <Route path="/custom" element={<CustomQuestions />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="/room/:code" element={<RoomPage />} />
      </Routes>
      <Curtain />
      <Toaster />
    </RoomProvider>
  );
}
