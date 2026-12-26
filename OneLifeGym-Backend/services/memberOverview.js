import { DAY, today } from './planTerms.js';

const genders = ['Male', 'Female', 'Couple', 'Other', 'Prefer not to say'];
const gymTimes = ['morning', 'afternoon', 'evening'];

function increment(counts, key) {
  counts[key] = (counts[key] ?? 0) + 1;
}

// DOB and the gym's current calendar day are both stored as UTC day labels.
function birthdayInfo(dob, day) {
  if (!(dob instanceof Date) || !Number.isFinite(+dob) || dob > day) return null;
  const year = day.getUTCFullYear();
  const birthday = y => Date.UTC(y, dob.getUTCMonth(), dob.getUTCDate());
  const thisYear = birthday(year);
  const next = thisYear < +day ? birthday(year + 1) : thisYear;
  return {
    age: year - dob.getUTCFullYear() - Number(thisYear > +day),
    daysUntil: (next - day) / DAY
  };
}

// Reuse the birthday scan. Only aggregate counts and upcoming birthdays leave this service.
export async function memberOverview(members, day = today()) {
  const stats = { total: 0, gender: {}, gymTime: {}, ages: {} };
  const birthdayMembers = [];
  for await (const member of members) {
    stats.total++;
    const gender = genders.find(value => value.toLowerCase() === member.gender?.trim().toLowerCase());
    const time = member.gym_time?.trim().toLowerCase();
    increment(stats.gender, gender || 'unknown');
    increment(stats.gymTime, gymTimes.includes(time) ? time : 'unknown');

    const birthday = birthdayInfo(member.dob, day);
    const age = birthday?.age ?? member.age;
    increment(stats.ages, Number.isInteger(age) && age >= 0 && age <= 130 ? age : 'unknown');
    if (birthday && birthday.daysUntil <= 30) {
      const { _id, name, image } = member;
      birthdayMembers.push({ _id, name, image, daysUntil: birthday.daysUntil });
    }
  }
  birthdayMembers.sort((a, b) => a.daysUntil - b.daysUntil);
  return { stats, birthdayMembers };
}
