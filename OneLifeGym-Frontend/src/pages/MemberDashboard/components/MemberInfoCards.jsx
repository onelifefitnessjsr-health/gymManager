// "Member Info" (serial no, name, phone, email) and "Additional Details"
// (every other profile field) cards on the member dashboard.
import { motion } from "motion/react";
import {
  User as UserIcon, Mail, Phone, ShieldCheck, Hash, Clock,
  Users, MapPin, Cake, ChevronRight,
} from "lucide-react";
import { gymTimeLabels } from "@/config/member.config";
import { fmtDate, fmtVal } from "@/utils/subscriptionDisplay";

// Shown in "Member Info"
const PRIMARY_KEYS = new Set(["serial_no", "roll_no", "name", "email", "phone_number", "username"]);
// Never shown
const SKIP_KEYS = new Set([
  "height", "weight", "age", "blood_group", "aadhar_number", "_id", "__v", "gym_id", "subscriptions", "image", "role",
  "is_approved", "is_banned", "createdAt", "updatedAt", "password",
]);

// Label, icon and formatting for known extra fields; unknown ones use their key.
const FIELD_META = {
  dob: { label: "Date of Birth", icon: <Cake className="w-3 h-3" />, fmt: fmtDate },
  gender: { label: "Gender", icon: <Users className="w-3 h-3" /> },
  gym_time: { label: "Gym time", icon: <Clock className="w-3 h-3" />, fmt: (value) => gymTimeLabels[value] || "—" },
  address: { label: "Address", icon: <MapPin className="w-3 h-3" /> },
};

function PrimaryRow({ icon, label, value, isEmail }) {
  return (
    <div className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
      <div className="w-7 h-7 rounded-lg bg-zinc-800 border border-white/5 flex items-center justify-center text-zinc-500 flex-shrink-0">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[9px] font-black uppercase tracking-[0.25em] text-zinc-600">{label}</p>
        <p className={`text-sm font-semibold text-zinc-200 ${isEmail ? "truncate" : ""}`}>{value}</p>
      </div>
    </div>
  );
}

function SecondaryRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-1.5 py-1.5 border-b border-white/[0.04] last:border-0">
      <span className="text-zinc-600 mt-0.5 flex-shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="text-[8px] font-black uppercase tracking-[0.2em] text-zinc-600 leading-none mb-0.5">
          {label}
        </p>
        <p className="text-xs font-medium text-zinc-300 truncate">{value}</p>
      </div>
    </div>
  );
}

export default function MemberInfoCards({ member: u }) {
  const secondaryFields = Object.entries(u).filter(([k]) => !PRIMARY_KEYS.has(k) && !SKIP_KEYS.has(k));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1 }}
        className="rounded-2xl border border-white/5 bg-zinc-900/50 backdrop-blur-xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">
            Member Info
          </h2>
          <span className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
            <ShieldCheck className="w-2.5 h-2.5" />
            Verified
          </span>
        </div>

        <div className="space-y-3">
          <PrimaryRow icon={<Hash className="w-3.5 h-3.5" />} label="Member ID" value={fmtVal(u.serial_no || u.roll_no)} />
          <PrimaryRow icon={<UserIcon className="w-3.5 h-3.5" />} label="Name" value={fmtVal(u.name)} />
          <PrimaryRow icon={<Phone className="w-3.5 h-3.5" />} label="Phone" value={fmtVal(u.phone_number)} />
          <PrimaryRow icon={<Mail className="w-3.5 h-3.5" />} label="Email" value={fmtVal(u.email)} isEmail />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.18 }}
        className="rounded-2xl border border-white/5 bg-zinc-900/30 backdrop-blur-xl p-4"
      >
        <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-600 mb-3">
          Additional Details
        </h2>

        {secondaryFields.length === 0 ? (
          <p className="text-zinc-700 text-xs uppercase tracking-wider font-bold py-4 text-center">
            No additional data
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-x-3 gap-y-2">
            {secondaryFields.map(([key, val]) => {
              const meta = FIELD_META[key];
              return (
                <SecondaryRow
                  key={key}
                  icon={meta?.icon || <ChevronRight className="w-3 h-3" />}
                  label={meta?.label || key.replace(/_/g, " ")}
                  value={meta?.fmt ? meta.fmt(val) : fmtVal(val)}
                />
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}
