import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ─── 20 Free Customization Setting Keys ──────────────────────────────────────

export type AvatarShape =
  | 'circle' | 'square' | 'hexagon' | 'heart' | 'star' | 'diamond' | 'pentagon'
  | 'octagon' | 'drop' | 'flower' | 'shield' | 'badge' | 'ring' | 'pill'
  | 'teardrop' | 'infinity' | 'spiral' | 'gear' | 'crest' | 'emblem' | 'leaf'
  | 'cloud' | 'moon' | 'lightning' | 'cross' | 'hexagon-offset' | 'octagram'
  | 'decagon';

export type PfpFrame =
  | 'none' | 'thin-gold' | 'thick-line' | 'neon-glow' | 'gradient-ring'
  | 'star-border' | 'hexagon' | 'diamond' | 'halo' | 'crown' | 'laurel'
  | 'shield' | 'badge' | 'ribbon' | 'geometric' | 'floral' | 'tech-circuit'
  | 'cosmic-ring' | 'ice-crystal' | 'fire-ring' | 'electro' | 'tribal'
  | 'minimal' | 'royal' | 'classic' | 'hologram' | 'hex-grid' | 'aurora';

export type PfpIconOverlay =
  | 'none' | 'vivid' | 'retro' | 'noir' | 'warm' | 'cool' | 'vintage'
  | 'glitch' | 'neon' | 'sketch' | 'watercolor' | 'pixel' | 'hologram'
  | 'comic' | 'pastel' | 'cyberpunk' | 'sepia' | 'duotone' | 'invert'
  | 'blur' | 'sharpen' | 'mosaic' | 'oil-paint' | 'pencil' | 'pop-art'
  | 'emboss' | 'charcoal' | 'thermal';

export type ProfileBackground =
  | 'default-dark' | 'nebula' | 'gradient-wave' | 'particles' | 'aurora'
  | 'city-lights' | 'forest' | 'ocean-deep' | 'sunset' | 'aurora-borealis'
  | 'geometric' | 'hex-grid' | 'circuit-board' | 'paint-splatter' | 'marble'
  | 'wood-grain' | 'starfield' | 'galaxy-swirl' | 'cyber-grid' | 'retro-wave'
  | 'minimal-light' | 'gradient-mesh' | 'abstract-fluid' | 'paper-texture'
  | 'crystal' | 'neon-city' | 'synthwave' | 'matrix-code';

export type ProfileVisibility =
  | 'public' | 'private' | 'followers-only' | 'custom'
  | 'friends-friends' | 'verified-only' | 'tier3-plus' | 'tier5-only'
  | 'club-only' | 'sponsor-only' | 'hidden-search' | 'limited-profile'
  | 'minimal-profile';

export type SwipeTrailEffect =
  | 'none' | 'sparkle' | 'fire' | 'water-ripple' | 'neon-line' | 'rainbow'
  | 'star-dust' | 'smoke' | 'ice-shard' | 'lightning' | 'ink-splash'
  | 'glow-worm' | 'pixel-trail' | 'heart-beat' | 'energy-wave'
  | 'bubble-trail' | 'flame' | 'shadow' | 'light-beam' | 'color-fade'
  | 'echo' | 'phantom' | 'pulse-ring' | 'ghost' | 'aurora' | 'comet'
  | 'firefly' | 'plasma';

export type FeedCardStyle =
  | 'default' | 'minimal' | 'glassmorphism' | 'neon' | 'retro' | 'bold'
  | 'soft' | 'compact' | 'spacious' | 'rounded' | 'sharp' | 'gradient'
  | 'shadowed' | 'bordered' | 'clean' | 'rich' | 'polaroid' | 'magazine'
  | 'card-flip' | 'timeline' | 'story-style' | 'article' | 'tweet-style'
  | 'blog' | 'dashboard' | 'bento-grid' | 'metro' | 'waterfall';

export type TabBarTheme =
  | 'default' | 'floating-pill' | 'inset' | 'neon-glow' | 'gradient-fill'
  | 'minimal-line' | 'glass' | 'solid-dark' | 'light' | 'color-shift'
  | 'animated' | 'thick-bar' | 'thin-bar' | 'rounded' | 'squared'
  | 'shadowed' | 'retro' | 'cyber' | 'soft' | 'bold' | 'transparent'
  | 'patterned' | 'metallic' | 'hologram' | 'cosmic' | 'neon-pulse'
  | 'aurora-shift' | 'liquid';

export type AccentColor =
  | 'cosmic-purple' | 'nebula-blue' | 'aurora-green' | 'solar-orange'
  | 'lunar-red' | 'stellar-pink' | 'galaxy-teal' | 'meteor-gold' | 'cyan'
  | 'lime' | 'rose' | 'violet' | 'indigo' | 'amber' | 'emerald' | 'sky'
  | 'fuchsia' | 'crimson' | 'ocean' | 'mint' | 'peach' | 'lavender'
  | 'coral' | 'turquoise' | 'champagne' | 'magenta' | 'cobalt' | 'jade';

export type ThemeMode =
  | 'dark' | 'light' | 'oled-black' | 'auto' | 'scheduled' | 'twilight'
  | 'warm-dark' | 'cool-dark' | 'warm-light' | 'cool-light' | 'paper'
  | 'sepia-dark' | 'blue-light' | 'night-mode' | 'comfort-dark'
  | 'high-contrast' | 'low-contrast' | 'muted' | 'vibrant' | 'matte'
  | 'glossy' | 'soft-dark' | 'soft-light' | 'amber-tint' | 'green-tint'
  | 'cinema' | 'reading' | 'gaming';

export type AnimationSpeed = number; // 0-2000ms in increments, stored as ms

export type StarfieldEffect =
  | 'static' | 'twinkle' | 'drift' | 'swirl' | 'pulse' | 'wave'
  | 'meteor-shower';

export type ButtonStyle =
  | 'pill' | 'square' | 'rounded' | 'underlined' | 'gradient' | 'glow'
  | 'neon' | 'glass' | 'solid' | 'outlined' | 'ghost' | 'light' | 'dark'
  | 'shadowed' | '3d' | 'icon-only' | 'text-only' | 'full-width' | 'compact'
  | 'elevated' | 'flat' | 'embossed' | 'metallic' | 'soft' | 'bold'
  | 'skeuomorphic' | 'minimal' | 'premium';

export type NotificationSound =
  | 'cosmic-chime' | 'digital-ping' | 'soft-bell' | 'nature-chime'
  | 'synth-wave' | 'piano-note' | 'marimba' | 'harp' | 'chime' | 'wind'
  | 'water-drop' | 'wood-tap' | 'glass' | 'metal' | 'electronic' | 'retro'
  | 'sci-fi' | 'alarm' | 'gentle' | 'pop' | 'click' | 'ring' | 'siren'
  | 'silent' | 'pixel' | 'crystal' | 'thunder' | 'whisper';

export type ReadingMode =
  | 'dark' | 'light' | 'sepia' | 'oled-black' | 'night-blue'
  | 'paper-white' | 'warm' | 'cool' | 'gray' | 'slate' | 'amber'
  | 'green-tint' | 'blue-light-filter' | 'high-contrast' | 'inverted'
  | 'monochrome' | 'duotone' | 'minimal' | 'focus-mode' | 'night-shift'
  | 'comfort' | 'soft-glow' | 'matte' | 'eggshell' | 'charcoal' | 'coffee'
  | 'ocean-breeze' | 'sunset';

export type PostContentDensity = number; // 1-21, Title only → Full content

export type HighlightColor =
  | 'cosmic-purple' | 'nebula-blue' | 'aurora-green' | 'solar-orange'
  | 'lunar-red' | 'stellar-pink' | 'galaxy-teal' | 'meteor-gold' | 'cyan'
  | 'lime' | 'rose' | 'violet' | 'indigo' | 'amber' | 'emerald' | 'sky'
  | 'fuchsia' | 'crimson' | 'ocean' | 'mint' | 'peach' | 'lavender'
  | 'coral' | 'turquoise' | 'champagne' | 'magenta' | 'cobalt' | 'jade';

export type PageTransition =
  | 'slide' | 'fade' | 'flip' | 'cube' | 'zoom' | 'scale' | 'glide'
  | 'curl' | 'page-curl' | 'card-flip' | 'swap' | 'push' | 'cover'
  | 'reveal' | 'rotate' | 'spin' | 'perspective' | 'slide-fade'
  | 'zoom-fade' | 'blur' | 'instant' | 'morph' | 'fold' | 'unfold';

// ─── Settings shape ──────────────────────────────────────────────────────────

export interface SettingsState {
  // 1. Avatar Shape
  avatarShape: AvatarShape;
  // 2. PFP Frame
  pfpFrame: PfpFrame;
  // 3. PFP Icon Overlay
  pfpIconOverlay: PfpIconOverlay;
  // 4. Profile Background
  profileBackground: ProfileBackground;
  // 5. Profile Visibility
  profileVisibility: ProfileVisibility;
  // 6. Swipe Trail Effect
  swipeTrailEffect: SwipeTrailEffect;
  // 7. Feed Card Style
  feedCardStyle: FeedCardStyle;
  // 8. Tab Bar Theme
  tabBarTheme: TabBarTheme;
  // 9. Heading Font
  headingFont: string;
  // 10. Body Font
  bodyFont: string;
  // 11. Theme Accent Color
  themeAccentColor: AccentColor;
  // 12. Theme Mode
  themeMode: ThemeMode;
  // 13. Animation Speed (0-2000ms)
  animationSpeed: AnimationSpeed;
  // 14. Starfield Effect
  starfieldEffect: StarfieldEffect;
  // 15. Button Style
  buttonStyle: ButtonStyle;
  // 16. Notification Sound
  notificationSound: NotificationSound;
  // 17. Reading Mode
  readingMode: ReadingMode;
  // 18. Post Content Density (1-21)
  postContentDensity: PostContentDensity;
  // 19. Highlight Color
  highlightColor: HighlightColor;
  // 20. Page Transition
  pageTransition: PageTransition;

  // Metadata
  _version: number;

  // ─── Actions ───
  setAvatarShape: (value: AvatarShape) => void;
  setPfpFrame: (value: PfpFrame) => void;
  setPfpIconOverlay: (value: PfpIconOverlay) => void;
  setProfileBackground: (value: ProfileBackground) => void;
  setProfileVisibility: (value: ProfileVisibility) => void;
  setSwipeTrailEffect: (value: SwipeTrailEffect) => void;
  setFeedCardStyle: (value: FeedCardStyle) => void;
  setTabBarTheme: (value: TabBarTheme) => void;
  setHeadingFont: (value: string) => void;
  setBodyFont: (value: string) => void;
  setThemeAccentColor: (value: AccentColor) => void;
  setThemeMode: (value: ThemeMode) => void;
  setAnimationSpeed: (value: AnimationSpeed) => void;
  setStarfieldEffect: (value: StarfieldEffect) => void;
  setButtonStyle: (value: ButtonStyle) => void;
  setNotificationSound: (value: NotificationSound) => void;
  setReadingMode: (value: ReadingMode) => void;
  setPostContentDensity: (value: PostContentDensity) => void;
  setHighlightColor: (value: HighlightColor) => void;
  setPageTransition: (value: PageTransition) => void;

  /** Reset all settings to defaults */
  resetToDefaults: () => void;

  /** Apply a partial data object (useful for presets / restore). Excludes action keys. */
  applySettings: (partial: Partial<Omit<SettingsState, 'setAvatarShape' | 'setPfpFrame' | 'setPfpIconOverlay' | 'setProfileBackground' | 'setProfileVisibility' | 'setSwipeTrailEffect' | 'setFeedCardStyle' | 'setTabBarTheme' | 'setHeadingFont' | 'setBodyFont' | 'setThemeAccentColor' | 'setThemeMode' | 'setAnimationSpeed' | 'setStarfieldEffect' | 'setButtonStyle' | 'setNotificationSound' | 'setReadingMode' | 'setPostContentDensity' | 'setHighlightColor' | 'setPageTransition' | 'resetToDefaults' | 'applySettings'>>) => void;
}

// ─── Default values ──────────────────────────────────────────────────────────

const DEFAULTS = {
  avatarShape: 'circle' as AvatarShape,
  pfpFrame: 'none' as PfpFrame,
  pfpIconOverlay: 'none' as PfpIconOverlay,
  profileBackground: 'default-dark' as ProfileBackground,
  profileVisibility: 'public' as ProfileVisibility,
  swipeTrailEffect: 'none' as SwipeTrailEffect,
  feedCardStyle: 'default' as FeedCardStyle,
  tabBarTheme: 'default' as TabBarTheme,
  headingFont: 'Inter',
  bodyFont: 'Inter',
  themeAccentColor: 'cosmic-purple' as AccentColor,
  themeMode: 'dark' as ThemeMode,
  animationSpeed: 300 as AnimationSpeed,
  starfieldEffect: 'static' as StarfieldEffect,
  buttonStyle: 'pill' as ButtonStyle,
  notificationSound: 'cosmic-chime' as NotificationSound,
  readingMode: 'dark' as ReadingMode,
  postContentDensity: 10 as PostContentDensity,
  highlightColor: 'cosmic-purple' as HighlightColor,
  pageTransition: 'slide' as PageTransition,
  _version: 1,
};

// ─── Store ────────────────────────────────────────────────────────────────────

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULTS,

      // ─── Individual setters ────────────────────────────────────────────────
      setAvatarShape: (value) => set({ avatarShape: value }),
      setPfpFrame: (value) => set({ pfpFrame: value }),
      setPfpIconOverlay: (value) => set({ pfpIconOverlay: value }),
      setProfileBackground: (value) => set({ profileBackground: value }),
      setProfileVisibility: (value) => set({ profileVisibility: value }),
      setSwipeTrailEffect: (value) => set({ swipeTrailEffect: value }),
      setFeedCardStyle: (value) => set({ feedCardStyle: value }),
      setTabBarTheme: (value) => set({ tabBarTheme: value }),
      setHeadingFont: (value) => set({ headingFont: value }),
      setBodyFont: (value) => set({ bodyFont: value }),
      setThemeAccentColor: (value) => set({ themeAccentColor: value }),
      setThemeMode: (value) => set({ themeMode: value }),
      setAnimationSpeed: (value) => set({ animationSpeed: value }),
      setStarfieldEffect: (value) => set({ starfieldEffect: value }),
      setButtonStyle: (value) => set({ buttonStyle: value }),
      setNotificationSound: (value) => set({ notificationSound: value }),
      setReadingMode: (value) => set({ readingMode: value }),
      setPostContentDensity: (value) => set({ postContentDensity: value }),
      setHighlightColor: (value) => set({ highlightColor: value }),
      setPageTransition: (value) => set({ pageTransition: value }),

      resetToDefaults: () => set({ ...DEFAULTS }),

      applySettings: (partial) =>
        set((state) => ({ ...state, ...partial })),
    }),
    {
      name: 'uca-settings-storage',
    },
  ),
);