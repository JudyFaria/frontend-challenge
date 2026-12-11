import { Slider as SliderPrimitive } from 'radix-ui'
import { cn } from '@/shared/lib/utils'

/** Range slider; one thumb per value. Each thumb needs its own `aria-label`. */
function Slider({
  className,
  thumbLabels,
  value,
  defaultValue,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root> & { thumbLabels?: ReadonlyArray<string> }) {
  const thumbs = value ?? defaultValue ?? [0]
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      value={value}
      defaultValue={defaultValue}
      className={cn(
        'relative flex w-full touch-none items-center select-none data-[disabled]:opacity-50',
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-border-soft">
        <SliderPrimitive.Range className="absolute h-full bg-primary" />
      </SliderPrimitive.Track>
      {thumbs.map((_, index) => (
        <SliderPrimitive.Thumb
          key={index}
          aria-label={thumbLabels?.[index]}
          className="block size-5 shrink-0 rounded-full border-2 border-primary bg-foreground shadow-sm transition-[box-shadow] outline-none focus-visible:ring-4 focus-visible:ring-ring/50 disabled:pointer-events-none"
        />
      ))}
    </SliderPrimitive.Root>
  )
}

export { Slider }
