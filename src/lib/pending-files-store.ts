// Lightweight client-side in-memory store for handing off files dropped on
// guide pages or the home UniversalDragDrop directly into a target tool page.

interface PendingTransfer {
  targetPath: string;
  files: File[];
  timestamp: number;
}

let pendingTransfer: PendingTransfer | null = null;
const MAX_TRANSFER_AGE_MS = 60_000;

export function setPendingFiles(targetPath: string, files: File[]) {
  if (!files || files.length === 0) return;
  pendingTransfer = {
    targetPath: normalizePath(targetPath),
    files: Array.from(files),
    timestamp: Date.now(),
  };
}

export function consumePendingFiles(currentPath: string): File[] | null {
  if (!pendingTransfer) return null;

  const isExpired = Date.now() - pendingTransfer.timestamp > MAX_TRANSFER_AGE_MS;
  if (isExpired) {
    pendingTransfer = null;
    return null;
  }

  const normalizedCurrent = normalizePath(currentPath);
  if (pendingTransfer.targetPath !== normalizedCurrent && pendingTransfer.targetPath !== "*") {
    return null;
  }

  const files = pendingTransfer.files;
  pendingTransfer = null;
  return files;
}

function normalizePath(path: string): string {
  const withoutQuery = path.split("?")[0].split("#")[0];
  return withoutQuery.length > 1 && withoutQuery.endsWith("/")
    ? withoutQuery.slice(0, -1)
    : withoutQuery;
}
