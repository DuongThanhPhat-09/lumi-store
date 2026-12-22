import { useEffect, useState } from 'react';
import { Picture } from '@/components/common/Picture';
import type { ResponsiveImage } from '@/lib/images';

const FADE_MS = 260;

interface CrossfadeImageProps {
  image: ResponsiveImage;
  alt: string;
  sizes: string;
}

/**
 * Swaps images without a flash: the previous one stays underneath until the next has loaded and faded in.
 * The first image is shown at once, so it never delays the page. Fills its parent, which sets the aspect ratio.
 */
export function CrossfadeImage({ image, alt, sizes }: CrossfadeImageProps) {
  const [first] = useState(image.src);
  const [settled, setSettled] = useState(image);
  const [loaded, setLoaded] = useState<string | null>(null);

  useEffect(() => {
    if (loaded !== image.src || settled.src === image.src) return;
    const timer = setTimeout(() => {
      setSettled(image);
    }, FADE_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [loaded, image, settled]);

  const layers = settled.src === image.src ? [image] : [settled, image];
  return layers.map((layer) => {
    const current = layer.src === image.src;
    return (
      <Picture
        key={layer.src}
        image={layer}
        alt={current ? alt : ''}
        sizes={sizes}
        priority={layer.src === first}
        loading="eager"
        onReady={() => {
          setLoaded(layer.src);
        }}
        className="absolute inset-0 size-full object-contain duration-250"
      />
    );
  });
}
