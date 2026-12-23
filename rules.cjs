'use strict';

const STOP = Date.parse('2027-01-06T00:00:00+05:30');
const origin = 'https://vtu.internyet.in';
const types = ['Stipend', 'Free'];
const message = 'Hello, I am interested in this internship and would welcome the opportunity to contribute to your team, learn from feedback and build practical experience. Thank you for considering my application.';

function allowedTime(now) {
  return Number.isFinite(now) && now < STOP;
}

function deadlineOpen(date, now) {
  if (!allowedTime(now) || !/^\d{4}-\d\d-\d\d$/.test(date)) return false;
  const utc = Date.parse(date + 'T00:00:00Z');
  return Number.isFinite(utc) && new Date(utc).toISOString().slice(0, 10) === date &&
    now <= Date.parse(date + 'T23:59:59.999+05:30');
}

function blocked(raw) {
  const text = raw.normalize('NFKC').replace(/[\u200b-\u200d\ufeff]/g, '').replace(/\s+/g, ' ');
  return /\b(?:paid[\s-]*with|fees?|charges?|deposit[s]?|payments?|payable|tuition|non[\s-]?refundable|bond|purchase|registration amount|investment required|refundable amount|pay now|pay (?:a|an|the|₹|rs|inr|\d)|cost to (?:student|candidate)|registration cost|training cost|security amount|processing cost|enrollment cost|course cost|not eligible|not accepting applications|vacancy not available|no (?:more )?(?:vacanc(?:y|ies)|openings?|seats?)|(?:applications?|vacanc(?:y|ies)|seats?|position[s]?) (?:are )?(?:full|closed|filled|exhausted|unavailable)|under scrutiny|expired|already applied|application (?:submitted|pending)|shortlisted (?:candidates|students) only|incubation select[s]?|(?:selected|invited|preselected) (?:candidates|students) only|invite[\s-]only|only for|only (?:students|candidates|those)|(?:students|candidates|applicants) (?:who|must|should)|(?:batch|graduates|applicants|students|candidates) only|prerequisites?|pre-requisites?|must (?:have|be|hold)|mandatory (?:requirements?|qualifications?)|minimum (?:cgpa|percentage)|eligibility criteria|accept offer|confirm enrollment|captcha|one.time password|OTP)\b/i.test(text) ||
    /(?:₹|INR|Rs\.?)\s*[\d,]+\s*(?:per course|to enroll|to enrol|to join|for registration)/i.test(text);
}

function details(raw, expected, now) {
  const text = raw.normalize('NFKC').replace(/\s+/g, ' ');
  if (!types.includes(expected) || blocked(text)) return false;
  const type = [...text.matchAll(/\bInternship Type\s*:\s*(.*?)\s*(?=Internship Mode\s*:)/gi)];
  const vacancy = [...text.matchAll(/\bVacanc(?:y|ies)\s*:\s*(\d+)\s*positions?\b/gi)];
  const deadline = [...text.matchAll(/\bDeadline\s*:\s*(\d{4}-\d\d-\d\d)\b/gi)];
  const residual = text.replace(/(?:stipend(?: \(per month\)| is| of)?|salary|compensation|job offer upto)\s*:?\s*(?:₹|INR|Rs\.?)\s*[\d,.]+/gi, '');
  if (/(?:₹|\bINR\b|\bRs\.?\s*\d)/i.test(residual)) return false;
  return type.length === 1 && type[0][1].trim() === expected &&
    vacancy.length === 1 && Number(vacancy[0][1]) > 0 &&
    deadline.length === 1 && deadlineOpen(deadline[0][1], now);
}

function permittedForm({ label, text, extra, submits, maxLength, minLength }) {
  return !blocked(text) && !extra && submits === 1 &&
    /(?:message (?:to|for) (?:the )?(?:recruiter|employer|company|hiring manager)|why (?:should|would) (?:we|you)|why (?:do you want|are you interested)|cover letter|tell us (?:briefly )?why)/i.test(label) &&
    (maxLength === -1 || maxLength >= message.length) && minLength <= message.length &&
    !/\b(?:terms (?:of|and)|i agree|i certify|i declare|i confirm|i consent|accept the|commit to|relocation agreement|authorize|authorise|withdraw|reservation|book a seat)\b/i.test(text);
}

module.exports = { STOP, origin, types, message, allowedTime, deadlineOpen, blocked, details, permittedForm };
