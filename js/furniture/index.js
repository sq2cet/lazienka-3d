// Furniture registry (key = type in LAYOUT). A new piece of furniture = a new module (contract in common.js) registered here.
import { wc, drain } from './lazienka.js';

export const CATALOG = { [wc.id]: wc, [drain.id]: drain };
