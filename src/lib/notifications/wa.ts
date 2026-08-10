export async function sendWANotification(
  phone: string,
  registrationNumber: string,
  fullName: string
): Promise<boolean> {
  const message = `Assalamu'alaikum Wr. Wb. Bapak/Ibu ${fullName},

Terima kasih telah mendaftar paket Umroh bersama Ashr Tour.
Pendaftaran Anda telah berhasil dicatat.

*Nomor Registrasi:* ${registrationNumber}

Tim konsultan kami akan segera menghubungi Anda untuk verifikasi dokumen dan petunjuk pembayaran DP.

Wassalamu'alaikum Wr. Wb.
Ashr Tour`;

  try {
    const fonnteToken = process.env.FONNTE_API_TOKEN;
    if (!fonnteToken) {
      console.log(
        ' [MOCK WA NOTIFICATION] Sent to:',
        phone,
        '\nContent:',
        message
      );
      return true;
    }

    const response = await fetch('https://api.fonnte.com/send', {
      method: 'POST',
      headers: {
        Authorization: fonnteToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        target: phone,
        message,
      }),
    });

    return response.ok;
  } catch (error) {
    console.error('Error sending WA notification:', error);
    return false;
  }
}
