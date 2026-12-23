// Shared vibrant full-color SVG brand marks (height: 12–14px)
export const COMPANY_NAMES: string[] = [
  "Google",
  "Amazon",
  "Meta",
  "Microsoft",
  "Apple",
  "Bloomberg",
  "Adobe",
  "Uber",
  "Oracle",
  "Goldman Sachs",
  "Flipkart",
  "Atlassian",
  "LinkedIn",
  "Netflix",
  "Nvidia",
  "Salesforce",
  "PayPal",
  "Stripe",
  "Walmart",
  "ByteDance"
];

const LOGO_SVGS: Record<string, string> = {
  "Google": "<svg viewBox=\"0 0 24 24\" height=\"12.5\" width=\"12.5\" aria-label=\"Google\" role=\"img\"><path fill=\"#4285F4\" d=\"M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z\"/><path fill=\"#34A853\" d=\"M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z\"/><path fill=\"#FBBC05\" d=\"M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z\"/><path fill=\"#EA4335\" d=\"M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z\"/></svg>",
  "Amazon": "<svg viewBox=\"0 0 46 18\" height=\"12.5\" aria-label=\"Amazon\" role=\"img\"><text x=\"0\" y=\"11\" font-family=\"Inter, sans-serif\" font-size=\"10.6\" font-weight=\"800\" fill=\"#111827\" letter-spacing=\"-0.35\">amazon</text><path d=\"M4.5 13.7c8.6 3.2 19.6 3.2 28.8-.3\" fill=\"none\" stroke=\"#FF9900\" stroke-width=\"1.65\" stroke-linecap=\"round\"/><path d=\"M31.4 12.1l2.9 1-1.1 2.6\" fill=\"none\" stroke=\"#FF9900\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
  "Meta": "<svg viewBox=\"0 0 30 16\" height=\"12\" aria-label=\"Meta\" role=\"img\"><defs><linearGradient id=\"metaGrad\" x1=\"0%\" y1=\"50%\" x2=\"100%\" y2=\"50%\"><stop offset=\"0%\" stop-color=\"#0081FB\"/><stop offset=\"100%\" stop-color=\"#0064E0\"/></linearGradient></defs><path d=\"M3.5 12.2C1.9 10.6 1.7 6.8 3.5 4.6 5 2.7 7.5 2.5 9.6 4.4c1.8 1.6 3.4 4.3 5.2 6.6 1.6 2.1 3.9 3.2 6.1 2.8 3-.5 5-3.4 5-6.4 0-3-1.8-5.4-4.5-5.4-2.2 0-3.9 1.4-5.5 3.7\" fill=\"none\" stroke=\"url(#metaGrad)\" stroke-width=\"2.35\" stroke-linecap=\"round\"/><path d=\"M14.3 7.5c-1.9 3.1-3.7 6.2-6.4 6.4-1.9.1-3.5-.6-4.5-1.7\" fill=\"none\" stroke=\"#0081FB\" stroke-width=\"2.35\" stroke-linecap=\"round\"/></svg>",
  "Microsoft": "<svg viewBox=\"0 0 24 24\" height=\"12\" width=\"12\" aria-label=\"Microsoft\" role=\"img\"><rect x=\"1\" y=\"1\" width=\"9.5\" height=\"9.5\" fill=\"#F25022\"/><rect x=\"13.5\" y=\"1\" width=\"9.5\" height=\"9.5\" fill=\"#7FBA00\"/><rect x=\"1\" y=\"13.5\" width=\"9.5\" height=\"9.5\" fill=\"#00A4EF\"/><rect x=\"13.5\" y=\"13.5\" width=\"9.5\" height=\"9.5\" fill=\"#FFB900\"/></svg>",
  "Apple": "<svg viewBox=\"0 0 20 24\" height=\"13\" width=\"11\" aria-label=\"Apple\" role=\"img\"><defs><clipPath id=\"appleClip\"><path d=\"M16.12 12.64c-.02-2.25 1.84-3.34 1.92-3.39-1.05-1.53-2.68-1.74-3.26-1.76-1.39-.14-2.71.82-3.41.82-.71 0-1.8-.8-2.96-.78-1.52.02-2.92.89-3.7 2.25-1.58 2.74-.4 6.8 1.13 9.02.75 1.09 1.65 2.31 2.82 2.27 1.13-.05 1.56-.73 2.93-.73 1.37 0 1.75.73 2.95.71 1.22-.02 1.99-1.11 2.74-2.2.86-1.26 1.22-2.48 1.24-2.54-.03-.01-2.38-.91-2.4-3.67zM13.88 5.95c.62-.76 1.04-1.81.93-2.86-.9.04-1.99.6-2.63 1.35-.58.67-1.08 1.74-.95 2.77 1 .08 2.02-.51 2.65-1.26z\"/></clipPath></defs><g clip-path=\"url(#appleClip)\"><rect x=\"0\" y=\"0\" width=\"20\" height=\"8.5\" fill=\"#61BB46\"/><rect x=\"0\" y=\"8.5\" width=\"20\" height=\"2.7\" fill=\"#FDB827\"/><rect x=\"0\" y=\"11.2\" width=\"20\" height=\"2.7\" fill=\"#F5821F\"/><rect x=\"0\" y=\"13.9\" width=\"20\" height=\"2.7\" fill=\"#E03A3E\"/><rect x=\"0\" y=\"16.6\" width=\"20\" height=\"2.7\" fill=\"#963D97\"/><rect x=\"0\" y=\"19.3\" width=\"20\" height=\"5\" fill=\"#009DDC\"/></g></svg>",
  "Bloomberg": "<svg viewBox=\"0 0 60 14\" height=\"11.5\" aria-label=\"Bloomberg\" role=\"img\"><text x=\"0\" y=\"11\" font-family=\"Inter, sans-serif\" font-size=\"10.4\" font-weight=\"800\" fill=\"#2800D7\" letter-spacing=\"-0.35\">Bloomberg</text></svg>",
  "Adobe": "<svg viewBox=\"0 0 24 22\" height=\"12\" width=\"13\" aria-label=\"Adobe\" role=\"img\"><path fill=\"#FA0F00\" d=\"M14.8 1H23v20L14.8 1zM9.2 1H1v20L9.2 1zM12 8.4L17.2 21h-3.4l-1.5-3.8H9.1L12 8.4z\"/></svg>",
  "Uber": "<svg viewBox=\"0 0 38 14\" height=\"11.5\" aria-label=\"Uber\" role=\"img\"><circle cx=\"4\" cy=\"7.5\" r=\"3.2\" fill=\"#06C167\"/><text x=\"10\" y=\"11.2\" font-family=\"Inter, sans-serif\" font-size=\"10.8\" font-weight=\"800\" fill=\"#09090B\" letter-spacing=\"-0.3\">Uber</text></svg>",
  "Oracle": "<svg viewBox=\"0 0 46 14\" height=\"11\" aria-label=\"Oracle\" role=\"img\"><rect x=\"1\" y=\"2.4\" width=\"15.5\" height=\"9.2\" rx=\"4.6\" fill=\"none\" stroke=\"#F80000\" stroke-width=\"2.3\"/><text x=\"19.5\" y=\"10.7\" font-family=\"Inter, sans-serif\" font-size=\"8.6\" font-weight=\"800\" fill=\"#C74634\" letter-spacing=\"0.4\">ORCL</text></svg>",
  "Goldman Sachs": "<svg viewBox=\"0 0 24 18\" height=\"12\" aria-label=\"Goldman Sachs\" role=\"img\"><rect x=\"0.5\" y=\"0.5\" width=\"23\" height=\"17\" rx=\"2.5\" fill=\"#7399C6\"/><text x=\"12\" y=\"12.6\" text-anchor=\"middle\" font-family=\"Georgia, serif\" font-size=\"10.2\" font-weight=\"700\" fill=\"#FFFFFF\" letter-spacing=\"-0.4\">GS</text></svg>",
  "Flipkart": "<svg viewBox=\"0 0 20 20\" height=\"12.5\" width=\"12.5\" aria-label=\"Flipkart\" role=\"img\"><rect x=\"2\" y=\"5\" width=\"16\" height=\"13.5\" rx=\"2.6\" fill=\"#2874F0\"/><path d=\"M6.5 5.5V4.2a3.5 3.5 0 017 0v1.3\" fill=\"none\" stroke=\"#FFE500\" stroke-width=\"1.9\"/><text x=\"10\" y=\"15.3\" text-anchor=\"middle\" font-family=\"Inter, sans-serif\" font-size=\"10.5\" font-weight=\"800\" font-style=\"italic\" fill=\"#FFE500\">f</text></svg>",
  "Atlassian": "<svg viewBox=\"0 0 22 22\" height=\"12\" width=\"12\" aria-label=\"Atlassian\" role=\"img\"><path fill=\"#2684FF\" d=\"M7.2 10.6c-.4-.5-1-.4-1.3.1L1.2 20c-.2.5.1 1 .6 1h6.5c.4 0 .7-.2.9-.6 1.4-2.8.6-6.9-2-9.8z\"/><path fill=\"#0052CC\" d=\"M11.6 1.5c-1.8 2.8-2 6.3-.4 9.3l3.6 9.6c.1.4.5.6.9.6h5.5c.5 0 .9-.5.6-1L12.9 1.5c-.3-.6-1-.6-1.3 0z\"/></svg>",
  "LinkedIn": "<svg viewBox=\"0 0 20 20\" height=\"12\" width=\"12\" aria-label=\"LinkedIn\" role=\"img\"><rect x=\"1\" y=\"1\" width=\"18\" height=\"18\" rx=\"3.2\" fill=\"#0A66C2\"/><text x=\"10\" y=\"14.6\" text-anchor=\"middle\" font-family=\"Inter, sans-serif\" font-size=\"12\" font-weight=\"800\" fill=\"#FFFFFF\" letter-spacing=\"-0.4\">in</text></svg>",
  "Netflix": "<svg viewBox=\"0 0 18 22\" height=\"12.5\" width=\"10.5\" aria-label=\"Netflix\" role=\"img\"><rect x=\"2.5\" y=\"1\" width=\"4\" height=\"20\" fill=\"#B20710\"/><rect x=\"11.5\" y=\"1\" width=\"4\" height=\"20\" fill=\"#B20710\"/><polygon points=\"2.5,1 6.5,1 15.5,21 11.5,21\" fill=\"#E50914\"/></svg>",
  "Nvidia": "<svg viewBox=\"0 0 24 18\" height=\"12\" aria-label=\"Nvidia\" role=\"img\"><path d=\"M1.5 9c2.7-4 6.5-6 10.5-6 4 0 7.8 2 10.5 6-2.7 4-6.5 6-10.5 6-4 0-7.8-2-10.5-6z\" fill=\"#76B900\" fill-opacity=\"0.16\" stroke=\"#76B900\" stroke-width=\"1.9\"/><circle cx=\"12\" cy=\"9\" r=\"3\" fill=\"#76B900\"/></svg>",
  "Salesforce": "<svg viewBox=\"0 0 28 18\" height=\"12\" aria-label=\"Salesforce\" role=\"img\"><path fill=\"#00A1E0\" d=\"M21.8 16H7.2a5 5 0 01-.8-9.9 6.2 6.2 0 0111.7-1.4A4.6 4.6 0 0121.8 16z\"/></svg>",
  "PayPal": "<svg viewBox=\"0 0 26 20\" height=\"12\" aria-label=\"PayPal\" role=\"img\"><text x=\"1\" y=\"15\" font-family=\"Inter, sans-serif\" font-size=\"14\" font-weight=\"900\" font-style=\"italic\" fill=\"#003087\">P</text><text x=\"8\" y=\"15.8\" font-family=\"Inter, sans-serif\" font-size=\"13.5\" font-weight=\"900\" font-style=\"italic\" fill=\"#009CDE\">P</text></svg>",
  "Stripe": "<svg viewBox=\"0 0 36 14\" height=\"11.5\" aria-label=\"Stripe\" role=\"img\"><text x=\"0\" y=\"11\" font-family=\"Inter, sans-serif\" font-size=\"11.4\" font-weight=\"800\" fill=\"#635BFF\" letter-spacing=\"-0.4\">stripe</text></svg>",
  "Walmart": "<svg viewBox=\"0 0 22 22\" height=\"12.5\" width=\"12.5\" aria-label=\"Walmart\" role=\"img\"><g stroke=\"#FFC220\" stroke-width=\"2.6\" stroke-linecap=\"round\"><line x1=\"11\" y1=\"2.2\" x2=\"11\" y2=\"6.6\"/><line x1=\"11\" y1=\"15.4\" x2=\"11\" y2=\"19.8\"/><line x1=\"3.4\" y1=\"6.6\" x2=\"7.2\" y2=\"8.8\"/><line x1=\"14.8\" y1=\"13.2\" x2=\"18.6\" y2=\"15.4\"/><line x1=\"18.6\" y1=\"6.6\" x2=\"14.8\" y2=\"8.8\"/><line x1=\"7.2\" y1=\"13.2\" x2=\"3.4\" y2=\"15.4\"/></g></svg>",
  "ByteDance": "<svg viewBox=\"0 0 20 20\" height=\"12\" width=\"12\" aria-label=\"ByteDance\" role=\"img\"><rect x=\"2\" y=\"3\" width=\"3\" height=\"14\" rx=\"1\" fill=\"#325AB4\"/><rect x=\"6.5\" y=\"7\" width=\"3\" height=\"10\" rx=\"1\" fill=\"#3C8CFF\"/><rect x=\"11\" y=\"5\" width=\"3\" height=\"12\" rx=\"1\" fill=\"#00C6B2\"/><rect x=\"15.5\" y=\"2\" width=\"3\" height=\"15\" rx=\"1\" fill=\"#78E6DC\"/></svg>"
};

export function CompanyLogo({ name, size = "sm" }: { name: string; size?: "sm" | "md" }) {
  const svg = LOGO_SVGS[name];
  if (!svg) return null;
  const cls = size === "md" ? "inline-flex h-4 items-center [&>svg]:h-3.5 [&>svg]:w-auto" : "inline-flex h-3.5 items-center [&>svg]:h-3 [&>svg]:w-auto";
  return <span title={name} className={cls} dangerouslySetInnerHTML={{ __html: svg }} />;
}
