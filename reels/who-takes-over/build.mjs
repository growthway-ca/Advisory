// Post 3, The Last Owner: "Who takes over when the owner retires?" Editorial graphic, type only.
// The two stat slides stay out of the build until each has a primary source (CFIB, Statistics Canada, BDC)
// with a year. Until then the build makes the three-slide version. Do not fill them with an unsourced number.
// Run: npm run editorial:who        (publishable)
//      npm run editorial:who -- --draft   (shows where the stat slides go, marked in red)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { run } from '../editorial.mjs';

const SLIDES = [
  { type: 'cover', title: 'Who takes over when the owner retires?' },
  // value: e.g. '[n]%'  label: what it measures  source: 'Publisher, title, year'
  { type: 'stat', value: null, label: null, source: null,
    need: 'Share of Canadian small business owners planning to exit within X years (CFIB, StatCan or BDC, with year)' },
  { type: 'list', title: 'There are four ways out.', items: ['Family', 'Employees', 'An outside buyer', 'The doors close'], mute: 3 },
  { type: 'stat', value: null, label: null, source: null,
    need: 'Share of owners with a formal succession plan (with source and year)' },
  { type: 'close', text: 'Closing is the only option that needs no plan. It’s also the one where the town loses something.' },
];

const CAPTION = `Every business has a last day under its current owner. The question is what happens the next morning.

Family, employees, an outside buyer, or a closed sign. Only one of those happens without a plan.{{sources}}

#succession #smallbusiness #canada #businessowner`;

run({ dir: path.dirname(fileURLToPath(import.meta.url)), name: 'Who takes over', slides: SLIDES, caption: CAPTION });
