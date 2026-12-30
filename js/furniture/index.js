// Furniture registry (key = type in LAYOUT). A new piece of furniture = a new module (contract in common.js) registered here.
import { wc, drain, walkIn, mirror } from './lazienka.js';
import { vanity } from './umywalka.js';
import { shower, overhead } from './prysznic.js';
import { socket, thermostat, radiator, hook, tpHolder } from './instalacje.js';
import { havback, stool, nammaro, storedamm } from './szafki.js';

export const CATALOG = Object.fromEntries([wc, drain, walkIn, mirror, vanity, shower, overhead, socket, thermostat, radiator, hook, tpHolder, havback, stool, nammaro, storedamm].map(d => [d.id, d]));
