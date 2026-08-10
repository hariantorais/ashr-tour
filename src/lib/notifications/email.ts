export async function sendEmailNotification(
  email: string,
  registrationNumber: string,
  fullName: string
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.log(
      ` [MOCK EMAIL NOTIFICATION] Sent to: ${email} | RegNo: ${registrationNumber}`
    );
    return true;
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Ashr Tour <no-reply@ashrtour.com>',
        to: [email],
        subject: `Konfirmasi Pendaftaran Umroh - ${registrationNumber}`,
        html: `
          <h2>Konfirmasi Pendaftaran Ashr Tour</h2>
          <p>Assalamu'alaikum <strong>${fullName}</strong>,</p>
          <p>Pendaftaran Anda dengan nomor registrasi <strong>${registrationNumber}</strong> telah berhasil kami terima.</p>
          <p>Silakan tunggu verifikasi dokumen dari tim operasional kami.</p>
        `,
      }),
    });

    return res.ok;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}
