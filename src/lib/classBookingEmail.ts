import { sendResendEmail } from "@/lib/resendEmail";

const KAKAO = "https://open.kakao.com/o/gSHJ3aOi";

function esc(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function isEmail(s: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
}

function siteBase() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "https://kajakorean.com").replace(
    /\/$/,
    "",
  );
}

function wrap(title: string, bodyHtml: string) {
  return `
    <div style="font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial; line-height: 1.55; color: #1d1d1f; max-width: 560px;">
      <h2 style="margin: 0 0 12px; font-size: 18px;">${esc(title)}</h2>
      ${bodyHtml}
      <p style="margin: 18px 0 0; font-size: 13px; color: #6e6e73;">Questions? Message me on KakaoTalk: <a href="${KAKAO}">${KAKAO}</a></p>
      <p style="margin: 8px 0 0; font-size: 13px; color: #6e6e73;">— Minjae, Kaja Korean</p>
    </div>
  `.trim();
}

export function trialStudentConfirmation(args: {
  name: string;
  slotLabel: string;
  levelLabel: string;
}) {
  const subject = "Your free Korean trial request";
  const text = [
    `Hi ${args.name},`,
    "",
    "We received your free 30-minute 1:1 Korean trial request.",
    "",
    `When: ${args.slotLabel} KST`,
    `Level: ${args.levelLabel}`,
    "",
    "This email confirms we got your request. I will follow up with the call details.",
    "",
    `Questions: ${KAKAO}`,
    "",
    "— Minjae, Kaja Korean",
  ].join("\n");
  const html = wrap(
    "Your free trial request is in",
    `
      <p style="margin: 0 0 14px;">Hi ${esc(args.name)},</p>
      <p style="margin: 0 0 14px;">We received your free 30-minute 1:1 Korean trial request.</p>
      <p style="margin: 0 0 6px;"><b>When</b>: ${esc(args.slotLabel)} KST</p>
      <p style="margin: 0 0 14px;"><b>Level</b>: ${esc(args.levelLabel)}</p>
      <p style="margin: 0;">This email confirms we got your request. I will follow up with the call details.</p>
    `,
  );
  return { subject, text, html };
}

export function paidBookingConfirmation(args: {
  name: string;
  timeLabel: string;
  durationMin: number;
  bookingKey: string;
  joinUrl: string;
  meetUrl?: string;
}) {
  const minutes = args.durationMin === 50 ? 60 : 30;
  const subject = "Your Korean session is booked";
  const meet = (args.meetUrl ?? "").trim();
  const text = [
    `Hi ${args.name || "there"},`,
    "",
    `Your ${minutes}-minute 1:1 Korean session with Minjae is booked.`,
    "",
    `Time: ${args.timeLabel}`,
    `Booking code: ${args.bookingKey}`,
    `Join: ${args.joinUrl}`,
    ...(meet ? [`Google Meet: ${meet}`] : []),
    "",
    "This email is your confirmation. Save the join link for the session.",
    "",
    `Questions: ${KAKAO}`,
    "",
    "— Minjae, Kaja Korean",
  ].join("\n");
  const html = wrap(
    "Your Korean session is booked",
    `
      <p style="margin: 0 0 14px;">Hi ${esc(args.name || "there")},</p>
      <p style="margin: 0 0 14px;">Your ${minutes}-minute 1:1 Korean session with Minjae is booked.</p>
      <p style="margin: 0 0 6px;"><b>Time</b>: ${esc(args.timeLabel)}</p>
      <p style="margin: 0 0 6px;"><b>Booking code</b>: ${esc(args.bookingKey)}</p>
      <p style="margin: 0 0 14px;"><b>Join</b>: <a href="${esc(args.joinUrl)}">${esc(args.joinUrl)}</a></p>
      ${
        meet
          ? `<p style="margin: 0 0 14px;"><b>Google Meet</b>: <a href="${esc(meet)}">${esc(meet)}</a></p>`
          : ""
      }
      <p style="margin: 0;">This email is your confirmation. Save the join link for the session.</p>
    `,
  );
  return { subject, text, html };
}

export function bookingJoinUrl(bookingKey: string) {
  return `${siteBase()}/join/${encodeURIComponent(bookingKey)}`;
}

export async function sendStudentConfirmation(args: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}) {
  const to = args.to.trim().toLowerCase();
  if (!isEmail(to)) return false;
  await sendResendEmail({
    to,
    subject: args.subject,
    html: args.html,
    text: args.text,
    replyTo: args.replyTo,
  });
  return true;
}
