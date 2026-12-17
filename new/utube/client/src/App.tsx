import { BrowserRouter, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import NewProject from "./pages/NewProject";
import Presentation from "./pages/Presentation";
import ProjectView from "./pages/ProjectView";
import Render from "./pages/Render";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/new" element={<NewProject />} />
        <Route path="/projects/:id" element={<ProjectView />} />
        <Route path="/projects/:id/preview" element={<Presentation />} />
        <Route path="/render/:id" element={<Render />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
