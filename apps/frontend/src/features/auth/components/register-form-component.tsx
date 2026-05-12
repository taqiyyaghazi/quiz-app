import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button-component";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form-component";
import { Input } from "@/components/ui/input-component";
import { useToast } from "@/hooks/use-toast";
import {
  registerSchema,
  RegisterValues,
  ApiError,
  AUTH_ERROR_CODES,
} from "../types/auth-types";
import { registerUser } from "../api/auth-api";

export const RegisterForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const mutation = useMutation<null, ApiError, RegisterValues>({
    mutationFn: registerUser,
    onSuccess: () => {
      toast({
        title: "Registration successful",
        description: "Your account has been created.",
      });
      navigate("/");
    },
    onError: (error: ApiError) => {
      if (error.code === AUTH_ERROR_CODES.EMAIL_ALREADY_REGISTERED) {
        form.setError("email", {
          message: "Email already registered",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description:
            error.message || "Something went wrong. Please try again.",
        });
      }
    },
  });

  function onSubmit(values: RegisterValues) {
    mutation.mutate(values);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="john@example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="pr-10"
                    {...field}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 focus:outline-none"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending ? "Registering..." : "Register"}
        </Button>

        <div className="text-center text-sm text-slate-500 mt-4">
          Already have an account?{" "}
          <Button
            type="button"
            variant="link"
            className="p-0 h-auto font-semibold text-primary"
            onClick={() => navigate("/")}
          >
            Login
          </Button>
        </div>
      </form>
    </Form>
  );
};
