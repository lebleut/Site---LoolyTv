import { redirect } from "@/i18n/navigation";

type Props = { params: Promise<{ locale: string }> };

/** Accounts are not open yet. Watching works without sign-in. */
export default async function SignInPage({ params }: Props) {
  const { locale } = await params;
  redirect({ href: "/watch", locale });
}
