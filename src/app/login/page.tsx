import { Button } from "@/components/ui/button";
import { users } from "@/lib/users";

export default function Login() {
  return (
    <main>
      <h1>Sign in</h1>
      <p className="text-muted">This login is a stand-in: pick a demo user. A real app puts its auth provider here.</p>
      <form action="/api/login" method="post">
        {users.map((user) => (
          <Button key={user.id} name="userId" value={user.id}>
            Sign in as {user.name} ({user.org})
          </Button>
        ))}
      </form>
    </main>
  );
}
