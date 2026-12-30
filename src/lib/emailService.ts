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
    }
  | {
      type: 'photo';
      coupleNames: string;
      guestName: string;
      email: string;
      fileCount: number;
      attachments?: Array<{
        name: string;
        mimeType: string;
        dataBase64: string;
      }>;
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

  const controller = new AbortController();
  const timeoutMs = payload.type === 'photo' ? 45000 : 25000;
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(RSVP_APPS_SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const rawText = await response.text().catch(() => '');
    let data: {
      ok?: boolean;
      type?: string;
      guestConfirmationSent?: boolean;
      guestError?: string;
      error?: string;
    } = {};

    if (rawText) {
      try {
        data = JSON.parse(rawText) as typeof data;
      } catch {
        return {
          sent: false,
          guestConfirmationSent: false,
          errorText: `Unerwartete Antwort vom E-Mail-Dienst (HTTP ${response.status}). Bitte versuche es in einem Moment erneut oder prüfe „Ausführungen“ in Google Apps Script.`,
        };
      }
    }

    if (response.ok && data.ok && data.type === payload.type) {
      return {
        sent: true,
        guestConfirmationSent: Boolean(data.guestConfirmationSent),
        errorText: data.guestError || undefined,
      };
    }

    if (data.error) {
      return {
        sent: false,
        guestConfirmationSent: false,
        errorText: data.error,
      };
    }

    if (response.ok && data.ok && data.type !== payload.type) {
      return {
        sent: false,
        guestConfirmationSent: false,
        errorText:
          'Das Google-Script hat als altes RSVP-Skript geantwortet und muss einmalig auf die neueste Version aktualisiert werden.',
      };
    }

    return {
      sent: false,
      guestConfirmationSent: false,
      errorText: `E-Mail konnte gerade nicht automatisch zugestellt werden (HTTP ${response.status}).`,
    };
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === 'AbortError';
    return {
      sent: false,
      guestConfirmationSent: false,
      errorText: isTimeout
        ? 'Der E-Mail-Dienst hat zu lange gebraucht (Zeitüberschreitung). Bitte prüfe ggf. dein Postfach oder versuche es erneut.'
        : 'Keine Verbindung zum E-Mail-Dienst.',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
