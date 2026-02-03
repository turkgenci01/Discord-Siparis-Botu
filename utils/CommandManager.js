import {
  setupCommand,
} from '../commands/siparis-sistemi-kur.js';
import {
  logCommand,
} from '../commands/siparis-log-ayarla.js';
import {
  roleCommand,
} from '../commands/siparis-yetki-rol.js';
import {
  feedbackCommand,
} from '../commands/siparis-geribildirim.js';
import {
  helpCommand,
} from '../commands/help.js';

export const commands = [
  setupCommand,
  logCommand,
  roleCommand,
  feedbackCommand,
  helpCommand,
];

export function getCommand(name) {
  return commands.find((cmd) => cmd.data.name === name);
}
