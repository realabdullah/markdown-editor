import type { WorkspaceMobilePane, WorkspaceViewMode } from "~/types/workspace";

const MOBILE_QUERY = "(max-width: 1023px)";

/** Desktop remembers the last pane mode; narrow viewports use Write/Read. */
export const useWorkspaceView = () => {
  const repository = useWorkspaceRepository();

  const viewMode = useState<WorkspaceViewMode>("workspaceViewMode", () => "split");
  const mobilePane = useState<WorkspaceMobilePane>(
    "workspaceMobilePane",
    () => "write",
  );
  const isNarrow = useState<boolean>("workspaceIsNarrow", () => false);
  const isSidebarOpen = useState<boolean>("workspaceSidebarOpen", () => true);
  const isMobileSidebarOpen = useState<boolean>("workspaceMobileSidebarOpen", () => false);
  const isPaletteOpen = useState<boolean>("workspacePaletteOpen", () => false);
  const isOutlineOpen = useState<boolean>("workspaceOutlineOpen", () => true);
  const isSettingsOpen = useState<boolean>("workspaceSettingsOpen", () => false);

  const sidebarVisible = computed(() =>
    isNarrow.value ? isMobileSidebarOpen.value : isSidebarOpen.value,
  );

  const toggleSidebar = () => {
    if (isNarrow.value) {
      isMobileSidebarOpen.value = !isMobileSidebarOpen.value;
    } else {
      isSidebarOpen.value = !isSidebarOpen.value;
    }
  };

  const openSidebar = () => {
    if (isNarrow.value) {
      isMobileSidebarOpen.value = true;
    } else {
      isSidebarOpen.value = true;
    }
  };

  const closeMobileSidebar = () => {
    isMobileSidebarOpen.value = false;
  };

  const showEditor = computed(() =>
    isNarrow.value ? mobilePane.value === "write" : viewMode.value !== "reading",
  );
  const showPreview = computed(() =>
    isNarrow.value ? mobilePane.value === "read" : viewMode.value !== "editor",
  );

  const setViewMode = (mode: WorkspaceViewMode) => {
    viewMode.value = mode;
    void repository.saveViewMode(mode);
  };

  const setMobilePane = (pane: WorkspaceMobilePane) => {
    mobilePane.value = pane;
  };

  let media: MediaQueryList | null = null;
  const syncNarrow = (event: MediaQueryList | MediaQueryListEvent) => {
    isNarrow.value = event.matches;
  };

  const restoreViewMode = async () => {
    const stored = await repository.loadViewMode();
    if (stored) viewMode.value = stored;
  };

  const watchViewport = () => {
    media = window.matchMedia(MOBILE_QUERY);
    syncNarrow(media);
    media.addEventListener("change", syncNarrow);
  };

  const unwatchViewport = () => {
    media?.removeEventListener("change", syncNarrow);
    media = null;
  };

  return {
    viewMode,
    mobilePane,
    isNarrow,
    isSidebarOpen,
    isMobileSidebarOpen,
    sidebarVisible,
    isPaletteOpen,
    isOutlineOpen,
    isSettingsOpen,
    showEditor,
    showPreview,
    toggleSidebar,
    openSidebar,
    closeMobileSidebar,
    setViewMode,
    setMobilePane,
    restoreViewMode,
    watchViewport,
    unwatchViewport,
  };
};
