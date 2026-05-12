import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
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
import { loginSchema, LoginValues, ApiError, AUTH_ERROR_CODES } from "../types/auth-types";
import { loginUser } from "../api/auth-api";

export const LoginForm = () => {
  const { toast } = useToast();
  const navigate = useNavigate();

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const mutation = useMutation<any, ApiError, LoginValues>({
    mutationFn: loginUser,
    onSuccess: () => {
      toast({
        title: "Login successful",
        description: "Welcome back!",
      });
      navigate("/dashboard");
    },
    onError: (error: ApiError) => {
      if (error.code === AUTH_ERROR_CODES.INVALID_CREDENTIALS) {
        form.setError("email", {
          message: "Email or password incorrect",
        });
        form.setError("password", {
          message: "Email or password incorrect",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: error.message || "Something went wrong. Please try again.",
        });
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
                <Input type="password" placeholder="••••••••" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="submit"
          className="w-full"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? "Logging in..." : "Log in"}
        </Button>
      </form>
    </Form>
  );
};
