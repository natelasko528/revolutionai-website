// Separate documents keep the HighLevel loader and controls for each channel independent.
// Use only the installed RevolutionAI widgets. Never fall back to a location-wide chat.
export function widget(frame) {
  return frame?.contentDocument?.querySelector('chat-widget')?.shadowRoot;
}

export function prepare(frame, voice) {
  const root = widget(frame);
  if (!root) return false;
  if (!root.querySelector('style[data-katie]')) {
    const style = document.createElement('style');
    style.dataset.katie = '';
    // Size the provider's original controls to the space above the mobile keyboard.
    style.textContent = `
      #lc_text-widget, #lc_text-widget--box {
        width:100%!important; max-width:100%!important; min-width:0!important;
        height:100dvh!important; max-height:100dvh!important; min-height:0!important;
        margin:0!important; border-radius:0!important; box-shadow:none!important;
        inset:0!important; transform:none!important; box-sizing:border-box!important;
      }
      #lc_text-widget--box {display:flex!important;flex-direction:column!important}
      .lc_text-widget--header-wrapper, #lc_text-widget--btn {display:none!important}
      #pane,.lc_text-widget--voice-chat-container {flex:1!important; min-height:0!important}
    `;
    root.append(style);
  }
  if (!voice) return !!root.querySelector('chat-pane')?.shadowRoot?.querySelector('chat-input')?.shadowRoot?.querySelector('textarea');
  const api = frame.contentWindow.leadConnector?.chatWidget;
  if (!api?.openWidget) return false;
  if (!frame.dataset.opened) {
    api.openWidget();
    frame.dataset.opened = 'true';
  }
  return !!talkButton(frame);
}

export function talkButton(frame) {
  return widget(frame)?.querySelector('.lc_text-widget--voice-talk-button')?.shadowRoot?.querySelector('button');
}

export function callState(frame) {
  const root = widget(frame);
  const alert = root?.querySelector('voice-call-error-banner');
  if ((alert?.shadowRoot?.querySelector('[role=alert]') || alert)?.getBoundingClientRect().height > 0 ||
      /unable to take voice calls|microphone access (?:is |was )?denied|unable to access your microphone/i.test(alert?.shadowRoot?.textContent || '')) return 'error';
  const controls = root?.querySelector('.lc_text-widget--voice-chat-container');
  if (controls && !talkButton(frame)?.getBoundingClientRect().height &&
      (/\b\d{1,2}:\d{2}\b/.test(controls.innerText) || /end call/i.test(controls.innerText))) return 'active';
  return 'connecting';
}

// Use the native send button so the visitor can review speech recognition,
// correct the transcript, and decide when to send. Never overwrite a draft.
export function composer(frame) {
  const pane = widget(frame)?.querySelector('chat-pane')?.shadowRoot;
  const field = pane?.querySelector('chat-input')?.shadowRoot?.querySelector('textarea');
  if (!field) return;
  const messages = () => Array.from(widget(frame)?.querySelectorAll('chat-message') || []);
  const before = messages().length;
  return {
    fill(text, focus=false) {
      if (field.value.trim() || !field.isConnected) return false;
      field.value = text;
      field.dispatchEvent(new frame.contentWindow.Event('input', {bubbles:true, composed:true}));
      if (focus) field.focus();
      return true;
    },
    sent() { return messages().length > before && !field.value.trim(); },
    reply() { return messages()[before+1]?.textContent?.trim(); }
  };
}

export function americanVoice() {
  // Do not silently switch to a British or an unknown system default.
  const voices = window.speechSynthesis?.getVoices().filter(v=>/^en[-_]US$/i.test(v.lang)) || [];
  return voices.find(v=>/Samantha|Aria|Jenny|Zira|Ava|Allison|Joanna|Salli|Susan|Michelle|Emma|Serena|Nicky|female|Google US English/i.test(v.name));
}
