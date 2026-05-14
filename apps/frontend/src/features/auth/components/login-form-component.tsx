import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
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
import { PasswordInput } from "@/components/ui/password-input-component";
import { useToast } from "@/hooks/use-toast";
import {
  loginSchema,
  LoginValues,
  ApiError,
  AUTH_ERROR_CODES,
} from "../types/auth-types";
import { loginUser } from "../api/auth-api";

export const LoginForm = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const mutation = useMutation<null, ApiError, LoginValues>({
    mutationFn: loginUser,
    onSuccess: () => {
      toast({
        title: "Login successful",
        description: "Welcome back!",
      });
      const returnTo = searchParams.get("returnTo") || "/dashboard";
      navigate(returnTo);
    },
    onError: (error: ApiError) => {
      switch (error.code) {
        case AUTH_ERROR_CODES.USER_NOT_FOUND:
          form.setError("email", {
            message: "Email not registered",
          });
          break;
        case AUTH_ERROR_CODES.INVALID_CREDENTIALS:
          form.setError("password", {
            message: "Invalid password",
          });
          break;
        default:
          toast({
            variant: "destructive",
            title: "Error",
            description:
              error.message || "Something went wrong. Please try again.",
          });
          break;
      }
    },
  });

  function onSubmit(values: LoginValues) {
    mutation.mutate(values);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                <PasswordInput placeholder="••••••••" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending ? "Logging in..." : "Log in"}
        </Button>
      </form>
    </Form>
  );
};
