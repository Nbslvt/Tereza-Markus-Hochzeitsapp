// Google Apps Script für die Hochzeits-App (Tereza & Markus)
// Unterstützt alle Formulare mit GmailApp (zuverlässig inkl. SPF/DKIM & "Gesendet"-Ordner):
// - Zusagen (Standard / RSVP)
// - Lamaspaziergang (type: "lama")
// - Massage (type: "massage")
// - Musikwunsch (type: "song_wish")
// - Digitales Gästebuch (type: "guestbook")
// - Hochzeitsfotos (type: "photo")
//
// Aktualisierung (gleiche /exec-URL behalten!):
// 1. Auf https://script.google.com dein Projekt öffnen und den gesamten Code ersetzen.
// 2. Speichern (Strg+S / Diskette).
// 3. Oben rechts auf "Bereitstellen" -> "Bereitstellungen verwalten" -> Stift-Symbol (Bearbeiten).
// 4. Bei "Version": "Neue Version" wählen -> "Bereitstellen" klicken.

const ADMIN_EMAIL = 'lechthaler100@gmail.com';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function cleanText(value, maxLen) {
  return String(value || '').trim().slice(0, maxLen);
}

function singleLine(value, maxLen) {
  return cleanText(value, maxLen).replace(/[\r\n]+/g, ' ');
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function sendPairAndGuestEmails(type, coupleNames, guestEmail, adminSubject, adminBody, guestSubject, guestBody, adminAttachments) {
  const adminOptions = {
    name: coupleNames + ' (Hochzeits-App)',
    replyTo: guestEmail,
  };
  if (adminAttachments && adminAttachments.length > 0) {
    adminOptions.attachments = adminAttachments;
  }
  GmailApp.sendEmail(ADMIN_EMAIL, adminSubject, adminBody, adminOptions);

  let guestConfirmationSent = false;
  let guestError = '';
  try {
    GmailApp.sendEmail(guestEmail, guestSubject, guestBody, {
      name: coupleNames,
      replyTo: ADMIN_EMAIL,
    });
    guestConfirmationSent = true;
  } catch (err) {
    guestError = String(err && err.message ? err.message : err);
  }

  return jsonResponse({
    ok: true,
    type: type,
    guestConfirmationSent: guestConfirmationSent,
    guestError: guestError || undefined,
  });
}

function handleLama(data) {
  const guestName = singleLine(data.guestName, 100);
  const guestEmail = singleLine(data.email, 160);
  const coupleNames = singleLine(data.coupleNames || 'Tereza & Markus', 80);
  const adultCount = Math.max(0, Math.min(4, Math.round(Number(data.adultCount) || 0)));
  const childCount = Math.max(0, Math.min(4, Math.round(Number(data.childCount) || 0)));
  const notes = cleanText(data.notes, 240);

  if (!guestName || !EMAIL_REGEX.test(guestEmail) || adultCount + childCount < 1) {
    return jsonResponse({ ok: false, type: 'lama', error: 'Bitte Name, gültige E-Mail und mindestens 1 Person angeben.' });
  }

  const lines = [
    'Aktivität: Lamaspaziergang (Samstag, 28.08.2027 · 10:00 – 11:30 Uhr)',
    'Name: ' + guestName,
    'E-Mail: ' + guestEmail,
    'Erwachsene: ' + adultCount,
    'Kinder: ' + childCount,
  ];
  if (notes) lines.push('Hinweis: ' + notes);
  const summary = lines.join('\n');

  return sendPairAndGuestEmails(
    'lama',
    coupleNames,
    guestEmail,
    'Lamaspaziergang: ' + guestName + ' (' + adultCount + ' Erw., ' + childCount + ' Ki.)',
    'Neue Anmeldung für den Lamaspaziergang:\n\n' + summary,
    'Bestätigung Lamaspaziergang – Hochzeit ' + coupleNames,
    'Hallo ' + guestName + ',\n\nvielen Dank für eure Anmeldung zum Lamaspaziergang auf der FlowFarm Mairhof!\n\nHier eure Angaben zur Übersicht:\n\n' + summary + '\n\nHerzliche Grüße\n' + coupleNames
  );
}

function handleMassage(data) {
  const guestName = singleLine(data.guestName, 100);
  const guestEmail = singleLine(data.email, 160);
  const coupleNames = singleLine(data.coupleNames || 'Tereza & Markus', 80);
  const personCount = Math.max(1, Math.min(4, Math.round(Number(data.personCount) || 1)));
  const preferredWindow = singleLine(data.preferredWindow || 'flexibel', 60);
  const notes = cleanText(data.notes, 240);

  if (!guestName || !EMAIL_REGEX.test(guestEmail)) {
    return jsonResponse({ ok: false, type: 'massage', error: 'Bitte Name und gültige E-Mail angeben.' });
  }

  const lines = [
    'Aktivität: Massage-Voranmeldung (Samstag, 28.08.2027 · 10:00 – 13:00 Uhr)',
    'Name: ' + guestName,
    'E-Mail: ' + guestEmail,
    'Personen: ' + personCount,
    'Wunschzeitfenster: ' + preferredWindow,
  ];
  if (notes) lines.push('Hinweis: ' + notes);
  const summary = lines.join('\n');

  return sendPairAndGuestEmails(
    'massage',
    coupleNames,
    guestEmail,
    'Massage-Voranmeldung: ' + guestName + ' (' + personCount + ' Pers.)',
    'Neue Massage-Voranmeldung:\n\n' + summary,
    'Bestätigung Massage-Voranmeldung – Hochzeit ' + coupleNames,
    'Hallo ' + guestName + ',\n\nvielen Dank für eure Voranmeldung zur Massage auf der FlowFarm Mairhof! Wir geben euch rechtzeitig Bescheid, sobald das Angebot fix ist.\n\nHier eure Angaben zur Übersicht:\n\n' + summary + '\n\nHerzliche Grüße\n' + coupleNames
  );
}

function handleSongWish(data) {
  const guestName = singleLine(data.guestName, 80);
  const guestEmail = singleLine(data.email, 160);
  const artist = singleLine(data.artist, 100);
  const title = singleLine(data.title, 120);
  const note = cleanText(data.note, 200);
  const coupleNames = singleLine(data.coupleNames || 'Tereza & Markus', 80);

  if (!guestName || !EMAIL_REGEX.test(guestEmail) || !artist || !title) {
    return jsonResponse({ ok: false, type: 'song_wish', error: 'Bitte Name, gültige E-Mail, Interpret und Songtitel angeben.' });
  }

  const lines = [
    'Interpret / Band: ' + artist,
    'Songtitel: ' + title,
    'Gewünscht von: ' + guestName,
    'E-Mail: ' + guestEmail,
  ];
  if (note) lines.push('Hinweis: ' + note);
  const summary = lines.join('\n');

  return sendPairAndGuestEmails(
    'song_wish',
    coupleNames,
    guestEmail,
    'Musikwunsch: ' + artist + ' — ' + title + ' (' + guestName + ')',
    'Neuer Musikwunsch für Samstag ab 20:00 Uhr:\n\n' + summary,
    'Bestätigung deines Musikwunsches – Hochzeit ' + coupleNames,
    'Hallo ' + guestName + ',\n\nvielen Dank für deinen Musikwunsch für unsere Hochzeit auf der FlowFarm Mairhof!\n\nDein gewünschtes Lied:\n' + artist + ' — ' + title + (note ? '\nHinweis: ' + note : '') + '\n\nHerzliche Grüße\n' + coupleNames
  );
}

function handleGuestbook(data) {
  const guestName = singleLine(data.guestName, 80);
  const guestEmail = singleLine(data.email, 160);
  const relation = singleLine(data.relation, 60);
  const message = cleanText(data.message, 600);
  const coupleNames = singleLine(data.coupleNames || 'Tereza & Markus', 80);

  if (!guestName || !EMAIL_REGEX.test(guestEmail) || message.length < 2) {
    return jsonResponse({ ok: false, type: 'guestbook', error: 'Bitte Name, gültige E-Mail und Nachricht angeben.' });
  }

  const lines = [
    'Von: ' + guestName,
    'E-Mail: ' + guestEmail,
    'Verbindung: ' + (relation || '—'),
    '',
    'Nachricht:',
    message,
  ];
  const summary = lines.join('\n');

  return sendPairAndGuestEmails(
    'guestbook',
    coupleNames,
    guestEmail,
    'Neuer Gästebucheintrag von ' + guestName,
    'Neuer Eintrag im digitalen Gästebuch:\n\n' + summary,
    'Bestätigung deines Gästebucheintrags – Hochzeit ' + coupleNames,
    'Hallo ' + guestName + ',\n\nvielen herzlichen Dank für deine lieben Zeilen in unserem digitalen Gästebuch!\n\nHier deine Nachricht zur Übersicht:\n\n' + message + '\n\nHerzliche Grüße\n' + coupleNames
  );
}

function handlePhoto(data) {
  const guestName = singleLine(data.guestName, 80);
  const guestEmail = singleLine(data.email, 160);
  const coupleNames = singleLine(data.coupleNames || 'Tereza & Markus', 80);
  const allowedMime = {
    'image/jpeg': true,
    'image/png': true,
    'image/webp': true,
  };

  if (!guestName || !EMAIL_REGEX.test(guestEmail)) {
    return jsonResponse({ ok: false, type: 'photo', error: 'Bitte Name und gültige E-Mail angeben.' });
  }

  const rawAttachments = Array.isArray(data.attachments) ? data.attachments.slice(0, 6) : [];
  const blobs = [];
  for (let i = 0; i < rawAttachments.length; i++) {
    const att = rawAttachments[i];
    if (!att || typeof att.dataBase64 !== 'string' || !allowedMime[att.mimeType]) {
      continue;
    }
    try {
      const safeName = singleLine(att.name || ('foto-' + (i + 1) + '.jpg'), 80).replace(/[^\w.\-]/g, '_');
      const decoded = Utilities.base64Decode(att.dataBase64);
      blobs.push(Utilities.newBlob(decoded, att.mimeType, safeName));
    } catch (decodeErr) {
      // Skip malformed attachment safely
    }
  }

  const fileCount = blobs.length || Math.max(1, Math.min(6, Math.round(Number(data.fileCount) || 1)));
  const countLabel = fileCount === 1 ? '1 Foto' : fileCount + ' Fotos';

  const summaryLines = [
    'Von: ' + guestName,
    'E-Mail: ' + guestEmail,
    'Anzahl: ' + countLabel,
  ];
  if (blobs.length > 0) {
    summaryLines.push('Die Fotos hängen dieser E-Mail direkt im Anhang an und sind zusätzlich in der geschützten Galerie gespeichert.');
  } else {
    summaryLines.push('Die Fotos wurden in der geschützten Hochzeitsgalerie gespeichert.');
  }
  const summary = summaryLines.join('\n');

  return sendPairAndGuestEmails(
    'photo',
    coupleNames,
    guestEmail,
    'Neues Hochzeitsfoto von ' + guestName + ' (' + countLabel + ')',
    'Es wurden neue Fotos für eure Hochzeitsgalerie hochgeladen:\n\n' + summary,
    'Bestätigung deines Foto-Uploads – Hochzeit ' + coupleNames,
    'Hallo ' + guestName + ',\n\nvielen herzlichen Dank! Deine ' + (fileCount === 1 ? 'Aufnahme wurde' : fileCount + ' Fotos wurden') + ' sicher für unsere Hochzeitsgalerie übermittelt.\n\nHerzliche Grüße\n' + coupleNames,
    blobs
  );
}

function doPost(e) {
  let requestType = 'rsvp';
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(raw);
    if (data && typeof data.type === 'string') {
      requestType = data.type;
    }

    if (data.type === 'lama') return handleLama(data);
    if (data.type === 'massage') return handleMassage(data);
    if (data.type === 'song_wish') return handleSongWish(data);
    if (data.type === 'guestbook') return handleGuestbook(data);
    if (data.type === 'photo') return handlePhoto(data);

    // Standard: Hochzeits-Zusage / RSVP (unverändert)
    const guestName = singleLine(data.guestName, 100);
    const guestEmail = singleLine(data.email, 160);
    const attendance = data.attendance === 'declined' ? 'declined' : 'attending';
    const coupleNames = singleLine(data.coupleNames || 'Tereza & Markus', 80);

    if (!guestName || !EMAIL_REGEX.test(guestEmail)) {
      return jsonResponse({ ok: false, type: requestType, error: 'Bitte gültigen Namen und E-Mail angeben.' });
    }

    const adultCount = Math.max(0, Math.min(4, Math.round(Number(data.adultCount) || 0)));
    const childCount = Math.max(0, Math.min(4, Math.round(Number(data.childCount) || 0)));
    const totalGuests = attendance === 'attending' ? adultCount + childCount : 0;

    if (attendance === 'attending' && totalGuests < 1) {
      return jsonResponse({ ok: false, type: requestType, error: 'Bitte mindestens 1 Person angeben.' });
    }

    const stayAug27 = attendance === 'attending' && Boolean(data.stayAug27);
    const stayAug28 = attendance === 'attending' && Boolean(data.stayAug28);
    const companionNames = cleanText(data.companionNames, 240);
    const dietaryNotes = cleanText(data.dietaryNotes, 300);
    const notes = cleanText(data.notes, 500);

    const summaryLines = [
      'Status: ' + (attendance === 'attending' ? 'Zusage' : 'Leider verhindert'),
      'Name: ' + guestName,
      'E-Mail: ' + guestEmail,
    ];

    if (attendance === 'attending') {
      summaryLines.push(
        'Anzahl Erwachsene: ' + adultCount,
        'Anzahl Kinder: ' + childCount,
        'Gesamtpersonen: ' + totalGuests,
        'Übernachtung 27.08.2027 (Fr -> Sa): ' + (stayAug27 ? 'Ja' : 'Nein'),
        'Übernachtung 28.08.2027 (Sa -> So): ' + (stayAug28 ? 'Ja' : 'Nein')
      );
      if (companionNames) summaryLines.push('Begleitpersonen / Kinder: ' + companionNames);
      if (dietaryNotes) summaryLines.push('Allergien & Hinweise: ' + dietaryNotes);
    }
    if (notes) summaryLines.push('Nachricht: ' + notes);
    const summaryText = summaryLines.join('\n');

    const guestGreeting = attendance === 'attending'
      ? 'Hallo ' + guestName + ',\n\nvielen Dank für eure Zusage! Wir freuen uns riesig darauf, unsere Hochzeit auf der FlowFarm Mairhof in Schluderns mit euch zu feiern.\n\nHier nochmal eure Angaben zur Übersicht:\n\n'
      : 'Hallo ' + guestName + ',\n\nvielen Dank für eure Rückmeldung. Schade, dass es bei euch leider nicht klappt – wir denken an euch!\n\nHier eure gespeicherten Angaben:\n\n';

    return sendPairAndGuestEmails(
      'rsvp',
      coupleNames,
      guestEmail,
      attendance === 'attending'
        ? 'Hochzeits-Zusage: ' + guestName + ' (' + adultCount + ' Erw., ' + childCount + ' Ki.)'
        : 'Hochzeits-Absage: ' + guestName,
      'Neue Rückmeldung über eure Hochzeits-App:\n\n' + summaryText,
      attendance === 'attending'
        ? 'Bestätigung eurer Zusage – Hochzeit ' + coupleNames
        : 'Bestätigung eurer Rückmeldung – Hochzeit ' + coupleNames,
      guestGreeting + summaryText + '\n\nFalls sich etwas ändert, antwortet einfach direkt auf diese E-Mail.\n\nHerzliche Grüße\n' + coupleNames
    );
  } catch (err) {
    return jsonResponse({
      ok: false,
      type: requestType,
      error: 'Fehler beim E-Mail-Versand: ' + String(err && err.message ? err.message : err),
    });
  }
}

function doGet() {
  return jsonResponse({ ok: true, service: 'Hochzeits-App E-Mail-Dienst (Alle Formulare · GmailApp)' });
}
