import { useNavigate } from 'react-router-dom';
import ErrorCard from "./components/ErrorCard";

export default function ErrorPage() {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <ErrorCard onBack={() => navigate("/")} />
    </div>
  );
}
