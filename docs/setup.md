# Setup: accounts, settings and tests

Forms and storage work on Netlify without any account or key. Everything else below is built and stays off until its settings exist. The site says so plainly: the assistant gives labelled saved answers, voice explains that it isn’t connected, and an alert is recorded as “not set up”.

Add the values in **Netlify > your project > Project configuration > Environment variables**, then redeploy. Use the names in [`.env.example`](../.env.example). Mark keys, tokens and passwords as secret. To test on a preview first, give the values to the *Deploy Previews* context only.

## The full list

| Feature | Account you need | Variables | Works without it? |
| --- | --- | --- | --- |
| Enquiry forms and storage | Netlify (already in use) | None | Yes. Saved in Netlify Blobs. |
| Reading enquiries at `/owner` | None | `OWNER_PASSWORD`, `SESSION_SECRET` | Enquiries are saved, and you can see them under Blobs in Netlify. The page stays closed. |
| Assistant, typed | OpenAI API project with billing | `ASSISTANT_OPENAI_API_KEY` | Saved answers, clearly labelled |
| Assistant, voice | The same OpenAI project, with Realtime access | The same key | Visitors are told to type |
| WhatsApp alerts | Meta business portfolio, Meta app with WhatsApp, a sending number, an approved template | `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_API_VERSION`, `WHATSAPP_RECIPIENT`, `WHATSAPP_TEMPLATE_NAME`, `WHATSAPP_TEMPLATE_LANGUAGE` | Alert recorded as “not set up” |
| WhatsApp delivery status | The same Meta app | `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET` | Alerts show “accepted”, never “delivered” |
| Email alerts | Resend, and a domain you own | `RESEND_API_KEY`, `NOTIFY_EMAIL_FROM`, `NOTIFY_EMAIL_TO` | Alert recorded as “not set up” |

Alerts from the last seven days are sent once a channel is set up on the live site.

## 1. Owner page

1. Choose a password of 12 characters or more and save it as `OWNER_PASSWORD`.
2. Save a long random string as `SESSION_SECRET`, for example the output of `openssl rand -base64 32`.
3. Redeploy and open `/owner`. You can read every enquiry and conversation, see each alert’s status, send an alert again, or delete a record.

## 2. AI assistant

1. In the OpenAI platform, create a project for this site and add billing.
2. Set a monthly budget and an alert for that project. The limits in `.env.example` cap messages and calls per day, and a call ends after five minutes, but the budget is your real safety net.
3. Create an API key for the project and save it as `ASSISTANT_OPENAI_API_KEY`. The code uses this name on purpose: Netlify can add an `OPENAI_API_KEY` of its own, and that must not switch the assistant on by itself.
4. Redeploy and test on the preview:
   - Ask “What is the difference between C2C and C2H?” in English, then in Hindi and Hinglish.
   - Ask for his salary expectations. The assistant should offer to pass the question on.
   - Say “I need two Java engineers”. A draft should appear, and nothing should be sent until you confirm it.
   - Press **Talk to the assistant**, allow the microphone, interrupt it while it speaks, type during the call, mute, and end the call.
   - Try voice on a real iPhone and an Android phone.
5. If a call fails to start, open the function log for `voice-start` in Netlify. A 400 from the provider usually means that a model name isn’t available to your project. `ASSISTANT_VOICE_MODEL` and `ASSISTANT_TRANSCRIBE_MODEL` can be changed without touching the code. The transcription model in particular still needs this first live test.

## 3. WhatsApp alerts

The alerts come **to** you, so the sending number must be a different one from your own WhatsApp number.

1. In Meta for Developers, create a business app and add WhatsApp. Meta gives you a test number, which is enough for the first test.
2. Add your own number as a recipient and confirm the code Meta sends you.
3. Create this message template. Category **Utility**, name `portfolio_alert`, language **English**:

   ```
   New message from your portfolio website.

   Type: {{1}}
   From: {{2}}
   Details: {{3}}
   Contact: {{4}}
   Reference: {{5}}

   Full record: {{6}}

   Sign in with your owner password to read it.
   ```

   Sample values for the review: `Client enquiry`, `Asha Rao, Example Ltd`, `Contract developers, 2 people`, `asha@example.com`, `CL-EXAMPLE`, `https://your-site.example/owner?id=CL-EXAMPLE`.
4. Copy the phone number ID and the Graph API version from the app’s **API Setup** page.
5. Create a system user with access to the app and a long-lived token that has `whatsapp_business_messaging`. The token on the API Setup page expires within a day.
6. For delivery status, open **WhatsApp > Configuration**, set the callback URL to `https://<your live site>/api/whatsapp`, enter the same text as `WHATSAPP_VERIFY_TOKEN`, and subscribe to `messages`. Save the app secret as `WHATSAPP_APP_SECRET`.
7. Send one enquiry from the site and open it in `/owner`. “Accepted” means that Meta took the request. Only “delivered” or “read” means that it arrived.

## 4. Email alerts

1. Create a Resend account and verify a domain you own by adding the DNS records it shows. A Gmail address can’t be the sender.
2. Create an API key that can only send. Save it as `RESEND_API_KEY`.
3. Set `NOTIFY_EMAIL_FROM` to an address on that domain and `NOTIFY_EMAIL_TO` to your inbox.
4. Send one enquiry and check the inbox and the spam folder. The status here stops at “accepted”, so your inbox is the confirmation.

## Things to know

- **Previews keep separate records.** Test enquiries on a preview never mix with real ones.
- **Timed jobs run only on the live site.** Every five minutes they retry failed alerts, group assistant questions into one alert, end overdue calls and delete conversations older than 90 days. On a preview, alerts for a form are still sent straight away.
- **Enquiries stay until you delete them** on the owner page. The site tells visitors to email you if they want theirs removed.
- **Audio is not stored** by this site. It goes straight from the browser to the provider during a call. Written transcripts are saved.
- **One alert for each event.** A double click, a retry or a repeated webhook can’t create a second one.
- **Turning things off:** remove the variable and redeploy. The assistant returns to saved answers and the forms keep working.
