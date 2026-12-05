import { NoteIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { demoUsers } from "@/db/tenant-db";

export default function Login() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <NoteIcon className="mb-2 size-8 text-primary" />
          <CardTitle>Sign in to Notes</CardTitle>
          <CardDescription>This login is a stand-in: pick a demo user. A real app puts its auth provider here.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action="/api/login" method="post" className="flex flex-col gap-2">
            {demoUsers().map((user) => (
              <Button key={user.id} variant="outline" size="lg" name="userId" value={user.id}>
                <span className="flex w-full items-center gap-3 text-left">
                  <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    {user.name[0]}
                  </span>
                  <span className="flex flex-col">
                    <span>{user.name}</span>
                    <span className="text-xs font-normal text-muted-foreground">{user.org}</span>
                  </span>
                </span>
              </Button>
            ))}
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
