/**
 * background.js — service worker (Manifest V3).
 * Só trata os atalhos de teclado. Ele apenas grava no chrome.storage;
 * o content.js do WhatsApp Web reage à mudança e reaplica o tema.
 * Atalhos editáveis em chrome://extensions/shortcuts.
 */
importScripts("shared.js");

const W = globalThis.WASkins;

chrome.commands.onCommand.addListener(async (command) => {
  const s = await W.load();

  if (command === "toggle-skin") {
    await W.save({ enabled: !s.enabled });
  }

  if (command === "toggle-privacy") {
    // Se qualquer desfoque estiver ligado, desliga todos; senão liga os três.
    const p = s.privacy;
    const on = !(p.messages || p.chatlist || p.photos);
    await W.save({ privacy: { messages: on, chatlist: on, photos: on } });
  }
});
