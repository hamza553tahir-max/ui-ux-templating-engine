import { BrowserRouter, Routes, Route, useParams } from 'react-router-dom';
import { Dashboard } from './pages/Dashboard.jsx';
import { Editor } from './editor/components/Editor.jsx';
import { PublishedSite, PreviewPage, TemplatePreview } from './pages/SitePages.jsx';
import { WidgetDocs } from './pages/WidgetDocs.jsx';

function PageEditorRoute() {
  const { pageId } = useParams();
  return <Editor key={pageId} kind="page" docId={pageId} />;
}

function ReusableEditorRoute() {
  const { id } = useParams();
  return <Editor key={id} kind="reusable" docId={id} />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/editor/reusable/:id" element={<ReusableEditorRoute />} />
      <Route path="/editor/:pageId" element={<PageEditorRoute />} />
      <Route path="/preview/:id" element={<PreviewPage />} />
      <Route path="/site/:slug" element={<PublishedSite />} />
      <Route path="/templates/:id" element={<TemplatePreview />} />
      <Route path="/docs/widgets" element={<WidgetDocs />} />
      <Route path="/docs/widgets/:id" element={<WidgetDocs />} />
      <Route path="*" element={<Dashboard />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
