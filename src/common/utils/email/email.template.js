// export const createNumberOtp = () => {
//   return Math.floor(Math.random() * (999999 - 100000 + 1) + 100000);
// };

import { EmailSubjectEnum } from "../../enum/index.js";

// const info = await transporter.sendMail({
//     from: `"My App" <${process.env.EMAIL_USER}>`,
//     to: "user@example.com",
//     subject: "Verify Your Email",

//     html: `
//         <h1>Welcome to My App</h1>

//         <p>
//             Your verification code is:
//         </p>

//         <h2>123456</h2>

//         <p>
//             This code will expire in 5 minutes.
//         </p>
//     `,
// });

export const templates={
    [EmailSubjectEnum.CONFIRM_EMAIL] : (data)=>{
        return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <title>${data.title}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1ebe6;font-family:'Segoe UI',Tahoma,Arial,sans-serif;">

  <!-- preheader (النص اللي بيظهر في preview الإيميل) -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
    Your verification code is ${data.code}
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1ebe6;padding:32px 12px;">
    <tr>
      <td align="center">

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(99,14,43,0.12);">

          <!-- Header -->
          <tr>
            <td align="center" style="background:linear-gradient(135deg,#630E2B 0%,#8f1d45 100%);background-color:#630E2B;padding:36px 24px 30px;">
              <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670702280/Group_35052_icaysu.png" width="90" alt="Logo" style="display:block;margin:0 auto 14px;border:0;">
              <div style="width:48px;height:3px;background-color:#e8c27a;margin:0 auto;border-radius:2px;"></div>
            </td>
          </tr>

          <!-- Title -->
          <tr>
            <td align="center" style="padding:36px 32px 8px;">
              <h1 style="margin:0;font-size:26px;line-height:1.3;color:#630E2B;font-weight:700;">${data.title}</h1>
              <p style="margin:14px 0 0;font-size:15px;line-height:1.7;color:#6b6b6b;">
                Use the code below to verify your email address and complete your sign up.
              </p>
            </td>
          </tr>

          <!-- Code -->
          <tr>
            <td align="center" style="padding:28px 32px 12px;">
              <table role="presentation" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="background-color:#faf5f7;border:2px dashed #630E2B;border-radius:12px;padding:18px 40px;">
                    <span style="font-size:34px;font-weight:700;letter-spacing:10px;color:#630E2B;font-family:'Courier New',monospace;">${data.code}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Note -->
          <tr>
            <td align="center" style="padding:8px 32px 32px;">
              <p style="margin:0;font-size:13px;line-height:1.7;color:#9a9a9a;">
                If you didn't request this code, you can safely ignore this email.<br>
                Never share this code with anyone.
              </p>
            </td>
          </tr>

          <!-- Button -->
          <tr>
            <td align="center" style="padding:0 32px 36px;">
              <a href="http://localhost:4200/#/" target="_blank" style="display:inline-block;background-color:#630E2B;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 30px;border-radius:30px;">
                Visit Website
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="background-color:#faf5f7;padding:26px 24px;border-top:1px solid #f0e3e8;">
              <p style="margin:0 0 14px;font-size:13px;font-weight:600;color:#630E2B;letter-spacing:1px;text-transform:uppercase;">Stay in touch</p>
              <a href="${process.env.facebookLink}" style="text-decoration:none;margin:0 6px;">
                <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group35062_erj5dx.png" width="36" height="36" alt="Facebook" style="border:0;">
              </a>
              <a href="${process.env.instegram}" style="text-decoration:none;margin:0 6px;">
                <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group35063_zottpo.png" width="36" height="36" alt="Instagram" style="border:0;">
              </a>
              <a href="${process.env.twitterLink}" style="text-decoration:none;margin:0 6px;">
                <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group_35064_i8qtfd.png" width="36" height="36" alt="Twitter" style="border:0;">
              </a>
              <p style="margin:16px 0 0;font-size:12px;color:#aaaaaa;">© ${new Date().getFullYear()} All rights reserved.</p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>
</body>
</html>`;
    },
    [EmailSubjectEnum.FORGET_PASSWORD] : (data)=>{
        return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <title>${data.title}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1ebe6;font-family:'Segoe UI',Tahoma,Arial,sans-serif;">

  <!-- preheader -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
    Click the button to reset your password.
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1ebe6;padding:32px 12px;">
    <tr>
      <td align="center">

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(99,14,43,0.12);">

          <!-- Header -->
          <tr>
            <td align="center" style="background:linear-gradient(135deg,#630E2B 0%,#8f1d45 100%);background-color:#630E2B;padding:36px 24px 30px;">
              <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670702280/Group_35052_icaysu.png" width="90" alt="Logo" style="display:block;margin:0 auto 14px;border:0;">
              <div style="width:48px;height:3px;background-color:#e8c27a;margin:0 auto;border-radius:2px;"></div>
            </td>
          </tr>

          <!-- Title -->
          <tr>
            <td align="center" style="padding:36px 32px 8px;">
              <h1 style="margin:0;font-size:26px;line-height:1.3;color:#630E2B;font-weight:700;">${data.title}</h1>
              <p style="margin:14px 0 0;font-size:15px;line-height:1.7;color:#6b6b6b;">
                We received a request to reset your password.<br>
                Click the button below to choose a new one.
              </p>
            </td>
          </tr>

          <!-- Reset Button -->
          <tr>
            <td align="center" style="padding:30px 32px 12px;">
              <a href="${data.link}" target="_blank" style="display:inline-block;background-color:#630E2B;color:#ffffff;text-decoration:none;font-size:16px;font-weight:600;padding:14px 38px;border-radius:30px;">
                Reset Password
              </a>
            </td>
          </tr>

          <!-- Expiry note -->
          <tr>
            <td align="center" style="padding:8px 32px 8px;">
              <p style="margin:0;font-size:13px;color:#9a9a9a;">
                This link will expire in <strong style="color:#630E2B;">10 minutes</strong>.
              </p>
            </td>
          </tr>

          <!-- Fallback link -->
          <tr>
            <td align="center" style="padding:16px 32px 8px;">
              <p style="margin:0;font-size:12px;line-height:1.7;color:#9a9a9a;">
                If the button doesn't work, copy and paste this link into your browser:
              </p>
              <p style="margin:6px 0 0;font-size:12px;word-break:break-all;">
                <a href="${data.link}" style="color:#630E2B;text-decoration:underline;">${data.link}</a>
              </p>
            </td>
          </tr>

          <!-- Security note -->
          <tr>
            <td align="center" style="padding:20px 32px 36px;">
              <p style="margin:0;font-size:13px;line-height:1.7;color:#9a9a9a;">
                If you didn't request a password reset, you can safely ignore this email.<br>
                Your password will not change.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="background-color:#faf5f7;padding:26px 24px;border-top:1px solid #f0e3e8;">
              <p style="margin:0 0 14px;font-size:13px;font-weight:600;color:#630E2B;letter-spacing:1px;text-transform:uppercase;">Stay in touch</p>
              <a href="${process.env.facebookLink}" style="text-decoration:none;margin:0 6px;">
                <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group35062_erj5dx.png" width="36" height="36" alt="Facebook" style="border:0;">
              </a>
              <a href="${process.env.instegram}" style="text-decoration:none;margin:0 6px;">
                <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group35063_zottpo.png" width="36" height="36" alt="Instagram" style="border:0;">
              </a>
              <a href="${process.env.twitterLink}" style="text-decoration:none;margin:0 6px;">
                <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group_35064_i8qtfd.png" width="36" height="36" alt="Twitter" style="border:0;">
              </a>
              <p style="margin:16px 0 0;font-size:12px;color:#aaaaaa;">© ${new Date().getFullYear()} All rights reserved.</p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>
</body>
</html>`;
    }
}

export const verifyEmailTemplate = (data) => {
  return templates[data.subject](data)
};