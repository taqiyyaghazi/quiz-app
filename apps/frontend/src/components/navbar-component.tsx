import { Link } from "react-router-dom";

export function Navbar() {
  return (
    <nav className="border-b">
      <div className="container mx-auto px-4 h-16 flex items-center">
        <Link to="/" className="text-xl font-bold tracking-tight">
          QuizApp
        </Link>
      </div>
    </nav>
  );
}
