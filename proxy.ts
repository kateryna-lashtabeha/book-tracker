import { NextResponse } from "next/server";
import { auth } from "@/auth";

export default auth((req) => {
  console.log("[proxy]", req.method, req.nextUrl.pathname);

  if (!req.auth) {
    return NextResponse.redirect(new URL("/", req.nextUrl));
  }

  const response = NextResponse.next();

  response.headers.set("x-book-tracker", "hello-from-proxy");

  return response;
});

export const config = {
  matcher: ["/library", "/stats"],
};
