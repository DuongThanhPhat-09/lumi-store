import type { Product } from '@/types';
import { accessories } from './accessories';
import { audio } from './audio';
import { cameras } from './cameras';
import { computers } from './computers';
import { gaming } from './gaming';
import { smartphones } from './smartphones';
import { tablets } from './tablets';
import { wearables } from './wearables';

export const products: Product[] = [...smartphones, ...computers, ...tablets, ...audio, ...wearables, ...cameras, ...gaming, ...accessories];
