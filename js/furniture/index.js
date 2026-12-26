// Furniture registry (key = type in LAYOUT). A new piece of furniture = a new module (contract in common.js) registered here.
import { wc, drain, walkIn, mirror } from './lazienka.js';
import { vanity } from './umywalka.js';

export const CATALOG = Object.fromEntries([wc, drain, walkIn, mirror, vanity].map(d => [d.id, d]));
