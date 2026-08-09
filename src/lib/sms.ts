import { createServerFn } from "@tanstack/react-start";
import twilio from "twilio";

// These should be configured in your environment variables (.env)
const TWILIO_SID = process.env.TWILIO_SID || "";
const TWILIO_TOKEN = process.env.TWILIO_TOKEN || "";
const TWILIO_PHONE = process.env.TWILIO_PHONE || "";

export const sendMatchSms = createServerFn({ method: "POST" })
  .validator((data: { ngoPhone: string; hostName: string; foodType: string; meals: number }) => data)
  .handler(async ({ data }) => {
    try {
      const client = twilio(TWILIO_SID, TWILIO_TOKEN);
      
      const message = await client.messages.create({
        body: `🍽️ SurplusSetu Alert: ${data.hostName} has ${data.meals} meals of ${data.foodType} available for immediate pickup! Check your NGO dashboard to accept.`,
        from: TWILIO_PHONE,
        to: data.ngoPhone, // Will try to send to the NGO's phone
      });
      
      console.log("SMS sent successfully! SID:", message.sid);
      return { success: true, sid: message.sid };
    } catch (error: any) {
      // The failsafe: if Twilio rejects the number because of trial constraints,
      // we catch the error, log it on the server, and return success: false gracefully.
      console.error("Twilio SMS failed (this is expected for unverified numbers):", error.message);
      return { success: false, error: error.message };
    }
  });
