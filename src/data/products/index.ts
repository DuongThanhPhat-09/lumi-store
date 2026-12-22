import type { Product } from '@/types';
import { accessories } from './accessories';
import { audio } from './audio';
import { computing } from './computing';
import { smartHome } from './smart-home';
import { smartphones } from './smartphones';
import { wearables } from './wearables';

export const products: Product[] = [...audio, ...smartphones, ...computing, ...wearables, ...accessories, ...smartHome];
