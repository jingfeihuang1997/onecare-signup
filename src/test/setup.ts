import '@testing-library/jest-dom/vitest';

// Each test starts with no draft pinned to the tab (see readTabDraftId).
beforeEach(() => {
  sessionStorage.clear();
});
