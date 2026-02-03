import { useStore } from "@/lib/store";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const { login } = useStore();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const success = await login(email, password);
      if (success) {
        toast({
          title: "Welcome back!",
          description: "You have successfully logged in.",
        });
        setLocation("/dashboard");
      } else {
        toast({
          variant: "destructive",
          title: "Login Failed",
          description: "Invalid credentials. Try the demo accounts",
        });
      }
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: "Unable to reach server",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-secondary/10">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-serif font-bold text-center">Urban Track AI</CardTitle>
          <CardDescription className="text-center">
            Log in to access your certified profile and project history
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="m@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="bg-primary/5 p-3 rounded-md text-xs text-muted-foreground">
              <p className="font-bold mb-1">Demo Accounts:</p>
              <ul className="list-disc list-inside">
                <li>elena@example.com / password123</li>
                <li>marcus@example.com / password123</li>
              </ul>
            </div>
            <div className="bg-primary/5 p-3 rounded-md text-xs text-muted-foreground">
              <p className="font-bold mb-1">Demo Accounts:</p>
              <ul className="list-disc list-inside">
                <li>elena@example.com</li>
                <li>marcus@example.com</li>
              </ul>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button className="w-full" type="submit" disabled={loading}>
              {loading ? "Verifying Credentials..." : "Sign In"}
            </Button>
            <div className="text-center text-sm text-muted-foreground">
              Need certification?{" "}
              <Link href="/register">
                <a className="text-primary hover:underline font-medium">Join Network</a>
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
