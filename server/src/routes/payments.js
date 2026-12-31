import crypto from "crypto";
import express from "express";
import { Subscription } from "../models/Subscription.js";
import { MockInterview } from "../models/MockInterview.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

export const FREE_INTERVIEW_LIMIT = 3;

const PLAN_PRICING_INR = {
  monthly: 699, // ₹699 / month
  annual: 559 * 12, // ₹6,708 / year (₹559/month billed yearly)
};

function getRazorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  return {
    keyId,
    keySecret,
    configured: Boolean(keyId && keySecret),
  };
}

router.use(authMiddleware);

router.get("/status", async (req, res) => {
  try {
    const userId = req.user.id;
    const ownerKey = req.user.email || req.user.id;
    const [subscription, interviewCount] = await Promise.all([
      Subscription.findOne({ userId }).lean(),
      MockInterview.countDocuments({
        createdBy: { $in: [ownerKey, userId] },
      }),
    ]);

    const isPro =
      subscription?.plan === "pro" && subscription?.status === "active";
    const { keyId, configured } = getRazorpayConfig();

    return res.json({
      plan: isPro ? "pro" : "free",
      isPro,
      interviewCount,
      freeLimit: FREE_INTERVIEW_LIMIT,
      remainingFree: isPro
        ? null
        : Math.max(0, FREE_INTERVIEW_LIMIT - interviewCount),
      limitReached: !isPro && interviewCount >= FREE_INTERVIEW_LIMIT,
      razorpayConfigured: configured,
      keyId: configured ? keyId : null,
      subscription: subscription
        ? {
            plan: subscription.plan,
            billing: subscription.billing,
            amount: subscription.amount,
            purchasedAt: subscription.purchasedAt,
            razorpayPaymentId: subscription.razorpayPaymentId,
          }
        : null,
    });
  } catch (err) {
    console.error("Payment status error:", err);
    return res.status(500).json({ error: "Failed to fetch subscription status" });
  }
});

router.post("/create-order", async (req, res) => {
  try {
    const { keyId, keySecret, configured } = getRazorpayConfig();
    if (!configured) {
      return res.status(503).json({
        error:
          "Razorpay test keys are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to server/.env.",
        code: "RAZORPAY_NOT_CONFIGURED",
      });
    }

    const billing = req.body?.billing === "annual" ? "annual" : "monthly";
    const displayAmount = PLAN_PRICING_INR[billing];
    const amountInPaise = displayAmount * 100;

    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const receipt = `aim_${req.user.id.slice(-8)}_${Date.now()}`;

    const rzpResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: "INR",
        receipt,
        notes: {
          userId: req.user.id,
          email: req.user.email || "",
          plan: "pro",
          billing,
        },
      }),
    });

    const orderData = await rzpResponse.json().catch(() => ({}));
    if (!rzpResponse.ok) {
      console.error("Razorpay create-order failed:", orderData);
      return res.status(502).json({
        error:
          orderData?.error?.description ||
          "Failed to create Razorpay order. Check your test API keys.",
      });
    }

    return res.json({
      orderId: orderData.id,
      amount: orderData.amount,
      currency: orderData.currency,
      keyId,
      billing,
      displayAmount,
    });
  } catch (err) {
    console.error("Create order error:", err);
    return res
      .status(500)
      .json({ error: err.message || "Failed to initiate payment" });
  }
});

router.post("/verify", async (req, res) => {
  try {
    const { keySecret, configured } = getRazorpayConfig();
    if (!configured) {
      return res.status(503).json({
        error: "Razorpay test keys are not configured in server/.env.",
      });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      billing,
    } = req.body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: "Missing Razorpay payment fields" });
    }

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigBuf = Buffer.from(razorpay_signature, "utf8");
    const expectedBuf = Buffer.from(expectedSignature, "utf8");

    if (
      sigBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return res.status(400).json({ error: "Invalid payment signature" });
    }

    const planBilling = billing === "annual" ? "annual" : "monthly";
    const amount = PLAN_PRICING_INR[planBilling];

    const updated = await Subscription.findOneAndUpdate(
      { userId: req.user.id },
      {
        userId: req.user.id,
        email: req.user.email,
        plan: "pro",
        billing: planBilling,
        amount,
        currency: "INR",
        status: "active",
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        purchasedAt: new Date(),
      },
      { upsert: true, new: true }
    );

    return res.json({
      success: true,
      plan: "pro",
      isPro: true,
      subscription: {
        plan: updated.plan,
        billing: updated.billing,
        amount: updated.amount,
        purchasedAt: updated.purchasedAt,
        razorpayPaymentId: updated.razorpayPaymentId,
      },
    });
  } catch (err) {
    console.error("Verify payment error:", err);
    return res.status(500).json({ error: "Failed to verify payment" });
  }
});

export default router;
