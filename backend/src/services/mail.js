import nodemailer from "nodemailer";

function clientUrl() {
  const raw = (process.env.CLIENT_URL || "https://iims-five.vercel.app").split(",")[0];
  return String(raw).trim().replace(/\/$/, "");
}

export function getClientUrl() {
  return clientUrl();
}

function hasSmtp() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function sendMail({ to, subject, html, text }) {
  if (!hasSmtp()) {
    console.log("[mail:dev]", { to, subject, text: text || html });
    return { sent: false, logged: true };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || "false") === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    html,
    text,
  });

  return { sent: true, logged: false };
}

export function includeDevLinks() {
  return !hasSmtp() || process.env.NODE_ENV !== "production";
}
