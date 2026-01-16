import { isAuthenticatedNextjs } from "@convex-dev/auth/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Briefcase,
  ChevronRight,
  LayoutDashboard,
  Users,
  Zap,
} from "lucide-react";

export default async function Home() {
  if (await isAuthenticatedNextjs()) {
    redirect("/dashboard/pipeline");
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground transition-colors duration-300">
      {/* Header */}
      <header className="px-4 lg:px-6 h-16 flex items-center border-b bg-card">
        <div className="flex items-center gap-2 font-bold text-xl">
          <Briefcase className="h-6 w-6 text-primary" />
          <span>Pipeline</span>
        </div>
        <nav className="ml-auto flex gap-4 sm:gap-6 items-center">
          <Link
            className="text-sm font-medium hover:underline underline-offset-4"
            href="/signin"
          >
            Log In
          </Link>
          <Link href="/signin">
            <Button size="sm">Get Started</Button>
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-muted/40 animate-in fade-in zoom-in duration-500">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none">
                  Master Your Job Search
                </h1>
                <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
                  Track every application, interview, and follow-up in one
                  unified pipeline. Stop using spreadsheets and start landing
                  offers.
                </p>
              </div>
              <div className="space-x-4">
                <Link href="/signin">
                  <Button size="lg" className="h-11 px-8 rounded-full">
                    Get Started for Free
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 bg-background">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="grid gap-6 lg:grid-cols-3 lg:gap-12">
              <Card className="border-none shadow-none bg-transparent">
                <CardHeader>
                  <LayoutDashboard className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>Kanban Pipeline</CardTitle>
                  <CardDescription>
                    Visualize your job search process. Drag and drop
                    applications through stages from "Applied" to "Offer".
                  </CardDescription>
                </CardHeader>
              </Card>
              <Card className="border-none shadow-none bg-transparent">
                <CardHeader>
                  <Users className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>Contact Management</CardTitle>
                  <CardDescription>
                    Keep track of recruiters and hiring managers. Associate
                    contacts with specific companies and roles.
                  </CardDescription>
                </CardHeader>
              </Card>
              <Card className="border-none shadow-none bg-transparent">
                <CardHeader>
                  <Zap className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>
                    Instantly log interviews, set reminders, and take notes.
                    Never miss a follow-up email again.
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 bg-primary text-primary-foreground">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                  Ready to land your dream job?
                </h2>
                <p className="mx-auto max-w-[700px] text-primary-foreground/80 md:text-xl">
                  Join thousands of job seekers who organized their search with
                  Pipeline.
                </p>
              </div>
              <div className="space-x-4">
                <Link href="/signin">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="h-11 px-8 rounded-full"
                  >
                    Sign Up Now
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t font-light text-xs text-muted-foreground bg-card">
        <p>© 2026 Pipeline. All rights reserved.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link className="hover:underline underline-offset-4" href="#">
            Terms of Service
          </Link>
          <Link className="hover:underline underline-offset-4" href="#">
            Privacy
          </Link>
        </nav>
      </footer>
    </div>
  );
}
