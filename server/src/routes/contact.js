import express from "express";
import nodemailer from "nodemailer";
import { ContactMessage } from "../models/ContactMessage.js";

const router = express.Router();

const OWNER_EMAIL = process.env.CONTACT_TO_EMAIL || "jasanifenil18@gmail.com";

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getTransporter() {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!user || !pass) return null;

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
}

router.post("/", async (req, res) => {
  try {
    const { name, email, topic = "General", message } = req.body || {};
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanTopic = String(topic || "General").trim().slice(0, 60);
    const cleanMessage = String(message || "").trim();

    if (cleanName.length < 2) {
      return res.status(400).json({ error: "Please enter your name" });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: "Please enter a valid email address" });
    }
    if (cleanMessage.length < 10) {
      return res
        .status(400)
        .json({ error: "Message must be at least 10 characters" });
    }
    if (cleanMessage.length > 1500) {
      return res
        .status(400)
        .json({ error: "Message must be under 1500 characters" });
    }

    let emailSent = false;
    const transporter = getTransporter();

    if (transporter) {
      try {
        await transporter.sendMail({
          from: `"Kovai Contact" <${process.env.SMTP_USER}>`,
          to: OWNER_EMAIL,
          replyTo: `"${cleanName}" <${cleanEmail}>`,
          subject: `[Kovai • ${cleanTopic}] New message from ${cleanName}`,
          text: [
            `New Contact Message on Kovai`,
            `--------------------------------`,
            `Name: ${cleanName}`,
            `Email: ${cleanEmail}`,
            `Topic: ${cleanTopic}`,
            ``,
            `Message:`,
            cleanMessage,
          ].join("\n"),
          html: `
            <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
              <div style="background: #4845D2; color: #ffffff; padding: 20px 24px;">
                <h2 style="margin: 0; font-size: 20px;">Kovai. — New Contact Message</h2>
                <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.9;">Topic: ${escapeHtml(cleanTopic)}</p>
              </div>
              <div style="padding: 24px; background: #ffffff; color: #111827;">
                <p style="margin: 0 0 8px; font-size: 14px;"><strong>From:</strong> ${escapeHtml(cleanName)}</p>
                <p style="margin: 0 0 16px; font-size: 14px;"><strong>Email:</strong> <a href="mailto:${escapeHtml(cleanEmail)}" style="color: #4845D2;">${escapeHtml(cleanEmail)}</a></p>
                <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 14px; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(cleanMessage)}</div>
                <p style="margin: 18px 0 0; font-size: 12px; color: #6b7280;">Hit Reply to respond directly to ${escapeHtml(cleanName)}.</p>
              </div>
            </div>
          `,
        });
        emailSent = true;
      } catch (mailErr) {
        console.error("SMTP email delivery failed:", mailErr.message);
      }
    }

    const saved = await ContactMessage.create({
      name: cleanName.slice(0, 100),
      email: cleanEmail.slice(0, 150),
      topic: cleanTopic,
      message: cleanMessage.slice(0, 1500),
      emailSent,
    });

    return res.status(201).json({
      success: true,
      id: saved._id,
      emailSent,
      ownerEmail: OWNER_EMAIL,
    });
  } catch (err) {
    console.error("Contact form error:", err);
    return res
      .status(500)
      .json({ error: "Could not send message. Please try again." });
  }
});

export default router;
