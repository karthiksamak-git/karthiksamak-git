'use strict';
const { details, deadlineOpen, allowedTime, permittedForm, STOP, message } = require('./rules.cjs');
const day = Date.parse('2026-12-24T12:00:00+05:30');
const good = 'Vacancy:10 positions\nApply Now\nInternship Type: Stipend\nInternship Mode: Hybrid\nStipend: ₹10,000\nDuration: 3 Months\nDeadline: 2026-12-31';
let count = 0;
function check(result, name) {
  if (!result) throw new Error('Failed: ' + name);
  count++;
}
check(details(good, 'Stipend', day), 'stipend');
check(details(good.replace('Stipend','Free'), 'Free', day), 'free');
for (const type of ['Paid', 'Paid with Stipend', 'Stipend + Paid', 'Free trial', 'Unpaid', '']) {
  check(!details(good.replace('Stipend',type), 'Stipend', day), type);
}
for (const blocked of ['no vacancy', 'Paid-with-stipend', 'fees: 10', 'Pay ₹100', 'under scrutiny', 'security deposit', 'incubation selects only', 'already applied', 'position filled', 'only for graduates', 'application pending', 'OTP', 'CAPTCHA', 'payment needed', 'processing charge', 'tuition', 'accept offer', 'mandatory qualifications', 'must have 3 years', 'Vacancy: 8 positions']) {
  check(!details(good + '\n' + blocked, 'Stipend', day), blocked);
}
for (const item of ['0 positions','open','-1 positions','']) {
  check(!details(good.replace('10 positions',item), 'Stipend', day), 'vacancy ' + item);
}
check(!details(good, 'Free', day), 'mismatched type');
check(!details(good, 'Stipend', STOP), 'expired');
check(!deadlineOpen('2026-12-23',day) && !deadlineOpen('2026-11-31',day), 'calendar');
check(deadlineOpen('2027-01-05', STOP - 1) && !allowedTime(STOP), 'IST boundary');
const form = { label:'Message to Recruiter', text:'Submit Application', extra:false, submits:1, maxLength:500, minLength:0 };
check(permittedForm(form), 'standard form');
for (const item of [{ label:'Years of experience' }, { text:'I agree to pay' }, { extra:true }, { submits:2 }, { maxLength:message.length - 1 }, { text:'Deposit required' }]) {
  check(!permittedForm({...form,...item}), 'unknown or unsafe form');
}
check(!details(good + ' Additional ₹400', 'Stipend',day),'unexplained rupees');
check(!details(good + ' Students must be selected', 'Stipend',day),'special eligibility');
check(details(good + ' The stipend is ₹10,000 per month.', 'Stipend',day),'stipend summary');
console.log(count + ' checks passed');
