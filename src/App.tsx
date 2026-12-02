import { useState, useEffect, useCallback } from "react";
import { TabProvider, useTabs } from "./context/TabContext";
import { TabBar } from "./components/TabBar";
import { Sidebar } from "./components/Sidebar";
import { Editor } from "./components/Editor";
import { ThemeToggle } from "./components/ThemeToggle";
import { ExportMenu } from "./components/ExportMenu";
import { RecentFilesMenu } from "./components/RecentFilesMenu";
import { PanelLeft, FolderOpen, FilePlus2 } from "lucide-react";
import "./App.css";

function MarkoMark({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      {/* Bookmark frame */}
      <path
        d="M5.5 2.5 H18.5 V20.5 L12 16.5 L5.5 20.5 V2.5 Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Fountain pen nib with collar, breather hole & slit */}
      <rect x="9.5" y="5" width="5" height="1.75" fill="currentColor" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.5 7.5 H14.5 L16.25 11.25 L12 15.75 L7.75 11.25 L9.5 7.5 Z M12 10.1 A1.15 1.15 0 1 0 12 12.4 A1.15 1.15 0 0 0 12 10.1 Z"
        fill="currentColor"
      />
      <rect x="11.55" y="11.8" width="0.9" height="4" fill="var(--color-canvas-default, #faf8f5)" />
      {/* Accent notch triangle */}
      <path
        d="M10.25 18.75 H13.75 L12 21.5 Z"
        fill="var(--color-accent-fg, #1e4e8c)"
      />
    </svg>
  );
}

function AppContent() {
  // Sidebar is hidden by default per user request
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { activeTab, updateTabContent, openTab, saveTab, createUntitledTab, host } = useTabs();

  const handleOpenFile = useCallback(async () => {
    try {
      const selected = await host.openFileDialog();
      if (typeof selected === "string" && selected.trim()) {
        await openTab(selected);
      }
    } catch (err) {
      console.warn("Failed to open file via dialog:", err);
    }
  }, [openTab, host]);

  // Global Ctrl+O / Cmd+O to open file, Ctrl+S / Cmd+S to save active document, Ctrl+B to toggle sidebar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "o") {
        e.preventDefault();
        handleOpenFile();
      } else if ((e.ctrlKey || e.metaKey) && (e.key === "s" || e.key === "S")) {
        e.preventDefault();
        if (activeTab) {
          saveTab(activeTab.id);
        }
      } else if ((e.ctrlKey || e.metaKey) && (e.key === "b" || e.key === "B")) {
        e.preventDefault();
        setIsSidebarOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleOpenFile, activeTab, saveTab]);

  // Handle OS file association and CLI arguments on startup
  useEffect(() => {
    host
      .getCliArgs()
      .then((args) => {
        if (args && args.length > 0) {
          const fileArgs = args.filter((a) => !a.startsWith("-"));
          for (const fileArg of fileArgs) {
            openTab(fileArg);
          }
        }
      })
      .catch((err) => {
        console.error("Failed to retrieve CLI startup args:", err);
      });
  }, [openTab, host]);

  return (
    <div className="marko-app">
      <header className="marko-header">
        <div className="marko-header-left">
          <button
            type="button"
            className="marko-sidebar-toggle-btn"
            aria-label="Toggle sidebar"
            aria-expanded={isSidebarOpen}
            onClick={() => setIsSidebarOpen((prev) => !prev)}
            title="Toggle sidebar (Ctrl+B)"
          >
            <PanelLeft size={16} strokeWidth={1.6} />
          </button>
          <div className="marko-brand" title="Marko">
            <span className="marko-logo-symbol">
              <MarkoMark size={16} />
            </span>
            <span className="marko-title">Marko</span>
          </div>
          <span className="header-divider" />
        </div>

        <div className="marko-header-center">
          <TabBar />
        </div>

        <div className="marko-header-actions">
          <span className="header-divider" />
          <button
            type="button"
            className="marko-header-action-btn"
            aria-label="Open file"
            onClick={handleOpenFile}
            title="Open file (Ctrl+O)"
            data-testid="header-open-file-btn"
          >
            <FolderOpen size={16} strokeWidth={1.6} />
          </button>
          <RecentFilesMenu />
          <ExportMenu />
          <ThemeToggle />
        </div>
      </header>

      <main className="marko-main">
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
        <div className="marko-workspace">
          <div className="marko-workspace-body" data-testid="viewer-content">
            {activeTab ? (
              <Editor
                key={activeTab.id}
                content={activeTab.content}
                saveStatus={activeTab.saveStatus}
                saveError={activeTab.saveError}
                onContentChange={(newContent) => {
                  updateTabContent(activeTab.id, newContent);
                }}
                onSave={() => {
                  saveTab(activeTab.id);
                }}
              />
            ) : (
              <div className="marko-no-tab">
                <div className="viewer-empty-state">
                  <div className="viewer-empty-mark" aria-hidden="true">
                    <MarkoMark size={32} />
                  </div>
                  <p className="viewer-empty-title">No document opened</p>
                  <p className="viewer-empty-subtitle">
                    Open a local Markdown file or start a new document
                  </p>
                  <div className="viewer-empty-actions">
                    <button
                      type="button"
                      className="viewer-open-btn"
                      onClick={handleOpenFile}
                      data-testid="no-tab-open-file-btn"
                      title="Open file (Ctrl+O)"
                    >
                      <FolderOpen size={16} strokeWidth={1.6} />
                      <span>Open File</span>
                    </button>
                    <button
                      type="button"
                      className="viewer-secondary-btn"
                      onClick={() => createUntitledTab()}
                      title="New document"
                    >
                      <FilePlus2 size={16} strokeWidth={1.6} />
                      <span>New Document</span>
                    </button>
                  </div>
                  <div className="viewer-empty-hints" aria-hidden="true">
                    <span className="viewer-hint-item">
                      <kbd className="marko-kbd">Ctrl+O</kbd>
                      <span>Open</span>
                    </span>
                    <span className="viewer-hint-item">
                      <kbd className="marko-kbd">Ctrl+B</kbd>
                      <span>Sidebar</span>
                    </span>
                    <span className="viewer-hint-item">
                      <kbd className="marko-kbd">Ctrl+/</kbd>
                      <span>Source</span>
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <TabProvider>
      <AppContent />
    </TabProvider>
  );
}

export default App;
