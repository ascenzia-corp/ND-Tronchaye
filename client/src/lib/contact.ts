import { web3formsAccessKey } from '@/lib/content';

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

/**
 * Envoie le message du formulaire par e-mail via Web3Forms (gratuit, sans serveur).
 * La clé est publique par conception : elle ne permet que d'envoyer vers l'adresse
 * associée lors de sa création.
 */
export async function sendContactMessage(data: ContactPayload): Promise<void> {
  if (!web3formsAccessKey) {
    throw new Error("Le formulaire n'est pas encore actif. Merci de nous appeler au 02 97 43 31 50.");
  }
  const res = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: web3formsAccessKey,
      subject: `[Site] ${data.subject} - ${data.name}`,
      from_name: 'Site du Sanctuaire ND de la Tronchaye',
      name: data.name,
      email: data.email,
      replyto: data.email,
      sujet: data.subject,
      message: data.message,
      botcheck: '',
    }),
  });
  const json = (await res.json().catch(() => null)) as { success?: boolean; message?: string } | null;
  if (!res.ok || !json?.success) {
    throw new Error("L'envoi a échoué. Merci de réessayer ou de nous appeler au 02 97 43 31 50.");
  }
}
