// Dark "Members" bar above the dashboard table, with Add Member and Search buttons.
import { Plus, Search, Users } from "lucide-react";

export default function MembersToolbar({ onAddMember, onSearch }) {
  return (
    <div className="dashboard-toolbar rounded-t-2xl border px-4 py-5 sm:p-6">
      {/* MOBILE VIEW */}
      <div className="sm:hidden space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 dashboard-members-icon rounded-full flex items-center justify-center">
              <Users size={17} strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-white">Members</h2>
              <p className="text-xs leading-[13.5px] text-(--muted)">Manage your gym</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onAddMember}
            className="staff-primary min-h-11 px-2 py-3 text-xs flex items-center justify-center gap-2 active:opacity-80 [--primary:#2563eb] [--primary-hover:#1d4ed8] [--primary-foreground:#ffffff]"
          >
            <Plus size={15} strokeWidth={1.75} className="shrink-0" />
            Add Member
          </button>
          <button
            onClick={onSearch}
            className="staff-secondary min-h-11 px-2 py-3 text-xs flex items-center justify-center gap-2 active:opacity-80"
          >
            <Search size={15} strokeWidth={1.75} className="shrink-0" />
            Search
          </button>
        </div>
      </div>

      {/* DESKTOP VIEW */}
      <div className="hidden sm:flex items-center justify-between gap-2">
        <div className="flex items-center gap-4">
          <div className="size-12 shrink-0 dashboard-members-icon rounded-full flex items-center justify-center">
            <Users size={20} strokeWidth={1.75} />
          </div>
          <div>
            <h2 className="text-xl leading-8 font-semibold tracking-tight text-white">Members</h2>
            <p className="text-[13px] leading-[15px] text-(--muted)">Manage your gym community</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onSearch}
            className="staff-secondary px-3 lg:px-5 min-h-11 py-2.5 text-[13px] leading-5 lg:text-sm whitespace-nowrap flex items-center gap-2 active:opacity-80"
          >
            <Search size={17} strokeWidth={1.75} className="shrink-0" />
            Search Members
          </button>
          <button
            onClick={onAddMember}
            className="staff-primary px-3 lg:px-5 min-h-11 py-2.5 text-[13px] leading-5 lg:text-sm whitespace-nowrap flex items-center gap-2 active:opacity-80 [--primary:#2563eb] [--primary-hover:#1d4ed8] [--primary-foreground:#ffffff]"
          >
            <Plus size={17} strokeWidth={1.75} className="shrink-0" />
            Add New Member
          </button>
        </div>
      </div>
    </div>
  );
}
