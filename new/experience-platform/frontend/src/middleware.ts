export { default } from "next-auth/middleware";

export const config = {
  matcher: ["/batches/:path*", "/hosts/:path*", "/corrections/:path*", "/history/:path*", "/users/:path*"],
};
