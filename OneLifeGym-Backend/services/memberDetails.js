import cloudinary from '../config/cloudinary.js';
import { check, parseDay, today, RequestError } from './planTerms.js';

const genders = ['Male', 'Female', 'Couple', 'Other', 'Prefer not to say'];
const gymTimes = ['morning', 'afternoon', 'evening'];
export const pendingFields = 'name image serial_no email phone_number address dob gender gym_time requestedPlan createdAt updatedAt is_approved whatsappOptIn';
export const profileFields = pendingFields + ' enrolledAt age height weight blood_group is_banned subscriptions';

const editable = ['name', 'gender', 'address', 'phone_number', 'email', 'dob', 'gym_time'];

export function memberDetails(input, { required = false } = {}) {
  const fields = {};
  for (const key of editable) {
    if (input[key] === undefined) continue;
    check(typeof input[key] === 'string', 'Enter valid member details.');
    fields[key] = input[key].trim();
  }
  if (required || 'name' in fields) check(fields.name && fields.name.length <= 120, 'Enter a name up to 120 characters.');
  if (required || 'gender' in fields) check(genders.includes(fields.gender), 'Choose a gender.');
  if (required || 'address' in fields) check(fields.address && fields.address.length <= 500, 'Enter an address up to 500 characters.');
  if (fields.phone_number) check(/^\d{10}$/.test(fields.phone_number), 'Enter a 10-digit mobile number.');
  if (fields.email) {
    fields.email = fields.email.toLowerCase();
    check(fields.email.length <= 254 && /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(fields.email), 'Enter a valid email.');
  }
  if (fields.gym_time) check(gymTimes.includes(fields.gym_time), 'Choose a valid gym time.');
  if ('dob' in fields) {
    if (fields.dob.includes('/')) fields.dob = fields.dob.split('/').reverse().join('-');
    fields.dob = fields.dob ? parseDay(fields.dob, 'Enter a valid date of birth.') : null;
    if (fields.dob) check(fields.dob <= today(), 'Enter a valid birth date.');
  }
  return fields;
}

function photoError(message, httpStatus) {
  return new RequestError(message, httpStatus, 'image');
}

// Check the declared type against the file signature before contacting storage.
// Cloudinary validates the decoded format and re-encodes the photo.
function photoSignature({ buffer, mimetype }) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
  switch (mimetype) {
    case 'image/jpeg': return buffer.subarray(0, 3).toString('hex') === 'ffd8ff';
    case 'image/png': return buffer.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
    case 'image/webp': return buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
    case 'image/gif': return /^GIF8[79]a$/.test(buffer.toString('ascii', 0, 6));
    case 'image/avif':
    case 'image/heic':
    case 'image/heif': return /^ftyp(avif|avis|heic|heix|mif1|hevc)$/.test(buffer.toString('ascii', 4, 12));
    default: return false;
  }
}

export async function uploadMemberPhoto(file, maxMB) {
  if (!photoSignature(file) || file.size !== file.buffer.length || file.size > maxMB * 1024 * 1024 || !file.size) {
    throw photoError('Choose a valid profile photo up to ' + maxMB + ' MB, or remove it to continue.', 400);
  }
  const { cloud_name, api_key, api_secret } = cloudinary.config();
  if (!cloud_name || !api_key || !api_secret) {
    throw photoError('Profile photo storage is not configured. Remove the photo to save without it.', 503);
  }
  try {
    const url = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'gym-members', resource_type: 'image', timeout: 15000,
          allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'heic', 'heif'],
          transformation: [{ width: 1600, height: 1600, crop: 'limit' }], format: 'jpg' },
        (error, result) => {
          if (error) reject(error);
          else resolve(result?.secure_url);
        }
      );
      stream.once('error', reject);
      stream.end(file.buffer);
    });
    if (typeof url === 'string' && url.startsWith('https://')) return url;
  } catch (error) {
    const status = Number(error?.http_code ?? error?.statusCode);
    if ([400, 415, 422].includes(status)) {
      throw photoError('The profile photo could not be read. Choose another image or remove the photo.', 422);
    }
    if ([401, 403].includes(status)) {
      throw photoError('Profile photo storage rejected its credentials. Remove the photo to save, or contact the administrator.', 503);
    }
  }
  throw photoError('Profile photo storage is unavailable. Remove the photo to save, or try again shortly.', 503);
}
