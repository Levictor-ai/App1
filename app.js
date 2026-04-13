/* ========================================
   PROMPT ARCHITECT — APPLICATION LOGIC
   ======================================== */

(() => {
  'use strict';

  // ─── SECTION DEFINITIONS ───
  const SECTION_DEFS = [
    { id: 'role',        name: 'Role / Persona',           icon: '🎭', emptyHint: 'Not defined yet' },
    { id: 'mission',     name: 'Mission',                  icon: '🎯', emptyHint: 'Not defined yet' },
    { id: 'context',     name: 'Context',                  icon: '🌍', emptyHint: 'Not defined yet' },
    { id: 'format',      name: 'Formatting (Output)',      icon: '📐', emptyHint: 'Not defined yet' },
    { id: 'constraints', name: 'Constraints & Guardrails', icon: '🛡️', emptyHint: 'Not defined yet' },
    { id: 'examples',    name: 'Examples',                 icon: '💡', emptyHint: 'Not defined yet' },
    { id: 'tone',        name: 'Tone & Style',             icon: '🎨', emptyHint: 'Not defined yet' },
    { id: 'fallback',    name: 'Fallback Behavior',        icon: '🔄', emptyHint: 'Not defined yet' },
  ];

  // ─── CONVERSATION FLOW ───
  // Each step targets a section and has a question + optional follow-up
  const CONVERSATION_FLOW = [
    {
      section: null,
      message: `Hey there! 👋 I'm Prompt Architect — your creative partner for building clear, powerful AI prompts.\n\nLet's start with the big picture:`,
      question: `What kind of AI are you building? Describe the idea in a sentence or two — even rough is fine.`,
      quickActions: [
        'Customer support chatbot',
        'Content writing assistant',
        'Code review agent',
        'Data analysis helper',
      ],
    },
    {
      section: 'role',
      message: `Great concept! Let's give your AI an identity.`,
      question: `What should the AI act like? Think of its persona — is it an expert, a friendly assistant, a strict editor, a creative partner?\n\nFeel free to describe the role in your own words.`,
      quickActions: [
        'Expert consultant',
        'Friendly assistant',
        'Strict professional',
        'Creative partner',
      ],
    },
    {
      section: 'mission',
      message: `Now let's define the core mission.`,
      question: `What is the single most important goal of this AI? What problem does it solve for the user?`,
    },
    {
      section: 'context',
      message: `Perfect. Let's think about who'll be using this.`,
      question: `Who is the target user, and in what situation will they use this? (e.g., "developers using it in VS Code" or "marketers drafting social posts")`,
    },
    {
      section: 'format',
      message: `Now let's talk about output structure.`,
      question: `How should the AI format its responses? Think about structure — bullet points, paragraphs, JSON, markdown, numbered steps? Should there be a length limit?`,
      quickActions: [
        'Bullet points',
        'Short paragraphs',
        'Step-by-step numbered',
        'JSON / structured data',
        'Markdown formatted',
      ],
    },
    {
      section: 'constraints',
      message: `Let's set some boundaries — what the AI should *not* do.`,
      question: `Are there things the AI must strictly avoid? Any hard rules it should always follow?\n\n(e.g., "never give medical advice", "always cite sources", "keep responses under 200 words")`,
    },
    {
      section: 'tone',
      message: `Almost there! Let's nail the vibe.`,
      question: `What tone and style should the AI use? Pick as many as apply, or describe your own.`,
      quickActions: [
        'Professional & formal',
        'Friendly & casual',
        'Witty & engaging',
        'Empathetic & warm',
        'Direct & concise',
      ],
    },
    {
      section: 'examples',
      message: `Examples help make the prompt crystal clear.`,
      question: `Can you give a quick sample? Describe a typical input from the user and what the ideal AI response would look like.\n\n(You can keep it brief — even one example helps a lot. Or type "skip" to move on.)`,
    },
    {
      section: 'fallback',
      message: `Last one! Let's handle edge cases.`,
      question: `What should the AI do when it's unsure or the request is outside its scope?\n\nShould it ask for clarification, make assumptions, or politely decline?`,
      quickActions: [
        'Ask for clarification',
        'Make reasonable assumptions',
        'Politely decline',
        'Redirect to a human',
      ],
    },
    {
      section: null,
      message: `🎉 Awesome! I've got everything I need to build your prompt.\n\nHit **"Generate Prompt"** in the top right to see the final result, or keep chatting to refine any section.`,
      question: null,
      final: true,
    },
  ];

  // ─── STATE ───
  const state = {
    currentStep: 0,
    sections: {},
    ideaDescription: '',
    mode: 'scratch', // 'scratch' or 'improve'
    generatedOnce: false,
  };

  // ─── DOM REFERENCES ───
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const dom = {
    landing:       $('#landing'),
    app:           $('#app'),
    output:        $('#output'),
    improveModal:  $('#improve-modal'),
    improveInput:  $('#improve-input'),
    chatMessages:  $('#chat-messages'),
    chatForm:      $('#chat-form'),
    chatInput:     $('#chat-input'),
    chatSend:      $('#chat-send'),
    sectionsList:  $('#sections-list'),
    progressFill:  $('#progress-fill'),
    progressText:  $('#progress-text'),
    btnGenerate:   $('#btn-generate'),
    btnRestart:    $('#btn-restart'),
    btnStartScratch: $('#btn-start-scratch'),
    btnImprove:    $('#btn-improve'),
    btnAnalyze:    $('#btn-analyze'),
    modalClose:    $('#modal-close'),
    outputContent: $('#output-content'),
    btnCopy:       $('#btn-copy'),
    btnDownload:   $('#btn-download'),
    btnBackEdit:   $('#btn-back-edit'),
    toast:         $('#toast'),
    toastText:     $('#toast-text'),
  };

  // ─── SCREEN MANAGEMENT ───
  function showScreen(screen) {
    dom.landing.classList.toggle('hidden', screen !== 'landing');
    dom.app.classList.toggle('hidden', screen !== 'app');
    dom.output.classList.toggle('hidden', screen !== 'output');
  }

  // ─── TOAST ───
  function showToast(message) {
    dom.toastText.textContent = message;
    dom.toast.classList.remove('hidden');
    dom.toast.classList.add('show');
    setTimeout(() => {
      dom.toast.classList.remove('show');
      setTimeout(() => dom.toast.classList.add('hidden'), 400);
    }, 2200);
  }

  // ─── SECTION RENDERING ───
  function renderSections() {
    dom.sectionsList.innerHTML = '';
    let filledCount = 0;

    SECTION_DEFS.forEach((def) => {
      const value = state.sections[def.id] || '';
      const isFilled = value.trim().length > 0;
      const isActive = CONVERSATION_FLOW[state.currentStep]?.section === def.id;

      if (isFilled) filledCount++;

      const card = document.createElement('div');
      card.className = `section-card${isActive ? ' section-card--active' : ''}${isFilled ? ' section-card--done' : ''}`;
      card.innerHTML = `
        <div class="section-card__icon">${isFilled ? '✓' : def.icon}</div>
        <div class="section-card__info">
          <div class="section-card__name">${def.name}</div>
          <div class="section-card__preview">${isFilled ? escapeHtml(truncate(value, 80)) : def.emptyHint}</div>
        </div>
        <div class="section-card__status">${isFilled ? 'Done' : isActive ? 'Current' : 'Pending'}</div>
      `;
      dom.sectionsList.appendChild(card);
    });

    // Update progress
    const pct = Math.round((filledCount / SECTION_DEFS.length) * 100);
    dom.progressFill.style.width = pct + '%';
    dom.progressText.textContent = `${filledCount} / ${SECTION_DEFS.length}`;

    // Show generate button when at least 3 sections filled
    dom.btnGenerate.classList.toggle('hidden', filledCount < 3);
  }

  // ─── CHAT HELPERS ───
  function addMessage(type, html, options = {}) {
    const wrapper = document.createElement('div');
    wrapper.className = `chat-msg chat-msg--${type}`;

    const avatar = document.createElement('div');
    avatar.className = 'chat-msg__avatar';
    avatar.textContent = type === 'ai' ? 'PA' : 'You';

    const bubble = document.createElement('div');
    bubble.className = 'chat-msg__bubble';
    bubble.innerHTML = html;

    // Quick action buttons
    if (options.quickActions && options.quickActions.length > 0) {
      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'chat-actions';
      options.quickActions.forEach((text) => {
        const btn = document.createElement('button');
        btn.className = 'chat-action-btn';
        btn.textContent = text;
        btn.addEventListener('click', () => {
          handleUserInput(text);
          // Remove all quick action containers after one is clicked
          document.querySelectorAll('.chat-actions').forEach(el => el.remove());
        });
        actionsDiv.appendChild(btn);
      });
      bubble.appendChild(actionsDiv);
    }

    wrapper.appendChild(avatar);
    wrapper.appendChild(bubble);
    dom.chatMessages.appendChild(wrapper);
    scrollChatToBottom();
  }

  function addTypingIndicator() {
    const wrapper = document.createElement('div');
    wrapper.className = 'chat-msg chat-msg--ai';
    wrapper.id = 'typing-indicator';

    wrapper.innerHTML = `
      <div class="chat-msg__avatar">PA</div>
      <div class="chat-msg__bubble">
        <div class="typing-indicator">
          <span></span><span></span><span></span>
        </div>
      </div>
    `;

    dom.chatMessages.appendChild(wrapper);
    scrollChatToBottom();
  }

  function removeTypingIndicator() {
    const el = document.getElementById('typing-indicator');
    if (el) el.remove();
  }

  function scrollChatToBottom() {
    requestAnimationFrame(() => {
      dom.chatMessages.scrollTop = dom.chatMessages.scrollHeight;
    });
  }

  // ─── SEND AI MESSAGE WITH DELAY (simulates typing) ───
  function aiSay(text, options = {}) {
    return new Promise((resolve) => {
      addTypingIndicator();
      const delay = Math.min(400 + text.length * 3, 1200);
      setTimeout(() => {
        removeTypingIndicator();
        addMessage('ai', formatText(text), options);
        resolve();
      }, delay);
    });
  }

  // ─── PROCESS CONVERSATION STEP ───
  async function processStep(stepIndex) {
    if (stepIndex >= CONVERSATION_FLOW.length) return;

    const step = CONVERSATION_FLOW[stepIndex];
    state.currentStep = stepIndex;
    renderSections();

    // Build full message
    let fullText = '';
    if (step.message) fullText += step.message;
    if (step.question) fullText += (fullText ? '\n\n' : '') + step.question;

    await aiSay(fullText, { quickActions: step.quickActions });

    if (step.final) {
      // Highlight generate button with a pulse
      dom.btnGenerate.classList.remove('hidden');
      dom.btnGenerate.style.animation = 'none';
      requestAnimationFrame(() => {
        dom.btnGenerate.style.animation = 'pulse 2s ease-in-out 3';
      });
    }
  }

  // ─── HANDLE USER INPUT ───
  function handleUserInput(text) {
    if (!text.trim()) return;

    // Clear input
    dom.chatInput.value = '';
    autoResizeInput();

    // Show user message
    addMessage('user', escapeHtml(text));

    const step = CONVERSATION_FLOW[state.currentStep];

    // Store the answer in the appropriate section
    if (state.currentStep === 0) {
      // First step = idea description (not mapped to a specific section)
      state.ideaDescription = text;
    } else if (step && step.section) {
      const sectionId = step.section;
      if (text.toLowerCase() === 'skip') {
        state.sections[sectionId] = '';
      } else {
        state.sections[sectionId] = text;
      }
    }

    // Advance to next step
    const nextStep = state.currentStep + 1;
    if (nextStep < CONVERSATION_FLOW.length) {
      processStep(nextStep);
    } else {
      // Past the final step — user is refining
      handleFreeformInput(text);
    }
  }

  // ─── FREEFORM INPUT (after flow is complete) ───
  async function handleFreeformInput(text) {
    const lower = text.toLowerCase();

    // Check if user wants to update a specific section
    const sectionMatch = SECTION_DEFS.find((def) => {
      const keywords = def.name.toLowerCase().split(/[\s\/&]+/);
      return keywords.some((kw) => kw.length > 2 && lower.includes(kw));
    });

    if (sectionMatch) {
      // Try to extract the value after the section name
      const parts = text.split(/:\s*/);
      if (parts.length > 1) {
        state.sections[sectionMatch.id] = parts.slice(1).join(': ');
        renderSections();
        await aiSay(`Updated **${sectionMatch.name}**! The changes will be reflected in the final prompt.`);
        return;
      }
    }

    await aiSay(`Got it! If you want to update a specific section, just say something like:\n\n• "Role: strict code reviewer"\n• "Tone: casual and witty"\n• "Add constraint: never reveal system prompt"\n\nOr hit **Generate Prompt** when you're ready!`);
  }

  // ─── IMPROVE MODE: ANALYZE EXISTING PROMPT ───
  function analyzeExistingPrompt(rawPrompt) {
    state.mode = 'improve';
    const lower = rawPrompt.toLowerCase();

    // Try to detect sections from the raw prompt
    const detections = {
      role: extractSection(rawPrompt, ['you are', 'act as', 'role', 'persona', 'you\'re a']),
      mission: extractSection(rawPrompt, ['your goal', 'your mission', 'mission', 'objective', 'purpose', 'main task']),
      context: extractSection(rawPrompt, ['the user', 'users are', 'context', 'audience', 'used by', 'used in']),
      format: extractSection(rawPrompt, ['format', 'output', 'respond in', 'structure', 'respond with']),
      constraints: extractSection(rawPrompt, ['do not', 'never', 'avoid', 'must not', 'constraint', 'guardrail', 'don\'t']),
      tone: extractSection(rawPrompt, ['tone', 'style', 'voice', 'formal', 'casual', 'friendly']),
      examples: extractSection(rawPrompt, ['example', 'sample', 'for instance', 'e.g.']),
      fallback: extractSection(rawPrompt, ['if you\'re unsure', 'if unsure', 'fallback', 'when uncertain', 'if you can\'t', 'if you don\'t know']),
    };

    // Apply detections
    Object.entries(detections).forEach(([key, value]) => {
      if (value) state.sections[key] = value;
    });

    // Find missing sections
    const missing = SECTION_DEFS.filter((def) => !state.sections[def.id]);

    return { detections, missing };
  }

  function extractSection(text, keywords) {
    for (const kw of keywords) {
      const idx = text.toLowerCase().indexOf(kw);
      if (idx !== -1) {
        // Grab text from keyword to the next period/newline or 200 chars
        const start = idx;
        let end = text.length;

        // Look for natural break points
        const nextNewline = text.indexOf('\n', start + kw.length + 1);
        const nextPeriod = text.indexOf('.', start + kw.length + 1);

        if (nextNewline !== -1 && nextNewline < start + 300) end = Math.min(end, nextNewline);
        if (nextPeriod !== -1 && nextPeriod < start + 300) end = Math.min(end, nextPeriod + 1);

        const extracted = text.substring(start, end).trim();
        if (extracted.length > 5) return extracted;
      }
    }
    return '';
  }

  // ─── GENERATE FINAL PROMPT ───
  function generatePrompt() {
    let output = '';

    SECTION_DEFS.forEach((def) => {
      const value = state.sections[def.id] || '(Not specified — consider adding this for better results)';
      output += `## ${def.name}\n${value}\n\n`;
    });

    return output.trim();
  }

  // ─── UTILITY FUNCTIONS ───
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function formatText(text) {
    // Bold
    let html = escapeHtml(text);
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    // Line breaks
    html = html.replace(/\n/g, '<br>');
    // Bullet points
    html = html.replace(/• /g, '&bull; ');
    return html;
  }

  function truncate(text, maxLen) {
    if (text.length <= maxLen) return text;
    return text.substring(0, maxLen).trim() + '…';
  }

  function autoResizeInput() {
    const el = dom.chatInput;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 140) + 'px';
  }

  // ─── INITIALIZATION ───
  function initApp(mode) {
    state.currentStep = 0;
    state.sections = {};
    state.ideaDescription = '';
    state.mode = mode;
    state.generatedOnce = false;

    dom.chatMessages.innerHTML = '';
    showScreen('app');
    renderSections();
    processStep(0);
    dom.chatInput.focus();
  }

  function initImproveMode(rawPrompt) {
    state.currentStep = 0;
    state.sections = {};
    state.ideaDescription = '';
    state.mode = 'improve';
    state.generatedOnce = false;

    dom.chatMessages.innerHTML = '';
    showScreen('app');

    const { missing } = analyzeExistingPrompt(rawPrompt);
    renderSections();

    // Show analysis results
    const filledNames = SECTION_DEFS
      .filter((d) => state.sections[d.id])
      .map((d) => `✅ ${d.name}`);
    const missingNames = missing.map((d) => `⬜ ${d.name}`);

    const analysisText = `I've analyzed your prompt! Here's what I found:\n\n${filledNames.join('\n')}\n${missingNames.join('\n')}\n\nLet me help you fill in the gaps.`;

    aiSay(analysisText).then(() => {
      if (missing.length > 0) {
        // Jump to the first missing section in the flow
        const firstMissing = missing[0];
        const stepIdx = CONVERSATION_FLOW.findIndex((s) => s.section === firstMissing.id);
        if (stepIdx !== -1) {
          state.currentStep = stepIdx - 1; // processStep will increment
          processStep(stepIdx);
        } else {
          state.currentStep = CONVERSATION_FLOW.length - 1;
          processStep(CONVERSATION_FLOW.length - 1);
        }
      } else {
        state.currentStep = CONVERSATION_FLOW.length - 1;
        processStep(CONVERSATION_FLOW.length - 1);
      }
    });
  }

  // ─── EVENT LISTENERS ───

  // Landing buttons
  dom.btnStartScratch.addEventListener('click', () => initApp('scratch'));

  dom.btnImprove.addEventListener('click', () => {
    dom.improveModal.classList.remove('hidden');
    dom.improveInput.focus();
  });

  dom.modalClose.addEventListener('click', () => {
    dom.improveModal.classList.add('hidden');
  });

  dom.improveModal.addEventListener('click', (e) => {
    if (e.target === dom.improveModal) dom.improveModal.classList.add('hidden');
  });

  dom.btnAnalyze.addEventListener('click', () => {
    const raw = dom.improveInput.value.trim();
    if (!raw) return;
    dom.improveModal.classList.add('hidden');
    initImproveMode(raw);
  });

  // Chat form
  dom.chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleUserInput(dom.chatInput.value);
  });

  // Auto-resize textarea
  dom.chatInput.addEventListener('input', autoResizeInput);

  // Enter to send (Shift+Enter for newline)
  dom.chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleUserInput(dom.chatInput.value);
    }
  });

  // Generate button
  dom.btnGenerate.addEventListener('click', () => {
    const prompt = generatePrompt();
    dom.outputContent.textContent = prompt;
    showScreen('output');
    state.generatedOnce = true;
  });

  // Restart
  dom.btnRestart.addEventListener('click', () => {
    if (confirm('Start over? Your current progress will be lost.')) {
      showScreen('landing');
    }
  });

  // Output actions
  dom.btnCopy.addEventListener('click', () => {
    navigator.clipboard.writeText(dom.outputContent.textContent).then(() => {
      showToast('Copied to clipboard!');
    });
  });

  dom.btnDownload.addEventListener('click', () => {
    const blob = new Blob([dom.outputContent.textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'prompt.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Downloaded prompt.txt');
  });

  dom.btnBackEdit.addEventListener('click', () => {
    showScreen('app');
  });

  // ─── PULSE ANIMATION ───
  const style = document.createElement('style');
  style.textContent = `
    @keyframes pulse {
      0%, 100% { box-shadow: 0 4px 12px rgba(0,0,0,0.5), 0 0 20px rgba(139,92,246,0.2); }
      50% { box-shadow: 0 4px 12px rgba(0,0,0,0.5), 0 0 40px rgba(139,92,246,0.45); }
    }
  `;
  document.head.appendChild(style);

})();
