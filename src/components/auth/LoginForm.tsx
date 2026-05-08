
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";
import { useUser } from "@/contexts/UserContext";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const LoginForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useUser();
  const navigate = useNavigate();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    
    try {
      const success = await login(data.username, data.password);
      if (!success) {
        toast.error("Invalid credentials");
        return;
      }
      toast.success("Login successful!");
      navigate("/");
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Login failed. Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md w-full p-6 bg-white rounded-lg shadow-sm">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold">Welcome to EventSphere</h1>
        <p className="text-gray-600 mt-2">Sign in to your account or create a new one</p>
      </div>
      
      <div className="flex gap-2 mb-6">
        <Link
          to="/login"
          className="flex-1 py-2 text-center bg-eventPurple-100 text-eventPurple-700 font-medium rounded-md"
        >
          Login
        </Link>
        <Link
          to="/register"
          className="flex-1 py-2 text-center border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Register
        </Link>
      </div>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="username"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Username</FormLabel>
                <FormControl>
                  <Input placeholder="Your username" {...field} />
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
                  <Input type="password" placeholder="Your password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <div className="text-right">
            <Link to="/forgot-password" className="text-sm text-eventPurple-600 hover:underline">
              Forgot your password?
            </Link>
          </div>
          
          <Button
            type="submit"
            className="w-full bg-eventPurple-400 hover:bg-eventPurple-500"
            disabled={isLoading}
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </Button>
        </form>
      </Form>
    </div>
  );
};

export default LoginForm;
