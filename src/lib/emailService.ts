import { RSVP_APPS_SCRIPT_URL } from './firebase';

export type WeddingEmailRequest =
  | {
      type: 'lama';
      coupleNames: string;
      guestName: string;
      email: string;
      adultCount: number;
      childCount: number;
      notes: string;
    }
  | {
      type: 'massage';
      coupleNames: string;
      guestName: string;
      email: string;
      personCount: number;
      preferredWindow: string;
      notes: string;
    }
  | {
      type: 'song_wish';
      coupleNames: string;
      guestName: string;
      email: string;
      artist: string;
      title: string;
      note: string;
    }
  | {
      type: 'guestbook';
      coupleNames: string;
      guestName: string;
      email: string;
      relation: string;
      message: string;
    };

export interface WeddingEmailResult {
  sent: boolean;
  guestConfirmationSent: boolean;
  errorText?: string;
}

export async function sendWeddingFormEmail(
  payload: WeddingEmailRequest,
): Promise<WeddingEmailResult> {
  if (!RSVP_APPS_SCRIPT_URL) {
    return {
      sent: false,
      guestConfirmationSent: false,
      errorText: 'Der E-Mail-Dienst ist noch nicht verbunden.',
    };
  }

  try {
    const response = await fetch(RSVP_APPS_SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    const data = (await response.json().catch(() => ({}))) as {
      ok?: boolean;
      type?: string;
      guestConfirmationSent?: boolean;
      guestError?: string;
      error?: string;
    };

    if (response.ok && data.ok && data.type === payload.type) {
      return {
        sent: true,
        guestConfirmationSent: Boolean(data.guestConfirmationSent),
        errorText: data.guestError || undefined,
      };
    }

    if (data.type !== payload.type) {
      return {
        sent: false,
        guestConfirmationSent: false,
        errorText:
          'Das Google-Script muss noch einmalig auf die neueste Version aktualisiert werden.',
      };
    }

    return {
      sent: false,
      guestConfirmationSent: false,
      errorText: data.error || 'E-Mail konnte gerade nicht automatisch zugestellt werden.',
    };
  } catch {
    return {
      sent: false,
      guestConfirmationSent: false,
      errorText: 'Keine Verbindung zum E-Mail-Dienst.',
    };
  }
}
