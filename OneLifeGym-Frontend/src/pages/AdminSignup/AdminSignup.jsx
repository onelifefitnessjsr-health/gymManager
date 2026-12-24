import { Link } from "react-router-dom";
import GymSignupForm from "./components/GymSignupForm";

export default function AdminSignup() {
  return (
    <main className="min-h-screen bg-gray-900 px-4 py-8 flex items-center justify-center text-white">
      <div className="w-full max-w-md rounded-xl border border-gray-700 p-6 shadow-lg">
        <h1 className="text-center text-2xl font-bold">Create new gym account</h1>
        <GymSignupForm />
        <Link to="/dashboardpanel" className="block text-center text-sm text-blue-300 underline">Back to Trainer Login</Link>
      </div>
    </main>
  );
}
