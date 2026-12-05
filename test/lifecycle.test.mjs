import {test} from 'node:test';
test('fictional full lifecycle reconciles GL, subledgers, cash, tax, payroll and next-period opening',async()=>{await import('../examples/end-to-end.mjs');});
