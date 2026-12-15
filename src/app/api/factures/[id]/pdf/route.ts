import { NextResponse } from "next/server";
import { getSessionContext } from "@/server/auth";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getSessionContext();
  const url = new URL(request.url);
  const target = new URL(`/factures/${params.id}/imprimer`, url.origin);

  if (!session?.org) {
    const login = new URL("/login", url.origin);
    login.searchParams.set("next", target.pathname);
    return NextResponse.redirect(login);
  }

  return NextResponse.redirect(target);
}
