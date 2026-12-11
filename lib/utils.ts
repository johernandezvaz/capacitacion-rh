import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Registra los tokens propios de tailwind.config.ts. Sin esto, tailwind-merge
// toma text-body-sm por un color y lo descarta junto a text-foreground.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      borderRadius: ['pill', 'field'],
    },
    classGroups: {
      'font-size': [
        {
          text: [
            'page-title',
            'page-title-lg',
            'section-title',
            'card-title-lg',
            'card-title',
            'subtitle',
            'body-md',
            'body-sm',
            'body-sm-bold',
            'button-md',
            'caption',
            'caption-bold',
            'table-header',
            'micro',
          ],
        },
      ],
      shadow: [{ shadow: ['elevation-1', 'elevation-2', 'elevation-3'] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
