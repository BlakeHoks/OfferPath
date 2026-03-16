# Task: Create Avatar component

Create the following files for the OfferPath project:
- `apps/web/src/shared/ui/Avatar/Avatar.tsx`
- `apps/web/src/shared/ui/Avatar/Avatar.module.css`

## Rules
- Named export only — NO `export default`
- CSS Modules only — NO inline styles
- No `any` types
- Use `clsx` for class names
- Use CSS variables — never hardcode colors/sizes
- `prefers-reduced-motion` block at the bottom of `.module.css`
- CSS section comments: `/* ─── Section ─── */`

## Props interface
```ts
type AvatarSize = 'xs' | 'sm' | 'md' | 'lg'  // 24 / 32 / 40 / 56 px

interface AvatarProps {
  src?: string
  alt?: string
  name?: string       // used for initials and aria-label fallback
  size?: AvatarSize   // default 'md'
  className?: string
}
```

## Implementation
- `useState<boolean>(false)` for `imgError`
- If `src` and not `imgError`: render `<img src={src} alt={alt ?? name ?? ''} onError={() => setImgError(true)} className={styles.image} />`
- Otherwise render initials:
  - Compute initials from `name`: split by space, take first char of first 2 words, uppercase. Single word = 1 char.
  - Deterministic background color from name: `COLORS[name.charCodeAt(0) % COLORS.length]`
  - `const COLORS = ['var(--accent)', 'var(--status-success)', 'var(--status-info)', 'var(--status-warning)']`
  - Apply color via `style={{ background: color } as React.CSSProperties}` on the root (this is a dynamic value, not a design token — acceptable exception)
  - Root in initials mode: `<span role="img" aria-label={name ?? 'Аватар'} className={...}>`
- Root element: `<span className={clsx(styles.avatar, styles[size], className)}>`
- `border-radius: 50%`, `overflow: hidden`, `border: 1.5px solid var(--border-glass)`
- Default background (for img mode): `var(--surface)`

## CSS sizes
```css
.xs { width: 24px; height: 24px; font-size: var(--text-xs); }
.sm { width: 32px; height: 32px; font-size: var(--text-xs); }
.md { width: 40px; height: 40px; font-size: var(--text-sm); }
.lg { width: 56px; height: 56px; font-size: var(--text-md); }
```

```css
.avatar { display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; overflow: hidden; font-weight: 600; flex-shrink: 0; border: 1.5px solid var(--border-glass); background: var(--surface); color: #fff; user-select: none; }
.image { width: 100%; height: 100%; object-fit: cover; }
```

## CSS variables available
--surface, --border-glass, --accent, --status-success, --status-info, --status-warning,
--text-primary, --text-muted, --font-base,
--text-xs through --text-md, --space-1 through --space-16, --radius-sm/md/lg

After creating the files run: `cd apps/web && npx tsc --noEmit`
