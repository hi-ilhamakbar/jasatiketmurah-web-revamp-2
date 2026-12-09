import { createElement, type ComponentType } from "react";
import { australia, indonesia, japan, turkey, uae, type VisaConfig } from "@/components/visa/visaConfigs";

export type RouteMeta = {
  /** URL path, always with a trailing slash, exactly as on the legacy site. */
  path: string;
  title: string;
  description?: string;
  noindex?: boolean;
  canonical?: string;
  themeColor?: string;
  load: () => Promise<ComponentType>;
};

const visa = (config: VisaConfig) => async () => {
  const { VisaApplication } = await import("@/components/visa/VisaApplication");
  return function VisaPage() {
    return createElement(VisaApplication, { config });
  };
};

export const routes: RouteMeta[] = [
  {
    path: "/",
    title: "Jasa Tiket Murah | Pesan Perjalanan Anda",
    description: "Pesan tiket pesawat, hotel, tour, visa, dan transfer bersama Jasa Tiket Murah.",
    canonical: "https://jasatiketmurah.com/",
    themeColor: "#0D1B2A",
    load: () => import("@/pages/Home").then((m) => m.default),
  },
  {
    path: "/inspiration/",
    title: "Inspirasi Perjalanan | Jasa Tiket Murah",
    description: "Inspirasi perjalanan domestik dan internasional dari Jasa Tiket Murah.",
    load: () => import("@/pages/Inspiration").then((m) => m.default),
  },
  {
    path: "/about/",
    title: "Tentang Kami | Jasa Tiket Murah",
    description: "Tentang Jasa Tiket Murah, partner perjalanan domestik dan internasional.",
    load: () => import("@/pages/About").then((m) => m.default),
  },
  {
    path: "/contact/",
    title: "Hubungi Kami | Jasa Tiket Murah",
    description: "Hubungi tim Jasa Tiket Murah untuk bantuan perjalanan dan pesanan Anda.",
    load: () => import("@/pages/Contact").then((m) => m.default),
  },
  {
    path: "/privacy/",
    title: "Kebijakan Privasi | Jasa Tiket Murah",
    load: () => import("@/pages/Legal").then((m) => m.Privacy),
  },
  {
    path: "/terms/",
    title: "Syarat dan Ketentuan | Jasa Tiket Murah",
    load: () => import("@/pages/Legal").then((m) => m.Terms),
  },
  {
    path: "/charter/",
    title: "Private Jet Charter | Jasa Tiket Murah",
    description: "Ajukan kebutuhan Private Jet Charter bersama Jasa Tiket Murah.",
    load: () => import("@/pages/Charter").then((m) => m.default),
  },
  {
    path: "/group-booking/",
    title: "Group Booking | Jasa Tiket Murah",
    description: "Ajukan group booking penerbangan bersama Jasa Tiket Murah.",
    load: () => import("@/pages/GroupBooking").then((m) => m.default),
  },
  {
    path: "/multi-city/",
    title: "Penerbangan Multi-kota | Jasa Tiket Murah",
    description: "Rencanakan penerbangan multi-kota bersama Jasa Tiket Murah.",
    load: () => import("@/pages/MultiCity").then((m) => m.default),
  },
  {
    path: "/results/",
    title: "Hasil Pencarian | Jasa Tiket Murah",
    noindex: true,
    load: () => import("@/pages/Results").then((m) => m.default),
  },
  {
    path: "/checkout/",
    title: "Checkout | Jasa Tiket Murah",
    noindex: true,
    load: () => import("@/pages/Checkout").then((m) => m.default),
  },
  {
    path: "/order-confirmation/",
    title: "Pesanan Diterima | Jasa Tiket Murah",
    noindex: true,
    load: () => import("@/pages/OrderConfirmation").then((m) => m.default),
  },
  {
    path: "/airport-lounge/",
    title: "Airport Lounge Voucher | Jasa Tiket Murah",
    description: "Kirim voucher akses airport lounge kepada pelanggan.",
    load: () => import("@/pages/AirportLounge").then((m) => m.default),
  },
  {
    path: "/visa/",
    title: "Visa | Jasa Tiket Murah",
    description: "Layanan visa internasional Jasa Tiket Murah.",
    load: () => import("@/pages/VisaCatalogue").then((m) => m.default),
  },
  { path: "/visa/AE/", title: "UAE Visa | Jasa Tiket Murah", description: "Ajukan visa Uni Emirat Arab bersama Jasa Tiket Murah.", load: visa(uae) },
  { path: "/visa/AU/", title: "Visa Australia | Jasa Tiket Murah", description: "Ajukan visa Australia bersama Jasa Tiket Murah.", load: visa(australia) },
  { path: "/visa/ID/", title: "Visa Indonesia | Jasa Tiket Murah", description: "Ajukan visa Indonesia bersama Jasa Tiket Murah.", load: visa(indonesia) },
  { path: "/visa/JP/", title: "Visa Jepang | Jasa Tiket Murah", description: "Ajukan visa Jepang bersama Jasa Tiket Murah.", load: visa(japan) },
  { path: "/visa/TR/", title: "Visa Turki | Jasa Tiket Murah", description: "Ajukan visa Turki bersama Jasa Tiket Murah.", load: visa(turkey) },
];

/** The route for a browser path: `/about`, `/about/` and `/about/index.html` all name the same page. */
export function findRoute(pathname: string): RouteMeta | undefined {
  let path = pathname.replace(/index\.html$/, "");
  if (!path.endsWith("/")) path += "/";
  return routes.find((route) => route.path === path);
}

const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export function headFor(route: RouteMeta): string {
  return [
    route.description && `<meta name="description" content="${escape(route.description)}" />`,
    route.noindex && `<meta name="robots" content="noindex" />`,
    route.themeColor && `<meta name="theme-color" content="${route.themeColor}" />`,
    route.canonical && `<link rel="canonical" href="${route.canonical}" />`,
    `<link rel="icon" type="image/png" href="/assets/favicon.png" />`,
    `<link rel="preconnect" href="https://fonts.googleapis.com" />`,
    `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />`,
    `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" />`,
    `<title>${escape(route.title)}</title>`,
  ]
    .filter(Boolean)
    .join("\n    ");
}
