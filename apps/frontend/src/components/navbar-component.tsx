import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth, logoutUser } from "@/features/auth";
import { QUERY_KEYS } from "@/config";
import { Button } from "./ui/button-component";
import { Menu } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu-component";

export function Navbar() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: user } = useAuth();

  const logoutMutation = useMutation({
    mutationFn: logoutUser,
    onSuccess: () => {
      queryClient.setQueryData(QUERY_KEYS.auth.me(), null);
      queryClient.removeQueries({ queryKey: QUERY_KEYS.auth.me() });
      navigate("/", { replace: true });
    },
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <nav className="border-b bg-white">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link id="nav-logo" to="/" className="text-xl font-bold tracking-tight">
          QuizApp
        </Link>

        {user && (
          <>
            {/* Desktop View */}
            <div className="hidden md:flex items-center space-x-6">
              <div className="flex flex-col items-end">
                <span className="text-sm font-medium leading-none">
                  {user.name}
                </span>
                <span className="text-xs text-slate-500">{user.email}</span>
              </div>
              <Button
                id="nav-logout-desktop"
                variant="outline"
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
              >
                Log Out
              </Button>
            </div>

            {/* Mobile View */}
            <div className="md:block hidden md:!hidden">
              {/* Just a hack to keep tailwind classes simple without warning */}
            </div>
            <div className="md:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user.name}
                      </p>
                      <p className="text-xs leading-none text-slate-500">
                        {user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    id="nav-logout-mobile"
                    className="text-red-600 cursor-pointer focus:text-red-600 focus:bg-red-50"
                    onClick={handleLogout}
                    disabled={logoutMutation.isPending}
                  >
                    Log Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </>
        )}
      </div>
    </nav>
  );
}
