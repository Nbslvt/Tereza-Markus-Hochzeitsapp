// Google Apps Script für automatische Hochzeits-Zusagen (Tereza & Markus)
// Sendet:
// 1. Benachrichtigung mit allen Angaben an lechthaler100@gmail.com
// 2. Bestätigungs-E-Mail an die E-Mail-Adresse des Gastes
//
// Einrichtung (einmalig unter https://script.google.com mit lechthaler100@gmail.com):
// 1. "Neues Projekt" erstellen und diesen gesamten Code einfügen.
// 2. Oben rechts auf "Bereitstellen" -> "Neue Bereitstellung" -> Typ "Web-App".
// 3. "Ausführen als": Ich (lechthaler100@gmail.com)
// 4. "Zugriffsberechtigte": Jeder
// 5. Auf "Bereitstellen" klicken, Zugriff einmalig erlauben und die "/exec"-URL kopieren.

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

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(raw);

    const guestName = singleLine(data.guestName, 100);
    const guestEmail = singleLine(data.email, 160);
    const attendance = data.attendance === 'declined' ? 'declined' : 'attending';
    const coupleNames = singleLine(data.coupleNames || 'Tereza & Markus', 80);

    if (!guestName || !EMAIL_REGEX.test(guestEmail)) {
      return jsonResponse({ ok: false, error: 'Bitte gültigen Namen und E-Mail angeben.' });
    }

    const adultCount = Math.max(0, Math.min(4, Math.round(Number(data.adultCount) || 0)));
    const childCount = Math.max(0, Math.min(4, Math.round(Number(data.childCount) || 0)));
    const totalGuests = attendance === 'attending' ? adultCount + childCount : 0;

    if (attendance === 'attending' && totalGuests < 1) {
      return jsonResponse({ ok: false, error: 'Bitte mindestens 1 Person angeben.' });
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

    // 1. Benachrichtigung an das Brautpaar (lechthaler100@gmail.com)
    const adminSubject = attendance === 'attending'
      ? 'Hochzeits-Zusage: ' + guestName + ' (' + adultCount + ' Erw., ' + childCount + ' Ki.)'
      : 'Hochzeits-Absage: ' + guestName;

    MailApp.sendEmail({
      to: ADMIN_EMAIL,
      replyTo: guestEmail,
      subject: adminSubject,
      body: 'Neue Rückmeldung über eure Hochzeits-App:\n\n' + summaryText
    });

    // 2. Bestätigungs-E-Mail an den Gast
    const guestSubject = attendance === 'attending'
      ? 'Bestätigung eurer Zusage – Hochzeit ' + coupleNames
      : 'Bestätigung eurer Rückmeldung – Hochzeit ' + coupleNames;

    const guestGreeting = attendance === 'attending'
      ? 'Hallo ' + guestName + ',\n\nvielen Dank für eure Zusage! Wir freuen uns riesig darauf, unsere Hochzeit auf der FlowFarm Mairhof in Schluderns mit euch zu feiern.\n\nHier nochmal eure Angaben zur Übersicht:\n\n'
      : 'Hallo ' + guestName + ',\n\nvielen Dank für eure Rückmeldung. Schade, dass es bei euch leider nicht klappt – wir denken an euch!\n\nHier eure gespeicherten Angaben:\n\n';

    const guestFooter = '\n\nFalls sich etwas ändert, antwortet einfach direkt auf diese E-Mail.\n\nHerzliche Grüße\n' + coupleNames;

    MailApp.sendEmail({
      to: guestEmail,
      subject: guestSubject,
      body: guestGreeting + summaryText + guestFooter
    });

    return jsonResponse({ ok: true, guestConfirmationSent: true });
  } catch (err) {
    return jsonResponse({ ok: false, error: 'Fehler beim E-Mail-Versand.' });
  }
}

function doGet() {
  return jsonResponse({ ok: true, service: 'Hochzeits-RSVP E-Mail-Dienst' });
}
