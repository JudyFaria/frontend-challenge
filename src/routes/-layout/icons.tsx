import type { SVGProps } from 'react'

/** Mobile design icons (docs/design/icons/mobile), recolored through `currentColor`. */
type IconProps = SVGProps<SVGSVGElement>

export function SearchIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 22 22" fill="currentColor" aria-hidden="true" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.53 3.244a7.287 7.287 0 1 0 0 14.554c2.008 0 3.825-.81 5.143-2.123a7.24 7.24 0 0 0 2.143-5.154c0-4.018-3.261-7.277-7.286-7.277ZM1.833 10.52a8.697 8.697 0 0 1 8.697-8.687c4.802 0 8.696 3.889 8.696 8.687 0 2.15-.783 4.119-2.077 5.635l2.81 2.807a.705.705 0 1 1-.997.997l-2.813-2.81a8.67 8.67 0 0 1-5.62 2.058c-4.803 0-8.697-3.889-8.697-8.688Z"
      />
    </svg>
  )
}

export function CartIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M18.333 6.801 17.39 12.778c-.172 1.178-1.115 1.936-2.316 1.936H6.838c-1.115 0-2.145-.842-2.316-1.936L3.493 5.791l-.258-1.936c-.086-.505-.514-.842-1.115-.842h-.6a.69.69 0 0 1-.686-.673c0-.337.343-.674.686-.674h.6c1.2 0 2.23.842 2.316 2.02l.172 1.347h12.181c.429 0 .858.168 1.115.505.343.337.429.842.429 1.263Z" />
      <path d="M15.245 18.333c.474 0 .858-.377.858-.842 0-.465-.384-.841-.858-.841-.474 0-.858.376-.858.841 0 .465.384.842.858.842ZM6.667 18.333c.473 0 .857-.377.857-.842 0-.465-.384-.841-.857-.841-.474 0-.858.376-.858.841 0 .465.384.842.858.842Z" />
    </svg>
  )
}

export function UserIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M10 9.83c2.266 0 4.103-1.828 4.103-4.082 0-2.254-1.837-4.081-4.103-4.081S5.898 3.494 5.898 5.748c0 2.254 1.837 4.082 4.102 4.082ZM12.137 11.53H7.863c-2.478 0-4.53 2.041-4.53 4.507 0 .595.257 1.105.77 1.36.769.425 2.478.935 5.897.935 3.419 0 5.128-.51 5.897-.935.427-.255.77-.765.77-1.36 0-2.551-2.052-4.507-4.53-4.507Z" />
    </svg>
  )
}

/** Not in the design export; same 20px grid and fill style as the other tab icons. */
export function HomeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M10 2 2 8.5V17a1 1 0 0 0 1 1h4.5v-5.5h5V18H17a1 1 0 0 0 1-1V8.5L10 2Z" />
    </svg>
  )
}
