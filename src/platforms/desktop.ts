/**
 * Desktop platform bridge — Tauri system wrappers.
 *
 * Maps native feature callbacks for Tauri desktop APIs including system tray,
 * keyboard shortcuts, window management, file system access, and auto-updater.
 * Each function gracefully falls back when the Tauri runtime is absent
 * (e.g. during browser-based development or SSR).
 */

// ─── System Tray ──────────────────────────────────────────────────────────────

export interface TrayConfig {
  /** Label displayed on hover */
  tooltip?: string;
  /** Icon file path inside the Tauri assets */
  iconPath?: string;
  /** Menu items to show on right-click */
  menuItems?: TrayMenuItem[];
}

export interface TrayMenuItem {
  id: string;
  label: string;
  disabled?: boolean;
  checked?: boolean;
  separator?: boolean;
}

/**
 * Configure the system tray icon and context menu.
 * Falls back gracefully when Tauri is unavailable.
 */
export async function desktopSetTray(config: TrayConfig): Promise<void> {
  try {
    const mod: any = await import('@tauri-apps/api');
    const tray = mod.tray ?? mod;
    // Tauri v2: tray.TrayIcon | Tauri v1: tray.setIcon
    if (tray.TrayIcon) {
      const icon = await mod.path?.resolveResource(config.iconPath ?? '');
      await tray.TrayIcon.new({
        icon: icon ?? '',
        tooltip: config.tooltip ?? 'UCA App',
        menu: config.menuItems?.map((item) => ({
          id: item.id,
          text: item.label,
          disabled: item.disabled,
          checked: item.checked,
        })),
      });
    }
  } catch {
    /* Tauri runtime not available */
  }
}

/**
 * Update the system tray tooltip text.
 */
export async function desktopSetTrayTooltip(tooltip: string): Promise<void> {
  try {
    const mod: any = await import('@tauri-apps/api');
    const tray = mod.tray ?? mod;
    if (tray.TrayIcon) {
      // Tauri v2 API — update tooltip
      const icons = await tray.TrayIcon.getByApp();
      icons?.forEach((icon: any) => icon.setTooltip(tooltip));
    }
  } catch {
    /* no-op */
  }
}

// ─── Keyboard Shortcuts ───────────────────────────────────────────────────────

export interface ShortcutConfig {
  /** Global shortcut string (e.g. "CmdOrCtrl+Shift+N") */
  shortcut: string;
  /** Callback invoked when the shortcut is pressed */
  handler: () => void;
}

/**
 * Register one or more global keyboard shortcuts.
 * Each shortcut registration returns an unregister function.
 */
export async function desktopRegisterShortcuts(
  shortcuts: ShortcutConfig[],
): Promise<() => void> {
  const unregisterFns: (() => void)[] = [];

  try {
    const mod: any = await import('@tauri-apps/api');
    const globalShortcut = mod.globalShortcut ?? mod;

    if (globalShortcut?.register) {
      for (const { shortcut, handler } of shortcuts) {
        try {
          await globalShortcut.register(shortcut, handler);
          unregisterFns.push(() => {
            globalShortcut.unregister(shortcut).catch(() => {});
          });
        } catch {
          // skip individual registration failures
        }
      }
    }
  } catch {
    /* no-op */
  }

  return () => {
    unregisterFns.forEach((fn) => fn());
  };
}

// ─── Window Management ────────────────────────────────────────────────────────

export interface WindowConfig {
  title?: string;
  width?: number;
  height?: number;
  x?: number;
  y?: number;
  resizable?: boolean;
  fullscreen?: boolean;
  decorations?: boolean;
}

/**
 * Get the current Tauri window handle and apply configuration.
 */
export async function desktopConfigureWindow(
  config: WindowConfig,
): Promise<void> {
  try {
    const mod: any = await import('@tauri-apps/api');
    const windowMod = mod.window ?? mod;

    if (windowMod.getCurrentWindow) {
      const current = windowMod.getCurrentWindow();
      if (config.title) await current.setTitle(config.title);
      if (config.width && config.height)
        await current.setSize(
          new mod.PhysicalSize(config.width, config.height),
        );
      if (config.x !== undefined && config.y !== undefined)
        await current.setPosition(
          new mod.PhysicalPosition(config.x, config.y),
        );
      if (config.resizable !== undefined)
        await current.setResizable(config.resizable);
      if (config.fullscreen !== undefined)
        await current.setFullscreen(config.fullscreen);
      if (config.decorations !== undefined)
        await current.setDecorations(config.decorations);
    }
  } catch {
    /* no-op */
  }
}

// ─── File System (Drag & Drop / File Dialog) ──────────────────────────────────

/**
 * Open a native file-open dialog and return the selected file paths.
 */
export async function desktopOpenFileDialog(
  filters?: { name: string; extensions: string[] }[],
): Promise<string[]> {
  try {
    const mod: any = await import('@tauri-apps/api');
    const dialog = mod.dialog ?? mod;

    if (dialog.open) {
      const selected = await dialog.open({
        multiple: true,
        filters: filters ?? [{ name: 'All Files', extensions: ['*'] }],
      });
      if (Array.isArray(selected)) return selected;
      if (selected) return [selected];
      return [];
    }
  } catch {
    /* no-op */
  }
  return [];
}

/**
 * Write text content to a file on the local filesystem.
 * Shows a save dialog for the user to pick the destination.
 */
export async function desktopSaveFile(
  defaultName: string,
  content: string,
): Promise<boolean> {
  try {
    const mod: any = await import('@tauri-apps/api');
    const dialog = mod.dialog ?? mod;
    const fs = mod.fs ?? mod;

    if (dialog.save && fs.writeTextFile) {
      const path = await dialog.save({
        defaultPath: defaultName,
        filters: [{ name: 'All Files', extensions: ['*'] }],
      });
      if (path) {
        await fs.writeTextFile(path, content);
        return true;
      }
    }
  } catch {
    /* no-op */
  }
  return false;
}

// ─── Auto-Updater ─────────────────────────────────────────────────────────────

export interface UpdaterConfig {
  /** URL to the update manifest (e.g. https://releases.example.com/updater.json) */
  endpoint: string;
  /** Current app version (semver string) */
  currentVersion: string;
  /** Callback when an update is available */
  onUpdateAvailable?: (version: string) => void;
  /** Callback when the update download is complete and ready to install */
  onUpdateReady?: () => void;
}

/**
 * Check for updates using the Tauri updater plugin.
 * Returns the available version string or null.
 */
export async function desktopCheckForUpdates(
  config: UpdaterConfig,
): Promise<string | null> {
  try {
    const mod: any = await import('@tauri-apps/api');
    const updater = mod.updater ?? mod;

    if (updater.checkUpdate) {
      const result = await updater.checkUpdate({
        endpoint: config.endpoint,
        currentVersion: config.currentVersion,
      });
      if (result?.available) {
        config.onUpdateAvailable?.(result.version);
        return result.version;
      }
    }
  } catch {
    /* no-op */
  }
  return null;
}

/**
 * Install the downloaded update and restart the application.
 */
export async function desktopInstallUpdate(): Promise<void> {
  try {
    const mod: any = await import('@tauri-apps/api');
    const updater = mod.updater ?? mod;

    if (updater.installUpdate) {
      await updater.installUpdate();
    }
  } catch {
    /* no-op */
  }
}

// ─── System Info ──────────────────────────────────────────────────────────────

export interface SystemInfo {
  platform: string;
  arch: string;
  osVersion: string;
  hostname: string;
}

/**
 * Retrieve basic system information via Tauri.
 */
export async function desktopGetSystemInfo(): Promise<SystemInfo | null> {
  try {
    const mod: any = await import('@tauri-apps/api');
    const os = mod.os ?? mod;

    const [platform, arch, version, hostname] = await Promise.all([
      os.platform?.() ?? Promise.resolve('unknown'),
      os.arch?.() ?? Promise.resolve('unknown'),
      os.version?.() ?? Promise.resolve('unknown'),
      os.hostname?.() ?? Promise.resolve('unknown'),
    ]);

    return {
      platform: platform as string,
      arch: arch as string,
      osVersion: version as string,
      hostname: hostname as string,
    };
  } catch {
    return null;
  }
}