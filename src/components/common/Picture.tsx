import { useCallback, useState, type ImgHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import type { ResponsiveImage } from '@/lib/images';

interface PictureProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> {
  image: ResponsiveImage;
  alt: string;
  sizes: string;
  /** Above-the-fold images load immediately and skip the fade. */
  priority?: boolean;
  /** Called once the image can be shown, including when it was already cached, but not when it failed. */
  onReady?: () => void;
}

/** Responsive image that fades in once decoded, inside a parent that already reserves its space. */
export function Picture({ image, alt, sizes, priority = false, onReady, className, ...props }: PictureProps) {
  const [loaded, setLoaded] = useState(priority);
  const ref = useCallback((node: HTMLImageElement | null) => {
    if (node?.complete) setLoaded(true);
  }, []);
  return (
    <img
      ref={ref}
      src={image.src}
      srcSet={image.srcSet}
      sizes={sizes}
      width={900}
      height={900}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      onLoad={() => {
        setLoaded(true);
        onReady?.();
      }}
      // Shows the alt text instead of an empty tile. `onReady` stays silent, so a broken image never replaces a good one.
      onError={() => {
        setLoaded(true);
      }}
      className={cn('transition-[opacity,scale] duration-700 ease-out-soft', loaded ? 'opacity-100' : 'opacity-0', className)}
      {...props}
    />
  );
}
