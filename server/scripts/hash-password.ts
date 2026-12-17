/**
 * Génère le hash bcrypt à coller dans la variable ADMIN_PASSWORD_HASH.
 * Usage : npm run hash-password  (le mot de passe est demandé, jamais passé en argument)
 */
import bcrypt from 'bcryptjs';
import readline from 'readline';

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
// Masque la saisie dans le terminal
(rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput = (s: string) => {
  if (s.includes('Mot de passe')) process.stdout.write(s);
};

rl.question('Mot de passe admin (12 caractères minimum) : ', (password) => {
  rl.close();
  process.stdout.write('\n');
  if (password.length < 12) {
    console.error('Trop court : 12 caractères minimum.');
    process.exit(1);
  }
  console.log('\nADMIN_PASSWORD_HASH =');
  console.log(bcrypt.hashSync(password, 12));
});
